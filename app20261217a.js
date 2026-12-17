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
