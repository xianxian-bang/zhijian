/* app20261217a 覆盖补丁：修复日期下拉出现无数据日期的错乱。加载位置：app20261210a.js 之后。口径：日期筛选项只从考核单收集，与 renderDetailTable 的 isAssessedResult 准入一致，非考核单/空占位单的日期不再混进下拉。只重定义 multiOptions / populateFilters，其余沿用主脚本。 */
function multiOptions(key){
var sel=document.getElementById(MULTI_META[key].sel);if(!sel)return[];
var out=[];for(var i=0;i<sel.options.length;i++)if(sel.options[i].value)out.push(sel.options[i].value);
if(!out.length&&typeof results!=='undefined'&&results.length){
var field=(key==='date')?'date':key;var seen={},vals=[];
for(var j=0;j<results.length;j++){
if(key==='date'&&!isAssessedResult(results[j]))continue;
var v=results[j][field];if(v&&!seen[v]){seen[v]=1;vals.push(String(v));}
}
vals.sort();
for(var k=0;k<vals.length;k++){var opt=document.createElement('option');opt.value=vals[k];sel.appendChild(opt);out.push(vals[k]);}
}
return out;
}
function populateFilters(){
var accounts={},agents={},groups={},dates={};
for(var i=0;i<results.length;i++){
var r=results[i];
if(r.account)accounts[r.account]=true;
if(r.agent){agents[canonicalAgentName(r.agent)]=true;groups[dashboardGroup(r)]=true;}
if(!isAssessedResult(r))continue;
var dstr=String(r.date||'').slice(0,10);if(dstr)dates[dstr]=true;
var destr=String(r.dateEnd||'').slice(0,10);if(destr)dates[destr]=true;
}
function buildOpts(obj,allLabel){
var html='<option value="">'+allLabel+'</option>';
Object.keys(obj).sort().forEach(function(a){html+='<option value="'+escHtml(a)+'">'+escHtml(a)+'</option>';});
return html;
}
document.getElementById('detailFilterGroup').innerHTML=buildOpts(groups,'全部');
document.getElementById('detailFilterAccount').innerHTML=buildOpts(accounts,'全部');
document.getElementById('detailFilterAgent').innerHTML=buildOpts(agents,'全部');
var dateSel=document.getElementById('detailFilterDate');
if(dateSel)dateSel.innerHTML=buildOpts(dates,'全部日期');
var dimHtml='<option value="">全部</option>';
for(var di=0;di<DIM_NAMES.length;di++)dimHtml+='<option value="'+escHtml(DIM_NAMES[di])+'">'+escHtml(DIM_NAMES[di])+'</option>';
document.getElementById('detailFilterDim').innerHTML=dimHtml;
document.getElementById('detailFilterAppeal').value='';
var fRobotEl=document.getElementById('detailFilterRobot');if(fRobotEl)fRobotEl.value='';
var fAsEl=document.getElementById('detailFilterAssessed');if(fAsEl)fAsEl.value='';
document.getElementById('dashFilterGroup').innerHTML=buildOpts(groups,'全部组别');
document.getElementById('dashFilterAccount').innerHTML=buildOpts(accounts,'全部账号');
document.getElementById('dashFilterAgent').innerHTML=buildOpts(agents,'全部客服');
refreshAllMultiSel();
}


/* ===== 20261224 总分决定等级（覆盖补丁，加载位置：app20261210a.js 之后）=====
 * 口径（只写注释、界面不显示）：等级严格由 totalScore 派生（≥86 优秀 / 80-85 达标 / ≤79 不达标），
 * 不再由 AI 的 V2.0 结论等级决定，保证「分高等级就高」，杜绝低分达标、高分不达标的倒挂。
 * 同时把详情徽章、issues 判定字样、新判分/申诉落库结果全部对齐到总分派生等级。
 * 实现方式：包装既有函数，不改动主脚本逻辑，红线/参考案例/无法质检/申诉人工终裁保持原样。
 */
(function () {
  function gradeByTotal(r) {
    if (!r || typeof r.totalScore !== 'number' || r.totalScore < 0 || r.redlineViolation) return null;
    if (r.grade === '参考案例' || r.grade === '无法质检') return null;
    return determineGrade(r.totalScore);
  }
  function syncIssuesGrade(r, g) {
    if (!r || !Array.isArray(r.issues)) return;
    for (var i = 0; i < r.issues.length; i++) {
      var s = r.issues[i];
      if (typeof s !== 'string') continue;
      var ns = s.replace(/【AI 判定】(优秀|达标|不达标)（总分 (\d+)(?: 仅同档排序)?）/,
        function (_m, _g0, _t0) { return '【AI 判定】' + g + '（总分 ' + _t0 + ' 分）'; });
      if (ns !== s) r.issues[i] = ns;
    }
  }
  // 0) 总分决定等级后，不再按旧结论档夹分（否则会把「结论达标但总分67」的单夹到82，篡改分数）
  if (typeof qcClampScoresToGrade === 'function') qcClampScoresToGrade = function () { return false; };
  // 1) 数据加载/写回时的等级对齐：原 qcRealignData 之后，按总分重定级并同步 issues 字样
  if (typeof qcRealignData === 'function') {
    var _origRealign = qcRealignData;
    qcRealignData = function (data) {
      var out = _origRealign.apply(this, arguments);
      if (out && Array.isArray(out.results)) {
        for (var i = 0; i < out.results.length; i++) {
          var rr = out.results[i], g = gradeByTotal(rr);
          if (g) { rr.grade = g; syncIssuesGrade(rr, g); }
        }
      }
      return out;
    };
  }
  // 2) 详情弹窗总分徽章 / 「为什么判」标题：按总分派生
  if (typeof qcConcludedGrade === 'function') {
    qcConcludedGrade = function (r) {
      if (!r) return '';
      if (r.redlineViolation || Number(r.totalScore) === 0) return r.grade === '不达标' ? '不达标' : (r.grade || '不达标');
      if (r.totalScore === -1 || r.totalScore === -2 || r.grade === '参考案例' || r.grade === '无法质检') return r.grade || '';
      return determineGrade(Number(r.totalScore));
    };
  }
  // 3) 新判分落库：包装 AI 判分构造函数，按总分重定级并同步 issues / aiV2grade
  if (typeof qcAiBuildResultFromContent === 'function') {
    var _origBuild = qcAiBuildResultFromContent;
    qcAiBuildResultFromContent = function (_r, content, modelLabel) {
      var res = _origBuild.apply(this, arguments);
      if (res) {
        var g = gradeByTotal(res);
        if (g) { res.grade = g; res.aiV2grade = g; syncIssuesGrade(res, g); }
      }
      return res;
    };
  }
  // 4) 申诉采用 AI 建议分落库：同样按总分重定级
  if (typeof applyAiAdopt === 'function') {
    var _origAdopt = applyAiAdopt;
    applyAiAdopt = function (result, aiAdopt) {
      var res = _origAdopt.apply(this, arguments);
      var g = gradeByTotal(result);
      if (g) { result.grade = g; syncIssuesGrade(result, g); }
      return res;
    };
  }
})();


/* ===== 20261231a 审核/审批弹窗补丁加载器：内联脚本执行完后再覆盖 ===== */
(function(){
  function _apply(){
/* ===== 20261231a 审核 / 审批弹窗：不隐藏客服勾选的申诉模块 + 管理员可增删勾选 =====
 * 加载位置：app20261210a.js、app20261217a.js 之后。
 * 口径（只写注释、界面不显示）：
 *   1) 点「同意」弹窗列出客服提交申诉时勾选的模块（标注「客服勾选」，默认选中），
 *      并附上本单其余不达标模块供管理员增选；
 *   2) 管理员可取消客服勾选的模块、也可加勾漏选的不达标模块；
 *   3) 确认后按管理员最终勾选集合写入 r.appeal.modules 再调分——即只把最终勾选的
 *      模块改到达标分，取消的模块维持原扣分，加勾的模块一并调到达标分；
 *   4) 拒绝申诉不改分，仍沿用主脚本逻辑。
 * 实现：重建 qcDetailAppealApproveAsk，包装 qcDetailAppealDecide 接收最终勾选集合，
 *       其余（知识库同步、审计、云端保存、看板同步）全部沿用主脚本。
 */
(function () {
  function dimStandardScore(dim) {
    try { return Number(getStandardScore(dim, '达标')); } catch (e) { return NaN; }
  }
  // 客服提交申诉时勾选的模块文本（全部展示，不隐藏）
  function custAppealModulesText(r) {
    var a = (r && r.appeal) || {};
    var mods = (Array.isArray(a.modules) && a.modules.length) ? a.modules : [];
    return mods.length ? mods.join('、') : '未记录';
  }
  function custModulesBannerHtml(r) {
    return '<div style="padding:7px 10px;margin-bottom:10px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:6px;font-size:12px;color:#1e3a8a;">'
      + '<b>客服勾选申诉的模块：</b>' + escHtml(custAppealModulesText(r)) + '</div>';
  }
  // 弹窗候选模块 = 客服勾选的模块（置顶） + 本单其余不达标模块（供管理员增选）
  function appealApproveCandidateModules(r) {
    var cust = (r.appeal && Array.isArray(r.appeal.modules)) ? r.appeal.modules.slice() : getAppealModules(r);
    var out = cust.slice();
    var all = getAppealModules(r);
    for (var i = 0; i < all.length; i++) {
      var dim = all[i];
      if (out.indexOf(dim) >= 0) continue;
      var det = (r.details && r.details[dim]) || {};
      var sc = r.scores ? r.scores[dim] : undefined;
      var std = dimStandardScore(dim);
      var isFail = det.grade === '不达标'
        || (typeof sc === 'number' && sc >= 0 && !isNaN(std) && sc < std);
      if (isFail) out.push(dim);
    }
    return out;
  }

  // 包装原审核落库函数：同意时先把管理员最终勾选写入 r.appeal.modules，再走原逻辑
  // 注意 index.html 末尾内联脚本把第 4 参数用作 customReason，故最终勾选放在第 5 参数，前 4 个原样透传
  if (typeof qcDetailAppealDecide === 'function') {
    var _origDecide = qcDetailAppealDecide;
    qcDetailAppealDecide = function (index, action, syncKb, customReason, finalModules) {
      if (action === 'approve' && Array.isArray(finalModules) && finalModules.length) {
        var r = results[index];
        if (r) {
          normalizeResultAppeal(r);
          r.appeal.modules = finalModules.slice();
          r.appeal.moduleDecisions = {};
        }
      }
      return _origDecide.call(this, index, action, syncKb, customReason);
    };
  }

  qcDetailAppealApproveAsk = function (index) {
    if (!AUTH || AUTH.role !== 'admin') { showToast('只有管理员可以同意或拒绝申诉', 'error'); return; }
    var r = results[index];
    if (!r) return;
    normalizeResultAppeal(r);
    if (r.appeal.status !== '待审核') { showToast('只有「待审核」状态可以处理', 'error'); return; }
    var cust = (r.appeal.modules && r.appeal.modules.length) ? r.appeal.modules : getAppealModules(r);
    var cands = appealApproveCandidateModules(r);
    var old = document.getElementById('qcAppealApproveDialog');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var dlg = document.createElement('div');
    dlg.id = 'qcAppealApproveDialog';
    dlg.style.cssText = 'display:none;position:fixed;inset:0;z-index:1500;background:rgba(0,0,0,.35);align-items:center;justify-content:center;';
    var listHtml = '';
    for (var i = 0; i < cands.length; i++) {
      var dim = cands[i];
      var isCust = cust.indexOf(dim) >= 0;
      var det = (r.details && r.details[dim]) || {};
      var cur = r.scores ? r.scores[dim] : undefined;
      var curVal = (cur === undefined || cur === null || Number(cur) < 0 || isNaN(Number(cur))) ? '-' : Number(cur);
      var max = getDimMax(dim) || 0;
      listHtml += '<label style="display:flex;align-items:center;gap:8px;padding:7px 9px;border:1px solid #e2e8f0;border-radius:6px;background:#f8fafc;cursor:pointer;font-size:12px;color:#334155;">'
        + '<input type="checkbox" name="qcAppealApproveModule" value="' + escHtml(dim) + '"' + (isCust ? ' checked' : '') + '>'
        + '<b>' + escHtml(dim) + '</b>'
        + (isCust ? '<span style="font-size:10px;color:#1d4ed8;background:#eff6ff;border:1px solid #bfdbfe;border-radius:4px;padding:1px 5px;">客服勾选</span>' : '<span style="font-size:10px;color:#64748b;background:#f1f5f9;border:1px solid #e2e8f0;border-radius:4px;padding:1px 5px;">管理员加选</span>')
        + '<span style="margin-left:auto;color:#64748b;">' + curVal + ' / ' + max + ' 分 · ' + escHtml(det.grade || '-') + '</span>'
        + '</label>';
    }
    dlg.innerHTML = '<div style="background:#fff;border-radius:10px;padding:20px 22px;width:470px;max-width:92vw;max-height:86vh;overflow:auto;box-shadow:0 16px 48px rgba(0,0,0,.25);font-size:13px;color:#334155;">'
      + '<div style="font-size:15px;font-weight:700;color:#1e293b;margin-bottom:8px;">同意申诉</div>'
      + custModulesBannerHtml(r)
      + '<div style="font-size:12px;color:#64748b;line-height:1.6;margin-bottom:10px;">客服勾选的申诉模块已默认选中，可增删；确认后仅将勾选模块改为「达标」，总分同步重算。</div>'
      + '<div id="qcAppealApproveModuleList" style="display:flex;flex-direction:column;gap:6px;margin-bottom:12px;">' + (listHtml || '<div style="color:#94a3b8;font-size:12px;">暂无可调整模块</div>') + '</div>'
      + '<label style="display:flex;align-items:center;gap:7px;margin-bottom:16px;cursor:pointer;"><input type="checkbox" id="qcAppealSyncKb" checked> 同时同步到质检知识库</label>'
      + '<div style="display:flex;justify-content:flex-end;gap:8px;">'
      + '<button class="btn btn-outline btn-sm" onclick="document.getElementById(\'qcAppealApproveDialog\').style.display=\'none\'">取消</button>'
      + '<button class="btn btn-success btn-sm" id="qcAppealApproveOk">确认同意</button></div></div>';
    document.body.appendChild(dlg);
    var ok = document.getElementById('qcAppealApproveOk');
    ok.onclick = function () {
      var finalModules = getCheckedValues('qcAppealApproveModuleList', 'qcAppealApproveModule');
      if (!finalModules.length) { showToast('请至少选择一个要改为达标的模块', 'error'); return; }
      var syncKb = !!(document.getElementById('qcAppealSyncKb') && document.getElementById('qcAppealSyncKb').checked);
      dlg.style.display = 'none';
      qcDetailAppealDecide(index, 'approve', syncKb, undefined, finalModules);
    };
    dlg.style.display = 'flex';
  };

  // 审核入口（appealModal 的组长复核打分面板）：列出客服勾选的申诉模块并标注，不隐藏
  if (typeof renderAppealReviewModules === 'function') {
    var _origRenderReview = renderAppealReviewModules;
    renderAppealReviewModules = function (result) {
      _origRenderReview.apply(this, arguments);
      var box = document.getElementById('appealReviewModuleList');
      if (!box || !result) return;
      var cust = (result.appeal && Array.isArray(result.appeal.modules)) ? result.appeal.modules : [];
      var banner = custModulesBannerHtml(result);
      // 给每个审核模块标注是否客服勾选
      var nodes = box.querySelectorAll('.appeal-module-head');
      for (var ni = 0; ni < nodes.length; ni++) {
        var label = nodes[ni];
        var cb = label.querySelector('input[type="checkbox"]');
        var dim = cb ? cb.value : '';
        if (cust.indexOf(dim) >= 0 && !label.querySelector('.zc-cust-tag')) {
          var tag = document.createElement('span');
          tag.className = 'zc-cust-tag';
          tag.style.cssText = 'font-size:10px;color:#1d4ed8;background:#eff6ff;border:1px solid #bfdbfe;border-radius:4px;padding:1px 5px;margin-left:6px;';
          tag.textContent = '客服勾选';
          var b = label.querySelector('b');
          if (b && b.parentNode) b.parentNode.insertBefore(tag, b.nextSibling);
          else label.appendChild(tag);
        }
      }
      box.insertAdjacentHTML('afterbegin', banner);
    };
  }
  // 审核面板文案：去掉「达标模块默认隐藏」，明确客服勾选模块全部列出
  var _reviewLabel = document.querySelector('#appealReviewPanel label');
  if (_reviewLabel && _reviewLabel.textContent.indexOf('达标模块默认隐藏') >= 0) {
    _reviewLabel.textContent = '审核模块（客服勾选的申诉模块全部列出，不隐藏）';
  }

  // 拒绝申诉弹窗：也展示客服勾选的申诉模块，不隐藏
  if (typeof zcAppealRejectAsk === 'function') {
    var _origRejectAsk = zcAppealRejectAsk;
    zcAppealRejectAsk = function (index) {
      _origRejectAsk.apply(this, arguments);
      var dlg = document.getElementById('zcAppealRejectDialog');
      var r = results[index];
      if (!dlg || !r) return;
      var info = dlg.querySelector('.zc-reject-cust');
      if (!info) {
        info = document.createElement('div');
        info.className = 'zc-reject-cust';
        var ta = document.getElementById('zcAppealRejectReason');
        if (ta && ta.parentNode) ta.parentNode.insertBefore(info, ta);
      }
      if (info) info.innerHTML = custModulesBannerHtml(r);
    };
  }

  // 明细详情「申请记录」：补一行客服勾选的申诉模块，审批前即可见
  if (typeof window.qcDetailAppealRender === 'function') {
    var _origDetailRender = window.qcDetailAppealRender;
    window.qcDetailAppealRender = function (index) {
      _origDetailRender.apply(this, arguments);
      var r = results[index];
      var box = document.querySelector('#detailAppealPanel .zc-appeal-plain');
      if (!box || !r || !r.appeal || r.appeal.status === '无申诉') return;
      var row = box.querySelector('.zc-ap-custmods');
      if (!row) {
        row = document.createElement('div');
        row.className = 'zc-ap zc-ap-custmods';
        var statusRow = box.querySelector('.zc-ap-status');
        if (statusRow && statusRow.parentNode) statusRow.parentNode.insertBefore(row, statusRow.nextSibling);
        else box.appendChild(row);
      }
      row.innerHTML = '<b>客服勾选申诉的模块：</b>' + escHtml(custAppealModulesText(r));
    };
  }
})();

  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",_apply);
  else _apply();
})();
