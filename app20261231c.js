/* ===== 20261231b 稳定性修复（加载位置：index.html 末尾，所有内联补丁之后）=====
 * 背景：主数据涨到 5654 条后，云端 main 压缩包 5.5MB、本机缓存压缩后约 2.2M 字符。
 *   ① localStorage 配额（约 5MB / 2.6M 字符）装不下新缓存 → 保存失败并删缓存，
 *      每次打开先渲染 12-30 留下的旧缓存（待审核 113 / 申诉通过 0 / 申诉被拒 0），
 *      或空数据 0 等 1~2 分钟才同步完，看起来时好时坏。
 *   ② 12-30 的「三项角标按累计总数」补丁随线上 index.html 丢失 → 申诉通过/申诉被拒
 *      按未读数显示，读过后一直是 0。
 *   ③ 看门狗 25 秒判定「卡死」时会重新拉一次 main，但前一次 5.5MB 请求仍在进行，
 *      重复下载互相拖慢（实测一次全量 60~110 秒）。
 * 修法：
 *   1) 三项角标统一按状态累计总数（同 20261230h 口径），与申诉消息中心共用 qcAppealCounts。
 *   2) 本机大缓存迁到 IndexedDB（localStorage 只留 'IDB1' 小标记 + hash），旧 localStorage
 *      大缓存清掉；读取失败时清标记强制走云端，绝不把旧缓存当最新。
 *   3) qcFetchMainRow 在途请求单例化：无论看门狗/多处调用，同一时刻只下载一份 main。
 * 口径只写注释，界面不显示。
 */
(function () {
  // ---------- 1) 申诉三色角标：待审核 / 申诉通过 / 申诉被拒 均为状态累计总数 ----------
  window.qcAppealCounts = function () {
    var c = { pending: 0, passed: 0, rejected: 0 };
    if (typeof AUTH === 'undefined' || !AUTH || typeof results === 'undefined' || !results) return c;
    for (var i = 0; i < results.length; i++) {
      var r = results[i];
      if (!r || (typeof qcAppealInScope === 'function' && !qcAppealInScope(r))) continue;
      var st = (typeof qcAppealStatus === 'function') ? qcAppealStatus(r)
             : ((r.appeal && r.appeal.status) || '无申诉');
      var b = (typeof qcAppealBucket === 'function') ? qcAppealBucket(st) : '';
      if (b) c[b]++;
    }
    return c;
  };
  try { if (typeof qcRefreshAppealBadges === 'function') qcRefreshAppealBadges(); } catch (e) {}

  // ---------- 2) 本机大缓存：IndexedDB ----------
  var IDB_NAME = 'qc_cache_db_v1', IDB_STORE = 'kv', IDB_KEY = 'main_utf16', MARK = 'IDB1';

  function idbOpen(ver, tries) {
    return new Promise(function (resolve, reject) {
      try {
        var rq = ver ? indexedDB.open(IDB_NAME, ver) : indexedDB.open(IDB_NAME);
        rq.onupgradeneeded = function () {
          try { var db = rq.result; if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE); } catch (e) {}
        };
        rq.onsuccess = function () {
          var db = rq.result;
          // 库已存在但缺对象仓库（异常残留）时升版本补建，避免后续读写全部失败
          if (!db.objectStoreNames.contains(IDB_STORE) && (tries || 0) < 2) {
            var nv = db.version + 1;
            try { db.close(); } catch (e) {}
            resolve(idbOpen(nv, (tries || 0) + 1));
            return;
          }
          resolve(db);
        };
        rq.onerror = function () { reject(rq.error); };
      } catch (e) { reject(e); }
    });
  }
  function idbSet(v) {
    return idbOpen().then(function (db) {
      return new Promise(function (resolve, reject) {
        try {
          var tx = db.transaction(IDB_STORE, 'readwrite');
          tx.objectStore(IDB_STORE).put(v, IDB_KEY);
          tx.oncomplete = function () { try { db.close(); } catch (e) {} resolve(true); };
          tx.onerror = function () { reject(tx.error); };
          tx.onabort = function () { reject(tx.error); };
        } catch (e) { reject(e); }
      });
    });
  }
  function idbGet() {
    return idbOpen().then(function (db) {
      return new Promise(function (resolve, reject) {
        try {
          var tx = db.transaction(IDB_STORE, 'readonly');
          var rq = tx.objectStore(IDB_STORE).get(IDB_KEY);
          rq.onsuccess = function () { try { db.close(); } catch (e) {} resolve(rq.result || null); };
          rq.onerror = function () { reject(rq.error); };
        } catch (e) { reject(e); }
      });
    });
  }

  // 保存：压缩仍在 Worker 后台做，结果写 IndexedDB；localStorage 只放 hash 与标记
  // 同一份数据重复触发（看门狗重试/多处刷新同时 importAllData）只压缩一次，后到的排队等前一次结束
  var __cacheSaving = null, __cacheSavingHash = '';
  function __doSaveCache(json) {
    return qcCompressAsync(json, 'utf16').then(function (enc) {
      return idbSet(enc).then(function () {
        try {
          localStorage.setItem(QC_CACHE_HASH_KEY, qcStateHash(json));
          localStorage.setItem(QC_CACHE_KEY, MARK);
        } catch (e) {}
        return true;
      });
    }).catch(function () { return false; });
  }
  window.qcSaveCacheFromPayloadAsync = function (json) {
    if (!json) return Promise.resolve(false);
    var h = '';
    try { h = qcStateHash(json); } catch (e) {}
    if (__cacheSaving && h && __cacheSavingHash === h) return __cacheSaving;
    var run = function () {
      __cacheSavingHash = h;
      var p = __doSaveCache(json);
      __cacheSaving = p;
      return p.then(function (ok) { if (__cacheSaving === p) { __cacheSaving = null; __cacheSavingHash = ''; } return ok; },
                    function () { if (__cacheSaving === p) { __cacheSaving = null; __cacheSavingHash = ''; } return false; });
    };
    if (__cacheSaving) return __cacheSaving.then(run, run);
    return run();
  };
  // 统一入口：绕过内联补丁「先写 localStorage、爆配额再回退」的无效压缩（实测多耗十几秒）
  window.qcSaveCacheFromPayload = function (dataObj) {
    try {
      if (typeof LZString === 'undefined' || !dataObj || !dataObj.results || !dataObj.rawData) return Promise.resolve(false);
      return window.qcSaveCacheFromPayloadAsync(qcSlimPayloadString(dataObj));
    } catch (e) { return Promise.resolve(false); }
  };

  // 启动秒开：异步从 IndexedDB 读缓存渲染；只在云端尚未同步且内存还没有数据时渲染
  window.qcLoadCacheFast = function () {
    var marker = null;
    try { marker = localStorage.getItem(QC_CACHE_KEY); } catch (e) {}
    if (marker !== MARK) {
      // 旧版 localStorage 大缓存（数据已过时且新数据装不下）直接清掉，不再拿旧数字糊弄人
      try { localStorage.removeItem(QC_CACHE_KEY); localStorage.removeItem(QC_CACHE_HASH_KEY); } catch (e) {}
      return false;
    }
    idbGet().then(function (enc) {
      if (!enc) {
        try { localStorage.removeItem(QC_CACHE_KEY); localStorage.removeItem(QC_MAIN_UPD_KEY); } catch (e) {}
        return;
      }
      // 只按内存里是否已有数据判断：QC_BOOTSTRAP_SYNCED 可能被「云端未变化」探针提前置 true（此时并未渲染任何数据）
      var hasRows = (typeof results !== 'undefined' && results && results.length > 0);
      if (hasRows) return;
      var json = null;
      try { json = LZString.decompressFromUTF16(enc); } catch (e) {}
      if (!json) return;
      var data = null;
      try { data = JSON.parse(json); } catch (e) {}
      if (!data || !data.results || !data.rawData || !data.results.length) return;
      try {
        importAllData(data, 'local');
        var fresh = (typeof QC_MAIN_FRESH_AT !== 'undefined' && QC_MAIN_FRESH_AT && (Date.now() - QC_MAIN_FRESH_AT < 30000));
        if (fresh) setCloudStatus('云端已连接 · 数据为最新', 'var(--success)');
        else setCloudStatus('本地缓存已加载，正在同步云端…', 'var(--warning)');
        if (typeof qcRefreshAppealBadges === 'function') qcRefreshAppealBadges();
      } catch (e) {}
    }).catch(function () {
      try { localStorage.removeItem(QC_CACHE_KEY); localStorage.removeItem(QC_MAIN_UPD_KEY); } catch (e) {}
    });
    return true;
  };

  // ---------- 3) main 下载在途单例：看门狗重试/多处并发不再重复下载同一份 5.5MB ----------
  if (typeof window.qcFetchMainRow === 'function') {
    var __origFetchMainRow = window.qcFetchMainRow;
    var __mainInflight = null;
    window.qcFetchMainRow = function () {
      if (__mainInflight) return __mainInflight;
      var p = __origFetchMainRow.apply(this, arguments);
      __mainInflight = Promise.resolve(p).then(function (r) {
        __mainInflight = null;
        return r;
      }, function (err) {
        __mainInflight = null;
        throw err;
      });
      return __mainInflight;
    };
  }
})();
