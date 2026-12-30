/* app20261229a 覆盖补丁（加载位置：app20261217a.js 之后）
 * 1) 筛选栏「组别 / 申诉状态 / 机器人回邮」改为多选，复用既有 msel 体系（多选内部「或」，维度间「且」）；
 * 2) 新增「AZ/中差评标识」筛选（全部 / 有标识 / 无标识），口径只写注释、界面不显示说明；
 * 3) xlsx / chart / datalabels 改为按需懒加载，首屏省约 1.1MB。
 * 只重定义/包装必要函数，其余沿用主脚本。
 */
var MULTI_KEYS_29 = ['account','agent','grade','date','group','appeal','robot'];
MULTI_META.group  = { sel: 'detailFilterGroup',  label: '组别' };
MULTI_META.appeal = { sel: 'detailFilterAppeal', label: '申诉状态' };
MULTI_META.robot  = { sel: 'detailFilterRobot',  label: '机器人回邮' };
multiSelState.group  = [];
multiSelState.appeal = [];
multiSelState.robot  = [];

function refreshAllMultiSel() {
  for (var _i = 0; _i < MULTI_KEYS_29.length; _i++) renderMultiSel(MULTI_KEYS_29[_i]);
}
function toggleMultiPanel(key) {
  var p = document.getElementById('mselpanel_' + key);
  if (!p) return;
  var open = p.style.display !== 'none';
  for (var _i = 0; _i < MULTI_KEYS_29.length; _i++) {
    var el = document.getElementById('mselpanel_' + MULTI_KEYS_29[_i]);
    if (el) el.style.display = 'none';
  }
  p.style.display = open ? 'none' : 'block';
  var host = p.closest ? (p.closest('.filter-line') || p.closest('.filter-bar')) : null;
  if (host) { if (open) host.classList.remove('msel-open'); else host.classList.add('msel-open'); }
}
function resetMultiSels() {
  for (var _i = 0; _i < MULTI_KEYS_29.length; _i++) multiSelState[MULTI_KEYS_29[_i]] = [];
  bulkTerms = [];
  var t = document.getElementById('detailBulk'); if (t) t.value = '';
  var hnt = document.getElementById('bulkHint'); if (hnt) hnt.textContent = '';
  refreshAllMultiSel();
}
function ovClearAll() {
  for (var _i = 0; _i < MULTI_KEYS_29.length; _i++) multiSelState[MULTI_KEYS_29[_i]] = [];
  bulkTerms = [];
  var t = document.getElementById('detailBulk'); if (t) t.value = '';
  var h = document.getElementById('bulkHint'); if (h) h.textContent = '';
  var s = document.getElementById('detailFilterAssessed'); if (s) s.value = '';
  var bz = document.getElementById('detailFilterBizFlag'); if (bz) bz.value = '';
  OV_SEARCH = { agent: { text: '', active: false, hits: [] }, account: { text: '', active: false, hits: [] }, focus: { text: '', active: false, hits: [] } };
  ovPopOpen = { agent: false, account: false, focus: false };
  refreshAllMultiSel();
  renderDetailTable();
}
function resetAllDetailFilters() {
  for (var _i = 0; _i < MULTI_KEYS_29.length; _i++) multiSelState[MULTI_KEYS_29[_i]] = [];
  bulkTerms = [];
  detailOrderExact = '';
  var ids = ['detailFilterGroup', 'detailFilterAppeal', 'detailFilterRobot', 'detailFilterAssessed', 'detailFilterDim', 'detailFilterDate', 'detailFilterBizFlag', 'detailBulk'];
  for (var i = 0; i < ids.length; i++) { var el = document.getElementById(ids[i]); if (el) el.value = ''; }
  var h = document.getElementById('bulkHint'); if (h) h.textContent = '';
  OV_SEARCH = { agent: { text: '', active: false, hits: [] }, account: { text: '', active: false, hits: [] }, focus: { text: '', active: false, hits: [] } };
  ovPopOpen = { agent: false, account: false, focus: false };
  refreshAllMultiSel();
  renderDetailTable();
  showToast('已重置全部筛选条件，表格已恢复全部数据', 'success');
}
function qcDetailFilterSig(fG, fA, fAg, fGr, fAp, fAs, fRobot, fDim, fDates, fBiz) {
  return [(fG || []).join('|'), fA.join('|'), fAg.join('|'), fGr.join('|'), (fAp || []).join('|'),
    fAs, (fRobot || []).join('|'), fDim, fDates.join('|'), fBiz || '',
    String(detailOrderExact || '')].join('~');
}

function renderDetailTable() {
  var fG = getMultiValues('group');
  var fA = getMultiValues('account');
  var fAg = getMultiValues('agent');
  var fGr = getMultiValues('grade');
  var fAp = getMultiValues('appeal');
  var fAs = document.getElementById('detailFilterAssessed') ? document.getElementById('detailFilterAssessed').value : '';
  var fRobot = getMultiValues('robot');
  var fBiz = document.getElementById('detailFilterBizFlag') ? document.getElementById('detailFilterBizFlag').value : '';
  var fDim = document.getElementById('detailFilterDim') ? document.getElementById('detailFilterDim').value : '';
  // 20261130z) 日期多选：口径写在注释里——勾选的日期只要落在记录的 date~dateEnd 区间内即命中；
  // 无勾选不筛选。多选内部「或」，与其余筛选「且」。
  var fDates = getMultiValues('date');
  var filtered = [];
  for (var i = 0; i < results.length; i++) {
    var r = results[i];
    // 20261130aa) 非考核单（是否考核=否）不显示、不质检：直接在明细渲染层剔除。
    // 数据本体保留在 results/rawData/云端（不物理删除，避免不可逆、保留追溯与申诉能力）；
    // AI 判分入口（R23）本就跳过非考核单，这里只补齐「明细表不显示」这一环。
    // 概览卡片基于同一 filtered，故「考核/不考核」里的不考核自然归零。
    if (!isAssessedResult(r)) continue;
    if (!multiMatches(getGroupByAgent(r.agent) || '', 'group')) continue;
    if (!multiMatches(r.account || '', 'account')) continue;
    if (!multiMatches(r.agent || '', 'agent')) continue;
    if (!multiMatches((isReferenceCaseResult(r) ? '参考案例' : r.grade) || '', 'grade')) continue;
    if (fDates.length) {
      var ds = String(r.date || '').slice(0, 10);
      var de = String(r.dateEnd || ds).slice(0, 10) || ds;
      var hit = false;
      for (var di2 = 0; di2 < fDates.length; di2++) {
        var pick = fDates[di2];
        if (ds && de && pick >= ds && pick <= de) { hit = true; break; }
      }
      if (!hit) continue;
    }
    if (!bulkMatches(r)) continue;
    if (!multiMatches(getAppealStatus(r) || '', 'appeal')) continue;
    if (fRobot.length) {
      var _rb = qcRecordHasRobotReply(r) ? 'yes' : 'no';
      if (fRobot.indexOf(_rb) < 0) continue;
    }
    // 20261229a) 有AZ/中差评标识筛选：口径（只写注释，界面不显示）——
    // 有标识 = rcBizType(r) !== '邮件'（即 AZ 或 中差评），与明细「类型」列徽章一致；无标识 = 仅邮件
    if (fBiz === 'has' && rcBizType(r) === '邮件') continue;
    if (fBiz === 'none' && rcBizType(r) !== '邮件') continue;
    if (fAs && (sessionParticipation(r).assessed ? '是' : '否') !== fAs) continue;
    if (fDim && !(r.scores[fDim] >= 0 && r.details[fDim] && r.details[fDim].grade === '不达标')) continue;
    if (detailOrderExact && r.order !== detailOrderExact) continue;
    filtered.push(r);
  }
  // 分批渲染：筛选条件变化则回到第一页；概览/角标仍用全量 filtered（见函数末尾）
  var _sig = qcDetailFilterSig(fG, fA, fAg, fGr, fAp, fAs, fRobot, fDim, fDates, fBiz);
  if (_sig !== QC_DETAIL_SIG) { QC_DETAIL_SIG = _sig; QC_DETAIL_PAGE_NO = 1; }
  QC_DETAIL_PAGES = Math.max(1, Math.ceil(filtered.length / QC_DETAIL_PAGE));
  if (QC_DETAIL_PAGE_NO > QC_DETAIL_PAGES) QC_DETAIL_PAGE_NO = QC_DETAIL_PAGES;
  var _start = (QC_DETAIL_PAGE_NO - 1) * QC_DETAIL_PAGE;
  var _pageRows = filtered.slice(_start, _start + QC_DETAIL_PAGE);
  // 列顺序：序号|类型|组别|日期|账号|ODR|客服|平台单号|订单金额 ‖ [维度] ‖ 总分|等级 ‖ 申诉状态|操作 ‖ 去信数|占比|是否考核
  // 【20261123d·需求1】分组竖线改用语义 class（cell-group-end / cell-group-start），
  // 不再用 nth-child(8)：上一版新增「类型」列后所有索引后移一位，竖线落到「平台单号」右侧，
  // 把「平台单号 + 订单金额」这对关联信息割裂。现在竖线固定画在「订单金额」右侧、
  // 也就是订单金额与第一个评分维度（语言语法表达）之间。
  var DIM_END = DIM_NAMES.length;
  var html = '<thead><tr><th>序号</th><th class="cell-center">类型</th><th>组别</th><th>日期</th><th>账号</th><th class="cell-center" title="FBM 订单缺陷率（对应上传列「FBM订单缺陷率」）">ODR</th><th>客服</th><th>平台单号</th><th class="cell-group-end" title="订单金额（对应上传列「订单金额」，上传数据原值）；与平台单号同属基础信息分组">订单金额</th>';
  for (var d = 0; d < DIM_NAMES.length; d++) html += '<th class="' + (d === 0 ? 'cell-group-start' : '') + '">' + DIM_NAMES[d] + '</th>';
  html += '<th class="cell-group-end">总分</th><th>等级</th>'
       + '<th class="cell-group-start">申诉状态</th><th class="cell-group-end">操作</th>'
       + '<th class="cell-group-start" title="本单里「客服」字段那位发出的信封数（按回邮署名归属）">去信数</th>'
       + '<th title="该客服去信 ÷ 本单全部客服去信（同一顾客可能被多位客服服务过）">占比</th>'
       + '<th title="占比 ≥ 50% 参与考核，只有「是」的单计入数据看板">是否考核</th></tr></thead><tbody>';
  var sendStat = buildSendStat(); // 只用于单元格 tooltip（该客服跨单累计）
  if (filtered.length === 0) {
    html += '<tr><td colspan="' + (9 + DIM_NAMES.length + 7) + '" style="padding:40px;text-align:center;color:var(--gray-400);">暂无数据</td></tr>';
  } else {
    for (var j = 0; j < _pageRows.length; j++) {
      var r = _pageRows[j];
      var _odr = qcFmtOdr(rcOdr(r)), _amt = rcOrderAmount(r);
      var _bt = rcBizType(r);
      var _isMailType = (_bt === '邮件');
      var _btCls = _bt === 'AZ' ? 'biz-az' : (_bt === '中差评' ? 'biz-neg' : 'biz-mail');
      html += '<tr><td>' + (_start + j + 1) + '</td>'
            + '<td class="cell-center"><span class="biz-badge ' + _btCls + '">' + escHtml(_bt) + '</span></td>'
            + '<td>' + escHtml(getGroupByAgent(r.agent)) + '</td><td class="cell-nowrap">' + escHtml(qcDateRangeText(r)) + '</td>'
            + '<td class="cell-nowrap">' + escHtml(r.account) + '</td>'
            + '<td class="cell-center">' + (_odr !== '' ? escHtml(_odr) : '-') + '</td>'
            + '<td class="cell-nowrap">' + escHtml(canonicalAgentName(r.agent)) + '</td>'
            + '<td class="cell-nowrap">' + escHtml(r.order) + '</td>'
            + '<td class="cell-amt cell-group-end" title="' + escHtml(_amt !== '' ? _amt : '') + '">' + (_amt !== '' ? escHtml(_amt) : '-') + '</td>';
      for (var d2 = 0; d2 < DIM_NAMES.length; d2++) {
        var score = r.scores[DIM_NAMES[d2]];
        var _dimCls = d2 === 0 ? ' cell-group-start' : '';
        if (score === -1) html += '<td class="' + _dimCls + '"><span class="score-badge score-na">-</span></td>';
        else if (DIM_NAMES[d2] === '平台禁忌' && score === 0 && r.redlineViolation) html += '<td class="' + _dimCls + '"><span class="score-badge score-fail">违规</span></td>';
        else {
          var det = r.details[DIM_NAMES[d2]];
          var gr = det ? det.grade : '';
          var cls = gr === '优秀' ? 'score-excellent' : (gr === '达标' ? 'score-pass' : 'score-fail');
          html += '<td class="' + _dimCls + '"><span class="score-badge ' + cls + '">' + score + '</span></td>';
        }
      }
      if (r.aiPending || r.grade === QC_AI_PENDING_GRADE) { html += '<td class="cell-group-end"><span class="score-badge score-na">-</span></td><td><span class="score-badge score-na">待AI判分</span></td>'; }
      else if (r.totalScore === -1) { html += '<td class="cell-group-end"><span class="score-badge score-na">-</span></td><td><span class="score-badge score-na">无法质检</span></td>'; }
      else if (isReferenceCaseResult(r)) { html += '<td class="cell-group-end"><span class="score-badge score-na">-</span></td><td><span class="score-badge score-na">参考案例</span></td>'; }
      else {
        var tc = r.grade === '优秀' ? 'score-excellent' : (r.grade === '达标' ? 'score-pass' : 'score-fail');
        // 【R28】本次重判批次的单加醒目角标，让新判定与旧判定一眼可区分
        var _batchTag = qcRebatchBadgeHtml(r);
        html += '<td class="cell-group-end"><span class="score-badge ' + tc + '">' + r.totalScore + '</span></td><td><span class="score-badge ' + tc + '">' + r.grade + '</span>' + _batchTag + '</td>';
      }
      var appealStatus = getAppealStatus(r);
      html += '<td class="cell-group-start">' + appealStatusBadge(appealStatus) + '</td><td class="cell-group-end"><span class="clickable" onclick="showDetail(' + r._index + ')">查看详情</span></td>';
      var _os = orderSendStat(r);
      var _part = sessionParticipation(r);
      var _agentTotal = sendStat.byAgent[canonicalAgentName(r.agent) || '（未填写客服）'] || 0;
      // 【20261123d·需求3】AZ / 中差评不统计去信占比；但只要导入成功就计入该客服考核
      if (_isMailType) {
        html += '<td class="cell-group-start" title="本单：该客服 ' + _os.count + ' 封 / 客服合计 ' + _part.total + ' 封；该客服名下全部质检单累计 ' + _agentTotal + ' 封">' + _os.count + '</td><td>' + _os.pct + '</td>'
              + '<td><span class="score-badge ' + (_part.assessed ? 'score-pass' : 'score-na') + '">' + (_part.assessed ? '是' : '否') + '</span></td></tr>';
      } else {
        html += '<td class="cell-group-start" title="' + _bt + ' 类型不统计去信数（无客服回邮会话）">-</td><td title="' + _bt + ' 类型不统计去信占比">-</td>'
              + '<td><span class="score-badge score-pass" title="' + _bt + ' 类型导入成功即计入该客服考核">是</span></td></tr>';
      }
    }
  }
  html += '</tbody>';
  document.getElementById('detailTable').innerHTML = html;
  var badge = document.getElementById('detailBadge');
  if (badge) badge.textContent = filtered.length;
  // 【20261209b】顶部条数随重判 / 删除 / 云端同步刷新，避免只有首次加载时才是考核口径。
  try { var _dcEl = document.getElementById('dataCount'); if (_dcEl) _dcEl.textContent = qcAssessedCount(); } catch (e) {}
  // 分批渲染：底部条显示进度；全量数字仍在角标与概览（filtered）
  var moreBar = document.getElementById('detailMoreBar');
  var moreInfo = document.getElementById('detailMoreInfo');
  if (moreBar) {
    if (QC_DETAIL_PAGES > 1) {
      moreBar.style.display = 'block';
      if (moreInfo) moreInfo.textContent = '第 ' + QC_DETAIL_PAGE_NO + ' / ' + QC_DETAIL_PAGES + ' 页 · 共 ' + filtered.length + ' 条';
    } else {
      moreBar.style.display = 'none';
    }
  }
  renderDetailOverview(filtered);
  qcDashSyncCheck();
  try { if (typeof qcRefreshAppealBadges === "function") qcRefreshAppealBadges(); } catch (e) {}
}

// ---------- 按需懒加载 xlsx / chart ----------
var _qcLibPromises = {};
function qcLoadScriptOnce(src) {
  if (!_qcLibPromises[src]) {
    _qcLibPromises[src] = new Promise(function(resolve, reject) {
      var s = document.createElement('script');
      s.src = src;
      s.onload = function() { resolve(); };
      s.onerror = function() { delete _qcLibPromises[src]; reject(new Error('lib load fail: ' + src)); };
      document.head.appendChild(s);
    });
  }
  return _qcLibPromises[src];
}
function qcEnsureXlsx() {
  if (typeof XLSX !== 'undefined') { HAS_XLSX = true; return Promise.resolve(); }
  return qcLoadScriptOnce('libs/xlsx.full.min.js').then(function() {
    HAS_XLSX = (typeof XLSX !== 'undefined'); window._XLSX_FAIL = !HAS_XLSX;
  });
}
function qcEnsureChart() {
  if (typeof Chart !== 'undefined') { HAS_CHART = true; return Promise.resolve(); }
  return qcLoadScriptOnce('libs/chart.umd.min.js')
    .then(function() { return qcLoadScriptOnce('libs/chartjs-plugin-datalabels.min.js'); })
    .then(function() { HAS_CHART = (typeof Chart !== 'undefined'); window._CHART_FAIL = !HAS_CHART; });
}
function _qcNoChartMsg() {
  var cs = document.querySelectorAll('.chart-container');
  for (var c = 0; c < cs.length; c++) cs[c].innerHTML = '<div style="text-align:center;padding:40px;color:var(--gray-400);">图表库加载失败，请刷新页面</div>';
}
(function () {
  var _orig = processFile;
  processFile = function (file) {
    var n = String(file && file.name || '').toLowerCase();
    if (n.indexOf('.xlsx') >= 0 || n.indexOf('.xls') >= 0) {
      qcEnsureXlsx().then(function () {
        if (!HAS_XLSX) { showToast('Excel库加载失败，请刷新页面重试或使用CSV格式', 'error'); return; }
        _orig(file);
      }).catch(function () { showToast('Excel库加载失败，请检查网络后重试', 'error'); });
    } else _orig(file);
  };
  _orig = handleOrgFileSelect;
  handleOrgFileSelect = function (event) {
    var f = event && event.target && event.target.files && event.target.files[0];
    var n = String(f && f.name || '').toLowerCase();
    if (n.indexOf('.xlsx') >= 0 || n.indexOf('.xls') >= 0) {
      qcEnsureXlsx().then(function () {
        if (!HAS_XLSX) { showToast('Excel库加载失败', 'error'); return; }
        _orig(event);
      }).catch(function () { showToast('Excel库加载失败，请检查网络后重试', 'error'); });
    } else _orig(event);
  };
  _orig = exportExcel;
  exportExcel = function (rows, filename) {
    qcEnsureXlsx().then(function () {
      if (!HAS_XLSX) { exportCSV(rows, filename); return; }
      _orig(rows, filename);
    }).catch(function () { exportCSV(rows, filename); });
  };
  _orig = rebuildSensitiveWords;
  rebuildSensitiveWords = function () {
    // 仅当知识库确实存在 Excel 型敏感词文件时才拉 xlsx，避免首屏无谓下载
    var needXlsx = false;
    for (var i = 0; i < KNOWLEDGE_BASE.length; i++) {
      var k = KNOWLEDGE_BASE[i];
      if (!k || k.sourceType !== 'file' || !k.fileCloudPath) continue;
      if (knowledgeBizOf(k) !== '邮件') continue;
      var dims = getKnowledgeDimensions(k);
      if (!dims || dims.indexOf('平台禁忌') < 0) continue;
      var ft = String(k.fileType || '') + ' ' + String(k.fileName || '');
      if (/sheet|excel|csv|xlsx|xls/i.test(ft)) { needXlsx = true; break; }
    }
    if (!needXlsx) return Promise.resolve(false);
    return qcEnsureXlsx().then(function () { return _orig(); }).catch(function () { return false; });
  };
  _orig = renderCharts;
  renderCharts = function (data, dimension) {
    qcEnsureChart().then(function () {
      if (!HAS_CHART) { _qcNoChartMsg(); return; }
      _orig(data, dimension);
    }).catch(function () { _qcNoChartMsg(); });
  };
})();
