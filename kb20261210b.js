/* 20261210b 知识库摘要注入：按本单关键词命中把案例/质检知识压成一段，注入判分提示词。口径只写注释、界面不显示；仅作参考样例，不改变标准/SOP 硬性判定。内置判分与「复制本单资料」共用同一 qcAiBuildMessages，逐字一致。 */
(function () {
  var _origBuild = window.qcAiBuildMessages;
  if (typeof _origBuild !== 'function') return;
  function digest(text, biz) {
    var KB = (typeof KNOWLEDGE_BASE !== 'undefined' && KNOWLEDGE_BASE) ? KNOWLEDGE_BASE : [];
    if (!KB.length) return '';
    var hay = String(text || '');
    var bt = (typeof qcNormBizScope === 'function') ? qcNormBizScope(biz || '邮件') : '邮件';
    var hit = [], rest = [];
    for (var i = 0; i < KB.length; i++) {
      var k = KB[i];
      if (!k || k.sopDoc || k.kind === 'reference-case') continue;
      if ((typeof knowledgeBizOf === 'function') && knowledgeBizOf(k) !== bt) continue;
      var m = (typeof knowledgeItemMatch === 'function') ? knowledgeItemMatch(hay, k) : null;
      var label = (k.type === 'case-bad' || k.kind === 'missed') ? '不好案例' : (k.type === 'case-good' ? '好案例' : '质检知识');
      var dim = (typeof getKnowledgeDimensions === 'function') ? getKnowledgeDimensions(k).join('/') : (k.dimension || '综合');
      var body = String(k.content || '').replace(/\s+/g, ' ').slice(0, 120);
      var line = '- [' + label + '｜' + (dim || '综合') + '] ' + String(k.title || '') + '：' + body;
      (m ? hit : rest).push(line);
    }
    var out = hit.concat(rest), BUDGET = 3600, total = 0, lines = [];
    for (var j = 0; j < out.length && total < BUDGET; j++) {
      var len = out[j].length + 1;
      if (total + len > BUDGET) break;
      lines.push(out[j]); total += len;
    }
    return lines.length ? lines.join('\n') : '';
  }
  window.qcAiKnowledgeDigest = digest;
  window.qcAiBuildMessages = function (ctx) {
    var msgs = _origBuild(ctx) || [];
    var text = digest(String(ctx.reply || '') + '\n' + String(ctx.customer || ''), ctx.biz);
    if (!text) return msgs;
    var parts = [];
    for (var p = 0; p < text.length; p += 4000) parts.push({ role: 'user', content: '【知识库相关案例与质检知识（参考样例，不改变标准/SOP硬性判定）】\n' + text.slice(p, p + 4000) });
    var at = msgs.length;
    for (var i = 0; i < msgs.length; i++) if (String(msgs[i].content || '').indexOf('【客服回邮原文') >= 0) { at = i; break; }
    return msgs.slice(0, at).concat(parts, msgs.slice(at));
  };
})();
