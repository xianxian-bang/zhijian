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
