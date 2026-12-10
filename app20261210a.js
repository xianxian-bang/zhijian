// 【20261208 一键清缓存】URL 带 ?fresh=1 时，清掉本看板所有 localStorage 缓存并去掉该参数，
// 强制重新从云端拉取最新数据。用于解决「旧标签缓存了中间状态、显示条数与云端不符」的问题。
// 必须在任何缓存读取之前执行，因此放在文件最顶部。
(function(){
  var CACHE_KEYS = ['qc_main_updated_at_v1','qc_dashboard_cache_v2','qc_dashboard_cache_hash_v2',
                    'qc_last_write_hash_v1'];
  function clearQC(){ CACHE_KEYS.forEach(function(k){ try{ localStorage.removeItem(k); }catch(e){} }); }
  try {
    var u = new URL(window.location.href);
    if (u.searchParams.get('fresh') === '1') {
      clearQC();
      u.searchParams.delete('fresh');
      try { history.replaceState(null, '', u.pathname + u.search + u.hash); } catch(e) {}
    }
  } catch(e) {}
  // 【20261208e·一次性缓存迁移】旧标签里存着「17 条考核」的中间判定，启动探针只看 updated_at
  // 会误判「缓存=云端」而跳过全量下载，导致刷新后永远是旧数据（与本机的 178 对不上）。
  // 首次打开本版本自动清一次旧缓存 → 强制对齐云端最新（178）；之后标记落位，正常用缓存。
  try {
    if (localStorage.getItem('qc_cache_schema_20261208e') !== '1') {
      clearQC();
      localStorage.setItem('qc_cache_schema_20261208e', '1');
    }
  } catch(e) {}
})();

// ============================================================
// 质检标准数据 (严格参照 888csv.csv)
// ============================================================
var DEFAULT_STANDARDS = [
  { category: "专业技能（70分）", items: [
    { name: "语言语法表达", maxScore: 5, levels: [
      { grade: "达标", score: 5, detail: "1、架构完整准确，使用礼貌用语，无明显或轻微拼写、语法、发音、语速、格式问题，但不影响整体美观或者客户理解；\n2、针对小语种站点，看具体站点使用对应语种+英语双语，如德国站点使用德语+英语；若客户表示看不懂英文，则使用客户语种翻译回复；\n3、若客户表示可以使用英文回复，则可以使用英文回复；", example: "" },
      { grade: "不达标", score: 0, detail: "1、回复内容过于简单，只用几个单词回复客户，缺乏完整的句子；\n2、拼写错误达3次及以上；累积3次及以上出现明显格式问题；\n3、未根据客户首次咨询语种回复，直接使用英文回复；\n4、沟通过程中，没有按照客户要求切换其他语种回复；\n5、违反平台回复语种要求，使用规定以外的语种回复；", example: "例：平台要求商家用德语回复客户，但是客服在回复信息时忘记翻译，直接发送了英文回复；" }
    ]},
    { name: "方案合理性", maxScore: 40, levels: [
      { grade: "优秀", score: 40, detail: "1、方案信息完全正确，能高效处理客户问题，且能站在客户的角度主动探寻客户的需求，积极帮助客户提供合理且具实际操作性的方案，同时，能够预判潜在风险，主动为客户提供特别的提醒和解释；或者能提供一些新颖话术或超预期且客户接受的方案，值得被推广和学习；\n2、客服主动采取措施避免问题再次发生或者挽回公司损失", example: "例1：如某产品包装易导致破损，主动联系开发确认问题，并推进批量问题解决，避免所有listing售卖的该产品产生更多报损造成公司损失" },
      { grade: "达标", score: 32, detail: "能遵循SOP，方案信息流程完全正确；或者SOP之外的场景也能提供合理的解决方案（基于实际情况提供方案）", example: "" },
      { grade: "不达标", score: 15, detail: "1、违背协商方案总原则，如没有走排错流程直接提供方案；\n2、没有基于实际情况提供更合理方案，导致客户不满，或者造成公司更大损失；\n3、在明确知道协同方的方案不合理的情况下依旧提供给客户；\n4、在不了解某个知识点或某个产品的情况下直接提供方案，导致客户不满，或造成直接or间接损失；", example: "例1：客户反馈未收到货，仍在货期，持续沟通2次请客户继续等待，客户表示不愿意，并2次要求退款，第三次沟通仍继续让客户等待，无进一步方案提供，并且未结合客户实际诉求，可能导致客户给差评" }
    ]},
    { name: "流程&操作完整性", maxScore: 25, levels: [
      { grade: "达标", score: 25, detail: "1、遵循业务SOP，流程操作无缺失或错误（具体表现在：\n①在回邮数据中，出现客服答应顾客退款并办理了退款/答应顾客尽快退款/答应顾客已退款，但在是否有退款登记中，显示“有申请退款”。\n②在回邮数据中，客服承认“描述不符”/“页面误导”/“listing问题”；或者顾客反馈“产品存在质量问题”/“收到产品不同相关内容”/“描述不符并已确认是我们描述不符，而不是顾客自己买错”在是否有问题反馈中，显示“有问题反馈”；\n\n2、针对待主动跟进事项，做到及时跟进处理（具体表现为：让顾客等待后，再次发送了一封邮件，确认退款除外），无遗漏缺失。", example: "" },
      { grade: "不达标", score: 10, detail: "1、未遵守业务SOP流程，遗漏跟进（具体表现为：让顾客等待后，未再次发送了一封邮件。确认退款除外）或错误操作；\n2、在与客户达成一致方案后，在回邮数据中，出现客服答应顾客退款并办理了退款/陈述句：答应顾客尽快退款（疑问句或者询问顾客尽快办理退款不算）/答应顾客已退款，在是否有退款登记中，显示空白；但相同情况下，邮件中包含“AZ”字样时，是否有退款登记中，可以显示“有申请退款”或者空白\n在回邮数据中，客服承认“描述不符”/“页面误导”/“listing问题”；或者顾客反馈“产品存在质量问题”/“收到产品不同相关内容”/“描述不符并已确认是我们描述不符，而不是顾客自己买错”在是否有问题反馈中，显示空白；\n", example: "例1：承诺买家会3天内更新回复，未主动去信；承诺3天内退款，未申请/未检查是否退款成功\n例2：回邮中已告知买家“已为您办理退款”，但“是否有退款登记”为空白，属于SOP流程操作缺失" }
    ]}
  ]},
  { category: "软技能（30分）", items: [
    { name: "服务技巧", maxScore: 15, levels: [
      { grade: "优秀", score: 15, detail: "1、立于SOP以上，灵活运用模板或服务技巧，高效处理客户问题，并且超出预期；\n2、通过自身沟通技巧，让客户接受并满意公司成本相对较低的解决方案；\n3、能快速判断客户的问题或需求，应答过程思路清晰，能针对客户理解情况灵活转换表达，使客户易于理解并迅速接收到有效信息", example: "" },
      { grade: "达标", score: 10, detail: "1、基本能理解客户意思，表达清晰，沟通顺畅，当客户问题不明显或者客户反馈的问题与提供的单号或产品信息或实际情况不相符，客服能总结客户所提的问题进行引导性提问和沟通确认，有效解决客户问题；\n2、遇到客户询问所属业务内容无关的问题、或客户对某项问题存在争议，能够妥善处理按照合格口径进行回复，让客户平稳接受并使问题消除或转移", example: "" },
      { grade: "不达标", score: 5, detail: "1、除避免错误与客户进行的身份信息等确认外，已确认的或客户已提供的信息或方案重复进行确认；\n2、当客户信息不清晰时，未灵活运用相关技巧，帮助客户查找正确的信息；\n3、客户诉求已经很清晰，客服仍重复询问客户诉求是什么", example: "1.重复索要信息；2.提供重复的方案或给回复同样的内容；3.买家提供的信息如username，有办法找到答案/单号，却还是让买家一定提供单号" }
    ]},
    { name: "服务态度", maxScore: 15, levels: [
      { grade: "优秀", score: 15, detail: "1、换位思考，耐心有礼，具备安抚、挽留和同理心，并且能有效缓解客户不满情绪，获得客户认同或感谢；\n2、能保持较好的服务态度，并且能根据客户的实际处境表达较好的同情理解或者祝福等", example: "" },
      { grade: "达标", score: 10, detail: "认真负责，态度和蔼，适当安抚；", example: "" },
      { grade: "不达标", score: 5, detail: "1、没有认真了解客户需求，重复确认既定事实；\n2、漏回复客户其他问题，如同时有3个疑问，只回答了其中2个；\n3、态度强硬恶劣，如跟客户说我们只能提供某个方案；\n4、对话中出现\"质问，反问，不耐烦，对话过程中与客户起冲突\"的情况或话术；\n5、对话中如出现不恰当的比喻；（如种族歧视，肤色等话题）", example: "例1：客户反馈收到产品运损，提供了图片，但是图片过大，邮件页加载失败，客服没有留意，建议客户提供图片or视频；例2：客户买了一款直升机模型，收到货后觉得与预期不符，想要退回，客服坚持客户自付运费退回退款，客户不满" }
    ]}
  ]},
  { category: "红线", items: [
    { name: "平台禁忌", maxScore: 0, isRedline: true, levels: [
      { grade: "不达标", score: 0, detail: "①邮件发送可编辑邮址和链接，除了物流链接以外，物流链接比如：https://t.17track.net/；\nhttps://www.yunexpress.com/；\nhttps://track.yw56.com.cn/；\n②在邮件中提到PayPal和eBay等竞争对手平台字样；\n③站内信中含有买卖双方的真实邮箱地址或者泄露任何买家个人信息；\n④利诱威胁买家改评价，关case或出现review feedback等字样；\n⑤出现表达粗暴，辱骂客户等情况", example: "" }
    ]}
  ]}
];

var DEFAULT_GRADE_RULES = [
  { grade: "优秀", minScore: 86, maxScore: 100, description: "操作方案信息等完全无误，并且能提供特别提醒，规避风险，具备较好的同理心，客户对服务表示满意，高效处理客户问题，并且超出预期" },
  { grade: "达标", minScore: 80, maxScore: 85, description: "操作方案等基本正确，仅一些轻微细节错误或者同理心不足，表达不够清晰" },
  { grade: "不达标", minScore: 0, maxScore: 79, description: "操作方案处理流程出现较大问题，或者服务态度和技巧欠缺，导致客户不满或者影响客户问题解决，或者多处轻微错误" }
];

var STANDARDS = JSON.parse(JSON.stringify(DEFAULT_STANDARDS));
var GRADE_RULES = JSON.parse(JSON.stringify(DEFAULT_GRADE_RULES));
// 质检引擎版本号：引擎判分逻辑升级时更新此值，页面加载后会自动重跑全部已上传数据（申诉记录保留）
var QC_LOGIC_VERSION = '20261119-passcap-vocab';
var DEFAULT_KNOWLEDGE_BASE = [
  { id: 'kb-good-1', type: 'case-good', kind: 'can-do', title: '主动说明退款到账时间并承诺跟进', dimension: '流程&操作完整性', keywords: ['refund', '退款', '到账', 'follow up'], content: '退款场景应说明处理步骤和预计到账时间，并主动跟进结果，这是可推广的正确做法。' },
  { id: 'kb-bad-1', type: 'case-bad', kind: 'missed', title: '只让客户继续等待，没有进一步方案', dimension: '方案合理性', keywords: ['please wait', 'just wait', '继续等待'], content: '客户已明确表达不愿等待或要求退款时，不能重复让客户等待，应结合实际诉求提供替代方案并升级处理。' },
  { id: 'kb-knowledge-1', type: 'knowledge', kind: 'can-do', title: '客户情绪不满时需要同理和安抚', dimension: '服务态度', keywords: ['angry', 'unhappy', '不满', '投诉', 'sorry', 'apolog'], content: '客户表达不满时，先回应情绪并表达理解，再给出清晰处理方案；只给方案而没有任何安抚容易被判定为服务态度不足。' },
  { id: 'kb-knowledge-2', type: 'knowledge', kind: 'missed', title: '承诺时限后必须检查是否完成', dimension: '流程&操作完整性', keywords: ['within', '3 days', '72 hour', '承诺', '三天'], content: '客服承诺在某个时限内退款、更新或回复时，必须存在明确的跟进动作，否则属于流程漏检。' }
];
var KNOWLEDGE_BASE = JSON.parse(JSON.stringify(DEFAULT_KNOWLEDGE_BASE));
// 【20261125a·需求1】知识库文件夹树：{id,name,parentId,createdAt,editedAt}；知识条目用 item.folderId 归属
var KNOWLEDGE_FOLDERS = [];
// 知识库版本快照：云端只存元数据（体积小），本机 localStorage 另存最近若干份完整快照
var KB_VERSIONS = [];
var KB_OPEN_FOLDERS = Object.create(null);   // 展开状态（仅本机会话）
var KB_SELECTED = Object.create(null);       // 多选状态（仅本机会话）
// 【20261125b·需求A】知识删除墓碑：id → 删除时间。没有墓碑就无法区分「删掉了」和「这台机器还没同步到」，
// 云端旧副本一合并就会把删掉的知识顶回来（本次「删掉的复活」根因）。
var KB_DELETED = Object.create(null);
var QC_KB_DELETED_KEY = 'qc_kb_deleted_v1';
var QC_KB_AUTH_KEY = 'qc_kb_authoritative_v1';
var QC_KB_ROW_KEY = 'qc_kb';                 // 知识库独立小行：只写知识，不动 4MB 主数据行

// ============ 平台禁忌敏感词（2026-11-17 语境化执行）============
// 词表来源：质检知识库中「维度含平台禁忌 且 上传了表格文件」的知识条目（当前：敏感词 / 禁用词11月17.xlsx）。
// 页面加载 / 知识库增删改后自动重新解析最新表格覆盖内置词表；解析失败时用内置词表兜底。
// 判定口径：只扫客服回邮；扫描前剔除中文（回邮常含中文译文，日文汉字词会误伤中文译文）；
// 单词命中需满足方向性语境：命中词之后 40 字符内出现「评价对象」词（动作 → 评价对象，如 change your review）；
// 多语种操纵短语（give us a second chance / share your experience 等）出现即命中。
// 命中任一 → 平台禁忌红线：平台禁忌 0 分 + 整单 0 分。
var SENSITIVE_WORDS_BUILTIN = [{"w":"bearbeiten","lang":"德语"},{"w":"Životnost","lang":"捷克语"},{"w":"Ebene","lang":"德语"},{"w":"Perfecte","lang":"荷兰语"},{"w":"Änderung","lang":"德语"},{"w":"Durata della vita","lang":"意大利语"},{"w":"klacht","lang":"荷兰语"},{"w":"hodnocení","lang":"捷克语"},{"w":"annuleren","lang":"荷兰语"},{"w":"úroveň","lang":"捷克语"},{"w":"HauteQualité","lang":"法语"},{"w":"Gift","lang":"荷兰语"},{"w":"modifier","lang":"法语"},{"w":"retirer","lang":"法语"},{"w":"Regalo","lang":"意大利语"},{"w":"wijzig","lang":"荷兰语"},{"w":"cancella","lang":"意大利语"},{"w":"Durée de vie","lang":"法语"},{"w":"compensation","lang":"法语"},{"w":"verandering","lang":"荷兰语"},{"w":"mauvais","lang":"法语"},{"w":"NA","lang":"捷克语"},{"w":"スター","lang":"日语"},{"w":"condividi la tua esperienza","lang":"意大利语"},{"w":"Levensduur","lang":"荷兰语"},{"w":"supprimer","lang":"法语"},{"w":"sdílejte svou zkušenost","lang":"捷克语"},{"w":"pas encore décidé","lang":"法语"},{"w":"verwijderen","lang":"荷兰语"},{"w":"キャンセル","lang":"日语"},{"w":"stížnost","lang":"捷克语"},{"w":"Bewertung","lang":"德语"},{"w":"Claims","lang":"荷兰语"},{"w":"waarderen","lang":"荷兰语"},{"w":"フリースタンディング","lang":"日语"},{"w":"essere idoneo","lang":"意大利语"},{"w":"deel je ervaring","lang":"荷兰语"},{"w":"mise à jour","lang":"法语"},{"w":"stella","lang":"意大利语"},{"w":"effacer","lang":"法语"},{"w":"být způsobilý","lang":"捷克语"},{"w":"レベル","lang":"日语"},{"w":"悪い","lang":"日语"},{"w":"Rückmeldung","lang":"德语"},{"w":"Ansprüche","lang":"德语"},{"w":"annuler","lang":"法语"},{"w":"negativní","lang":"捷克语"},{"w":"niveau","lang":"荷兰语"},{"w":"Parfait","lang":"法语"},{"w":"negativ","lang":"德语"},{"w":"kritisch","lang":"荷兰语"},{"w":"alt","lang":"德语"},{"w":"livello","lang":"意大利语"},{"w":"odvolat","lang":"捷克语"},{"w":"smazat","lang":"捷克语"},{"w":"変更","lang":"日语"},{"w":"Wipeout","lang":"德语"},{"w":"Garantie","lang":"法语"},{"w":"まだ決めていない","lang":"日语"},{"w":"nicht berechtigt","lang":"德语"},{"w":"feedback","lang":"意大利语"},{"w":"wijzigen","lang":"荷兰语"},{"w":"vybrat","lang":"捷克语"},{"w":"noch zu entscheiden","lang":"德语"},{"w":"dacci una seconda possibilità","lang":"意大利语"},{"w":"Beschwerde","lang":"德语"},{"w":"étoile","lang":"法语"},{"w":"Dárek","lang":"捷克语"},{"w":"évaluation","lang":"法语"},{"w":"niet in aanmerking komen","lang":"荷兰语"},{"w":"補償","lang":"日语"},{"w":"cattivo","lang":"意大利语"},{"w":"doorverkopen","lang":"荷兰语"},{"w":"comment","lang":"法语"},{"w":"ster","lang":"荷兰语"},{"w":"aggiornamento","lang":"意大利语"},{"w":"hvězda","lang":"捷克语"},{"w":"AZ","lang":"日语"},{"w":"経験を共有する","lang":"日语"},{"w":"VysokáKvalita","lang":"捷克语"},{"w":"donnez-nous une seconde chance","lang":"法语"},{"w":"クリティカル","lang":"日语"},{"w":"ještě rozhodnout","lang":"捷克语"},{"w":"komentar","lang":"捷克语"},{"w":"Aktualisierung","lang":"德语"},{"w":"abbrechen","lang":"德语"},{"w":"評価","lang":"日语"},{"w":"plaintes","lang":"法语"},{"w":"teilen Sie Ihre Erfahrungen","lang":"德语"},{"w":"削除","lang":"日语"},{"w":"Gratuit","lang":"法语"},{"w":"modificare","lang":"意大利语"},{"w":"COPYPENDING","lang":"意大利语"},{"w":"être éligible","lang":"法语"},{"w":"positief","lang":"荷兰语"},{"w":"přeprodej","lang":"捷克语"},{"w":"annulla","lang":"意大利语"},{"w":"slecht","lang":"荷兰语"},{"w":"valutare","lang":"意大利语"},{"w":"compensatie","lang":"荷兰语"},{"w":"zpětná vazba","lang":"捷克语"},{"w":"změna","lang":"捷克语"},{"w":"Réclamations","lang":"法语"},{"w":"kritický","lang":"捷克语"},{"w":"Freistehend","lang":"德语"},{"w":"négatif","lang":"法语"},{"w":"non idoneo","lang":"意大利语"},{"w":"Perfetto","lang":"意大利语"},{"w":"AltaQualità","lang":"意大利语"},{"w":"ネガティブ","lang":"日语"},{"w":"reclamo","lang":"意大利语"},{"w":"編集","lang":"日语"},{"w":"請求","lang":"日语"},{"w":"完璧","lang":"日语"},{"w":"高品質","lang":"日语"},{"w":"rimuovere","lang":"意大利语"},{"w":"nepřijatelné","lang":"捷克语"},{"w":"KOPIE AUSSTEHEND","lang":"德语"},{"w":"revendre","lang":"法语"},{"w":"Kommentar","lang":"德语"},{"w":"In piedi","lang":"意大利语"},{"w":"retour d\\'information","lang":"法语"},{"w":"évaluer","lang":"法语"},{"w":"cambia","lang":"意大利语"},{"w":"negatief","lang":"荷兰语"},{"w":"bewerken","lang":"荷兰语"},{"w":"emendare","lang":"意大利语"},{"w":"フィードバック","lang":"日语"},{"w":"ライフタイム","lang":"日语"},{"w":"Vrijstaand","lang":"荷兰语"},{"w":"upravit","lang":"捷克语"},{"w":"schlecht","lang":"德语"},{"w":"geef ons een tweede kans","lang":"荷兰语"},{"w":"Hoogwaardige","lang":"荷兰语"},{"w":"Lebensdauer","lang":"德语"},{"w":"dejte nám druhou šanci","lang":"捷克语"},{"w":"beoordeling","lang":"荷兰语"},{"w":"löschen","lang":"德语"},{"w":"zrušit","lang":"捷克语"},{"w":"Samostatně stojící","lang":"捷克语"},{"w":"ritirare","lang":"意大利语"},{"w":"berechtigt sein","lang":"德语"},{"w":"Élimination","lang":"法语"},{"w":"Autonome","lang":"法语"},{"w":"špatný","lang":"捷克语"},{"w":"bijwerken","lang":"荷兰语"},{"w":"ワイプアウト","lang":"日语"},{"w":"再販","lang":"日语"},{"w":"Cadeau","lang":"法语"},{"w":"abheben","lang":"德语"},{"w":"nog te besluiten","lang":"荷兰语"},{"w":"再チャンスをください","lang":"日语"},{"w":"Zdarma","lang":"捷克语"},{"w":"Perfekt","lang":"德语"},{"w":"Cancellazione","lang":"意大利语"},{"w":"更新","lang":"日语"},{"w":"Smazání","lang":"捷克语"},{"w":"rivendere","lang":"意大利语"},{"w":"rétracter","lang":"法语"},{"w":"positif","lang":"法语"},{"w":"消去","lang":"日语"},{"w":"修正","lang":"日语"},{"w":"cambiare","lang":"意大利语"},{"w":"ancora da decidere","lang":"意大利语"},{"w":"適格であること","lang":"日语"},{"w":"amenderen","lang":"荷兰语"},{"w":"Pretese","lang":"意大利语"},{"w":"Hochwertig","lang":"德语"},{"w":"Nároky","lang":"捷克语"},{"w":"critico","lang":"意大利语"},{"w":"valutazione","lang":"意大利语"},{"w":"zurückziehen","lang":"德语"},{"w":"positivo","lang":"意大利语"},{"w":"terugtrekken","lang":"荷兰语"},{"w":"odškodnění","lang":"捷克语"},{"w":"amender","lang":"法语"},{"w":"wiederverkaufen","lang":"德语"},{"w":"コメント","lang":"日语"},{"w":"Záruka","lang":"捷克语"},{"w":"Stern","lang":"德语"},{"w":"ポジティブ","lang":"日语"},{"w":"不明确的","lang":"意大利语"},{"w":"コピー待ち","lang":"日语"},{"w":"entfernen","lang":"德语"},{"w":"ocenit","lang":"捷克语"},{"w":"bewerten","lang":"德语"},{"w":"Kostenlos","lang":"德语"},{"w":"modifizieren","lang":"德语"},{"w":"aktualizace","lang":"捷克语"},{"w":"Gratuito","lang":"意大利语"},{"w":"Vrijgesteld","lang":"荷兰语"},{"w":"cancellare","lang":"意大利语"},{"w":"撤回","lang":"日语"},{"w":"geschikt zijn","lang":"荷兰语"},{"w":"evaluatie","lang":"荷兰语"},{"w":"odebrat","lang":"捷克语"},{"w":"revidovat","lang":"捷克语"},{"w":"změnit","lang":"捷克语"},{"w":"critique","lang":"法语"},{"w":"positiv","lang":"德语"},{"w":"Dokonalé","lang":"捷克语"},{"w":"ändern","lang":"德语"},{"w":"適格ではない","lang":"日语"},{"w":"risarcimento","lang":"意大利语"},{"w":"éditer","lang":"法语"},{"w":"自由","lang":"日语"},{"w":"non applicable","lang":"法语"},{"w":"privátní","lang":"捷克语"},{"w":"苦情","lang":"日语"},{"w":"ギフト","lang":"日语"},{"w":"privé","lang":"荷兰语"},{"w":"pozitivní","lang":"捷克语"},{"w":"negativo","lang":"意大利语"},{"w":"partagez votre expérience","lang":"法语"},{"w":"該当なし","lang":"日语"},{"w":"überarbeiten","lang":"德语"},{"w":"Entschädigung","lang":"德语"},{"w":"gib uns eine zweite Chance","lang":"德语"},{"w":"Garanzia","lang":"意大利语"},{"w":"přepracovat produkt","lang":"捷克语"},{"w":"nicht anwendbar","lang":"德语"},{"w":"privato","lang":"意大利语"},{"w":"herzien","lang":"荷兰语"},{"w":"changer","lang":"法语"},{"w":"リトラクト","lang":"日语"},{"w":"変化","lang":"日语"},{"w":"レビュー","lang":"日语"},{"w":"das Produkt neu bewerten","lang":"德语"},{"w":"evalueer het product opnieuw","lang":"荷兰语"},{"w":"recensione","lang":"意大利语"},{"w":"製品を再評価する","lang":"日语"},{"w":"přehled","lang":"捷克语"},{"w":"nezapadá","lang":"捷克语"},{"w":"privat","lang":"德语"},{"w":"niet van toepassing","lang":"荷兰语"},{"w":"revue","lang":"法语"},{"w":"保証","lang":"日语"},{"w":"プライベート","lang":"日语"},{"w":"rivisitare","lang":"意大利语"},{"w":"rivalutare il prodotto","lang":"意大利语"},{"w":"non applicabile","lang":"意大利语"},{"w":"réviser","lang":"法语"},{"w":"non éligible","lang":"法语"},{"w":"réévaluer le produit","lang":"法语"},{"w":"delete","lang":"英语"},{"w":"Lifetime","lang":"英语"},{"w":"resell","lang":"英语"},{"w":"HighQuality","lang":"英语"},{"w":"not eligible","lang":"英语"},{"w":"update","lang":"英语"},{"w":"positive","lang":"英语"},{"w":"alter","lang":"英语"},{"w":"give us a second chance","lang":"英语"},{"w":"yet to decide","lang":"英语"},{"w":"to be eligible","lang":"英语"},{"w":"Guarrantee","lang":"英语"},{"w":"negative","lang":"英语"},{"w":"appraise","lang":"英语"},{"w":"Free-Standing","lang":"英语"},{"w":"Free","lang":"英语"},{"w":"erase","lang":"英语"},{"w":"complaint","lang":"英语"},{"w":"star","lang":"英语"},{"w":"evaluation","lang":"英语"},{"w":"bad","lang":"英语"},{"w":"rating","lang":"英语"},{"w":"cancel","lang":"英语"},{"w":"retract","lang":"英语"},{"w":"remove","lang":"英语"},{"w":"withdraw","lang":"英语"},{"w":"share your experience","lang":"英语"},{"w":"amend","lang":"英语"},{"w":"Perfect","lang":"英语"},{"w":"modify","lang":"英语"},{"w":"level","lang":"英语"},{"w":"critical","lang":"英语"},{"w":"change","lang":"英语"},{"w":"edit","lang":"英语"},{"w":"private","lang":"英语"},{"w":"reasses the product","lang":"英语"},{"w":"review","lang":"英语"},{"w":"revise","lang":"英语"},{"w":"not applicable","lang":"英语"}];
var sensitiveWordList = SENSITIVE_WORDS_BUILTIN.slice();
var SENSITIVE_WORD_MAP = {};
var SENSITIVE_WORD_RE = null;
var SENSITIVE_REVIEW_OBJ_RE = null;
var SENSITIVE_RE_BUILD_OK = false;
var sensitiveRefreshInFlight = false;
var SENSITIVE_STRIP_CJK_RE = new RegExp('[\\u3000-\\u303f\\u3400-\\u4dbf\\u4e00-\\u9fff\\uf900-\\ufaff\\uff01-\\uff5e]', 'g');
function buildSensitiveRegex() {
  SENSITIVE_WORD_MAP = {};
  var alts = [];
  for (var i = 0; i < sensitiveWordList.length; i++) {
    var w = String(sensitiveWordList[i].w || '').trim();
    if (!w) continue;
    var key = w.toLowerCase();
    if (SENSITIVE_WORD_MAP[key]) { if (!SENSITIVE_WORD_MAP[key].lang && sensitiveWordList[i].lang) SENSITIVE_WORD_MAP[key].lang = sensitiveWordList[i].lang; continue; }
    SENSITIVE_WORD_MAP[key] = { w: w, lang: sensitiveWordList[i].lang || '' };
    alts.push(w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  }
  SENSITIVE_RE_BUILD_OK = false;
  try {
    SENSITIVE_WORD_RE = new RegExp('(?<![\\p{L}\\p{N}_])(?:' + alts.join('|') + ')(?![\\p{L}\\p{N}_])', 'giu');
    SENSITIVE_REVIEW_OBJ_RE = new RegExp('(?<![\\p{L}\\p{N}_])(?:review|reviews|rating|ratings|feedback|évaluation|avis|recensione|recensioni|valutazione|valutazioni|bewertung|bewertungen|rezension|rezensionen|beoordeling|beoordelingen|evaluatie|evaluaties|hodnocení|recenz|評価|レビュー)(?![\\p{L}\\p{N}_])', 'iu');
    SENSITIVE_RE_BUILD_OK = true;
  } catch (e) { SENSITIVE_WORD_RE = null; SENSITIVE_REVIEW_OBJ_RE = null; SENSITIVE_RE_BUILD_OK = false; }
}
buildSensitiveRegex();

// ============================================================
// 档位分值 / 叠加比例的唯一定义处（引擎与「质检逻辑」板块共用同一份来源）
//   维度取分口分两类：
//   ① 随「质检标准」页实时变：语言语法表达「达标」、流程&操作完整性「达标 / 不达标」，
//      由 getStandardScore(维度, 档位) 读取；流程「只有其一」档为中心值 = round(达标 × procPartialRatio)。
//   ② 引擎内置常量（下方 QC_SCORE）：方案合理性 / 服务技巧 / 服务态度。
//      标准页只写了这些维度的部分档位，引擎另有更细的中间档（方案 36、技巧 12、态度 8），
//      无法与标准页档位一一对应，所以不能在标准页改分值来影响它们；
//      要让它们也跟标准页联动，必须先改造对应 check 函数，而不是只改页面数字。
// ============================================================
var QC_SCORE = {
  solution: { excellent: 40, passOne: 36, passNone: 32, fail: 15 },
  skill: { excellent: 15, passStrong: 12, passOne: 10, fail: 5 },
  attitude: { excellent: 15, passCount: 10, other: 8, fail: 5 },
  procPartialRatio: 0.8
};
// 知识库叠加比例（applyKnowledgeToResult 与本板块共用）
var KB_SOP_FLOOR_RATIO = 0.8;   // 好案例 / 质检知识：把该维度保底到满分的 80% 并改判「达标」
var KB_BAD_DEDUCT_RATIO = 0.4;  // 不好案例 / 漏检知识：扣掉该维度满分的 40%
var KB_BAD_DEDUCT_MIN = 5;      // 上述扣分的下限，至少扣 5 分
var DIM_NAMES = ["语言语法表达", "方案合理性", "流程&操作完整性", "服务技巧", "服务态度", "平台禁忌"];
function normalizeKnowledgeText(value) { return String(value || '').toLowerCase().replace(/[\s,，。；;、.!！？?：:（）()\[\]{}]/g, ''); }

// ============================================================
// 默认客服组织架构 (参照 客服组织架构.xlsx)
// ============================================================
var DEFAULT_ORG = [
  { group: "1组", agents: ["尹玉婷", "袁萍", "贺海燕", "占楠枝", "袁佩", "侯兰云", "钟桂芳", "陈静", "李海霞"] },
  { group: "2组", agents: ["戴海燕", "蔡佳欣", "林文玉", "胡婷", "李肖", "潘银艳"] },
  { group: "3组", agents: ["胡诗琦", "朱佳敏", "黎玉红"] }
];

var ORG_DATA = loadOrg();

// ===== 组长与复核身份（2026-11-18）=====
// 每个组别可以有 1 名组长（grp.leader），组长拥有本组申诉的复核打分权限。
function normalizeOrgData() {
  if (!Array.isArray(ORG_DATA)) ORG_DATA = [];
  for (var i = 0; i < ORG_DATA.length; i++) {
    var g = ORG_DATA[i];
    if (!g || typeof g !== 'object') { ORG_DATA[i] = { group: '', agents: [] }; g = ORG_DATA[i]; }
    if (!Array.isArray(g.agents)) g.agents = [];
    g.leader = String(g.leader == null ? '' : g.leader).trim();
    if (g.leader && g.agents.indexOf(g.leader) < 0) g.leader = '';
  }
  return ORG_DATA;
}
var REVIEWER_KEY = 'qc_reviewer_v1';
function qcLeaderList() {
  normalizeOrgData();
  var out = [];
  for (var i = 0; i < ORG_DATA.length; i++) if (ORG_DATA[i] && ORG_DATA[i].leader) out.push({ name: ORG_DATA[i].leader, group: ORG_DATA[i].group });
  return out;
}
function qcGetReviewer() {
  if (typeof AUTH !== 'undefined' && AUTH) {
    if (AUTH.role === 'leader') return { name: AUTH.name, group: AUTH.group || qcLeaderGroup(AUTH.name) || '' };
    return null;
  }
  var raw = null;
  try { raw = JSON.parse(localStorage.getItem(REVIEWER_KEY) || 'null'); } catch (e) { raw = null; }
  if (!raw || !raw.name) return null;
  var list = qcLeaderList();
  for (var i = 0; i < list.length; i++) if (list[i].name === raw.name) return { name: list[i].name, group: list[i].group };
  return null;
}
function qcSetReviewer(name) {
  var val = String(name == null ? '' : name).trim();
  if (!val) { try { localStorage.removeItem(REVIEWER_KEY); } catch (e) {} }
  else {
    var list = qcLeaderList(), hit = null;
    for (var i = 0; i < list.length; i++) if (list[i].name === val) { hit = list[i]; break; }
    if (!hit) { showToast('该客服不是组长：' + val, 'error'); return false; }
    try { localStorage.setItem(REVIEWER_KEY, JSON.stringify({ name: hit.name, group: hit.group })); } catch (e) {}
  }
  renderReviewerBar();
  showToast(val ? ('已切换复核身份：' + val) : '已清除复核身份', 'success');
  return true;
}
function qcReviewerLabel() {
  var rv = qcGetReviewer();
  if (rv) return rv.name + '（' + rv.group + '组长）';
  return isAdminMode() ? '管理员' : '';
}
function renderReviewerBar() {
  var el = document.getElementById('orgReviewerBar');
  if (!el) return;
  var html = '<span class="org-reviewer-cap">申诉复核身份</span>';
  if (!AUTH) {
    html += '<span class="org-reviewer-none org-reviewer-noauth">未登录</span><span class="org-reviewer-tip">请先用本人账号登录；组长登录后自动获得本组申诉复核权限</span>';
  } else if (AUTH.role === 'leader') {
    html += '<b>' + escHtml(AUTH.name) + '</b><span class="org-reviewer-group">' + escHtml(AUTH.group || '') + ' · 组长</span><span class="org-reviewer-tip">可复核本组申诉并逐项重新打分</span>';
  } else if (AUTH.role === 'admin') {
    html += '<b>' + escHtml(AUTH.name) + '</b><span class="org-reviewer-group">管理员</span><span class="org-reviewer-tip">管理员可复核全部组的申诉</span>';
  } else {
    html += '<b>' + escHtml(AUTH.name) + '</b><span class="org-reviewer-group">客服</span><span class="org-reviewer-tip">没有申诉复核权限，可查看质检明细与看板</span>';
  }
  el.innerHTML = html;
}
function qcClearReviewer() { try { localStorage.removeItem(REVIEWER_KEY); } catch (e) {} renderReviewerBar(); showToast('已清除复核身份', 'success'); }
function openReviewerModal() {
  var list = qcLeaderList();
  var sel = document.getElementById('reviewerSelect');
  if (!sel) return;
  var opts = '<option value="">— 请选择 —</option>';
  for (var i = 0; i < list.length; i++) opts += '<option value="' + escHtml(list[i].name) + '">' + escHtml(list[i].group) + ' · ' + escHtml(list[i].name) + '（组长）</option>';
  sel.innerHTML = opts;
  var rv = qcGetReviewer();
  if (rv) sel.value = rv.name;
  document.getElementById('reviewerModalHint').textContent = list.length ? ('共 ' + list.length + ' 位组长。选择后本机将以此身份复核申诉。') : '还没有设置任何组长：请先在组别卡片里选择组长。';
  document.getElementById('reviewerModal').classList.add('show');
}
function closeReviewerModal() { document.getElementById('reviewerModal').classList.remove('show'); }
function confirmReviewer() {
  var sel = document.getElementById('reviewerSelect');
  if (!sel || !sel.value) { showToast('请选择一个组长', 'error'); return; }
  if (qcSetReviewer(sel.value)) closeReviewerModal();
}
// 复核权限：管理员全组可审；组长只审本组
function requireAppealReviewer(result) {
  if (typeof AUTH !== 'undefined' && AUTH) {
    if (AUTH.role === 'admin') return true;
    if (AUTH.role !== 'leader') { showToast('申诉复核只有组长和管理员可以做，当前账号没有该权限', 'error'); return false; }
    var map = getAgentGroupMap();
    var grp = String(map[result && result.agent] || '');
    var mine = AUTH.group || qcLeaderGroup(AUTH.name) || '';
    if (!mine) { showToast('没有找到你的组长分组：请联系管理员在「客服组织架构」里把你设为组长', 'error'); return false; }
    if (!grp) { showToast('这一单的客服不在组织架构里，只有管理员可以复核', 'error'); return false; }
    if (mine !== grp) { showToast('你是「' + mine + '」组长，只能复核本组申诉；这一单属于「' + grp + '」', 'error'); return false; }
    return true;
  }
  // 未登录（本地调试）沿用旧的组长身份选择
  var rv = qcGetReviewer();
  if (!rv) { showToast('请先登录：申诉复核需要组长或管理员账号', 'error'); return false; }
  var map2 = getAgentGroupMap();
  var grp2 = String(map2[result && result.agent] || '');
  if (!grp2 || rv.group !== grp2) { showToast('你是「' + rv.group + '」组长，只能复核本组申诉；这一单属于「' + (grp2 || '未分组') + '」', 'error'); return false; }
  return true;
}
// 把重新打分换算成该维度的等级（取标准里最接近的档位）
function qcDimGradeForScore(dim, score) {
  var s = Number(score);
  if (isNaN(s)) return '';
  for (var i = 0; i < STANDARDS.length; i++) {
    for (var j = 0; j < STANDARDS[i].items.length; j++) {
      var item = STANDARDS[i].items[j];
      if (item.name !== dim) continue;
      var levels = item.levels || [], best = null, bestDiff = Infinity;
      for (var k = 0; k < levels.length; k++) {
        var lvScore = Number(levels[k].score) || 0;
        var diff = Math.abs(lvScore - s);
        if (diff < bestDiff) { bestDiff = diff; best = levels[k]; }
      }
      return best ? best.grade : '';
    }
  }
  return '';
}
normalizeOrgData();

function loadOrg() {
  try { var s = localStorage.getItem('qc_org_data'); if (s) return JSON.parse(s); } catch(e) {}
  return JSON.parse(JSON.stringify(DEFAULT_ORG));
}
function saveOrg() {
  try { localStorage.setItem('qc_org_data', JSON.stringify(ORG_DATA)); } catch(e) {}
}
function getAgentGroupMap() {
  var m = {};
  for (var i = 0; i < ORG_DATA.length; i++)
    for (var j = 0; j < ORG_DATA[i].agents.length; j++)
      m[ORG_DATA[i].agents[j]] = ORG_DATA[i].group;
  return m;
}
function getGroupByAgent(name) {
  var m = getAgentGroupMap();
  if (m[name]) return m[name];
  // 别名兜底：尹玉婷1 在组别表里没有时，用归一后的本名（尹玉婷）再查一次
  return m[canonicalAgentName(name)] || '未分组';
}

// ============================================================
// 全局状态
// ============================================================
var rawData = [];
var results = [];
// 【20261122f】看板数据源绑定守卫：最近一次有效的质检结果副本（results 意外被清空时用于恢复/兜底渲染）
var QC_LAST_GOOD_RESULTS = [];
// 追加上传时：前 N 条旧明细原样保留（含评分、明细、申诉），只质检新加入的条目
var QC_APPEND_PRESERVE = false;
var QC_APPEND_OLD_COUNT = 0;
// 【2026-11-23 周度统计改造】本次导入批次在 results/rawData 中的区间 {start,count}；
// 质检完成后按这一批生成一条独立的周度统计记录（不再固定取上周）。
var QC_BATCH_META = null;
// 周度统计记录库：每导入一批新增一条 {id,date,count,avg,pass,fail,createdAt}；管理员可改日期，同日期展示时自动聚合
var QC_WEEKLY_STATS = [];
// 【20261124e·需求1】统计记录删除墓碑：管理员手动删除的记录 id/batchId 永久记住（随主数据存云端），
// 防止 qcRecordToolBatches 按批次补录 / 其他设备缓存并线时把已删记录带回来
var QC_WS_DELETED = [];
function qcWsMergeDeleted(arr) {
  if (!Array.isArray(arr)) return 0;
  var added = 0;
  for (var i = 0; i < arr.length; i++) {
    var k = String(arr[i] || '');
    if (!k) continue;
    if (QC_WS_DELETED.indexOf(k) === -1) { QC_WS_DELETED.push(k); added++; }
  }
  return added;
}
function qcWsIsDeletedStat(w) {
  if (!w) return false;
  return (w.id && QC_WS_DELETED.indexOf(w.id) !== -1) || (w.batchId && QC_WS_DELETED.indexOf(w.batchId) !== -1);
}
var detailOrderExact = '';
var charts = {};
var HAS_XLSX = typeof XLSX !== 'undefined';
var HAS_CHART = typeof Chart !== 'undefined';
var HAS_LZ = typeof LZString !== 'undefined';

// ============================================================
// 腾讯云 CloudBase PG：固定网址云端数据（公开访问）
// ============================================================
var CLOUDBASE_ENV_ID = ''; // [20261127] 已切 Supabase，旧 CloudBase 凭据不再使用
var CLOUDBASE_REGION = ''; // [20261127] 已切 Supabase
var CLOUDBASE_ACCESS_KEY = ''; // [20261127] 已切 Supabase，旧密钥已移除
var cloudApp = null, cloudDb = null, cloudReady = false;
function setCloudStatus(text, color) { var el = document.getElementById('cloudStatus'); if (el) { el.textContent = text; el.style.color = color || 'var(--gray-500)'; } }
function requireCloudAdmin() { return true; }
var APPEAL_STATUSES = ['无申诉', '待审核', '部分通过', '申诉通过', '申诉被拒'];
function getRecordKey(item) { return [item.account || '', item.agent || '', item.order || '', item.date || ''].join('||'); }
// 日期无关的稳定键：上传表 date 为空时 inspectOne 会用“当天日期”补齐 result.date，导致 recordKey 每天变化、
// 跨天重跑时申诉匹配不上而被丢弃（2026-10-15 修复）。申诉保留一律先用完整键、再用稳定键兜底。
function getStableRecordKey(item) { return [item.account || '', item.agent || '', item.order || ''].join('||'); }

// ============================================================
// 永久删除墓碑 + 批次防复活（2026-11-20）
// ------------------------------------------------------------
// 背景：过去「删除」只是把数据从当前 main / 本地缓存里拿掉，系统并不记得这些单号被删过，
// 于是旧设备内存、旧页面、URL #d= 快照、后台工具下一批上传只要又带上它们，就会重新写回云端。
// 方案：在独立的云端登记表（state_key=qc_delete_registry，不与 main 一起被整份覆盖）里记住
// 每个被删除记录的「稳定键」，并在所有 加载 / 合并 / 写回 入口统一过滤；配合单调递增的
// 批次代号 batchGeneration 标记数据集版本，从根上让已删记录永不再出现。
// ============================================================
var DELETE_REGISTRY_ROW = 'qc_delete_registry';
var QC_REGISTRY_CACHE_KEY = 'qc_delete_registry_v1';
var QC_GEN = 1;
var QC_DELETED_KEYS = {};
var QC_REGISTRY_LOADED = false;
var QC_REGISTRY_BUSY = false;

function qcNormalizeRegistry(reg) {
  reg = reg || {};
  var out = {
    schemaVersion: '1',
    generation: Math.max(1, Number(reg.generation) || 1),
    deletedKeys: {},
    deletedBatches: [],
    updatedAt: reg.updatedAt || ''
  };
  var dk = reg.deletedKeys || {};
  if (Array.isArray(dk)) { for (var i = 0; i < dk.length; i++) if (dk[i]) out.deletedKeys[String(dk[i])] = true; }
  else { for (var k in dk) if (dk[k]) out.deletedKeys[k] = true; }
  if (Array.isArray(reg.deletedBatches)) out.deletedBatches = reg.deletedBatches.slice(-50);
  return out;
}
function qcRegistryFromLocal() {
  try { var raw = localStorage.getItem(QC_REGISTRY_CACHE_KEY); return raw ? qcNormalizeRegistry(JSON.parse(raw)) : null; }
  catch (e) { return null; }
}
function qcRegistryApply(reg) {
  if (!reg) return;
  reg = qcNormalizeRegistry(reg);
  QC_GEN = reg.generation;
  QC_DELETED_KEYS = reg.deletedKeys;
  QC_REGISTRY_LOADED = true;
  try { localStorage.setItem(QC_REGISTRY_CACHE_KEY, JSON.stringify(reg)); } catch (e) {}
  try { qcRenderGenerationBadge(); } catch (e) {}
}
function qcLoadLocalRegistry() { qcRegistryApply(qcRegistryFromLocal()); }
function qcIsDeletedKey(k) { return !!(k && QC_DELETED_KEYS[k]); }
function qcIsDeletedRecord(r) { return qcIsDeletedKey(getStableRecordKey(r)); }
// 过滤一份数据快照：rawData 与 results 按稳定键同步过滤并重排 _index，任何来源加载/写回前都调用
function qcFilterDeletedData(data) {
  if (!data || !data.results || !data.rawData || !QC_REGISTRY_LOADED) return data;
  var nk = [], nr = [], removed = 0;
  for (var i = 0; i < data.results.length; i++) {
    var r = data.results[i];
    if (qcIsDeletedRecord(r)) { removed++; continue; }
    r._index = nk.length; nk.push(r); nr.push(data.rawData[i] || {});
  }
  if (removed > 0) {
    data.results = nk; data.rawData = nr;
    try { showToast('已按永久删除名单过滤 ' + removed + ' 条旧数据', 'info'); } catch (e) {}
  }
  return data;
}
// 【20261130y】总等级与分数同档自愈：AI 三段结论定等级后，维度分仍可能打满，出现「100 分 / 达标」矛盾。
// 口径（只写注释、界面不显示）：按质检标准把高于本档上限的维度分夹到该档分（达标合计 82、不达标合计 40），
// 再重算总分；等级不重判，仅在夹完仍越档时按总分兜底。红线/参考案例/无法质检不动。
function qcClampScoresToGrade(r) {
  if (!r || !r.scores || !r.details || r.referenceCase || r.redlineViolation) return false;
  var g = r.grade;
  if (g !== '达标' && g !== '不达标') return false;
  var t = Number(r.totalScore);
  if (!isFinite(t) || t < 0) return false;
  // 只在总分越出本档时介入；档内分数（含不达标档内的高低差）保持原样，不做批量压低
  if (g === '达标' && t >= 80 && t <= 85) return false;
  if (g === '不达标' && t < 80) return false;
  var caps = {};
  for (var i = 0; i < STANDARDS.length; i++) {
    var items = STANDARDS[i].items || [];
    for (var j = 0; j < items.length; j++) {
      var it = items[j];
      if (it.name === '平台禁忌' || DIM_NAMES.indexOf(it.name) < 0) continue;
      var levels = it.levels || [];
      for (var k = 0; k < levels.length; k++) {
        if (levels[k].grade !== g) continue;
        var cap = Number(levels[k].score);
        // 0 分档（如语言语法表达的不达标）跳过，避免把本来合格的维度清零
        if (isFinite(cap) && cap > 0) caps[it.name] = cap;
        break;
      }
    }
  }
  if (!Object.keys(caps).length) return false;
  var changed = false;
  for (var d = 0; d < DIM_NAMES.length; d++) {
    var dn = DIM_NAMES[d];
    if (dn === '平台禁忌' || !(dn in caps)) continue;
    var sc = Number(r.scores[dn]);
    if (!isFinite(sc) || sc < 0 || sc <= caps[dn]) continue;
    r.scores[dn] = caps[dn];
    var det = r.details[dn] || (r.details[dn] = {});
    det.score = caps[dn];
    var dg = qcDimGradeForScore(dn, caps[dn]) || g;
    det.grade = dg;
    if (det.aiGrade) det.aiGrade = dg;
    changed = true;
  }
  if (!changed) return false;
  var total = 0;
  for (var d2 = 0; d2 < DIM_NAMES.length; d2++) {
    var dn2 = DIM_NAMES[d2];
    if (dn2 === '平台禁忌') continue;
    var s2 = Number(r.scores[dn2]);
    if (isFinite(s2) && s2 >= 0) total += s2;
  }
  r.totalScore = total;
  // 仅兜底：管理员改过标准导致夹完仍越档时才按总分重定级，正常路径等级不变。
  if ((g === '达标' && (total > 85 || total < 80)) || (g === '不达标' && total >= 80)) r.grade = determineGrade(total);
  return true;
}
// 【20261130y】历史说明文本回显同步：夹分后旧理由里仍写着「盲审判分：15 分」会与新分数矛盾。
// 只替换分数数字与整单徽章行，不改 AI 的判定理由文字本身；无变化时完全幂等。
function qcFixStaleScoreText(r) {
  if (!r || !r.details) return false;
  var changed = false;
  function fixOne(obj, field, score) {
    var v = obj[field];
    if (typeof v === 'string') {
      var nv = v.replace(/盲审判分[：:]\s*(\d+)\s*分/g, function (m) { return m.replace(/(\d+)\s*分/, score + ' 分'); });
      if (nv !== v) { obj[field] = nv; changed = true; }
    } else if (Array.isArray(v)) {
      for (var i = 0; i < v.length; i++) {
        if (typeof v[i] !== 'string') continue;
        var nv2 = v[i].replace(/盲审判分[：:]\s*(\d+)\s*分/g, function (m) { return m.replace(/(\d+)\s*分/, score + ' 分'); });
        if (nv2 !== v[i]) { v[i] = nv2; changed = true; }
      }
    }
  }
  for (var d = 0; d < DIM_NAMES.length; d++) {
    var dn = DIM_NAMES[d], det = r.details[dn];
    if (!det || typeof det.score !== 'number' || det.score < 0) continue;
    fixOne(det, 'issues', String(det.score));
    fixOne(det, 'reason', String(det.score));
    fixOne(det, 'aiWhy', String(det.score));
    fixOne(det, 'passReason', String(det.score));
  }
  if (Array.isArray(r.issues) && typeof r.totalScore === 'number') {
    var tg = (typeof qcConcludedGrade === 'function' ? qcConcludedGrade(r) : r.grade) || r.grade || '';
    for (var q = 0; q < r.issues.length; q++) {
      var s = r.issues[q];
      if (typeof s !== 'string') continue;
      var ns = s.replace(/AI 盲审判定[：:]\s*(优秀|达标|不达标)\s*[（(]\s*\d+\s*分\s*[）)]/, 'AI 盲审判定：' + tg + '（' + r.totalScore + ' 分）');
      if (ns !== s) { r.issues[q] = ns; changed = true; }
    }
  }
  return changed;
}
// ============================================================
// 数据不变量自愈（2026-11-21）：rawData[i] 必须与 results[i] 严格一一对应（同稳定键）。
// 反复「清空→重导入」时，追加保留旧结果 + qc-tool 推送 + pending 重算 + 墓碑解除 并发，
// 会让两个数组错位（同一单号配到别人的分数、回邮被按索引张冠李戴、总条数随机变化）。
// 本函数以 results 为真相，按稳定键为每个结果重新配对原始行，重建后两个数组严格对齐、幂等：
// 无论调用多少次、数据从哪个来源来，结果都完全一致 —— 这是「删除重导入结果可复现」的根基。
// ============================================================
function qcRealignData(data) {
  if (!data || !Array.isArray(data.results) || !Array.isArray(data.rawData)) return data;
  // 2026-11-21e 关键修复（上一轮 d 版回归）：results 尚未覆盖全部 rawData 时，绝不能"以 results 为真相"重建，
  // 否则会把还没有质检结果的原始数据整条丢掉。典型场景：qc-tool 追加推送后 results=[]、rawData 有数据；
  // 或追加上传后 results 暂时只含旧行、新行尚未重算。此时 rawData 才是数据源真相，原样保留，
  // 交给随后的 runQualityCheck 为缺失的键生成 results。
  // 这正是"推送后打开看板数据消失 / results 永远为 0 / 再传被判全部重复"连锁故障的直接根因。
  var _pending = {};
  for (var _pi = 0; _pi < data.rawData.length; _pi++) {
    var _pk = getStableRecordKey(data.rawData[_pi] || {});
    if (_pk) _pending[_pk] = true;
  }
  for (var _pj = 0; _pj < data.results.length; _pj++) {
    var _prk = getStableRecordKey(data.results[_pj] || {});
    if (_prk && _pending[_prk]) delete _pending[_prk];
  }
  if (Object.keys(_pending).length > 0) return data;   // 存在"有原始数据但无质检结果"的键 → 待重算，保留原样
  var results = data.results, raw = data.rawData;
  // 1) 按稳定键建 rawData 索引：同名键保留回邮内容最长的一条（信息最全）
  var rawByKey = {}, rawOrder = [];
  for (var i = 0; i < raw.length; i++) {
    var rk = getStableRecordKey(raw[i] || {});
    if (!rawByKey[rk] || String((raw[i].reply || '')).length > String((rawByKey[rk].reply || '')).length) {
      if (!rawByKey[rk]) rawOrder.push(rk);
      rawByKey[rk] = raw[i];
    }
  }
  // 2) 以 results 为准去重（稳定键保留第一条，通常申诉/评分最完整），并按其结果重建 rawData
  var seen = {}, outR = [], outRaw = [];
  for (var j = 0; j < results.length; j++) {
    var r = results[j];
    var k = getStableRecordKey(r || {});
    if (!k || seen[k]) continue;           // 丢弃无键/重复结果
    seen[k] = true;
    outR.push(r);
    var src = rawByKey[k] || {};
    // 固定字段顺序构造，保证任意次数重建后对象键顺序完全一致（幂等）
    var FIELDS = ['account', 'agent', 'order', 'date', 'dateEnd', 'customer', 'reply', 'qcWeek',
      'processCheck', 'refundReg', 'issueFeedback', 'replenishment', 'orderAmount', 'fbmDefectRate',
      'bizType', 'returnInfo', 'azInfo', 'negReview', 'custEmotion', 'batchId',
      'claimStatus', 'odrImpact', 'claimDate', 'buyerIssue', 'buyerNote',
      'reviewTime', 'reviewContent', 'reviewRating', 'appealContent'];
    var rebuilt = {};
    for (var fi = 0; fi < FIELDS.length; fi++) {
      var f = FIELDS[fi];
      var val = src[f];
      if (val === undefined || val === null || val === '') val = r[f];
      if (f === 'reply') val = (typeof src.reply === 'string' ? src.reply : (typeof r.reply === 'string' ? r.reply : ''));
      rebuilt[f] = val === undefined || val === null ? '' : val;
    }
    // 保留原始行里 FIELDS 之外的其它扩展字段（同样按固定顺序追加）
    for (var f2 in src) if (FIELDS.indexOf(f2) < 0 && f2 !== '_index') rebuilt[f2] = src[f2];
    outRaw.push(rebuilt);
  }
  var changed = (outR.length !== results.length) || (outRaw.length !== raw.length);
  if (!changed) {
    // 数量一致也校验顺序对齐，错位则同样重建
    for (var m = 0; m < outR.length; m++) {
      if (getStableRecordKey(outR[m]) !== getStableRecordKey(raw[m])) { changed = true; break; }
    }
  }
  data.results = outR;
  data.rawData = outRaw;
  // 3) 结果里的分数/等级只认同一条记录：grade 必须由 totalScore 派生，清除错位遗留
  for (var n = 0; n < outR.length; n++) {
    var rr = outR[n];
    if (rr && typeof rr.totalScore === 'number' && rr.totalScore >= 0 && !rr.redlineViolation) {
      // 20261130x) 若 AI 三段结论明确判了等级，以结论为准，不被「总分派生等级」覆盖，
      // 否则云端已修正的 grade=达标会在每次加载时被 determineGrade(100) 重算回优秀。
      var gConcl = qcGradeFromConclusion(rr);
      var g = gConcl || determineGrade(rr.totalScore);
      if (rr.grade !== g && rr.grade !== '参考案例' && rr.grade !== '无法质检') rr.grade = g;
      // 20261130y) 等级对齐后同步把维度分/总分夹到同档，避免「100 分但达标」
      qcClampScoresToGrade(rr);
    }
    // 历史说明里的旧分数回显同步（幂等）
    qcFixStaleScoreText(rr);
    rr._index = n;
  }
  return data;
}
// 从云端读登记表（写回前会再次调用，确保用的是最新墓碑）
function qcLoadDeleteRegistry() {
  if (!cloudDb) return Promise.resolve(null);
  return cloudDb.from('qc_dashboard_state').select('state_json').eq('state_key', DELETE_REGISTRY_ROW).limit(1)
    .then(function(res) {
      // 【20261123f】402 等平台限制错误统一标记，避免后续逻辑把它当成「空登记表」继续跑
      if (res && res.error) { qcMarkCloudRestricted(res.error); throw res.error; }
      var row = res && res.data && res.data.length ? res.data[0] : null;
      var reg = row && row.state_json ? qcNormalizeRegistry(qcDecodeStateJson(row.state_json) || {}) : qcNormalizeRegistry(null);
      qcRegistryApply(reg);
      return reg;
    })
    .catch(function() { QC_REGISTRY_LOADED = true; return null; });
}
// 追加式写回登记表：generation 单调递增、deletedKeys 只增不减、deletedBatches 只追加
function qcSaveDeleteRegistry(reg) {
  if (!cloudDb) return Promise.resolve(null);
  reg = qcNormalizeRegistry(reg);
  // 并发保护：合并本地已知墓碑，只增不减；批次号取最大值，避免旧页面把高版本改低
  for (var k in QC_DELETED_KEYS) if (QC_DELETED_KEYS[k]) reg.deletedKeys[k] = true;
  reg.generation = Math.max(reg.generation, QC_GEN);
  var payload = { state_key: DELETE_REGISTRY_ROW, state_json: JSON.stringify(reg), updated_by: 'anonymous' };
  return cloudDb.from('qc_dashboard_state').upsert(payload, { onConflict: 'state_key' }).then(function(res) {
    if (res.error) throw res.error;
    qcRegistryApply(reg);
    return reg;
  });
}
// 把一批稳定键永久加入墓碑并递增批次代号（清空 / 清空上传时调用）
function qcMarkDeleted(keys, reason, count) {
  if (QC_REGISTRY_BUSY) return Promise.resolve(null);
  QC_REGISTRY_BUSY = true;
  return qcLoadDeleteRegistry().then(function(reg) {
    reg = qcNormalizeRegistry(reg);
    var added = 0;
    for (var i = 0; i < keys.length; i++) {
      var k = String(keys[i] || '');
      if (k && !reg.deletedKeys[k]) { reg.deletedKeys[k] = true; added++; }
    }
    reg.generation = reg.generation + 1;
    reg.deletedBatches.push({ gen: reg.generation, count: count || added, reason: reason || '', at: new Date().toISOString() });
    if (reg.deletedBatches.length > 50) reg.deletedBatches = reg.deletedBatches.slice(-50);
    reg.updatedAt = new Date().toISOString();
    return qcSaveDeleteRegistry(reg).then(function(saved) {
      QC_REGISTRY_BUSY = false;
      try { showToast('已永久删除 ' + (count || added) + ' 条，批次升至 v' + reg.generation + '（这批数据将无法再复活）', 'success'); } catch (e) {}
      return saved;
    });
  }).catch(function(err) {
    QC_REGISTRY_BUSY = false;
    try { showToast('删除登记失败：' + ((err && err.message) || '接口异常'), 'error'); } catch (e) {}
    return null;
  });
}
// 仅递增批次代号（追加上传时标记新批次，不写墓碑）
function qcBumpGeneration(reason, count) {
  if (QC_REGISTRY_BUSY) return Promise.resolve(null);
  QC_REGISTRY_BUSY = true;
  return qcLoadDeleteRegistry().then(function(reg) {
    reg = qcNormalizeRegistry(reg);
    reg.generation = reg.generation + 1;
    reg.deletedBatches.push({ gen: reg.generation, count: count || 0, reason: reason || '追加上传', at: new Date().toISOString() });
    if (reg.deletedBatches.length > 50) reg.deletedBatches = reg.deletedBatches.slice(-50);
    reg.updatedAt = new Date().toISOString();
    return qcSaveDeleteRegistry(reg).then(function(saved) { QC_REGISTRY_BUSY = false; return saved; });
  }).catch(function() { QC_REGISTRY_BUSY = false; return null; });
}
// 解除指定单号的永久删除限制（2026-11-20）：用户主动重新上传曾删除的单号时调用，
// 只解除传入的这几个键，其余墓碑保持不变；防止旧数据复活的保护对其它场景照常生效
function qcReleaseDeletedKeys(keys, reason) {
  if (QC_REGISTRY_BUSY || !keys || !keys.length) return Promise.resolve(null);
  QC_REGISTRY_BUSY = true;
  return qcLoadDeleteRegistry().then(function(reg) {
    reg = qcNormalizeRegistry(reg);
    var released = 0;
    for (var i = 0; i < keys.length; i++) {
      var k = String(keys[i] || '');
      if (k && reg.deletedKeys[k]) { delete reg.deletedKeys[k]; released++; }
      if (k && QC_DELETED_KEYS[k]) { delete QC_DELETED_KEYS[k]; }   // 本地缓存同步移除，避免写回时被“只增不减”合并回去
    }
    if (!released) { QC_REGISTRY_BUSY = false; return null; }
    reg.generation = reg.generation + 1;
    reg.deletedBatches.push({ gen: reg.generation, count: released, reason: '解除删除限制(重新上传): ' + (reason || ''), at: new Date().toISOString() });
    if (reg.deletedBatches.length > 50) reg.deletedBatches = reg.deletedBatches.slice(-50);
    reg.updatedAt = new Date().toISOString();
    return qcSaveDeleteRegistry(reg).then(function(saved) { QC_REGISTRY_BUSY = false; return saved; });
  }).catch(function() { QC_REGISTRY_BUSY = false; return null; });
}
// 干净重置墓碑（2026-11-21）：「清空全部数据」时调用，把永久删除名单清空、批次升一级。
// 这样重新导入同一批数据不会被旧墓碑当成「已删单号复活」而过滤，保证删除重导入幂等可复现。
function qcResetRegistry(reason) {
  if (!cloudDb) { QC_DELETED_KEYS = {}; QC_REGISTRY_LOADED = true; return Promise.resolve(null); }
  QC_REGISTRY_BUSY = true;
  var reg = qcNormalizeRegistry(null);
  reg.generation = (Number(QC_GEN) || 1) + 1;
  reg.deletedKeys = {};
  reg.deletedBatches.push({ gen: reg.generation, count: 0, reason: '干净重置(清空全部): ' + (reason || ''), at: new Date().toISOString() });
  reg.updatedAt = new Date().toISOString();
  var payload = { state_key: DELETE_REGISTRY_ROW, state_json: JSON.stringify(reg), updated_by: 'anonymous' };
  return cloudDb.from('qc_dashboard_state').upsert(payload, { onConflict: 'state_key' }).then(function(res) {
    if (res && res.error) throw res.error;
    qcRegistryApply(reg);
    QC_REGISTRY_BUSY = false;
    return reg;
  }).catch(function() { QC_REGISTRY_BUSY = false; return null; });
}
function qcRenderGenerationBadge() {
  var el = document.getElementById('qcGenBadge');
  if (el) {
    el.style.display = 'inline-block';
    el.textContent = '数据批次 v' + QC_GEN + ' · 永久删除 ' + Object.keys(QC_DELETED_KEYS).length + ' 条';
    el.title = '批次代号随每次上传/清空递增；永久删除名单在独立云端登记表中，任何设备都无法让已删数据复活';
  }
}
function createEmptyAppeal() { return { status: '无申诉', reason: '', submittedAt: '', reviewer: '', reviewReason: '', reviewedAt: '', attachments: [], modules: [], moduleDecisions: {}, moduleReviewReasons: {}, moduleScores: {}, referenceAdded: false, referenceKnowledgeId: '', referenceAddedAt: '', referenceType: '', referenceKind: '', referenceTitle: '', referenceSummary: '', withdrawCount: 0, withdrawnAt: '', withdrawHistory: [] }; }
function normalizeAppeal(appeal) { var a = appeal || {}; var base = createEmptyAppeal(); for (var k in base) if (base.hasOwnProperty(k)) base[k] = a[k] !== undefined && a[k] !== null ? a[k] : base[k]; if (APPEAL_STATUSES.indexOf(base.status) < 0) base.status = '无申诉'; if (!Array.isArray(base.attachments)) base.attachments = []; if (!Array.isArray(base.modules)) base.modules = []; if (!base.moduleDecisions || typeof base.moduleDecisions !== 'object') base.moduleDecisions = {}; if (!base.moduleReviewReasons || typeof base.moduleReviewReasons !== 'object') base.moduleReviewReasons = {}; if (!base.moduleScores || typeof base.moduleScores !== 'object') base.moduleScores = {}; if (!Array.isArray(base.withdrawHistory)) base.withdrawHistory = []; base.withdrawCount = Number(base.withdrawCount) || 0; base.referenceAdded = !!base.referenceAdded; return base; }
function getAppealPassScore() { for (var i = 0; i < GRADE_RULES.length; i++) if (GRADE_RULES[i].grade === '达标') return Number(GRADE_RULES[i].minScore) || 80; return 80; }
function getAppealModules(result) { return DIM_NAMES.slice(); }
function isAppealPassedModule(result, dim) { var detail = result && result.details && result.details[dim] || {}; return ['优秀', '达标', '通过'].indexOf(detail.grade) >= 0; }
function getAppealSubmitModules(result) { var modules = getAppealModules(result); var out = []; for (var i = 0; i < modules.length; i++) if (!isAppealPassedModule(result, modules[i])) out.push(modules[i]); return out; }
function getAppealReviewModules(result) { var a = normalizeAppeal(result && result.appeal); var source = a.modules.length ? a.modules : getAppealModules(result); var out = []; var _pending = a.status === '待审核'; for (var i = 0; i < source.length; i++) { var dim = source[i]; if (a.moduleDecisions[dim]) continue; // 待审核申诉：客服已提交的模块必须可复核。规则重跑/换词可能把该模块改判为「达标」，但这正是客服申诉要求复核的内容，不能因此从审核列表里剔除，否则审核面板为空、组长无法审核、状态永远卡在待审核。
    if (!_pending && isAppealPassedModule(result, dim)) continue; out.push(dim); } return out; }
function getAppealDefaultReviewModules(result) { return getAppealReviewModules(result); }
function getCheckedValues(containerId, name) { var box = document.getElementById(containerId); if (!box) return []; var nodes = box.querySelectorAll('input[name="' + name + '"]:checked'); var values = []; for (var i = 0; i < nodes.length; i++) values.push(nodes[i].value); return values; }
function setAppealModules(containerId, name, checked) { var box = document.getElementById(containerId); if (!box) return; var nodes = box.querySelectorAll('input[name="' + name + '"]'); for (var i = 0; i < nodes.length; i++) nodes[i].checked = checked; if (!checked) { var decisions = box.querySelectorAll('input[type="radio"]'); for (var j = 0; j < decisions.length; j++) decisions[j].checked = false; } }
function setAppealReviewDecision(decision) { var box = document.getElementById('appealReviewModuleList'); if (!box) return; var selected = getCheckedValues('appealReviewModuleList', 'appealReviewModules'); if (!selected.length) { showToast('请先选择审核模块', 'error'); return; } var radios = box.querySelectorAll('input[type="radio"]'); for (var i = 0; i < radios.length; i++) { for (var j = 0; j < selected.length; j++) if (radios[i].name === 'decision-' + selected[j]) radios[i].checked = radios[i].value === decision; } }
function getAppealApprovedModules(result) { var a = normalizeAppeal(result && result.appeal); var selected = a.modules.length ? a.modules : getAppealModules(result); var decisions = a.moduleDecisions || {}; var approved = []; if (!Object.keys(decisions).length && a.status === '申诉通过') return selected; for (var i = 0; i < selected.length; i++) if (decisions[selected[i]] === '通过') approved.push(selected[i]); return approved; }
function updateAppealStatusFromModules(result) { var a = normalizeAppeal(result && result.appeal); var selected = a.modules.length ? a.modules : getAppealModules(result); var decisions = a.moduleDecisions || {}; var pending = 0, approved = 0, rejected = 0; for (var i = 0; i < selected.length; i++) { var d = decisions[selected[i]]; if (d === '通过') approved++; else if (d === '被拒') rejected++; else pending++; } if (pending > 0) a.status = approved > 0 ? '部分通过' : '待审核'; else if (approved > 0 && rejected > 0) a.status = '部分通过'; else if (approved > 0) a.status = '申诉通过'; else if (rejected > 0) a.status = '申诉被拒'; result.appeal = a; return a.status; }
function applyAppealApprovedGrade(result) {
  if (!result || !result.appeal || result.referenceCase) return result;
  var approved = getAppealApprovedModules(result);
  if (!approved.length) return result;
  if (!result.appealAdjusted) {
    result.originalTotalScore = result.totalScore;
    result.originalGrade = result.grade;
    result.originalScores = JSON.parse(JSON.stringify(result.scores || {}));
    // 2026-11-23 撤回支持：同时快照原始明细，撤回时完整还原（含维度等级与问题说明）
    result.originalDetails = JSON.parse(JSON.stringify(result.details || {}));
  }
  var manual = result.appeal.moduleScores || {};
  for (var i = 0; i < approved.length; i++) {
    var dim = approved[i];
    if (!result.scores || result.scores[dim] === undefined) continue;
    var hasManual = manual[dim] !== undefined && manual[dim] !== null && manual[dim] !== '';
    var target = hasManual ? Number(manual[dim]) : Number(getStandardScore(dim, '达标'));
    if (isNaN(target)) continue;
    var dimMax = getDimMax(dim);
    if (dimMax > 0 && target > dimMax) target = dimMax;
    if (target < 0) target = 0;
    target = Math.round(target);
    result.scores[dim] = target;
    if (result.details && result.details[dim]) {
      result.details[dim].score = target;
      result.details[dim].grade = qcDimGradeForScore(dim, target);
      var note = '组长复核重打分：' + target + ' 分（' + result.details[dim].grade + '）';
      var issues = result.details[dim].issues || (result.details[dim].issues = []);
      var dup = false;
      for (var k = 0; k < issues.length; k++) {
        if (String(issues[k]).indexOf('组长复核重打分') === 0) { issues[k] = note; dup = true; break; }
      }
      if (!dup) issues.push(note);
    }
  }
  var total = 0;
  for (var j = 0; j < DIM_NAMES.length; j++) if (result.scores[DIM_NAMES[j]] >= 0 && DIM_NAMES[j] !== '平台禁忌') total += result.scores[DIM_NAMES[j]];
  result.totalScore = total;
  result.grade = determineGrade(total);
  // 组长的重新打分视为人工终裁：不再用「优秀门槛」把它降档
  result.appealAdjusted = true;
  result.appealApprovedModules = approved;
  return approved;
}
function summarizeAppealKnowledge(result) {
  var appeal = normalizeAppeal(result && result.appeal);
  var originalGrade = result && (result.originalGrade || result.grade) || '';
  var reviewText = String(appeal.reviewReason || '').toLowerCase();
  var reasonText = String(appeal.reason || '');
  var issueText = (result && result.issues || []).join('；');
  var riskWords = ['流程', '漏', '错误', '违规', '禁忌', '态度', '不完整', '不合理', '风险', '未', '没有', '缺少', '错误'];
  var riskHit = false;
  for (var i = 0; i < riskWords.length; i++) if (reviewText.indexOf(riskWords[i]) >= 0 || reasonText.indexOf(riskWords[i]) >= 0) { riskHit = true; break; }
  if (!riskHit && reviewText.indexOf('通过') < 0 && reviewText.indexOf('确认') < 0 && originalGrade === '不达标' && !reasonText) riskHit = false;
  var type = riskHit ? 'case-bad' : (originalGrade === '不达标' ? 'case-good' : 'knowledge');
  var kind = type === 'knowledge' ? 'can-do' : (type === 'case-bad' ? 'missed' : 'can-do');
  var label = type === 'case-good' ? '好案例' : (type === 'case-bad' ? '不好案例' : '质检知识');
  var dimension = '综合';
  for (var d = 0; d < DIM_NAMES.length; d++) {
    var dn = DIM_NAMES[d];
    if (result && result.details && result.details[dn] && result.details[dn].issues && result.details[dn].issues.length) { dimension = dn; break; }
  }
  var titleBase = result && (result.order || result.agent || '当前质检');
  var title = label + '：' + titleBase + (dimension !== '综合' ? '（' + dimension + '）' : '');
  var summary = type === 'case-good'
    ? '原质检结果为' + (originalGrade || '不达标') + '，经申诉审核通过。可推广做法：结合申诉理由和审核结论，复盘本次邮件中的有效处理方式，作为后续同类场景的参考。'
    : (type === 'case-bad'
      ? '审核结论提示存在需要关注的风险。质检知识点：' + (appeal.reviewReason || appeal.reason || issueText || '应结合业务流程、服务态度和平台规则进行复核，避免同类问题重复发生。')
      : '质检知识点：本案例已完成申诉复核，建议结合原质检问题、申诉理由和审核结论，作为同类邮件的判断依据。');
  var keywords = [result && result.order, result && result.account, result && result.agent, dimension].filter(function(s) { return !!s; });
  if (appeal.reason) keywords.push(appeal.reason.substring(0, 24));
  return { type: type, kind: kind, label: label, dimension: dimension, title: title, summary: summary, keywords: keywords };
}
function addAppealReferenceKnowledge(result) {
  if (!result) return null;
  var extracted = extractAgentReplies(result.reply || '');
  var referenceText = String(extracted.agentText || '') + '\n' + String(extracted.customerText || result.customer || '');
  var fingerprint = getReferenceCaseFingerprint(referenceText);
  for (var i = 0; i < KNOWLEDGE_BASE.length; i++) if (KNOWLEDGE_BASE[i].referenceFingerprint === fingerprint) return KNOWLEDGE_BASE[i];
  var summary = summarizeAppealKnowledge(result);
  var item = { id: 'kb-reference-' + Date.now(), type: summary.type, kind: 'reference-case', summaryKind: summary.kind, title: summary.title, dimension: summary.dimension, dimensions: parseKnowledgeDimensions(summary.dimension), keywords: summary.keywords, content: summary.summary, referenceRecordKey: result.recordKey || getRecordKey(result), referenceFingerprint: fingerprint, createdAt: new Date().toISOString(), sourceAppealReason: result.appeal.reason || '', sourceReviewReason: result.appeal.reviewReason || '', sourceOriginalGrade: result.originalGrade || result.grade || '' };
  KNOWLEDGE_BASE.push(item);
  result.appeal.referenceAdded = true;
  result.appeal.referenceKnowledgeId = item.id;
  result.appeal.referenceAddedAt = item.createdAt;
  result.appeal.referenceType = item.type;
  result.appeal.referenceKind = item.summaryKind;
  result.appeal.referenceTitle = item.title;
  result.appeal.referenceSummary = item.content;
  return item;
}
// 【20261202h/i】同意申诉后清除 AI 判分结论，改由人工终裁（分数/等级/明细）说话。
// 必须在 applyAppealApprovedGrade 之后调用：后者设 appealAdjusted=true，
// 保证读取时 importAllData 不会把本单重新标「待AI判分」、applyAiAdopt 也不会再覆盖分数。
// 【20261202i】被改判维度(approved)的旧 AI 理由整条清掉，换成一条达标说明——
// 否则「为什么判不达标 / 最终结论」还引用旧理由，与新分数不一致造成误解。
function qcClearAiConclusionForAppeal(r, approved) {
  if (!r) return;
  var aiFields = ['aiFinalized', 'aiPending', 'aiAdopted', 'aiJudgeAt', 'aiJudgeModel',
    'aiV2grade', 'aiV2why', 'aiCaseSummary', 'aiExclude', 'aiRaw', 'aiBatch', 'aiPrev',
    'aiWhy', 'aiGrade', 'aiMail'];
  for (var i = 0; i < aiFields.length; i++) delete r[aiFields[i]];
  r.aiAdopt = null;
  var changed = {};
  if (Array.isArray(approved)) for (var a = 0; a < approved.length; a++) changed[approved[a]] = true;
  var det = r.details || {};
  for (var d in det) {
    if (!Object.prototype.hasOwnProperty.call(det, d)) continue;
    var dd = det[d];
    if (!dd || typeof dd !== 'object') continue;
    delete dd.aiWhy; delete dd.aiMail; delete dd.aiGrade; delete dd.source;
    if (Array.isArray(dd.issues)) {
      if (changed[d]) {
        // 被改判维度：旧 AI 理由整条清掉，只留一条达标说明（与改后分数一致）
        var g = dd.grade || '达标';
        dd.issues = ['组长复核改判：' + (dd.score != null ? dd.score + ' 分（' + g + '）' : g)];
      } else {
        dd.issues = dd.issues.filter(function (x) {
          var s = String(x);
          return s.indexOf('AI 复核采纳：') !== 0 && s.indexOf('【AI 评分理由】') !== 0 && s.indexOf('【AI 判定】') !== 0;
        });
      }
    }
  }
  if (Array.isArray(r.issues)) {
    r.issues = r.issues.filter(function (x) {
      var s = String(x);
      return s.indexOf('【AI 判定】') !== 0 && s.indexOf('【AI 评分理由】') !== 0 && s.indexOf('【优秀排除') !== 0;
    });
  }
}
function normalizeResultAppeal(result) { if (!result) return result; result.recordKey = result.recordKey || getRecordKey(result); result.appeal = normalizeAppeal(result.appeal); applyAppealApprovedGrade(result); if (result.aiAdopt) { try { applyAiAdopt(result, result.aiAdopt); } catch (e) {} } return result; }
function getAppealStatus(result) { return normalizeAppeal(result && result.appeal).status; }
function appealStatusClass(status) { return status === '待审核' ? 'appeal-pending' : (status === '部分通过' || status === '申诉通过' ? 'appeal-approved' : (status === '申诉被拒' ? 'appeal-rejected' : 'appeal-none')); }
function appealStatusBadge(status) { return '<span class="appeal-badge ' + appealStatusClass(status) + '">' + escHtml(status || '无申诉') + '</span>'; }
// ---- 云端大状态压缩存储（2026-11-19）----
// 明细超过约 1200 条后，单行 state_json 达 12MB，Supabase 写入会 statement timeout。
// 写入前用 LZString 压缩（约压缩到 28%），读取时自动识别并解压；旧版明文数据仍兼容。
var QC_STATE_LZ_PREFIX = 'LZ1:';
function qcDecodeStateJson(raw) {
  try {
    if (typeof raw === 'string' && raw.indexOf(QC_STATE_LZ_PREFIX) === 0 && typeof LZString !== 'undefined') {
      return JSON.parse(LZString.decompressFromBase64(raw.slice(QC_STATE_LZ_PREFIX.length)));
    }
    return JSON.parse(raw);
  } catch (e) { return null; }
}
function qcEncodeStateJson(obj) {
  var json = JSON.stringify(obj);
  // 2026-11-21g：实测 Supabase 在明文 ~4.8MB 就会 statement timeout（1002 条大批量写回必现），
  // 因此把压缩阈值降到 3.5MB——数据一大就压缩（压后约 1.3MB），彻底避开超时。
  // 线上看板(qcDecodeStateJson)与 qc-tool 均已支持 LZ1: 解压，压缩格式多端可读，安全。
  var bigEnoughToCompress = json.length > 500 * 1024;
  if (bigEnoughToCompress && typeof LZString !== 'undefined' && LZString.compressToBase64) {
    return QC_STATE_LZ_PREFIX + LZString.compressToBase64(json);
  }
  return json;
}

/* 20261130aj) 大字段按需拉取：回邮原文(3MB)与AI原始输出(2.2MB)拆到独立行，
   主 state 只留瘦身数据。列表/统计/报表靠 _part 派生字段，不再依赖回邮正文。
   口径只写注释，界面不显示；存储键 = qc_reply_v1_/qc_airaw_v1_ + URI编码稳定键。 */
var QC_DETAIL_TEXT_CACHE = {};
var QC_DETAIL_PENDING = {};
var QC_REPLY_ROW_PREFIX = 'qc_reply_v1_';
var QC_AIRAW_ROW_PREFIX = 'qc_airaw_v1_';
function qcDetailStoreKey(r) {
  var k = (typeof getStableRecordKey === 'function' && r)
    ? getStableRecordKey(r)
    : [r && r.account || '', r && r.agent || '', r && r.order || ''].join('||');
  return String(k || '');
}
/* 20261130an) 详情正文读取：编码键优先、原始键兜底。
   返回 {ok:true,text} = 云端确认有这一行（text 可能为空）；
   {ok:false,error} = 网络/接口异常，不能据此删数据；
   {ok:false} = 两种键都查过、确认没有这一行。 */
function qcFetchDetailRowEx(prefix, sk) {
  var out = { ok: false, text: '' };
  if (!cloudDb) { out.error = 'offline'; return Promise.resolve(out); }
  var keys = [prefix + encodeURIComponent(sk)];
  var rawKey = prefix + String(sk || '');
  if (rawKey !== keys[0]) keys.push(rawKey);
  function fetchOne(i) {
    if (i >= keys.length) return Promise.resolve(out);
    return cloudDb.from('qc_dashboard_state').select('state_json').eq('state_key', keys[i]).limit(1)
      .then(function(res) {
        if (res && res.error) { out.error = res.error; return out; }
        if (!res || !res.data || !res.data.length) return fetchOne(i + 1);
        var raw = res.data[0].state_json;
        if (!raw) return fetchOne(i + 1);
        if (raw.indexOf('LZ1:') === 0 && typeof LZString !== 'undefined') {
          raw = LZString.decompressFromBase64(raw.slice(4));
        }
        out.ok = true;
        try {
          var o = JSON.parse(raw);
          out.text = (o && typeof o.text === 'string') ? o.text : '';
        } catch (e) { out.text = ''; }
        return out;
      })
      .catch(function(e) { out.error = e; return out; });
  }
  return fetchOne(0);
}
/* 返回 true = 已发起异步加载，调用方应 return 并在回调里重渲染；
   返回 false = 正文已在内存，可继续同步渲染。 */
function qcEnsureDetailLoaded(r, cb) {
  if (!r) return false;
  // 20261130ap) 本机旧缓存里 reply 常是空串（拆分前遗留），此前只有 undefined/null 才触发加载，
  // 导致详情正文空白。空串也按「需要加载」处理；已确认无正文(_replyNoContent)的除外，避免反复查云端。
  var needReply = (r.reply === undefined || r.reply === null || String(r.reply) === '')
    && !r._replyNoContent;
  var needAiRaw = !!(r.aiFinalized && r.aiRaw === undefined);
  if (!needReply && !needAiRaw) return false;
  var sk = qcDetailStoreKey(r);
  if (!sk || sk === '||') {
    if (needReply) r.reply = '';
    if (needAiRaw) r.aiRaw = '';
    return false;
  }
  var cached = QC_DETAIL_TEXT_CACHE[sk];
  if (cached && !cached.error) {
    if (needReply) { r.reply = cached.reply; if (cached.reply) r._replyLoadFailed = false; }
    if (needAiRaw) r.aiRaw = cached.aiRaw;
    return false;
  }
  if (QC_DETAIL_PENDING[sk]) {
    if (typeof cb === 'function') QC_DETAIL_PENDING[sk].push(cb);
    return true;
  }
  QC_DETAIL_PENDING[sk] = [];
  if (typeof cb === 'function') QC_DETAIL_PENDING[sk].push(cb);
  Promise.all([
    needReply ? qcFetchDetailRowEx(QC_REPLY_ROW_PREFIX, sk) : Promise.resolve(null),
    needAiRaw ? qcFetchDetailRowEx(QC_AIRAW_ROW_PREFIX, sk) : Promise.resolve(null)
  ]).then(function(arr) {
    var rep = arr[0], ai = arr[1];
    var failed = (needReply && rep && rep.error) || (needAiRaw && ai && ai.error);
    if (failed) {
      /* 网络异常：不把空正文写进缓存，下次打开自动重试；界面也不渲染空框。 */
      if (needReply) { r.reply = ''; r._replyLoadFailed = true; }
      if (needAiRaw) r.aiRaw = '';
    } else {
      var got = {
        reply: needReply ? (rep && rep.text) || '' : r.reply,
        aiRaw: needAiRaw ? (ai && ai.text) || '' : r.aiRaw
      };
      QC_DETAIL_TEXT_CACHE[sk] = got;
      /* 20261130ap) 云端确认有行但正文为空 / 两键都无行：打标记，避免每次开详情都重新查。
         rep.ok=true 且 text 为空 = 云端确认这一行正文就是空；rep.ok=false = 两键都查过确实无行。 */
      if (needReply && rep && rep.ok && !got.reply) { r._replyNoContent = true; }
      try {
        for (var i = 0; i < results.length; i++) {
          if (qcDetailStoreKey(results[i]) === sk) {
            if (needReply) { results[i].reply = got.reply; results[i]._replyLoadFailed = false; }
            if (needAiRaw) results[i].aiRaw = got.aiRaw;
          }
        }
      } catch (e) {}
      /* 20261130an) 云端确认没有回邮正文行的邮件单：自动永久删除，不再显示。
         只在「查到了行」或「两种键都确认无行」时执行；网络失败绝不误删。 */
      if (needReply && rep && !rep.ok && String(r.bizType || '邮件') === '邮件'
          && typeof qcAutoDropNoContentRecord === 'function') {
        try { qcAutoDropNoContentRecord(r, '云端无邮件正文'); } catch (e3) {}
      }
    }
    var cbs = QC_DETAIL_PENDING[sk] || [];
    delete QC_DETAIL_PENDING[sk];
    for (var j = 0; j < cbs.length; j++) { try { cbs[j](); } catch (e2) {} }
  });
  return true;
}
/* 写出前再剥一次：payload 在内存同步阶段仍需完整 rawData.reply，不能提前剥。 */
function qcCloudEncodePayload(obj) {
  try {
    var slim = {};
    for (var k in obj) slim[k] = obj[k];
    if (slim.results) slim.results = slim.results.map(function(r) {
      var c = {}; for (var kk in r) { if (kk !== 'reply' && kk !== 'aiRaw') c[kk] = r[kk]; } return c;
    });
    if (slim.rawData) slim.rawData = slim.rawData.map(function(d) {
      var c = {}; for (var kk in d) { if (kk !== 'reply') c[kk] = d[kk]; } return c;
    });
    return qcEncodeStateJson(slim);
  } catch (e) { return qcEncodeStateJson(obj); }
}

function cloudStatePayload() { var slimResults = results.map(function(r){ var c={}; for(var k in r){ if(k!=='reply' && k!=='aiRaw') c[k]=r[k]; } return c; }); return { schemaVersion: '3.2', qcLogicVersion: QC_LOGIC_VERSION, standardsFingerprint: standardsFingerprint(), rawData: rawData, results: slimResults, orgData: ORG_DATA, standards: STANDARDS, gradeRules: GRADE_RULES, knowledgeBase: KNOWLEDGE_BASE, weeklyStats: (typeof QC_WEEKLY_STATS !== 'undefined' ? QC_WEEKLY_STATS : []), weeklyDeleted: (typeof QC_WS_DELETED !== 'undefined' ? QC_WS_DELETED : []), kbDeleted: (typeof KB_DELETED !== 'undefined' ? KB_DELETED : {}), kbFolders: (typeof KNOWLEDGE_FOLDERS !== 'undefined' ? KNOWLEDGE_FOLDERS : []), kbVersions: (typeof KB_VERSIONS !== 'undefined' ? KB_VERSIONS.slice(-60) : []) }; }
function qcLoadSnapshotFallback() {
  // 2026-11-19：禁用「自动加载 2026-10-16 旧快照」。此前云端偶发读取失败时会自动灌入旧快照，
  // 造成「已经删掉的数据又冒出来」。现在只读失败仅提示，绝不自动替换用户数据。
  try { setCloudStatus('云端暂不可用，请稍后刷新重试', 'var(--danger)'); } catch (e) {}
}
function cloudLoadState() {
  if (!cloudDb) return Promise.resolve();
  try { qcCloudLoadUsers(); } catch (e) {}
  try { if (typeof qcCloudLoadAppealReads === 'function') qcCloudLoadAppealReads(); } catch (e) {}
  // 【20261122c】用单例读 main，与 qcFetchLatestAndRefresh 共用同一次下载，杜绝并发重复拉取
  return qcLoadDeleteRegistry().then(function() {
    // 【20261122d·探针优先】先比对 updated_at，缓存即最新则不下载全量
    return qcProbeMainUpd().catch(function() { return null; }).then(function(upd) {
      var cachedUpd = null; try { cachedUpd = localStorage.getItem(QC_MAIN_UPD_KEY); } catch (e) {}
      var hasCache = false; try { hasCache = !!localStorage.getItem(QC_CACHE_KEY); } catch (e) {}
      if (upd && upd !== 'EMPTY' && hasCache && cachedUpd && upd === cachedUpd) {
        QC_MAIN_FRESH_AT = Date.now(); QC_CLOUD_LAST_OK = Date.now(); QC_BOOTSTRAP_SYNCED = true;
        setCloudStatus('云端已连接 · 数据为最新', 'var(--success)');
        return;
      }
      return qcFetchMainRow(false).then(function(res) {
      if (!res) return;
      // 【20261123f】402 等平台限制错误：先标记并抛出，由下方 catch 统一给出准确文案
      if (res.error) { qcMarkCloudRestricted(res.error); throw res.error; }
      var row = res.data && res.data.length ? res.data[0] : null;
      if (row && row.state_json) {
        try { if (row.updated_at) localStorage.setItem(QC_MAIN_UPD_KEY, row.updated_at); } catch (e) {}
        window.QC_EMPTY_CLOUD_SEEN = 0; // 【20261122f】成功读到数据即重置空库计数
        var data = qcDecodeStateJson(row.state_json);
        if (data && data.results && data.rawData) { qcCacheSyncFromCloud(data, row.state_json); }
      } else {
        try { localStorage.removeItem(QC_CACHE_KEY); localStorage.removeItem(QC_CACHE_HASH_KEY); localStorage.removeItem(QC_MAIN_UPD_KEY); } catch (e) {}
      }
      });
    });
  }).catch(function(err) {
    // 【20261123f】区分「平台限制（402 出口超额）」与普通读取失败：前者说明真实原因且不诱导反复刷新
    if (qcMarkCloudRestricted(err)) {
      try { setCloudStatus('云端服务已超额停用（需管理员处理）· 当前显示本机缓存', 'var(--danger)'); } catch (e) {}
      return;
    }
    setCloudStatus('云端读取失败', 'var(--danger)');
    qcLoadSnapshotFallback();
  });
}
// 写云端前先读一次：把后台工具/其他设备刚上传、本地还没有的记录并进来，避免整份覆盖导致新数据丢失
// 申诉变更时间戳：用于多人协作时判断同一订单上谁的申诉/审核结果更新
function qcAppealStamp(r) {
  var a = (r && r.appeal) || {};
  var t = a.reviewedAt || a.submittedAt || '';
  // 2026-11-23 撤回：撤回时间戳参与比较，保证「已撤回(退回待审核)」能覆盖其他设备上更旧的审核结果
  if (a.withdrawnAt && String(a.withdrawnAt) > String(t)) t = String(a.withdrawnAt);
  return t ? String(t) : '';
}
// 申诉"进度等级"：无申诉(0) < 待审核(1) < 被拒/部分通过(2) < 申诉通过(3)
// 时间戳相同/缺失时，用进度等级做次级判断，避免审核结果被旧的"无申诉/待审核"覆盖
function qcAppealRank(r) {
  var s = ((r && r.appeal && r.appeal.status) || '无申诉');
  if (s === '申诉通过') return 3;
  if (s === '部分通过' || s === '申诉被拒') return 2;
  if (s === '待审核') return 1;
  return 0;
}
// 判断 which 是否比 base 的申诉状态更新（用于合并他人申诉/审核结果）
function qcAppealNewer(which, base) {
  var sw = qcAppealStamp(which), sb = qcAppealStamp(base);
  if (sw && sb && sw !== sb) return sw > sb;
  if (sw && !sb) return true;
  if (!sw && sb) return false;
  return qcAppealRank(which) > qcAppealRank(base);
}
// 把 cloudR 上更新的申诉结果合并到本地 localR（评分、等级、明细、申诉一起带过来，保证达标判定一致）
function qcMergeAppealInto(localR, cloudR) {
  if (!qcAppealNewer(cloudR, localR)) return false;
  var a = (cloudR.appeal && JSON.parse(JSON.stringify(cloudR.appeal))) || createEmptyAppeal();
  localR.appeal = normalizeAppeal(a);
  localR.totalScore = cloudR.totalScore;
  localR.grade = cloudR.grade;
  if (cloudR.scores) localR.scores = JSON.parse(JSON.stringify(cloudR.scores));
  if (cloudR.details) localR.details = JSON.parse(JSON.stringify(cloudR.details));
  for (var k in cloudR) {
    if (k === 'appeal' || k === 'totalScore' || k === 'grade' || k === 'scores' || k === 'details' || k === '_index' || k === '_part') continue;
    localR[k] = cloudR[k];
  }
  // 【20261130ar】申诉合并后清掉旧 _part 是为了按新数据重算；但云端瘦身 state 没有回邮正文，
  // 直接删会在下次渲染时把考核单全判成非考核。这里保留有效版本戳的 _part（去信占比与申诉改分无关），
  // 只清版本不符的脏值，避免 510 条被过滤成 201 条的回归。
  if (localR._part && localR._part.v !== QC_PART_VER) delete localR._part;
  if (localR._part && localR._part.v === QC_PART_VER && cloudR && cloudR._part && cloudR._part.v === QC_PART_VER) localR._part = cloudR._part;
  return true;
}
function qcMergeCloudNewRecords(cloudD) {
  if (!cloudD || !cloudD.results || !cloudD.rawData) return 0;
  // 【2026-11-23 周度统计】云端统计记录并线（其他设备导入的新批次 / 改期结果）
  // 【20261124e】先并线删除墓碑，再合并统计记录，已删记录不会被带回来
  try { qcWsMergeDeleted(cloudD.weeklyDeleted); } catch (e) {}
  try { qcMergeWeeklyStats(cloudD.weeklyStats); } catch (e) {}
  // 【20261125a·需求1】知识库文件夹树 + 版本记录并线
  try { qcMergeKbFolders(cloudD.kbFolders); qcMergeKbVersions(cloudD.kbVersions); } catch (e) {}
  // 云端可能由后端工具直写（中文字段名/别名），先归一再合并，保证新增记录的金额/ODR 也能显示
  try { qcNormalizeAmountOdrFields(cloudD); } catch (e) {}
  var index = {}, i;
  for (i = 0; i < results.length; i++) index[getStableRecordKey(results[i])] = i;
  var added = 0, merged = 0;
  for (i = 0; i < cloudD.results.length; i++) {
    var k = getStableRecordKey(cloudD.results[i]);
    if (qcIsDeletedKey(k)) continue; // 永久删除墓碑：已删记录绝不从云端/旧设备并回来
    if (Object.prototype.hasOwnProperty.call(index, k)) {
      // 同一订单：把云端（他人）更新的申诉/审核结果并进来，防止本地旧状态覆盖他人结果
      try { if (qcMergeAppealInto(results[index[k]], cloudD.results[i])) merged++; } catch (e) {}
      // 后端工具/其他端后补的「订单金额」「FBM订单缺陷率」也要并进来（本地为空时补齐，不覆盖已有值）
      try {
        var _local = results[index[k]], _cloud = cloudD.results[i], _cw = cloudD.rawData[i] || {};
        var _ca = qcAmtOf(_cloud) || qcAmtOf(_cw), _co = qcOdrOf(_cloud) || qcOdrOf(_cw);
        if (_ca && !qcAmtOf(_local)) _local.orderAmount = _ca;
        if (_co && !qcOdrOf(_local)) _local.fbmDefectRate = _co;
        var _li = (_local._index !== undefined && _local._index !== null) ? _local._index : index[k];
        if (rawData[_li]) {
          if (_ca && !qcAmtOf(rawData[_li])) rawData[_li].orderAmount = _ca;
          if (_co && !qcOdrOf(rawData[_li])) rawData[_li].fbmDefectRate = _co;
        }
      } catch (e) {}
      continue;
    }
    var r = JSON.parse(JSON.stringify(cloudD.results[i]));
    delete r._part; r._index = results.length;
    results.push(r);
    rawData.push(JSON.parse(JSON.stringify(cloudD.rawData[i] || {})));
    index[k] = results.length - 1; added++;
  }
  if (added > 0) showToast('已并入云端新增的 ' + added + ' 条数据（后台工具/其他设备上传）', 'info');
  if (merged > 0) showToast('已同步 ' + merged + ' 条他人在云端更新的申诉/审核结果', 'info');
  // 并入后强制对齐：新增记录顺序与 results 尾部一一对应，杜绝跨批次错位累积
  if (added > 0 || merged > 0) {
    try { qcRealignData({ results: results, rawData: rawData }); } catch (e) {}
  }
  return added + merged;
}

// ============================================================
// 申诉审计日志（20261119）：任何一台设备的每一次申诉提交 / 通过 / 被拒
// 都独立、追加式地写入云端 state_key=qc_appeal_audit，永不覆盖、永不删除。
// 即使主数据 main 被旧设备整份回退，也能从审计日志逐条恢复，杜绝「别人申诉/审核的数据查不到」。
// ============================================================
var APPEAL_AUDIT_ROW = 'qc_appeal_audit';
var QC_AUDIT_BUSY = false;
var QC_AUDIT_LAST_SYNC = 0;
// 轻量稳定 hash（与构建脚本的 sha1 不必一致，只需事件 id 在同一日志内唯一且稳定）
function qcAuditHash(s) {
  s = String(s); var h = 5381, i;
  for (i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return 'e' + (h >>> 0).toString(36);
}
// 2026-11-21g 申诉继承规则：回邮内容指纹。同一平台单号仅当回邮内容完全一致时才继承历史申诉，
// 内容变了（哪怕只改一个字）视为全新订单，走全新质检、不继承任何申诉/审核状态。
// 归一化只去掉首尾空白与行尾空白，保留正文差异（含标点/换行），确保"内容一致"判定严格。
function qcReplyFp(reply) {
  var s = String(reply == null ? '' : reply).replace(/[ \t]+$/gm, '').replace(/^\s+|\s+$/g, '');
  return qcAuditHash(s);
}
// 由一条结果记录构造审计事件（快照：申诉对象 + 评分/等级/明细 + 操作人/时间）
function qcAuditEventFrom(r, action) {
  if (!r) return null;
  var a = r.appeal || {};
  var stamp = a.reviewedAt || a.submittedAt || '';
  if (a.withdrawnAt && String(a.withdrawnAt) > String(stamp)) stamp = String(a.withdrawnAt);
  var op = '';
  try {
    if (action === 'submit') { op = (typeof qcAppealMine === 'function' ? qcAppealMine() : '') || ''; }
    else { op = a.reviewer || (typeof qcAppealMine === 'function' ? qcAppealMine() : '') || ''; }
  } catch (e) {}
  var key = getStableRecordKey(r);
  return {
    id: qcAuditHash(key + '||' + (a.status || '') + '||' + stamp),
    recordKey: key,
    replyFp: qcReplyFp(r.reply),   // 2026-11-21g：回邮内容指纹，继承时用于判定"是否同一份内容"
    order: r.order || '', agent: r.agent || '', account: r.account || '', date: r.date || '',
    action: action || '', status: a.status || '无申诉',
    appeal: JSON.parse(JSON.stringify(a)),
    totalScore: r.totalScore, grade: r.grade || '',
    scores: JSON.parse(JSON.stringify(r.scores || {})),
    details: JSON.parse(JSON.stringify(r.details || {})),
    originalTotalScore: r.originalTotalScore, originalGrade: r.originalGrade,
    operator: op, opTime: stamp,
    source: 'client', createdAt: new Date().toISOString()
  };
}
// 追加一条审计事件：读当前日志→按 id 去重合并→写回（并发安全：写前重读，只增不减）
function qcAuditAppend(r, action) {
  if (typeof cloudDb === 'undefined' || !cloudDb) return Promise.resolve(false);
  var ev = qcAuditEventFrom(r, action);
  if (!ev) return Promise.resolve(false);
  function attempt(tries) {
    return cloudDb.from('qc_dashboard_state').select('state_json').eq('state_key', APPEAL_AUDIT_ROW).limit(1)
      .then(function (res) {
        var row = res && res.data && res.data.length ? res.data[0] : null;
        var log = null;
        if (row && row.state_json) { try { log = JSON.parse(row.state_json); } catch (e) {} }
        var events = (log && log.events) || [];
        var map = {}, i;
        for (i = 0; i < events.length; i++) if (events[i] && events[i].id) map[events[i].id] = events[i];
        map[ev.id] = ev; // 同一事件覆盖（内容一致），历史事件全部保留
        var merged = [];
        for (var k in map) merged.push(map[k]);
        var payload = { version: 1, events: merged, updatedAt: new Date().toISOString() };
        return cloudDb.from('qc_dashboard_state').upsert({ state_key: APPEAL_AUDIT_ROW, state_json: JSON.stringify(payload), updated_by: 'appeal-audit' }, { onConflict: 'state_key' })
          .then(function (r2) { if (r2 && r2.error) throw r2.error; return true; });
      })
      .catch(function (err) { if (tries > 0) return attempt(tries - 1); return false; });
  }
  return attempt(2);
}
// 从审计日志恢复：把比本地 main 更新的申诉事件应用回 results，并把修正后的 main 写回云端。
// 任何设备打开页面 / 定时同步时都会调用，保证「别的电脑申诉/审核的数据」不丢失。
// 【20261123g·出口流量优化】申诉审计日志行：以前每 8 秒无条件下载整行。
// 审计日志会随申诉累积变长，长期开着页面同样会持续吃流量。
// 现在先读几十字节的 updated_at，未变化直接跳过，不再下载整行内容。
var QC_AUDIT_UPD_KEY = 'qc_audit_updated_at_v1';
function qcAuditRestoreFromCloud(force) {
  if (typeof cloudDb === 'undefined' || !cloudDb) return Promise.resolve(0);
  var now = Date.now();
  // 【20261203am】手动刷新传 force=true：绕过 8 秒节流闸门，保证点一次就查一次。
  // 默认（每天 9 点自动调用）行为完全不变。
  if (!force && (QC_AUDIT_BUSY || now - QC_AUDIT_LAST_SYNC < 8000)) return Promise.resolve(0);
  QC_AUDIT_BUSY = true; QC_AUDIT_LAST_SYNC = now;
  var knownAudit = null; try { knownAudit = localStorage.getItem(QC_AUDIT_UPD_KEY); } catch (e) {}
  return cloudDb.from('qc_dashboard_state').select('updated_at').eq('state_key', APPEAL_AUDIT_ROW).limit(1)
    .then(function (probe) {
      var pr = probe && probe.data && probe.data.length ? probe.data[0] : null;
      var pu = pr ? (pr.updated_at || '') : '';
      // force=true 时不做「版本号相同就跳过」判定：手动刷新就是要看别人的最新申诉/撤回，
      // 即使审计表更新时间戳没变也拉一次小表核对（约 60KB，非整包），避免时间戳写脏导致漏同步。
      if (!force && pu && knownAudit && pu === knownAudit) { QC_AUDIT_BUSY = false; return 0; }  // 未变化：零下载
      return cloudDb.from('qc_dashboard_state').select('state_json').eq('state_key', APPEAL_AUDIT_ROW).limit(1)
        .then(function (res) {
          if (pu) { try { localStorage.setItem(QC_AUDIT_UPD_KEY, pu); } catch (e) {} }
          var row = res && res.data && res.data.length ? res.data[0] : null;
          if (!row || !row.state_json) { QC_AUDIT_BUSY = false; return 0; }
          var log = null; try { log = JSON.parse(row.state_json); } catch (e) {}
          if (!log || !log.events || !log.events.length) { QC_AUDIT_BUSY = false; return 0; }
      // 每个订单只取时间最新的一条事件
      var latest = {}, i;
      for (i = 0; i < log.events.length; i++) {
        var e = log.events[i];
        if (!e || !e.recordKey) continue;
        var prev = latest[e.recordKey];
        if (!prev || String(e.opTime || '') > String(prev.opTime || '')) latest[e.recordKey] = e;
      }
      // 先把事件按「伪云端记录」合并进本地结果（复用统一的时间戳/进度比较）
      // 2026-11-21g 申诉继承规则：同一单号只有回邮内容一致才继承；历史无指纹事件(v<g版)按兼容处理。
      var changed = 0;
      for (i = 0; i < results.length; i++) {
        var r = results[i], ev = latest[getStableRecordKey(r)];
        if (!ev || !ev.appeal) continue;
        // 【20261203am·同步失效根因修复】回邮指纹保护原本假设本地 results[i].reply 有正文，
        // 但回邮是按详情按需加载的（qcFetchDetailRowEx），列表态 reply 为空、缓存/云端瘦身版也剥离 reply。
        // 于是 qcReplyFp('') 恒不等于审计事件的 replyFp，所有审计事件被这道保护 continue 掉，
        // 导致「别人申诉/撤回同步不过来」。修正：只有本地确实有回邮正文时才做指纹比对；
        // 无正文（拿不到比对依据）时按 recordKey 直接合并，避免误挡。
        var _localReply = (typeof r.reply === 'string' && r.reply) ? r.reply
                        : ((rawData[i] && typeof rawData[i].reply === 'string' && rawData[i].reply) ? rawData[i].reply : '');
        if (ev.replyFp && _localReply) {
          var _fpNow = qcReplyFp(_localReply);
          if (ev.replyFp !== _fpNow) continue;   // 本地有回邮且内容变了 → 全新订单，不继承历史申诉
        }
        var pseudo = { appeal: ev.appeal, totalScore: ev.totalScore, grade: ev.grade, scores: ev.scores, details: ev.details };
        try { if (qcMergeAppealInto(r, pseudo)) changed++; } catch (e) {}
      }
      if (changed) {
        try { renderDetailTable(); } catch (e) {}
        try { if (typeof qcSyncDashboard === 'function') qcSyncDashboard(); else renderDashboard(); } catch (e) {}
        try { qcRefreshAppealBadges(); } catch (e) {}
        try { showToast('已从云端申诉审计日志恢复 ' + changed + ' 条申诉/审核结果', 'info'); } catch (e) {}
        // 把恢复后的 main 写回，让所有设备看到一致状态
        try {
      var _sv = cloudSaveState();
      if (_sv && _sv.catch) _sv.catch(function (err) {
        var _m = String((err && err.message) || err);
        if (qcIsCloudRestricted(err) || /InsufficientBalance|RESOURCE_EXHAUSTED|restricted/i.test(_m)) {
          try { showToast('本单已判完并保存在本机，但云端停用无法同步。请点「导出数据」备份，云端恢复后再导入。', 'error'); } catch (e2) {}
        }
      });
    } catch (e) {}
      }
      QC_AUDIT_BUSY = false;
      return changed;
        })
        .catch(function () { QC_AUDIT_BUSY = false; return 0; });
    })
    .catch(function () { QC_AUDIT_BUSY = false; return 0; });
}
// 【20261123g·出口流量优化】写回前不再无条件下载整包 main（约 2.6MB）。
// 旧逻辑：每次保存都先 GET main 全量 → 只为"并入他人改动"。团队每传一批就要多耗 2.6MB 出口流量，
// 是 5GB/月免费额度被快速吃满的主要原因之一。
// 新逻辑：先查几十字节的 updated_at 探针——
//   · 与本地已知版本一致 → 云端没有新改动，跳过整包下载（省 2.6MB/次）
//   · 不一致 / 探针失败 / 云端为空 → 才全量下载并合并（保证不丢他人数据）
var QC_LAST_SEEN_UPD = null;
function qcMergeBeforeWrite() {
  var known = QC_LAST_SEEN_UPD;
  if (!known) { try { known = localStorage.getItem(QC_MAIN_UPD_KEY); } catch (e) { known = null; } }
  return qcProbeMainUpd(true).catch(function() { return 'UNKNOWN'; }).then(function(upd) {
    if (upd && upd !== 'EMPTY' && upd !== 'UNKNOWN' && known && upd === known) {
      // 云端版本未变：无需下载整包，直接用本地数据写回
      try { QC_LAST_SEEN_UPD = upd; } catch (e) {}
      return { skipped: true };
    }
    return qcFetchMainRow(true).then(function(res) {
      var row = res && res.data && res.data.length ? res.data[0] : null;
      if (row && row.state_json) {
        try { qcMergeCloudNewRecords(qcDecodeStateJson(row.state_json)); } catch (e) {}
        try { if (row.updated_at) QC_LAST_SEEN_UPD = row.updated_at; } catch (e) {}
      }
      return { merged: true };
    });
  }).catch(function() {
    // 探针或合并失败不影响写入（宁可多下载一次，也不能让用户存不进去）
    return qcFetchMainRow(true).then(function(res) {
      var row = res && res.data && res.data.length ? res.data[0] : null;
      if (row && row.state_json) { try { qcMergeCloudNewRecords(qcDecodeStateJson(row.state_json)); } catch (e) {} }
    }).catch(function() { return null; });
  });
}
function cloudSaveState() {
  if (!cloudDb) return Promise.reject(new Error('云端数据库尚未初始化'));
  // 【20261122e·防写爆①写单例】已有一次保存在进行中时直接复用它，杜绝连续触发（连点按钮/旧格式静默重写+导入碰撞）造成的重复整包写入
  // 【20261202fix】后台压缩期间页面仍可点击；若保存进行中又发生变更（如提交申诉），
  // 不能再直接复用旧 Promise——旧包是变更前生成的，会让本次申诉静默丢失。改为等旧保存结束后重新打包。
  if (QC_WRITE_PROMISE) {
    try { setCloudStatus('正在同步，请稍候…', 'var(--warning)'); } catch (e) {}
    return QC_WRITE_PROMISE.catch(function () {}).then(function () { return cloudSaveState(); });
  }
  // 写回前并行做两件事：① 并入云端最新记录（他人上传/申诉）② 拉取最新永久删除名单
  var pre = Promise.all([
    qcMergeBeforeWrite(),
    qcLoadDeleteRegistry()
  ]);
  QC_WRITE_PROMISE = pre.then(function() {
    qcApplyEditedBatchDates(results, rawData);
    var payloadObj = cloudStatePayload();
    // 任意端字段归一：写回云端前把中英文/别名字段统一为标准字段，保证所有设备读到的都是同一套字段
    try { qcNormalizeAmountOdrFields(payloadObj); } catch (e) {}
    // 永久删除墓碑：写回前剔除已删记录，旧设备/旧缓存就算还留着也写不回云端
    try { qcFilterDeletedData(payloadObj); } catch (e) {}
    // 写回前强制对齐：以内存 results 为真相重建 rawData，杜绝把错位/重复脏数据固化进云端
    try { qcRealignData(payloadObj); } catch (e) {}
    // 同步内存：让 UI 看到的条数与写回云端的一致（否则明细表数字和云端对不上）
    // 【20261122f·看板归零根因修复】cloudStatePayload 的 results 是云端瘦身格式（无 reply/_part），
    // 此前直接赋给内存 results 会让全部明细丢失回邮 → isAssessedResult 判定全部失效（_part 还会按空回邮
    // 缓存 assessed:false）→ 数据看板统计归零。这正是「上传/保存后来回切换看板变 0」的根因。
    // 现在与 importAllData 同款：按索引从 rawData 回填回邮再入内存。
    if (payloadObj.results && payloadObj.rawData) {
      rawData = payloadObj.rawData;
      results = payloadObj.results.map(function(r, i) {
        r._index = i; if (r._part && r._part.v !== QC_PART_VER) delete r._part;
        var _src = payloadObj.rawData[i];
        if (_src && typeof _src.reply === 'string') { r.reply = _src.reply; }
        return normalizeResultAppeal(r);
      });
      try { if (results.length) QC_LAST_GOOD_RESULTS = results; } catch (e2) {}
    }
    // 【20261122e·防写爆②内容去重】数据与上次成功写入完全一致时不重复整包写入——
    // 数据库每次更新都会把旧版本留成死数据，重复写同样的内容是上次"表被写爆"的直接元凶
    var slimJson = qcSlimPayloadString(payloadObj);
    var wHash = qcStateHash(slimJson);
    var lastHash = null; try { lastHash = localStorage.getItem(QC_LAST_WRITE_HASH_KEY); } catch (e) {}
    if (lastHash && lastHash === wHash) {
      try { qcSaveCacheFromPayload(payloadObj); } catch (e) {}
      setCloudStatus('数据未变化，无需重复同步', 'var(--success)');
      QC_WRITE_PROMISE = null;
      return { skipped: true };
    }
    var payload = { state_key: 'main', state_json: null, updated_by: 'anonymous' };
    // 【20261122e·防写爆③体积警戒】压缩后仍超 6MB 说明数据异常膨胀，立即明确提示而不是默默写爆
    // 20261202perf：压缩放到 Worker 后台线程，主线程不再冻结；本地缓存复用同一份 slimJson
    // 【20261202fix】缓存异步写入必须完成，才能更新云端版本号标记。
    // 否则 upsert 成功后先写了 updated_at，用户立刻刷新时探针看到版本号一致，
    // 跳过云端下载而从尚未写完的旧缓存加载 → 刚提交的申诉消失。
    var cacheP = Promise.resolve(false);
    try { cacheP = qcSaveCacheFromPayloadAsync(slimJson) || cacheP; } catch (e) {}
    return qcCompressAsync(slimJson, 'base64').then(function (__enc) {
    payload.state_json = QC_STATE_LZ_PREFIX + __enc;
    if (payload.state_json.length > 6000000) { try { showToast('警告：云端数据体积异常膨胀（约 ' + (Math.round(payload.state_json.length / 10000) / 100) + 'MB），请截图反馈', 'error'); } catch (e) {} }
    return cloudDb.from('qc_dashboard_state').upsert(payload, { onConflict: 'state_key' }).then(function(res) {
      if (res.error) throw res.error;
      // 【20261202fix】等本地缓存写完再标记「云端已同步」，确保版本号一致时缓存一定是新数据
      return Promise.resolve(cacheP).catch(function () { return false; }).then(function (cacheOk) {
      // 缓存写入失败时清掉版本号标记，下次启动强制从云端全量拉取，绝不把旧缓存当最新
      try { var nu = res && res.data && res.data[0] && res.data[0].updated_at; if (nu && cacheOk !== false) { localStorage.setItem(QC_MAIN_UPD_KEY, nu); QC_LAST_SEEN_UPD = nu; } else { localStorage.removeItem(QC_MAIN_UPD_KEY); } } catch (e) {}
      try { localStorage.setItem(QC_LAST_WRITE_HASH_KEY, wHash); } catch (e) {}
      setCloudStatus('已同步云端', 'var(--success)');
      QC_WRITE_PROMISE = null;
      return res;
      });
    });
    });
  }).catch(function(err){
    QC_WRITE_PROMISE = null;
    // 【20261123f】写入被平台限制（402 出口超额等）：给出可直接执行的说明，不要只说"保存失败"
    if (qcMarkCloudRestricted(err)) {
      try { showToast('上传已在本机生效，但云端已停用（出口流量超额），暂时无法同步给其他人；恢复后刷新页面即可上传。', 'error'); } catch (e) {}
      throw err;
    }
    showToast('云端保存失败：' + ((err && (err.message || err.details || err.hint)) || '接口返回异常'), 'error');
    throw err;
  });
  return QC_WRITE_PROMISE;
}
function cloudClearState() { if (!cloudDb) return Promise.resolve(); return cloudDb.from('qc_dashboard_state').delete().eq('state_key','main').then(function(res) { if (res.error) throw res.error; try { localStorage.removeItem(QC_CACHE_KEY); localStorage.removeItem(QC_CACHE_HASH_KEY); localStorage.removeItem(QC_LAST_WRITE_HASH_KEY); localStorage.removeItem(QC_MAIN_UPD_KEY); } catch (e) {} setCloudStatus('已同步云端', 'var(--success)'); }).catch(function(err){ showToast('云端清空失败：' + (err.message || ''), 'error'); throw err; }); }
function initCloudBase() { try { qcLoadLocalRegistry(); } catch (e) {} if (!window.CloudBaseSDK) { setCloudStatus('云端SDK加载失败', 'var(--danger)'); return; } try { cloudApp = window.CloudBaseSDK.init({ env: CLOUDBASE_ENV_ID, region: CLOUDBASE_REGION, accessKey: CLOUDBASE_ACCESS_KEY, auth: { detectSessionInUrl: true } }); cloudDb = cloudApp.rdb(); cloudReady = true; var auth = cloudApp.auth; if (auth && typeof auth.signInAnonymously === 'function') { auth.signInAnonymously().then(function(res) { if (res && res.error) throw res.error; cloudLoadState(); }).catch(function(err) { setCloudStatus('匿名认证失败', 'var(--danger)'); showToast('云端匿名认证失败，尝试加载本地快照…', 'info'); qcLoadSnapshotFallback(); }); } else { cloudLoadState(); } } catch(e) { setCloudStatus('云端初始化失败', 'var(--danger)'); showToast('云端初始化失败：' + (e.message || ''), 'error'); } }
window.addEventListener('cloudbase-sdk-ready', initCloudBase);

// ============================================================
// 性能优化：本地缓存秒开 + 云端数据瘦身（2026-11-18）
// 云端 state_json 曾达 8.42MB，其中 results.reply 与 rawData.reply 完全重复（占37%）。
// 策略：① 写回剥离 reply，加载时内存补回；② LZString 压缩缓存到 localStorage，
//       页面启动先秒开缓存，后台拉云端按内容 hash 判断是否更新，相同则不动 UI。
// ============================================================
// ---- 打开即最新：主动拉取 + 回邮同步刷新（2026-11-18 h） ----
var QC_FRESH_SYNC_AT = 0, QC_FRESH_SYNC_BUSY = false;
// 【需求4·防误报】全局拉取去抖：即便 force 也不允许多个并发请求叠加；
// 同时记录最近一次成功时间，网络抖动时不会反复弹红字。
var QC_CLOUD_LAST_OK = 0;
// 启动后是否已完成首次"强制用云端数据刷新UI"。首次一定是云端为准，避免本地旧缓存/网址旧快照覆盖最新数据。
var QC_BOOTSTRAP_SYNCED = false;
// 【20261122c·单例 main 下载】main 行约 2.6MB，此前启动被 cloudLoadState 与
// qcFetchLatestAndRefresh 并发重复下载，两个大响应互相抢带宽 → 首个也要 80~100 秒，
// 第二个直接卡死，看板在前 100 秒全显示 0。这里把「读 main」统一为单例 Promise：
// 【20261123f】识别「云端服务被平台限制」这类**不可重试**的硬错误（Supabase 出口流量超额等）。
// 特征：402 / 响应正文含 exceed_egress_quota、restricted、spend cap 等。
// 以前所有错误一律当「网络抖动」自动重试 → 无限重试且文案误导，用户永远看不到真实原因。
var QC_CLOUD_RESTRICTED = false;
function qcIsCloudRestricted(err) {
  if (!err) return false;
  // HTTP 402 在 Supabase 语境下只有一种含义：项目被平台限制（出口流量超额 / 超出 spend cap）。
  // 这是「不可重试」的硬错误，必须先于一切网络抖动判断拦下来。
  try {
    var st = Number(err.status || err.statusCode || 0);
    if (st === 402) return true;
  } catch (e) {}
  var s = '';
  try { s = [err.message, err.details, err.hint, err.code, err.status, err.statusText, String(err)].join(' '); } catch (e) { s = String(err); }
  s = String(s || '');
  
// ===== 【R34】云端不可用时的离线兜底提示 =====
// 云端（云函数/数据库）被平台停用时，判分结果只在本机内存+localStorage 缓存里，
// 刷新页面仍在，但换设备/清缓存会丢。这里明确提示并给出"导出数据"保命路径。
function qcOfflineBanner() {
  try {
    var box = document.getElementById('qcOfflineBanner');
    if (!box) return;
    if (!QC_CLOUD_RESTRICTED) { box.style.display = 'none'; return; }
    var key = 'qc_offline_banner_closed_v1';
    var closed = ''; try { closed = localStorage.getItem(key) || ''; } catch (e) {}
    var today = new Date().toISOString().slice(0, 10);
    if (closed === today) { box.style.display = 'none'; return; }
    box.style.display = '';
  } catch (e) {}
}
function qcOfflineBannerClose() {
  try { localStorage.setItem('qc_offline_banner_closed_v1', new Date().toISOString().slice(0, 10)); } catch (e) {}
  var box = document.getElementById('qcOfflineBanner');
  if (box) box.style.display = 'none';
}
// 【R33】CloudBase 专用：体验版资源点用尽后云函数被平台停用（SCF）或网关资源耗尽（PG/Auth）
  if (/InsufficientBalance|FUNCTIONS_INVOCATION_FAILED|Function is Unavailable|resource[\s_]?exhausted/i.test(s)) return true;
  return /exceed_egress_quota|exceed_egress|Service for this project is restricted|spend cap|restricted due to/i.test(s)
    || (/\b402\b/.test(s) && /restrict|quota|egress|payment required/i.test(s));
}
function qcMarkCloudRestricted(err) {
  if (QC_CLOUD_RESTRICTED) return true;
  if (!qcIsCloudRestricted(err)) return false;
  QC_CLOUD_RESTRICTED = true;
  try { setCloudStatus('云端资源已耗尽/停用（需管理员处理），当前显示本机缓存数据', 'var(--danger)'); } catch (e) {}
  try { if (typeof qcOfflineBanner === 'function') qcOfflineBanner(); } catch (e) {}
  try {
    showToast('云端已停用：环境资源点/出口额度已用尽，云函数与数据库被平台限制。数据未丢失，恢复后自动同步；当前显示本机缓存。', 'error');
  } catch (e) {}
  return true;
}
// 12 秒窗口内所有调用复用同一次网络请求，彻底消除重复下载。
var QC_MAINROW_PROMISE = null, QC_MAINROW_AT = 0, QC_MAINROW_TTL = 12000;
function qcFetchMainRow(force) {
  try { if (typeof cloudDb === 'undefined' || !cloudDb) return Promise.resolve(null); } catch (e) { return Promise.resolve(null); }
  var now = Date.now();
  if (!force && QC_MAINROW_PROMISE && (now - QC_MAINROW_AT) < QC_MAINROW_TTL) return QC_MAINROW_PROMISE;
  QC_MAINROW_AT = now;
  var q = cloudDb.from('qc_dashboard_state').select('state_key,state_json,updated_at').eq('state_key', 'main').limit(1)
    .then(function(res) {
      // 【20261123f】只有「真的拿到了数据且没有 error」才算一次成功读取。
      // 之前无论如何都记成功 → 402 被误判为「刚连上又抖动」，导致无限重试且文案永远说"短暂波动"。
      if (!res || res.error) { qcMarkCloudRestricted(res && res.error); return res; }
      QC_CLOUD_LAST_OK = Date.now();
      // 【20261123f】成功读到即解除「云端被限制」标记：管理员恢复额度后无需刷新页面即可继续使用
      if (QC_CLOUD_RESTRICTED) { QC_CLOUD_RESTRICTED = false; try { setCloudStatus('云端已恢复连接', 'var(--success)'); } catch (e) {} }
      return res;
    })
    .catch(function(err) { QC_MAINROW_PROMISE = null; QC_MAINROW_AT = 0; qcMarkCloudRestricted(err); throw err; });
  QC_MAINROW_PROMISE = q;
  return q;
}
// 【20261122d·时间戳探针】启动时先查几十字节的 updated_at（亚秒级返回，不下载 2.6MB 大包）：
// 本地缓存的 updated_at 与云端一致 → 缓存即云端最新，跳过全量下载，零切换零跳动；
// 不一致 → 才走单例全量下载，一次性切换到最新并弹明确提示。绝不回退、绝不来回跳。
var QC_MAIN_UPD_KEY = 'qc_main_updated_at_v1';
var QC_MAIN_FRESH_AT = 0;
var QC_BOOT_PROBE_PROMISE = null;
function qcToastOnce(msg, type) {
  try {
    var t = Date.now();
    if (qcToastOnce._at && t - qcToastOnce._at < 3000) return;
    qcToastOnce._at = t;
    if (typeof showToast === 'function') showToast(msg, type || 'success');
  } catch (e) {}
}
// 【20261123g】探针改为「短时效缓存」：5 秒内复用同一次请求（避免并发重复探测），
// 超过 5 秒重新查询。此前 Promise 永不失效，导致后续所有探测都返回旧值，
// 申诉同步 / 写前合并会误判"云端没变化"。传 true 可强制立即重查。
var QC_BOOT_PROBE_AT = 0;
function qcProbeMainUpd(force) {
  if (typeof cloudDb === 'undefined' || !cloudDb) return Promise.resolve(null);
  var now = Date.now();
  if (!force && QC_BOOT_PROBE_PROMISE && (now - QC_BOOT_PROBE_AT) < 5000) return QC_BOOT_PROBE_PROMISE;
  QC_BOOT_PROBE_AT = now;
  QC_BOOT_PROBE_PROMISE = cloudDb.from('qc_dashboard_state').select('updated_at').eq('state_key', 'main').limit(1)
    .then(function(res) {
      // 【20261123f】探针同样要区分硬错误：402 时不能当普通空结果继续走全量下载
      if (res && res.error) { qcMarkCloudRestricted(res.error); throw res.error; }
      var row = res.data && res.data.length ? res.data[0] : null;
      return row ? (row.updated_at || null) : 'EMPTY'; // 'EMPTY' = 云端 main 已被删除，必须走全量逻辑处理空库
    })
    .catch(function(err) { QC_BOOT_PROBE_PROMISE = null; QC_BOOT_PROBE_AT = 0; qcMarkCloudRestricted(err); throw err; });
  return QC_BOOT_PROBE_PROMISE;
}
// 从云端拉取 main，若与当前数据不同则整体刷新（明细 + 回邮 + 看板一起）
// 2026-11-21f：云端确认为「空库」时，把本地缓存与界面一并重置到全新空库状态。
// 删除后旧数据之所以会「复活」，是因为云端 main 已删、本地缓存仍留着旧数据，
// 此后任意 cloudSaveState() 都会把本地旧数据重新写回云端。这里从源头断开该链路。
function qcApplyEmptyCloudState() {
  // 【20261122f】清空前把现有数据快照备份到回收站键（qc_cache_trash_v1），万一误判可完整恢复
  try { if (results && results.length > 0) { try { localStorage.setItem('qc_cache_trash_v1', JSON.stringify({ t: Date.now(), cache: localStorage.getItem(QC_CACHE_KEY) || '', total: results.length })); } catch (e3) {} QC_LAST_GOOD_RESULTS = []; } } catch (e4) {}
  try { rawData = []; results = []; } catch (e) {}
  try { localStorage.removeItem(QC_CACHE_KEY); localStorage.removeItem(QC_CACHE_HASH_KEY); } catch (e) {}
  try { localStorage.removeItem('qc_dashboard_cache_v1'); localStorage.removeItem('qc_dashboard_cache_hash_v1'); } catch (e) {}
  try { if (window.location.hash && window.location.hash.indexOf('#d=') === 0) clearDataFromUrl(); } catch (e) {}
  QC_BOOTSTRAP_SYNCED = true;
  try { document.getElementById('detailEmpty').style.display = 'block'; } catch (e) {}
  try { document.getElementById('detailContent').style.display = 'none'; } catch (e) {}
  try { document.getElementById('dataInfo').style.display = 'none'; } catch (e) {}
  try { document.getElementById('detailBadge').textContent = '0'; } catch (e) {}
  try { document.getElementById('dashboardEmpty').style.display = 'block'; } catch (e) {}
  try { document.getElementById('dashboardContent').style.display = 'none'; } catch (e) {}
  try { setCloudStatus('云端为空库（数据已清空）', 'var(--success)'); } catch (e) {}
}
function qcFetchLatestAndRefresh(force) {
  try { if (typeof cloudDb === 'undefined' || !cloudDb) return Promise.resolve(false); } catch (e) { return Promise.resolve(false); }
  var now = Date.now();
  if (!force && (QC_FRESH_SYNC_BUSY || now - QC_FRESH_SYNC_AT < 5000)) return Promise.resolve(false);
  // 【20261122d】启动时等待时间戳探针结果再决定：缓存=云端最新 → 跳过全量下载（零跳动）；
  // 探针慢于 60ms 启动也不会竞态（这里主动 await 同一个探针 Promise）。
  if (!force && typeof qcProbeMainUpd === 'function') {
    QC_FRESH_SYNC_AT = now;
    return qcProbeMainUpd().catch(function() { return null; }).then(function(upd) {
      if (upd && upd !== 'EMPTY') {
        var cu = null; try { cu = localStorage.getItem(QC_MAIN_UPD_KEY); } catch (e) {}
        var hc = false; try { hc = !!localStorage.getItem(QC_CACHE_KEY); } catch (e) {}
        if (hc && cu && upd === cu) {
          QC_MAIN_FRESH_AT = Date.now(); QC_CLOUD_LAST_OK = Date.now(); QC_BOOTSTRAP_SYNCED = true;
          try { setCloudStatus('云端已连接 · 数据为最新', 'var(--success)'); } catch (e) {}
          return false;
        }
      }
      return qcFetchLatestAndRefresh(true, 0, true);
    });
  }
  QC_FRESH_SYNC_AT = now; QC_FRESH_SYNC_BUSY = true;
  var attempt = arguments.length > 1 ? arguments[1] : 0;   // 网络失败自动重试计数（最多2次）
  var reuseRow = arguments.length > 2 ? !!arguments[2] : false; // 【20261122d】探针触发时复用单例下载，避免双请求
  try {
    return qcLoadDeleteRegistry().then(function() {
    return qcFetchMainRow(force && !reuseRow).then(function(res){
      QC_FRESH_SYNC_BUSY = false;
      var row = res && res.data && res.data.length ? res.data[0] : null;
      if (!row || !row.state_json) {
        // 2026-11-21f：区分两种「读不到 main」，这是删除后旧数据复活的关键漏洞。
        // ① 查询成功但云端确实没有 main 行 = 用户主动清空后的合法空库 → 清空本地缓存与 UI，
        //    绝不能继续显示本机旧缓存（否则用户会以为没删掉，且写操作会把旧数据复活写回云端）。
        // ② 查询本身失败（res.error / 无 data 字段）= 网络异常 → 保留本地缓存并重试。
        // 【需求4·防误报】只有「明确服务端错误」或「无 data 字段」才算网络异常；
        // data=[]（合法的空库）必须连续两次确认为空才敢清空，避免单次抖动把线上数据当空库。
        var errObj = res && res.error;
        var hasDataField = !!(res && Object.prototype.hasOwnProperty.call(res, 'data'));
        // 【20261123f】云端被平台限制（402 出口超额等）属于不可重试的硬错误：立即停止重试并说明真实原因
        if (errObj && qcMarkCloudRestricted(errObj)) {
          if (attempt === 0) { try { if (typeof qcLoadCacheFast === 'function') qcLoadCacheFast(); } catch (e) {} }
          return false;
        }
        var isNetworkError = !!errObj || !hasDataField;
        if (!isNetworkError && res && Array.isArray(res.data)) {
          // data=[] 视为「疑似空库」：先不清空，交给下一轮再确认一次
          var emptySeen = (window.QC_EMPTY_CLOUD_SEEN || 0) + 1;
          window.QC_EMPTY_CLOUD_SEEN = emptySeen;
          if (emptySeen >= 3) {
            try { qcApplyEmptyCloudState(); } catch (e) {}
            window.QC_EMPTY_CLOUD_SEEN = 0;
          } else {
            try { setCloudStatus('云端返回空数据，正在二次确认…', 'var(--warning)'); } catch (e) {}
            if (attempt < 2) { setTimeout(function(){ try { qcFetchLatestAndRefresh(true, attempt + 1); } catch (e) {} }, 1500); }
          }
          return false;
        }
        if (!isNetworkError) return false;
        // 【需求4·防误报】若本会话近期成功读到过云端，则短暂失败属网络抖动：静默重试，不弹红字。
        var recentlyOk = (Date.now() - QC_CLOUD_LAST_OK) < 120000;
        if (recentlyOk) {
          try { setCloudStatus('云端短暂波动，正在自动重试…', 'var(--warning)'); } catch (e) {}
        } else {
          try { setCloudStatus('⚠ 暂时无法连接云端（已保留上次数据），正在自动重试…', 'var(--danger)'); } catch (e) {}
        }
        // 网络失败回退缓存：用本地缓存渲染，保证知识库/组织架构不丢失（缓存中含完整配置）
        if (attempt === 0) { try { if (typeof qcLoadCacheFast === 'function') qcLoadCacheFast(); } catch (e) {} }
        if (attempt < 2) { setTimeout(function(){ try { qcFetchLatestAndRefresh(true, attempt + 1); } catch (e) {} }, 6000); }
        else {
          // 【20261123f】重试已用尽：给出明确终态提示，不要继续显示"正在重试…"让用户无限等待
          try { setCloudStatus('云端读取失败（已保留本机数据）· 刷新页面重试', 'var(--danger)'); } catch (e) {}
        }
        return false;
      }
      try { if (row.updated_at) localStorage.setItem(QC_MAIN_UPD_KEY, row.updated_at); } catch (e) {}
      window.QC_EMPTY_CLOUD_SEEN = 0; // 【20261122f】成功读到数据即重置空库计数
      var d = qcDecodeStateJson(row.state_json); if (!d) {
        // 【需求4·防误报】解析失败多为压缩格式过渡态，静默重试即可，不误导用户"网络异常"
        try { setCloudStatus('云端数据校验中，正在重试…', 'var(--warning)'); } catch (e) {}
        if (attempt < 2) { setTimeout(function(){ try { qcFetchLatestAndRefresh(true, attempt + 1); } catch (e) {} }, 3000); }
        return false;
      }
      if (!d || !d.results || !d.rawData) return false;
      // 永久删除墓碑：过滤掉任何已删记录后再计算 hash / 刷新 UI
      try { qcFilterDeletedData(d); } catch (e) {}
      var cloudHash = qcStateHash(qcSlimPayloadString(d));
      var cachedHash = null; try { cachedHash = localStorage.getItem(QC_CACHE_HASH_KEY); } catch (e) {}
      // 本会话首次云端拉取：即使 hash 相同也强制刷新一次，确保 UI 一定等于云端最新（防本地旧缓存/网址旧快照残留）
      if (cachedHash === cloudHash && QC_BOOTSTRAP_SYNCED) {
        // 内容一致且已强制同步过：不动 UI，避免打断；确保回邮/缓存与云端一致（幂等）
        QC_CLOUD_LAST_OK = Date.now();
        try { setCloudStatus('云端已连接 · 数据为最新', 'var(--success)'); } catch (e) {}
        return false;
      }
      // 首次同步 或 有更新：整体替换（importAllData 内已按 rawData 覆盖回邮），并刷新缓存
      QC_BOOTSTRAP_SYNCED = true;
      QC_CLOUD_LAST_OK = Date.now();
      importAllData(d, 'cloud');
      qcSaveCacheFromPayload(d);
      try { if (window.location.hash && window.location.hash.indexOf('#d=') === 0) clearDataFromUrl(); } catch (e) {}
      try { setCloudStatus('已同步到最新数据', 'var(--success)'); } catch (e) {}
      try { qcToastOnce('检测到云端有更新，已切换为最新数据', 'success'); } catch (e) {}
      // 同步成功后强制刷新三色申诉角标（防止停留在旧缓存时的旧数字，如"待审核 1"）
      try { if (typeof qcRefreshAppealBadges === 'function') qcRefreshAppealBadges(); } catch (e) {}
      return true;
    });
    }).catch(function(err){
      // 网络失败：绝不能静默——状态栏红字提示 + 8秒后自动重试，最多重试2次
      QC_FRESH_SYNC_BUSY = false;
      // 【20261123f】云端被限制（402 等）不再重试，直接说明原因并保留缓存
      if (qcMarkCloudRestricted(err)) {
        if (attempt === 0) { try { if (typeof qcLoadCacheFast === 'function') qcLoadCacheFast(); } catch (e) {} }
        return false;
      }
      var recentlyOk2 = (Date.now() - QC_CLOUD_LAST_OK) < 120000;
      try { setCloudStatus(recentlyOk2 ? '云端短暂波动，正在自动重试…' : '⚠ 暂时无法连接云端（已保留上次数据），正在自动重试…', recentlyOk2 ? 'var(--warning)' : 'var(--danger)'); } catch (e) {}
      if (attempt === 0) { try { if (typeof qcLoadCacheFast === 'function') qcLoadCacheFast(); } catch (e) {} }
      if (attempt < 2) { setTimeout(function(){ try { qcFetchLatestAndRefresh(true, attempt + 1); } catch (e) {} }, 6000); }
      else { try { setCloudStatus('云端读取失败（已保留本机数据）· 刷新页面重试', 'var(--danger)'); } catch (e) {} }
      return false;
    });
  } catch (e) { QC_FRESH_SYNC_BUSY = false; return Promise.resolve(false); }
}
// ============================================================
// 【20261124·需求1】强制同步：每天「总计」最多 3 次（不分账号、不分设备）
//  - 计数存两份：localStorage（本机，立即生效）+ 云端小行 qc_force_clicks（跨设备合并取大值）
//  - 云端读取失败/超时 → 只按本机计数放行，绝不因为计数读不到而卡死功能
//  - 每天 0 点按日期自动归零（不用定时器，比较日期即可）
// ============================================================
var QC_FORCE_LIMIT = 3;
var QC_FORCE_ROW = 'qc_force_clicks';
var QC_FORCE_CLICK_KEY = 'qc_force_click_v1';
function qcForceLocalClicks() {
  try {
    var o = JSON.parse(localStorage.getItem(QC_FORCE_CLICK_KEY) || 'null');
    if (!o || o.date !== qcAppealTodayStr()) return 0;
    var n = parseInt(o.n, 10); return n > 0 ? n : 0;
  } catch (e) { return 0; }
}
function qcForceSetLocalClicks(n) {
  try { localStorage.setItem(QC_FORCE_CLICK_KEY, JSON.stringify({ date: qcAppealTodayStr(), n: n })); } catch (e) {}
}
// 读云端今日已用次数（小行，几十字节；失败一律按 0 处理，不阻塞）
function qcForceCloudClicks() {
  if (typeof cloudDb === 'undefined' || !cloudDb) return Promise.resolve(0);
  var p = cloudDb.from('qc_dashboard_state').select('state_json').eq('state_key', QC_FORCE_ROW).limit(1)
    .then(function (res) {
      var row = res && res.data && res.data.length ? res.data[0] : null;
      if (!row || !row.state_json) return 0;
      var o = null; try { o = JSON.parse(row.state_json); } catch (e) { return 0; }
      if (!o || o.date !== qcAppealTodayStr()) return 0;
      var n = parseInt(o.n, 10); return n > 0 ? n : 0;
    }).catch(function () { return 0; });
  return Promise.race([p, new Promise(function (r) { setTimeout(function () { r(0); }, 2000); })]);
}
function qcForcePushCloudClicks(n) {
  if (typeof cloudDb === 'undefined' || !cloudDb) return;
  try {
    cloudDb.from('qc_dashboard_state').upsert({
      state_key: QC_FORCE_ROW,
      state_json: JSON.stringify({ date: qcAppealTodayStr(), n: n, at: new Date().toISOString() }),
      updated_by: 'force-sync'
    }, { onConflict: 'state_key' }).then(function () {}, function () {});
  } catch (e) {}
}
// 刷新按钮文案 / 置灰状态（每次登录、每次点击、每次开页面都调用；纯本地零流量）
function qcRefreshForceSyncBtn() {
  var b = document.getElementById('forceSyncBtn'); if (!b) return;
  var used = qcForceLocalClicks();
  var left = Math.max(0, QC_FORCE_LIMIT - used);
  b.textContent = '🔄 强制同步' + (left < QC_FORCE_LIMIT ? '（今日剩 ' + left + ' 次）' : '');
  if (left <= 0) {
    b.disabled = true; b.style.opacity = '0.55'; b.style.cursor = 'not-allowed';
    b.title = '今日 3 次强制同步已用完（总量限制，不分账号与设备），明天 0 点后自动恢复';
  } else {
    b.disabled = false; b.style.opacity = ''; b.style.cursor = '';
    b.title = '仅管理员可用 · 每天总计 3 次（今日剩 ' + left + ' 次）：清除本机旧缓存，强制用云端最新数据刷新（含他人申诉/审核）';
  }
}
// 预占一次额度：本机立即 +1，云端取大值后同步（两台设备同时点最多可能多放行 1 次，可接受）
function qcForceReserveClick() {
  var local = qcForceLocalClicks();
  if (local >= QC_FORCE_LIMIT) return Promise.resolve(false);
  return qcForceCloudClicks().then(function (cloud) {
    var base = Math.max(local, cloud || 0);
    if (base >= QC_FORCE_LIMIT) { qcForceSetLocalClicks(base); qcRefreshForceSyncBtn(); return false; }
    var n = base + 1;
    qcForceSetLocalClicks(n);
    qcForcePushCloudClicks(n);
    qcRefreshForceSyncBtn();
    return true;
  });
}
// 登录后刷新按钮 + 跨设备合并今日已用次数（60 秒内只读一次云端，避免重复请求）
var QC_FORCE_LIMIT_SYNC_AT = 0;
function qcForceLimitRefresh() {
  try { qcRefreshForceSyncBtn(); } catch (e) {}
  if (Date.now() - QC_FORCE_LIMIT_SYNC_AT < 60000) return;
  QC_FORCE_LIMIT_SYNC_AT = Date.now();
  try {
    if (typeof AUTH === 'undefined' || !AUTH || AUTH.role !== 'admin') return;
    qcForceCloudClicks().then(function (cloud) {
      if ((cloud || 0) > qcForceLocalClicks()) { qcForceSetLocalClicks(cloud); qcRefreshForceSyncBtn(); }
    });
  } catch (e) {}
}
// 一键强制同步（诊断/自救按钮）：彻底清掉本机旧缓存与 URL 旧快照，重置首次同步标志，
// 无条件用云端 main 全量刷新 UI，并把申诉条数直接显示出来，便于确认"是否真的同步到了最新"。
function qcForceResync() {
  try {
    if (typeof AUTH !== 'undefined' && AUTH && AUTH.role !== 'admin') {
      showToast('仅管理员可执行强制同步', 'error');
      return Promise.resolve(false);
    }
  } catch (e) {}
  if (qcForceLocalClicks() >= QC_FORCE_LIMIT) {
    try { showToast('今日 3 次强制同步已用完，明天 0 点后自动恢复（该额度为全系统总量，不分账号与设备）', 'error'); } catch (e) {}
    qcRefreshForceSyncBtn();
    return Promise.resolve(false);
  }
  return qcForceReserveClick().then(function (allowed) {
    if (!allowed) {
      try { showToast('今日 3 次强制同步已用完，明天 0 点后自动恢复（该额度为全系统总量，不分账号与设备）', 'error'); } catch (e) {}
      return false;
    }
    return qcForceResyncExec();
  });
}
function qcForceResyncExec() {
  // 【20261124·需求1】强制同步仅管理员可用（按钮已对非管理员隐藏，这里再兜一层，防止控制台直接调用）
  try {
    if (typeof AUTH !== 'undefined' && AUTH && AUTH.role !== 'admin') {
      showToast('仅管理员可执行强制同步', 'error');
      return Promise.resolve(false);
    }
  } catch (e) {}
  try { localStorage.removeItem(QC_CACHE_KEY); localStorage.removeItem(QC_CACHE_HASH_KEY); } catch (e) {}
  try { localStorage.removeItem('qc_dashboard_cache_v1'); localStorage.removeItem('qc_dashboard_cache_hash_v1'); } catch (e) {}
  try { if (window.location.hash && window.location.hash.indexOf('#d=') === 0) clearDataFromUrl(); } catch (e) {}
  QC_BOOTSTRAP_SYNCED = false;
  QC_FRESH_SYNC_AT = 0; QC_FRESH_SYNC_BUSY = false;
  try { qcLoadLocalRegistry(); } catch (e) {}
  showToast('正在强制从云端同步最新数据…', 'info');
  return qcFetchLatestAndRefresh(true).then(function (ok) {
    var total = (typeof results !== 'undefined' && results) ? results.length : 0;
    var appeal = 0;
    try { appeal = (typeof qcAppealCounts === 'function') ? 0 : 0; } catch (e) {}
    // 直接统计云端最新申诉条数（不受已读影响），给用户一个明确的确认数字
    var appealAll = 0;
    try {
      for (var i = 0; i < results.length; i++) {
        var a = results[i] && results[i].appeal;
        if (a && a.status && a.status !== '无申诉') appealAll++;
      }
    } catch (e) {}
    try { qcRefreshAppealBadges(); } catch (e) {}
    // 【20261123f】云端被限制时，"同步完成"是假象：明确告知用户读到的是本机数据
    if (QC_CLOUD_RESTRICTED) {
      showToast('无法同步：云端服务已超额停用（出口流量超额）。当前显示的是本机缓存 ' + total + ' 条，恢复后重新同步即可。', 'error');
      try { setCloudStatus('云端已停用（出口超额）· 当前为本机缓存 ' + total + ' 条', 'var(--danger)'); } catch (e) {}
      return false;
    }
    var msg = '同步完成：共 ' + total + ' 条数据，其中 ' + appealAll + ' 条申诉' + (ok ? '（已用云端最新数据刷新）' : '（云端数据无变化）');
    showToast(msg, 'success');
    try { setCloudStatus('已强制同步 · ' + total + ' 条 · 申诉 ' + appealAll, 'var(--success)'); } catch (e) {}
    // 强制同步已把 main 整包拉下来，等于今天的申诉同步也做完了：记下当天，避免 9 点闸门再下载一次
    try { qcAppealMarkSyncedToday(); } catch (e) {}
    return ok;
  });
}
// 【20261122b·需求2】禁止切标签页/窗口聚焦时自动刷新数据。
// 数据刷新只保留三个触发点：① 打开页面时 ② 用户点「🔄 强制同步」按钮 ③ 导入/上传数据保存后。
// 避免切回页面时云端旧数据覆盖本地新数据，导致"数据来回跳动"。
// v2 缓存命名空间：旧版(v1)缓存可能在特定机器上与云端 hash 巧合一致、导致"数据为最新"短路却仍是旧申诉数据。
// 升命名空间后本机旧缓存被彻底弃用，首次一定走云端全量刷新，避免"别人刷新了、我这台没刷新"。
var QC_CACHE_KEY = 'qc_dashboard_cache_v2';
var QC_CACHE_HASH_KEY = 'qc_dashboard_cache_hash_v2';
function qcStateHash(s) { var h = 5381; for (var i = 0; i < s.length; i++) { h = ((h << 5) + h + s.charCodeAt(i)) | 0; } return (h >>> 0).toString(36) + '-' + s.length; }
function qcSlimPayloadString(data) {
  try {
    var slim = {}; for (var k in data) slim[k] = data[k];
    if (data.results) slim.results = data.results.map(function(r){ var c={}; for(var kk in r){ if(kk!=='reply' && kk!=='aiRaw') c[kk]=r[kk]; } return c; });
    if (data.rawData) slim.rawData = data.rawData.map(function(d){ var c={}; for(var kk in d){ if(kk!=='reply') c[kk]=d[kk]; } return c; });
    return JSON.stringify(slim);
  } catch (e) { return ''; }
}
// 【20261122e·localStorage 防护】旧版遗留键清理：v1 缓存早已被 v2 取代，
// 若还在会白占几百 KB~几 MB 空间；若 v2 缺失而 v1 还在则先迁移再清，保证不丢缓存。
var QC_LAST_WRITE_HASH_KEY = 'qc_last_write_hash_v1';
var QC_WRITE_PROMISE = null;
function qcCleanupLegacyStorage() {
  try {
    var v2 = localStorage.getItem(QC_CACHE_KEY);
    var v1 = localStorage.getItem('qc_dashboard_cache_v1');
    if (!v2 && v1) {
      try { localStorage.setItem(QC_CACHE_KEY, v1); } catch (e) {}
      var h1 = localStorage.getItem('qc_dashboard_cache_hash_v1');
      if (h1) { try { localStorage.setItem(QC_CACHE_HASH_KEY, h1); } catch (e) {} }
    }
    localStorage.removeItem('qc_dashboard_cache_v1');
    localStorage.removeItem('qc_dashboard_cache_hash_v1');
  } catch (e) {}
}

// ===== 20261202perf：大包压缩移出主线程 =====
// 根因：2803 条明细解压后约 13MB，每次申诉审核/撤回/更新保存都要
// compressToBase64 + compressToUTF16 各压缩一次，主线程同步冻结约 5 秒/次，
// Chrome 直接弹「此页面没有响应」。这里把压缩放到 Worker 后台线程，
// 输出格式与同步调用逐字节一致（LZ1: base64 / UTF16），云端和本机缓存格式不变，
// 写入次数与流量也不变。Worker 不可用时自动回退同步压缩，功能不受影响。
var QC_COMPRESS_WORKER = null, QC_COMPRESS_SEQ = 0, QC_COMPRESS_PENDING = {};
var QC_COMPRESS_WORKER_SRC = "var LZString=function(){var r=String.fromCharCode,o=\"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=\",n=\"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+-$\",e={};function t(r,o){if(!e[r]){e[r]={};for(var n=0;n<r.length;n++)e[r][r.charAt(n)]=n}return e[r][o]}var i={compressToBase64:function(r){if(null==r)return\"\";var n=i._compress(r,6,function(r){return o.charAt(r)});switch(n.length%4){default:case 0:return n;case 1:return n+\"===\";case 2:return n+\"==\";case 3:return n+\"=\"}},decompressFromBase64:function(r){return null==r?\"\":\"\"==r?null:i._decompress(r.length,32,function(n){return t(o,r.charAt(n))})},compressToUTF16:function(o){return null==o?\"\":i._compress(o,15,function(o){return r(o+32)})+\" \"},decompressFromUTF16:function(r){return null==r?\"\":\"\"==r?null:i._decompress(r.length,16384,function(o){return r.charCodeAt(o)-32})},compressToUint8Array:function(r){for(var o=i.compress(r),n=new Uint8Array(2*o.length),e=0,t=o.length;e<t;e++){var s=o.charCodeAt(e);n[2*e]=s>>>8,n[2*e+1]=s%256}return n},decompressFromUint8Array:function(o){if(null==o)return i.decompress(o);for(var n=new Array(o.length/2),e=0,t=n.length;e<t;e++)n[e]=256*o[2*e]+o[2*e+1];var s=[];return n.forEach(function(o){s.push(r(o))}),i.decompress(s.join(\"\"))},compressToEncodedURIComponent:function(r){return null==r?\"\":i._compress(r,6,function(r){return n.charAt(r)})},decompressFromEncodedURIComponent:function(r){return null==r?\"\":\"\"==r?null:(r=r.replace(/ /g,\"+\"),i._decompress(r.length,32,function(o){return t(n,r.charAt(o))}))},compress:function(o){return i._compress(o,16,function(o){return r(o)})},_compress:function(r,o,n){if(null==r)return\"\";var e,t,i,s={},u={},a=\"\",p=\"\",c=\"\",l=2,f=3,h=2,d=[],m=0,v=0;for(i=0;i<r.length;i+=1)if(a=r.charAt(i),Object.prototype.hasOwnProperty.call(s,a)||(s[a]=f++,u[a]=!0),p=c+a,Object.prototype.hasOwnProperty.call(s,p))c=p;else{if(Object.prototype.hasOwnProperty.call(u,c)){if(c.charCodeAt(0)<256){for(e=0;e<h;e++)m<<=1,v==o-1?(v=0,d.push(n(m)),m=0):v++;for(t=c.charCodeAt(0),e=0;e<8;e++)m=m<<1|1&t,v==o-1?(v=0,d.push(n(m)),m=0):v++,t>>=1}else{for(t=1,e=0;e<h;e++)m=m<<1|t,v==o-1?(v=0,d.push(n(m)),m=0):v++,t=0;for(t=c.charCodeAt(0),e=0;e<16;e++)m=m<<1|1&t,v==o-1?(v=0,d.push(n(m)),m=0):v++,t>>=1}0==--l&&(l=Math.pow(2,h),h++),delete u[c]}else for(t=s[c],e=0;e<h;e++)m=m<<1|1&t,v==o-1?(v=0,d.push(n(m)),m=0):v++,t>>=1;0==--l&&(l=Math.pow(2,h),h++),s[p]=f++,c=String(a)}if(\"\"!==c){if(Object.prototype.hasOwnProperty.call(u,c)){if(c.charCodeAt(0)<256){for(e=0;e<h;e++)m<<=1,v==o-1?(v=0,d.push(n(m)),m=0):v++;for(t=c.charCodeAt(0),e=0;e<8;e++)m=m<<1|1&t,v==o-1?(v=0,d.push(n(m)),m=0):v++,t>>=1}else{for(t=1,e=0;e<h;e++)m=m<<1|t,v==o-1?(v=0,d.push(n(m)),m=0):v++,t=0;for(t=c.charCodeAt(0),e=0;e<16;e++)m=m<<1|1&t,v==o-1?(v=0,d.push(n(m)),m=0):v++,t>>=1}0==--l&&(l=Math.pow(2,h),h++),delete u[c]}else for(t=s[c],e=0;e<h;e++)m=m<<1|1&t,v==o-1?(v=0,d.push(n(m)),m=0):v++,t>>=1;0==--l&&(l=Math.pow(2,h),h++)}for(t=2,e=0;e<h;e++)m=m<<1|1&t,v==o-1?(v=0,d.push(n(m)),m=0):v++,t>>=1;for(;;){if(m<<=1,v==o-1){d.push(n(m));break}v++}return d.join(\"\")},decompress:function(r){return null==r?\"\":\"\"==r?null:i._decompress(r.length,32768,function(o){return r.charCodeAt(o)})},_decompress:function(o,n,e){var t,i,s,u,a,p,c,l=[],f=4,h=4,d=3,m=\"\",v=[],g={val:e(0),position:n,index:1};for(t=0;t<3;t+=1)l[t]=t;for(s=0,a=Math.pow(2,2),p=1;p!=a;)u=g.val&g.position,g.position>>=1,0==g.position&&(g.position=n,g.val=e(g.index++)),s|=(u>0?1:0)*p,p<<=1;switch(s){case 0:for(s=0,a=Math.pow(2,8),p=1;p!=a;)u=g.val&g.position,g.position>>=1,0==g.position&&(g.position=n,g.val=e(g.index++)),s|=(u>0?1:0)*p,p<<=1;c=r(s);break;case 1:for(s=0,a=Math.pow(2,16),p=1;p!=a;)u=g.val&g.position,g.position>>=1,0==g.position&&(g.position=n,g.val=e(g.index++)),s|=(u>0?1:0)*p,p<<=1;c=r(s);break;case 2:return\"\"}for(l[3]=c,i=c,v.push(c);;){if(g.index>o)return\"\";for(s=0,a=Math.pow(2,d),p=1;p!=a;)u=g.val&g.position,g.position>>=1,0==g.position&&(g.position=n,g.val=e(g.index++)),s|=(u>0?1:0)*p,p<<=1;switch(c=s){case 0:for(s=0,a=Math.pow(2,8),p=1;p!=a;)u=g.val&g.position,g.position>>=1,0==g.position&&(g.position=n,g.val=e(g.index++)),s|=(u>0?1:0)*p,p<<=1;l[h++]=r(s),c=h-1,f--;break;case 1:for(s=0,a=Math.pow(2,16),p=1;p!=a;)u=g.val&g.position,g.position>>=1,0==g.position&&(g.position=n,g.val=e(g.index++)),s|=(u>0?1:0)*p,p<<=1;l[h++]=r(s),c=h-1,f--;break;case 2:return v.join(\"\")}if(0==f&&(f=Math.pow(2,d),d++),l[c])m=l[c];else{if(c!==h)return null;m=i+i.charAt(0)}v.push(m),l[h++]=i+m.charAt(0),i=m,0==--f&&(f=Math.pow(2,d),d++)}}};return i}();\"function\"==typeof define&&define.amd?define(function(){return LZString}):\"undefined\"!=typeof module&&null!=module?module.exports=LZString:\"undefined\"!=typeof angular&&null!=angular&&angular.module(\"LZString\",[]).factory(\"LZString\",function(){return LZString});" + '\n' + [
  'self.onmessage = function(e) {',
  '  var d = e.data || {}, mode = d.mode, buf = d.buf, id = d.id;',
  '  try {',
  '    var json = new TextDecoder().decode(new Uint8Array(buf));',
  '    var out = (mode === "utf16" ? LZString.compressToUTF16(json) : (mode === "uri" ? LZString.compressToEncodedURIComponent(json) : LZString.compressToBase64(json)));',
  '    var outBuf = new TextEncoder().encode(out).buffer;',
  '    self.postMessage({ id: id, ok: true, buf: outBuf }, [outBuf]);',
  '  } catch (err) { self.postMessage({ id: id, ok: false, error: String(err) }); }',
  '};'
].join('\n');
function qcCompressAsync(json, mode) {
  return new Promise(function (resolve, reject) {
    var fallback = function (why) { try { window.__FALLBACK = (window.__FALLBACK||[]).concat([why||'unknown']); } catch(e0) {}
      try { resolve(mode === 'utf16' ? LZString.compressToUTF16(json) : (mode === 'uri' ? LZString.compressToEncodedURIComponent(json) : LZString.compressToBase64(json))); }
      catch (e) { reject(e); }
    };
    try {
      if (typeof Worker === 'undefined' || !LZString) { fallback('no-worker'); return; }
      if (!QC_COMPRESS_WORKER) {
        var url = URL.createObjectURL(new Blob([QC_COMPRESS_WORKER_SRC], { type: 'text/javascript' }));
        QC_COMPRESS_WORKER = new Worker(url);
        QC_COMPRESS_WORKER.onmessage = function (e) {
          var d = e.data || {}, p = QC_COMPRESS_PENDING[d.id];
          if (!p) return;
          delete QC_COMPRESS_PENDING[d.id];
          if (d.ok) p.resolve(new TextDecoder().decode(new Uint8Array(d.buf))); else p.reject(new Error(d.error || 'compress failed'));
        };
        QC_COMPRESS_WORKER.onerror = function (e) { try { window.__WERR=(window.__WERR||[]).concat([String(e&&e.message||e)]); } catch(ex) {}
          QC_COMPRESS_WORKER = null;
          for (var k in QC_COMPRESS_PENDING) { if (QC_COMPRESS_PENDING[k]) QC_COMPRESS_PENDING[k].reject(new Error('worker error')); }
          QC_COMPRESS_PENDING = {};
        };
      }
      var id = ++QC_COMPRESS_SEQ;
      QC_COMPRESS_PENDING[id] = { resolve: resolve, reject: reject };
      // 字符串直接 postMessage 会触发 6 秒级结构化克隆，TextEncoder 也要 5 秒；
      // Blob.arrayBuffer() 由浏览器内部线程完成 UTF-8 编码，主线程零阻塞，再 Transfer 给 Worker。
      var blob = new Blob([json], { type: 'text/plain' });
      blob.arrayBuffer().then(function (buf) {
        QC_COMPRESS_WORKER.postMessage({ id: id, mode: mode, buf: buf }, [buf]);
      }).catch(function (e) { fallback('blob:'+String(e&&e.message||e)); });
    } catch (e) { fallback('ctor:'+String(e&&e.message||e)); }
  });
}
function qcSaveCacheFromPayloadAsync(json) {
  if (!json) return Promise.resolve(false);
  return qcCompressAsync(json, 'utf16').then(function (enc) {
    try {
      if (enc.length > 4500000) { try { console.warn('[QC] 本机缓存体积接近上限：' + enc.length + ' 字符'); } catch (e0) {} }
      try { localStorage.setItem(QC_CACHE_KEY, enc); } catch (e1) {
        try { qcCleanupLegacyStorage(); } catch (e2) {}
        try { localStorage.setItem(QC_CACHE_KEY, enc); } catch (e3) {
          try { console.warn('[QC] localStorage 空间不足，本机缓存已停用，页面改为纯云端模式'); } catch (e4) {}
          try { localStorage.removeItem(QC_CACHE_KEY); localStorage.removeItem(QC_CACHE_HASH_KEY); } catch (e5) {}
          return false;
        }
      }
      try { localStorage.setItem(QC_CACHE_HASH_KEY, qcStateHash(json)); } catch (e6) {}
      return true;
    } catch (e) { return false; }
  }).catch(function () { return false; });
}
function qcSaveCacheFromPayload(dataObj) {
  try {
    if (typeof LZString === 'undefined' || !dataObj || !dataObj.results || !dataObj.rawData) return Promise.resolve(false);
    var json = qcSlimPayloadString(dataObj);
    return qcSaveCacheFromPayloadAsync(json);
  } catch (e) { return Promise.resolve(false); }
}
function _qcSaveCacheFromPayload_LEGACY(dataObj) {
  try {
    if (typeof LZString === 'undefined' || !dataObj || !dataObj.results || !dataObj.rawData) return;
    var json = qcSlimPayloadString(dataObj);
    if (!json) return;
    var enc = LZString.compressToUTF16(json);
    // 【20261122e】体积警戒：缓存超过 4.5M 字符（localStorage 限额约 5M）说明数据膨胀，提前预警
    if (enc.length > 4500000) { try { console.warn('[QC] 本机缓存体积接近上限：' + enc.length + ' 字符'); } catch (e) {} }
    try {
      localStorage.setItem(QC_CACHE_KEY, enc);
    } catch (e1) {
      // 【20261122e】空间不足：先清旧版遗留键再重试一次；仍失败则停用本机缓存（页面自动切纯云端模式，功能不受影响）
      try { qcCleanupLegacyStorage(); } catch (e2) {}
      try {
        localStorage.setItem(QC_CACHE_KEY, enc);
      } catch (e3) {
        try { console.warn('[QC] localStorage 空间不足，本机缓存已停用，页面改为纯云端模式'); } catch (e4) {}
        try { localStorage.removeItem(QC_CACHE_KEY); localStorage.removeItem(QC_CACHE_HASH_KEY); } catch (e5) {}
        return;
      }
    }
    try { localStorage.setItem(QC_CACHE_HASH_KEY, qcStateHash(json)); } catch (e6) {}
  } catch (e) { /* localStorage 满或不可用，静默跳过，不影响主流程 */ }
}
function qcLoadCacheFast() {
  try {
    var enc = localStorage.getItem(QC_CACHE_KEY);
    if (!enc || typeof LZString === 'undefined') return false;
    var json = LZString.decompressFromUTF16(enc);
    if (!json) return false;
    var data = JSON.parse(json);
    if (!data || !data.results || !data.rawData || !data.results.length) return false;
    importAllData(data, 'local');
    setCloudStatus('本地缓存已加载，正在同步云端…', 'var(--warning)');
    if (typeof qcRefreshAppealBadges === 'function') { try { qcRefreshAppealBadges(); } catch (e) {} }
    return true;
  } catch (e) { return false; }
}
function qcCacheSyncFromCloud(data, rawStateJson) {
  // rawStateJson 是云端原始字符串（可能含旧格式的冗余 reply），用它判断云端 vs 缓存是否一致
  try {
    var cloudJson = qcSlimPayloadString(data);
    var cloudHash = qcStateHash(cloudJson);
    var cachedHash = null;
    try { cachedHash = localStorage.getItem(QC_CACHE_HASH_KEY); } catch (e) {}
    // 检测旧格式：云端 results 仍带 reply（冗余），后台静默写回一次瘦身版，下次下载更快
    var isFat = !!(data.results && data.results.length && typeof data.results[0].reply === 'string');
    if (isFat && typeof cloudSaveState === 'function') {
      setTimeout(function() { try { cloudSaveState().catch(function(){}); } catch (e) {} }, 2000);
    }
    // 启动后首次云端同步：无条件用云端数据刷新 UI，避免网址#d=旧快照/本地旧缓存残留导致"刷新后看不到更新"
    if (cachedHash === cloudHash && QC_BOOTSTRAP_SYNCED) {
      // 缓存数据与云端一致且本会话已强制同步过一次：不重复渲染打断用户
      try { qcSaveCacheFromPayloadAsync(cloudJson); } catch (e) {}
      setCloudStatus('云端已连接', 'var(--success)');
      return;
    }
    // 首次同步 或 云端有更新：重新渲染并刷新缓存
    QC_BOOTSTRAP_SYNCED = true;
    importAllData(data, 'cloud');
    qcSaveCacheFromPayload(data);
    try { qcToastOnce('检测到云端有更新，已切换为最新数据', 'success'); } catch (e) {}
    // 首次同步后清除网址里的旧 #d= 快照，避免下次刷新又灌入旧数据
    try { if (window.location.hash && window.location.hash.indexOf('#d=') === 0) clearDataFromUrl(); } catch (e) {}
  } catch (e) { QC_BOOTSTRAP_SYNCED = true; importAllData(data, 'cloud'); }
}
// ============================================================
// Tab 切换
// ============================================================
// ===== 管理员权限（2026-11-03）：底层逻辑仅管理员可修改，其他人只读 =====
var ADMIN_KEY = 'XianXian-QC-2026';
function isAdminMode() { return document.body && document.body.classList.contains('admin-mode'); }
function requireAdmin(label) { if (isAdminMode()) return true; showToast('「' + (label || '该操作') + '」需要管理员权限：请用管理员账号登录', 'error'); return false; }
function updateAdminBadge() { var b = document.getElementById('adminBadge'); if (b) b.style.display = 'none'; if (typeof qcUpdateUserChip === 'function') qcUpdateUserChip(); }
// ---- 质检逻辑板块：仅管理员可见（非管理员时把内容从 DOM 摘掉，防止直接查看元素） ----
var QC_LOGIC_HTML_CACHE = null;
function qcLogicLock() {
  var box = document.getElementById('tab-qclogic');
  if (!box) return;
  if (QC_LOGIC_HTML_CACHE === null) QC_LOGIC_HTML_CACHE = box.innerHTML;
  box.innerHTML = '<div class="card"><div class="card-body" style="padding:44px 24px;text-align:center;color:var(--gray-500);font-size:13px;">🔒 判分逻辑仅管理员可见<br><span style="font-size:12px;color:var(--gray-400);">请使用带管理员密钥的链接打开页面，或点击右上角「管理员登录」。普通访客只能查看质检明细、数据看板与对外标准。</span></div></div>';
}
function qcLogicUnlock() {
  var box = document.getElementById('tab-qclogic');
  if (!box) return;
  if (QC_LOGIC_HTML_CACHE !== null) { box.innerHTML = QC_LOGIC_HTML_CACHE; QC_LOGIC_HTML_CACHE = null; }
  if (document.getElementById('qcLogicScoreTableWrap')) renderQcLogic();
}
function initAdminMode() { updateAdminBadge(); if (isAdminMode()) { qcLogicUnlock(); } else { qcLogicLock(); } }
function adminLogin() { var k = prompt('请输入管理员密钥：'); if (k === null) return; if (k === ADMIN_KEY) { sessionStorage.setItem('qc_admin', '1'); document.body.classList.add('admin-mode'); updateAdminBadge(); qcLogicUnlock(); showToast('管理模式已开启：可修改底层逻辑', 'success'); } else { showToast('管理员密钥错误', 'error'); } }
function adminLogout() { sessionStorage.removeItem('qc_admin'); document.body.classList.remove('admin-mode'); updateAdminBadge(); var qcTab = document.getElementById('tab-qclogic'); if (qcTab && qcTab.classList.contains('active')) switchTabByName('detail'); qcLogicLock(); showToast('已退出管理模式，页面转为只读', 'info'); }
function switchTab(tabName, el) {
  if (tabName === 'qclogic' && !isAdminMode()) { showToast('「质检逻辑」仅管理员可查看', 'error'); return; }
  if (tabName === 'users' && !qcCan('user.manage')) { showToast('「人员管理」仅管理员可见', 'error'); return; }
  var tabs = document.querySelectorAll('.tab-item');
  var contents = document.querySelectorAll('.tab-content');
  for (var i = 0; i < tabs.length; i++) tabs[i].classList.remove('active');
  for (var j = 0; j < contents.length; j++) contents[j].classList.remove('active');
  el.classList.add('active');
  document.getElementById('tab-' + tabName).classList.add('active');
  // 记住当前页签：刷新后恢复到用户离开时所在的页面（配合 qcRestoreTab）
  try { sessionStorage.setItem('qc_active_tab', tabName); } catch (e) {}
  if (tabName === 'dashboard') setTimeout(qcSyncDashboard, 50);
  if (tabName === 'standard') setTimeout(renderStandard, 50);
  if (tabName === 'qclogic') setTimeout(renderQcLogic, 50);
  if (tabName === 'knowledge') setTimeout(renderKnowledgeBase, 50);
  if (tabName === 'org') setTimeout(renderOrg, 50);
}

// ============================================================
// 上传弹窗
// ============================================================
function openUploadModal() { if (!requireAdmin('上传数据')) return;
  if (!requireCloudAdmin()) return;
  document.getElementById('uploadModal').classList.add('show');
  setupUploadDragDrop();
}
function closeUploadModal() {
  document.getElementById('uploadModal').classList.remove('show');
}
function setupUploadDragDrop() {
  var zone = document.getElementById('uploadZone');
  if (!zone) return;
  zone.ondragover = function(e) { e.preventDefault(); zone.classList.add('dragover'); };
  zone.ondragleave = function(e) { e.preventDefault(); zone.classList.remove('dragover'); };
  zone.ondrop = function(e) {
    e.preventDefault();
    zone.classList.remove('dragover');
    var file = e.dataTransfer.files[0];
    if (file) { closeUploadModal(); processFile(file); }
  };
}
function handleFileSelect(event) {
  var file = event.target.files[0];
  if (!file) return;
  closeUploadModal();
  processFile(file);
  event.target.value = '';
}

// ============================================================
// 文件解析（增强版：多编码、多分隔符、XLSX容错）
// ============================================================
function processFile(file) {
  var name = file.name.toLowerCase();
  // 默认追加；管理员可在弹窗里明确选择「清空后上传」（需二次确认）。后端工具一律追加。
  var mode = 'append';
  var radios = document.getElementsByName('uploadMode');
  for (var r = 0; r < radios.length; r++) { if (radios[r].checked) { mode = radios[r].value; break; } }

  if (name.indexOf('.csv') >= 0) {
    readCSVMultiEncoding(file, function(text) {
      try { var data = parseCSV(text); afterParse(data, mode); }
      catch(err) { showToast('CSV解析失败: ' + err.message, 'error'); }
    });
  } else if (name.indexOf('.xlsx') >= 0 || name.indexOf('.xls') >= 0) {
    if (!HAS_XLSX) { showToast('Excel解析库未加载，请刷新页面重试或使用CSV格式', 'error'); return; }
    var reader = new FileReader();
    reader.onload = function(e) {
      try {
        var wb = XLSX.read(e.target.result, { type: 'array' });
        var data = null;
        for (var s = 0; s < wb.SheetNames.length; s++) {
          var ws = wb.Sheets[wb.SheetNames[s]];
          var sd = XLSX.utils.sheet_to_json(ws, { header: 1, raw: false, defval: '' });
          if (sd && sd.length > 1) {
            var hasHeader = false;
            for (var h = 0; h < sd[0].length; h++) {
              if (String(sd[0][h] || '').trim()) { hasHeader = true; break; }
            }
            if (hasHeader) { data = sd; break; }
          }
        }
        if (!data) { showToast('文件中未找到有效数据', 'error'); return; }
        afterParse(data, mode);
      } catch(err) { showToast('Excel解析失败: ' + err.message, 'error'); }
    };
    reader.onerror = function() { showToast('文件读取失败，请重试', 'error'); };
    reader.readAsArrayBuffer(file);
  } else {
    showToast('不支持的文件格式，请上传 CSV 或 Excel 文件', 'error');
  }
}

// 多编码尝试读取CSV
function readCSVMultiEncoding(file, callback) {
  var reader1 = new FileReader();
  reader1.onload = function(e) {
    var text = e.target.result;
    var garbled = (text.match(/\uFFFD/g) || []).length;
    if (garbled > 5) {
      try {
        var reader2 = new FileReader();
        reader2.onload = function(e2) { callback(e2.target.result || text); };
        reader2.onerror = function() { callback(text); };
        reader2.readAsText(file, 'GBK');
      } catch(err) { callback(text); }
    } else { callback(text); }
  };
  reader1.onerror = function() {
    var r3 = new FileReader();
    r3.onload = function(e3) { callback(e3.target.result || ''); };
    r3.onerror = function() { showToast('文件读取失败', 'error'); };
    r3.readAsText(file, 'GBK');
  };
  reader1.readAsText(file, 'UTF-8');
}

// 增强CSV解析
function parseCSV(text) {
  if (text.charCodeAt(0) === 0xFEFF) text = text.substring(1);
  text = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  var delimiter = ',';
  var firstLine = text.split('\n')[0] || '';
  var sc = (firstLine.match(/;/g) || []).length;
  var cc = (firstLine.match(/,/g) || []).length;
  var tc = (firstLine.match(/\t/g) || []).length;
  if (tc > cc && tc > sc) delimiter = '\t';
  else if (sc > cc) delimiter = ';';
  var rows = [], row = [], cell = '', inQuotes = false, i = 0;
  while (i < text.length) {
    var ch = text[i];
    if (inQuotes) {
      if (ch === '"') { if (text[i+1] === '"') { cell += '"'; i += 2; continue; } inQuotes = false; i++; continue; }
      cell += ch; i++; continue;
    }
    if (ch === '"') { inQuotes = true; i++; continue; }
    if (ch === delimiter) { row.push(cell); cell = ''; i++; continue; }
    if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; i++; continue; }
    cell += ch; i++;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  var filtered = [];
  for (var f = 0; f < rows.length; f++) {
    if (rows[f].length > 0) {
      var hasContent = false;
      for (var c = 0; c < rows[f].length; c++) { if (String(rows[f][c] || '').trim()) { hasContent = true; break; } }
      if (hasContent) filtered.push(rows[f]);
    }
  }
  return filtered;
}

// ===== import-stage filter for un-inspectable rows (2026-11-17) =====
// Same two early-exit conditions as inspectOne: empty/no-contact/short reply, or no agent reply at all.
// Only applies to file upload parsing (afterParse); JSON restore (importAllData) is untouched to keep backup contract.
function wouldBeUninspectable(reply) {
  var src = String(reply == null ? '' : reply);
  if (src === '无联客记录' || src === '' || src.length < 5) return true;
  var ex = extractAgentReplies(src);
  var bl = src.split('收起'), blockTotal = 0;
  for (var bi = 0; bi < bl.length; bi++) if (String(bl[bi]).trim()) blockTotal++;
  var allAmazon = (ex.amazonCount || 0) > 0 && (ex.amazonCount || 0) >= blockTotal;
  var hasAgentReply = /\[(发送成功|发送失败|已撤回)\]/.test(src);
  return allAmazon || (!hasAgentReply && src.indexOf('收起') >= 0);
}

// ===== 【20261130af】导入自动识别（口径只写注释，界面不显示） =====
// 类型：显式「类型」列优先；缺省时按回邮/申诉/评价/客户来信内容判断。
// AZ = 回邮沟通「亚马逊商城交易保障索赔 / A-to-z 索赔」；中差评 = 回邮沟通「负面反馈」。
var QC_AZ_CONTENT_RE = /(?:亚马逊商城交易保障索赔|商城交易保障索赔|亚马逊索赔|交易保障索赔|A\s*[-–—]?\s*to\s*[-–—]?\s*Z(?:\s*(?:claim|索赔))?|\bAZ\s*(?:claim|case|索赔)|amazon\s+marketplace\s+transaction\s+guarantee)/i;
var QC_NEG_CONTENT_RE = /(?:负面反馈|negative\s*feedback|中差评|差评反馈)/i;
function qcDetectBizTypeOfRow(reply, appeal, review, customer) {
  // 口径（只写注释，界面不显示）：AZ / 中差评 是「跟亚马逊的申诉沟通过程」，没有普通邮件的客服会话结构
  // （没有 [发送成功/发送失败/已撤回] 去信标记、没有「收起」分封）。普通邮件即使客户提到 A-to-z 或
  // 亚马逊系统信里有「撤销负面反馈」模板句，也一律判「邮件」，避免存量 510 条被误判。
  // ① 专用列（申诉内容 / 评价内容）有值 → 直接按内容判类型；
  // ② 回邮数据无客服会话结构且有 AZ / 负面反馈 关键词 → AZ / 中差评；
  // ③ 其余 → 邮件。
  var tDedicated = [appeal, review].join(' ');
  if (String(tDedicated).trim()) {
    if (QC_AZ_CONTENT_RE.test(tDedicated)) return 'AZ';
    if (QC_NEG_CONTENT_RE.test(tDedicated)) return '中差评';
    // 有专用列但没命中关键词：AZ 列有索赔状态等标志也能识别
    if (/(?:claim|索赔|appeal|申诉)/i.test(String(appeal || ''))) return 'AZ';
    return '中差评';
  }
  var src = String(reply || '');
  var hasThread = /\[(?:发送成功|发送失败|已撤回)\]/.test(src) || src.indexOf('收起') >= 0;
  if (hasThread) return '邮件';
  var t = src + ' ' + String(customer || '');
  if (QC_AZ_CONTENT_RE.test(t)) return 'AZ';
  if (QC_NEG_CONTENT_RE.test(t)) return '中差评';
  return '邮件';
}
// 退货列：扩展表头别名，命中则把该列内容映射进退货标识（returnInfo）
function qcDetectReturnOfRow(row, colMap) {
  if (colMap.returnInfo !== undefined) {
    var v = String(row[colMap.returnInfo] || '').trim();
    if (v) return v;
  }
  return '';
}
// 情绪：显式「客户情绪」列优先；为空时从回邮/客户来信里按情绪标签自动识别映射
function qcDetectEmotionOfRow(row, colMap, reply, customer) {
  var v = colMap.custEmotion !== undefined ? String(row[colMap.custEmotion] || '').trim() : '';
  if (v) return v;
  if (typeof qcEmotionTagsOf !== 'function') return '';
  var tags = qcEmotionTagsOf(String(reply || '') + ' ' + String(customer || ''));
  return tags.length ? tags.map(function (x) { return x.key; }).join('、') : '';
}

function afterParse(data, mode) {
  if (!data || data.length < 2) { showToast('数据为空或格式不正确', 'error'); return; }
  QC_BATCH_META = null;
  var headers = data[0].map(function(h) { return String(h || '').trim(); });
  var colMap = {};
  for (var hi = 0; hi < headers.length; hi++) {
    var h = headers[hi];
    var lh = h.toLowerCase().replace(/\s/g, '');
    var hn = qcFieldNorm(h);
    // 金额 / ODR 必须最先判定：英文表头（Order Amount、orderDefectRate）含 "order"，
    // 放到后面会被「平台单号」的 order 关键词抢先匹配，导致后端上传的这两列识别不到。
    if (QC_AMT_SET[hn] || /(订单金额|订单总额|订单总价|实付金额|付款金额|订单额|销售额)/.test(h) || /^(orderamount|amount|ordertotal|totalamount|ordermoney|ordervalue)/.test(lh)) colMap.orderAmount = hi;
    else if (QC_ODR_SET[hn] || /(订单缺陷率|缺陷率)/.test(h) || /^(fbmdefectrate|fmbdefectrate|orderdefectrate|defectrate|odr)/.test(lh)) colMap.fbmDefectRate = hi;
    else if (matchCol(h, lh, ['账号', 'account', '店铺', 'store'])) colMap.account = hi;
    else if (matchCol(h, lh, ['客服', 'agent', '客服姓名', '客服工号', 'operator', '客服人员'])) colMap.agent = hi;
    else if (matchCol(h, lh, ['平台单号', '平台订单', '订单号', '订单编号', 'orderid', 'orderno', 'order', '平台订单号'])) colMap.order = hi;
    // 【20261123e·需求3】AZ / 中差评 专属列必须先于「日期 / 回邮数据」判定：
    // 「评价时间」「索赔日期」都含「时间/日期」，否则会被通用日期列抢走；「申诉内容」也不能被回邮别名抢。
    else if (h === '索赔状态' || h === '理赔状态' || h.indexOf('索赔状态') >= 0) colMap.claimStatus = hi;
    else if (h.indexOf('影响订单缺陷率') >= 0 || h === '是否影响ODR' || lh === 'odrimpact' || lh === 'affectodr') colMap.odrImpact = hi;
    else if (h === '索赔日期' || h === '理赔日期' || h.indexOf('索赔日期') >= 0) colMap.claimDate = hi;
    else if (h === '买家问题' || h.indexOf('买家问题') >= 0 || lh === 'buyerissue') colMap.buyerIssue = hi;
    else if (h === '买家备注' || h.indexOf('买家备注') >= 0 || lh === 'buyernote') colMap.buyerNote = hi;
    else if (h === '评价时间' || h === '评论时间' || lh === 'reviewtime') colMap.reviewTime = hi;
    else if (h === '评价内容' || h === '评论内容' || lh === 'reviewcontent') colMap.reviewContent = hi;
    else if (h === '评论评级' || h === '评价评级' || h === '星级' || lh === 'reviewrating' || lh === 'stars') colMap.reviewRating = hi;
    else if (h === '申诉内容' || h.indexOf('申诉内容') >= 0 || lh === 'appealcontent') colMap.appealContent = hi;
    else if (matchCol(h, lh, ['回邮数据', '客服回复', '回复内容', '邮件内容', '回复数据', 'reply', 'emailcontent', '回邮', '回复'])) colMap.reply = hi;
    else if (matchCol(h, lh, ['日期', 'date', '时间', '更新日期'])) colMap.date = hi;
    else if (matchCol(h, lh, ['客户邮件', '客户来信', 'customeremail', '客户咨询', '客户消息'])) colMap.customer = hi;
    else if (matchCol(h, lh, ['是否需要检查流程操作', '是否检查流程操作', '需要检查流程操作', '是否检查流程', '检查流程操作', '流程操作检查', '是否需要检查', 'processcheck', 'needprocesscheck'])) colMap.processCheck = hi;
    else if (matchCol(h, lh, ['是否有退款登记', '退款登记', '是否退款', 'refundreg', 'refundregistration'])) colMap.refundReg = hi;
    else if (matchCol(h, lh, ['是否有问题反馈', '问题反馈', '是否反馈', 'issuefeedback', 'feedback'])) colMap.issueFeedback = hi;
    else if (matchCol(h, lh, ['是否有补件', '是否补件', '补件', '是否补发', '补发', 'replenishment', 'reissue'])) colMap.replenishment = hi;
    // 【20261123b】业务类型（必须精确匹配，避免"类型"子串误命中其它列）+ 4 项业务属性
    else if (h === '类型' || h === '业务类型' || h === '邮件类型' || lh === '类型' || lh === '业务类型' || lh === 'biztype' || lh === 'recordtype' || lh === 'datatype') colMap.bizType = hi;
    else if (matchCol(h, lh, ['退货', '退货信息', '退货登记', '退货标识', '是否退货', '退回', 'returninfo', 'return', 'returns', 'returnflag'])) colMap.returnInfo = hi;
    else if (h === 'AZ' || lh === 'az' || h === 'azInfo') colMap.azInfo = hi;
    else if (h === '中差评' || h.indexOf('中差评') >= 0 || h === '差评' || lh === 'negativefeedback' || lh === 'negativereview') colMap.negReview = hi;
    else if (matchCol(h, lh, ['客户情绪', '情绪', 'emotion', 'sentiment', 'customeremotion', 'custemotion'])) colMap.custEmotion = hi;
  }
  // 【20261124·需求4】属性补充表判定所需信息，需早于必填列校验
  var _ATTR_COLS = [
    ['returnInfo', '退货'], ['azInfo', 'AZ'], ['negReview', '中差评'], ['custEmotion', '客户情绪'],
    ['processCheck', '是否需要检查流程操作'], ['refundReg', '是否有退款登记'],
    ['issueFeedback', '是否有问题反馈'], ['replenishment', '是否有补件'],
    ['orderAmount', '订单金额'], ['fbmDefectRate', 'FBM订单缺陷率']
  ];
  var _attrPresent = _ATTR_COLS.some(function(p) { return colMap[p[0]] !== undefined; });
  var _attrMergeCandidate = _attrPresent && colMap.order !== undefined;

  var missing = [];
  // 属性补充表以「平台单号」为主键回溯已有明细，不需要账号列
  if (colMap.account === undefined && !_attrMergeCandidate) missing.push('账号');
  if (colMap.agent === undefined) missing.push('客服');
  if (colMap.order === undefined) missing.push('平台单号');
  // 【20261123e·需求3/4】AZ / 中差评 表格没有「回邮数据」列，只要求有「申诉内容 / 评价内容」；
  // 邮件类型仍强制要求「回邮数据」。两条上传链路共用这段逻辑。
  var _hasTypeCol = (colMap.bizType !== undefined);
  var _hasTypeContent = (colMap.appealContent !== undefined || colMap.reviewContent !== undefined);
  if (colMap.reply === undefined && !(_hasTypeCol && _hasTypeContent)) missing.push('回邮数据');
  if (missing.length > 0) {
    showToast('缺少必填列：' + missing.join('、') + '。检测到的列：' + headers.join(', '), 'error');
    return;
  }

  // ============================================================
  // 【20261124·需求4】属性补充表：按「平台订单号」把退货 / AZ / 中差评 / 客户情绪
  // 等列的值合并进已导入的明细，不新增行、不重跑质检。
  // 判定：存在上述任一属性列，且「回邮数据」缺失或绝大多数行不是可质检的邮件内容。
  // ============================================================
  var _replyMostlyBad = false;
  if (colMap.reply !== undefined) {
    var _chk = 0, _bad = 0;
    for (var _s = 1; _s < data.length && _chk < 30; _s++) {
      var _r0 = data[_s] || [];
      var _rp = String(_r0[colMap.reply] || '').trim();
      if (!_rp) continue;
      _chk++;
      // 真实回邮内容通常含发送标记或邮箱；属性表这一列往往只是客户名
      var _looksMail = /发送成功|发送失败|已撤回|@/.test(_rp) || _rp.length >= 40;
      if (!_looksMail) _bad++;
    }
    _replyMostlyBad = (_chk > 0 && (_bad / _chk) >= 0.8);
  }
  var _isAttrMerge = _attrPresent && colMap.order !== undefined &&
                     (typeof rawData !== 'undefined' && rawData && rawData.length) &&
                     // AZ / 中差评 表格本身就没有「回邮数据」列，必须排除，否则会被误判成属性表
                     (colMap.appealContent === undefined && colMap.reviewContent === undefined) &&
                     (colMap.account === undefined || colMap.reply === undefined || _replyMostlyBad);

  if (_isAttrMerge) {
    var _byOrder = {};
    for (var _q = 0; _q < rawData.length; _q++) {
      if (rawData[_q] && rawData[_q].order) _byOrder[String(rawData[_q].order).trim()] = _q;
    }
    var _matched = 0, _missOrder = [], _changed = 0;
    for (var _i = 1; _i < data.length; _i++) {
      var _row = data[_i];
      if (!_row || !_row.length) continue;
      var _ord = String(_row[colMap.order] || '').trim();
      if (!_ord) continue;
      var _pos = _byOrder[_ord];
      if (_pos === undefined) { if (_missOrder.length < 8) _missOrder.push(_ord); continue; }
      _matched++;
      for (var _c = 0; _c < _ATTR_COLS.length; _c++) {
        var _f = _ATTR_COLS[_c][0];
        if (colMap[_f] === undefined) continue;
        var _v = String(_row[colMap[_f]] || '').trim();
        if (_v === '') continue;
        if (String(rawData[_pos][_f] || '') !== _v) { rawData[_pos][_f] = _v; _changed++; }
      }
    }
    // 同步到已质检结果（详情页优先读结果行）
    if (typeof results !== 'undefined' && results && results.length) {
      var _byOrd2 = {};
      for (var _k2 = 0; _k2 < results.length; _k2++) {
        if (results[_k2] && results[_k2].order) _byOrd2[String(results[_k2].order).trim()] = results[_k2];
      }
      for (var _o in _byOrder) {
        var _src = rawData[_byOrder[_o]];
        var _dst = _byOrd2[_o];
        if (!_src || !_dst) continue;
        for (var _c2 = 0; _c2 < _ATTR_COLS.length; _c2++) {
          var _f2 = _ATTR_COLS[_c2][0];
          if (_src[_f2] !== undefined && _src[_f2] !== '') _dst[_f2] = _src[_f2];
        }
      }
    }
    if (!_matched) {
      showToast('未匹配到任何订单：请确认「平台单号」与已导入数据一致（前几个未匹配：' + _missOrder.join('、') + '）', 'error');
      return;
    }
    try { renderDetailTable(); } catch (e) {}
    try { renderDashboard(); } catch (e) {}
    cloudSaveState().then(function() {
      showToast('已按订单号补充属性：匹配 ' + _matched + ' 条，更新 ' + _changed + ' 个字段' +
        (_missOrder.length ? ('；' + _missOrder.length + '+ 条未匹配（如 ' + _missOrder.slice(0, 3).join('、') + '）') : ''), 'success');
    }).catch(function() {
      showToast('属性已在本机生效，但云端同步失败（请稍后刷新页面重试）', 'error');
    });
    return;
  }

  var newRawData = [];
  var skippedUninspectable = 0;
  // 【20261208d】占比<50%的邮件单导入即剔除（按完整回邮算，AZ/中差评不受限）
  var skippedLowPct = 0;
  // 本批次归属周：上传动作发生时固定为「当时的上一周」，写入每条新明细，历史批次不受影响
  var batchWeek = qcUploadWeekRange();
  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    if (!row || row.length === 0) continue;
    var account = String(row[colMap.account] || '').trim();
    var agent = String(row[colMap.agent] || '').trim();
    var order = String(row[colMap.order] || '').trim();
    var reply = colMap.reply !== undefined ? String(row[colMap.reply] || '').trim() : '';
    var customerText = colMap.customer !== undefined ? String(row[colMap.customer] || '').trim() : '';
    var appealContent = colMap.appealContent !== undefined ? String(row[colMap.appealContent] || '').trim() : '';
    var reviewContent = colMap.reviewContent !== undefined ? String(row[colMap.reviewContent] || '').trim() : '';
    // 【20261130af】类型自动识别：优先表格「类型」列；该列缺省/写"邮件"时，按回邮内容自动判为 AZ / 中差评 / 邮件。
    // 口径（只写注释，界面不显示）：回邮含「亚马逊商城交易保障索赔 / A-to-z 索赔」→ AZ；含「负面反馈 / negative feedback」→ 中差评。
    var rawType = colMap.bizType !== undefined ? String(row[colMap.bizType] || '').trim() : '';
    var bizType = qcNormBizType(rawType);
    if (bizType === '邮件') bizType = qcDetectBizTypeOfRow(reply, appealContent, reviewContent, customerText);
    // 非邮件类型没有「回邮数据」列：用申诉/评价内容充当质检文本，保证判分与详情能跑通
    if (!reply && bizType !== '邮件') reply = appealContent || reviewContent;
    if (!account && !agent && !order && !reply) continue;
    // 邮件类型沿用「无法质检过滤」；AZ/中差评只要导入成功即计入考核，不做剔除
    if (bizType === '邮件' && wouldBeUninspectable(reply)) { skippedUninspectable++; continue; }
    // 【20261208d】占比<50%的邮件单导入时直接剔除，不进质检、不纳入考核。
    // 用本行完整回邮算（导入阶段 reply 尚未被剥离）；total=0（无客服去信）按 0% 剔除。
    // AZ/中差评不统计占比，跳过此规则。
    if (bizType === '邮件') {
      try {
        var _ip = sessionParticipation({ reply: reply, agent: agent, bizType: '邮件', _part: null });
        if (_ip.pct < 50) { skippedLowPct++; continue; }
      } catch (e) {}
    }
    newRawData.push({ account: account, agent: agent, order: order, reply: reply,
      qcWeek: batchWeek.key,
      date: colMap.date !== undefined ? String(row[colMap.date] || '').trim() : '',
      customer: customerText,
      processCheck: colMap.processCheck !== undefined ? String(row[colMap.processCheck] || '').trim() : '',
      refundReg: colMap.refundReg !== undefined ? String(row[colMap.refundReg] || '').trim() : '',
      issueFeedback: colMap.issueFeedback !== undefined ? String(row[colMap.issueFeedback] || '').trim() : '',
      replenishment: colMap.replenishment !== undefined ? String(row[colMap.replenishment] || '').trim() : '',
      orderAmount: colMap.orderAmount !== undefined ? String(row[colMap.orderAmount] || '').trim() : '',
      fbmDefectRate: colMap.fbmDefectRate !== undefined ? String(row[colMap.fbmDefectRate] || '').trim() : '',
      bizType: bizType,
      claimStatus: colMap.claimStatus !== undefined ? String(row[colMap.claimStatus] || '').trim() : '',
      odrImpact: colMap.odrImpact !== undefined ? String(row[colMap.odrImpact] || '').trim() : '',
      claimDate: colMap.claimDate !== undefined ? String(row[colMap.claimDate] || '').trim() : '',
      buyerIssue: colMap.buyerIssue !== undefined ? String(row[colMap.buyerIssue] || '').trim() : '',
      buyerNote: colMap.buyerNote !== undefined ? String(row[colMap.buyerNote] || '').trim() : '',
      reviewTime: colMap.reviewTime !== undefined ? String(row[colMap.reviewTime] || '').trim() : '',
      reviewContent: reviewContent,
      reviewRating: colMap.reviewRating !== undefined ? String(row[colMap.reviewRating] || '').trim() : '',
      appealContent: appealContent,
      returnInfo: qcDetectReturnOfRow(row, colMap),
      azInfo: colMap.azInfo !== undefined ? String(row[colMap.azInfo] || '').trim() : '',
      negReview: colMap.negReview !== undefined ? String(row[colMap.negReview] || '').trim() : '',
      custEmotion: qcDetectEmotionOfRow(row, colMap, reply, customerText) });
  }
  if (newRawData.length === 0) { showToast('未解析到有效数据行' + (skippedUninspectable ? '（' + skippedUninspectable + ' 条因无法质检剔除）' : '') + (skippedLowPct ? '（' + skippedLowPct + ' 条因占比<50%剔除）' : ''), 'error'); return; }
  // 追加模式（默认）：已有数据绝不改动；完全相同单号重复上传时自动跳过，避免重复计数。
  if (mode === 'clear' && rawData.length > 0) {
    if (!confirm('您选择了「清空后上传」：将清除已有 ' + rawData.length + ' 条数据（含全部质检明细与旧的删除记录），以全新空库导入本次文件。重新导入同一批数据结果完全一致。\n如只想加入新数据，请点「取消」后选择「追加上传」。确认清空？')) return;
    // 2026-11-21：与「清空全部数据」一致，清空后上传也走干净重置，不写永久删除墓碑
    try { qcResetRegistry('清空后上传'); } catch (e) {}
  }
  if (mode === 'append' && rawData.length > 0) {
    // 用日期无关的稳定键去重：上传表常无「日期」列，跨天重传同一单号也应视为重复
    var seenKeys = {};
    for (var _si = 0; _si < rawData.length; _si++) seenKeys[getStableRecordKey(rawData[_si])] = true;
    var deduped = [], dupCount = 0, reUploadKeys = [];
    for (var _ni = 0; _ni < newRawData.length; _ni++) {
      var _key = getStableRecordKey(newRawData[_ni]);
      if (seenKeys[_key]) { dupCount++; continue; }
      // 曾永久删除的单号再次上传 = 用户主动重新上传：解除该单号的删除限制并正常导入。
      // 墓碑的「防复活」保护继续生效于旧缓存/URL快照等非主动上传路径（2026-11-20）。
      if (qcIsDeletedKey(_key)) { reUploadKeys.push(_key); }
      seenKeys[_key] = true; deduped.push(newRawData[_ni]);
    }
    if (deduped.length === 0) {
      showToast('新增 ' + newRawData.length + ' 条全部为已有单号，已跳过，历史数据未改动', 'info');
      return;
    }
    newRawData = deduped;
    QC_APPEND_OLD_COUNT = rawData.length;
    QC_APPEND_PRESERVE = true;
    try { if (reUploadKeys.length) qcReleaseDeletedKeys(reUploadKeys, '追加上传重新导入'); } catch (e) {}
    try { qcBumpGeneration('追加上传', newRawData.length); } catch (e) {}
    rawData = rawData.concat(newRawData);
    // 【20261123b】批次绑定：本批每条明细记录 batchId，与周度统计记录双向联动（改统计日期 → 同步明细日期列）
    var _batchId = 'b-' + Date.now() + '-' + Math.floor(Math.random() * 100000);
    for (var _bi2 = 0; _bi2 < newRawData.length; _bi2++) { try { newRawData[_bi2].batchId = _batchId; } catch (e) {} }
    QC_BATCH_META = { id: _batchId, start: QC_APPEND_OLD_COUNT, count: newRawData.length };
    showToast('追加 ' + newRawData.length + ' 条数据（共 ' + rawData.length + ' 条）' + (dupCount ? '，跳过重复 ' + dupCount + ' 条' : '') + (reUploadKeys.length ? '，其中 ' + reUploadKeys.length + ' 条为重新上传，已自动解除永久删除限制' : '') + (skippedUninspectable ? '，剔除无法质检 ' + skippedUninspectable + ' 条' : '') + (skippedLowPct ? '，剔除占比<50% ' + skippedLowPct + ' 条' : '') + '，开始质检...', 'success');
  } else {
    QC_APPEND_OLD_COUNT = 0;
    QC_APPEND_PRESERVE = false;
    rawData = newRawData;
    var _batchId2 = 'b-' + Date.now() + '-' + Math.floor(Math.random() * 100000);
    for (var _bi3 = 0; _bi3 < newRawData.length; _bi3++) { try { newRawData[_bi3].batchId = _batchId2; } catch (e) {} }
    QC_BATCH_META = { id: _batchId2, start: 0, count: newRawData.length };
    showToast('清空后成功解析 ' + rawData.length + ' 条数据' + (skippedUninspectable ? '（剔除无法质检 ' + skippedUninspectable + ' 条）' : '') + (skippedLowPct ? '（剔除占比<50% ' + skippedLowPct + ' 条）' : '') + '，开始质检...', 'success');
  }
  setTimeout(runQualityCheck, 300);
}

function matchCol(h, lh, keywords) {
  for (var i = 0; i < keywords.length; i++) {
    var kw = keywords[i].toLowerCase().replace(/\s/g, '');
    if (lh === kw || lh.indexOf(kw) >= 0 || h.indexOf(keywords[i]) >= 0) return true;
  }
  return false;
}

// ============================================================
// 质检引擎
// ============================================================
function runQualityCheck() {
  showProgress('正在质检...', '准备中');
  // 2026-11-21g：申诉历史快照同时记录回邮内容指纹。继承时要求「同一平台单号 + 回邮内容完全一致」，
  // 回邮变了（内容不一致）视为全新订单 → 不继承任何申诉/审核状态，走全新质检。
  var previousAppeals = {}, previousAppealsStable = {};
  for (var p = 0; p < results.length; p++) {
    var previous = normalizeResultAppeal(results[p]);
    var _snap = { appeal: previous.appeal, fp: qcReplyFp(previous.reply), aiAdopt: previous.aiAdopt || null, aiFinalized: previous.aiFinalized ? true : false, aiResult: previous.aiFinalized ? JSON.parse(JSON.stringify(previous)) : null };
    previousAppeals[previous.recordKey] = _snap;
    previousAppealsStable[getStableRecordKey(previous)] = _snap;
  }
  // 追加上传：旧记录按稳定键原样保留，绝不重新打分、不改动申诉；只质检新条目
  var preserveCount = QC_APPEND_PRESERVE ? Math.min(QC_APPEND_OLD_COUNT, rawData.length) : 0;
  var oldResults = preserveCount ? results.slice() : [];
  var oldByKey = {};
  for (var _oi = 0; _oi < oldResults.length; _oi++) oldByKey[getStableRecordKey(oldResults[_oi])] = oldResults[_oi];
  QC_APPEND_PRESERVE = false;
  QC_APPEND_OLD_COUNT = 0;
  var keptCount = 0;
  // 【20261122f·看板稳定】重建改为「后台缓冲 + 完成后原子切换」：重建期间 results 保持旧数据可见，
  // 看板/明细在切换完成前绝不出现 0；任何单条异常只降级该条，不再中断整个重建链。
  var _nextResults = [];
  window._qcRebuilding = true;
  var total = rawData.length;
  var batchSize = 50;
  var batch = 0;
  function processBatch() {
    var end = Math.min(batch + batchSize, total);
    try {
    for (var i = batch; i < end; i++) {
      if (i < preserveCount) {
        // 只按稳定键保留旧结果（含申诉/评分），绝不按索引回退 —— 索引回退会把别人的分数套到本单号，
        // 是「重导入后大量单据错误不达标、每次结果不同」的直接原因（2026-11-21 修复）。
        var _old = oldByKey[getStableRecordKey(rawData[i])];
        if (_old) { var _c = JSON.parse(JSON.stringify(_old)); _c._index = i; _nextResults.push(_c); keptCount++; continue; }
      }
      var result = null;
      // 【R20/20261127】AI 主判分模式：已定型永久锁定，回邮被改也沿用快照(不重判/不调大模型)；只有全新数据才标待判分
      var _aiSnap = previousAppeals[getRecordKey(rawData[i])] || previousAppealsStable[getStableRecordKey(rawData[i])] || null;
      if (qcAiPrimaryEnabled() && _aiSnap && _aiSnap.aiFinalized) {
        result = JSON.parse(JSON.stringify(_aiSnap.aiResult));
      } else if (qcAiPrimaryEnabled()) {
        result = qcAiPendingResult(rawData[i]);
      } else {
      try { result = inspectOne(rawData[i]); } catch (_qcErr) {
        // 【20261122f】单条质检异常不再中断重建链：降级为「无法质检」占位并继续
        result = { grade: '无法质检', totalScore: -1, scores: {}, details: {} };
        try { if (typeof console !== 'undefined') console.warn('[QC] 单条质检异常已降级:', i, String(_qcErr && _qcErr.message || _qcErr).slice(0, 80)); } catch (e2) {}
      }
      } // end R20 AI/rule branch
      result._index = i;
      // 透传批次归属周（上传时固定写入，历史批次不改动）
      result.qcWeek = rawData[i].qcWeek || '';
      // 透传上传表里的登记类字段（与平台单号一一对应；未上传则为空）
      result.processCheck = rawData[i].processCheck || '';
      result.refundReg = rawData[i].refundReg || '';
      result.issueFeedback = rawData[i].issueFeedback || '';
      result.replenishment = rawData[i].replenishment || '';
      result.orderAmount = qcAmtOf(rawData[i]);
      result.fbmDefectRate = qcOdrOf(rawData[i]);
      // 【20261123b】业务类型（枚举：邮件/AZ/中差评，缺失默认"邮件"）+ 4 项业务属性 + 批次绑定
      result.bizType = qcBizTypeOf(rawData[i]);
      result.returnInfo = rawData[i].returnInfo || qcReadAnyField(rawData[i], QC_RET_SET) || '';
      result.azInfo = rawData[i].azInfo || qcReadAnyField(rawData[i], QC_AZ_SET) || '';
      result.negReview = rawData[i].negReview || qcReadAnyField(rawData[i], QC_NEG_SET) || '';
      result.custEmotion = rawData[i].custEmotion || qcReadAnyField(rawData[i], QC_EMO_SET) || '';
      result.batchId = rawData[i].batchId || '';
      // 【20261123e·需求3】AZ / 中差评 申诉数据字段（详情页按类型渲染）
      result.claimStatus = rawData[i].claimStatus || '';
      result.odrImpact = rawData[i].odrImpact || '';
      result.claimDate = rawData[i].claimDate || '';
      result.buyerIssue = rawData[i].buyerIssue || '';
      result.buyerNote = rawData[i].buyerNote || '';
      result.reviewTime = rawData[i].reviewTime || '';
      result.reviewContent = rawData[i].reviewContent || '';
      result.reviewRating = rawData[i].reviewRating || '';
      result.appealContent = rawData[i].appealContent || '';
      result.recordKey = getRecordKey(result);
      // 2026-11-21g：把本次回邮内容同步到 result 并按内容指纹判定申诉继承。
      var _curReply = (typeof rawData[i].reply === 'string') ? rawData[i].reply : '';
      result.reply = _curReply;
      // 【20261208d】判分落库时用完整回邮固化占比/考核 _part：云端后会把 reply 剥离，
      // 若这里不算好，占比只能等页面异步拉回邮行才算对，加载失败就掉 0% 且考核兜底仍是"是"。
      try { if (typeof sessionParticipation === 'function') sessionParticipation(result); } catch (e) {}
      var _curFp = qcReplyFp(_curReply);
      var _snap = previousAppeals[result.recordKey] || previousAppealsStable[getStableRecordKey(result)] || null;
      // 只有「历史快照存在」且「回邮内容指纹完全一致」才继承申诉；内容变了视为全新订单，全新质检。
      var _prevAppeal = (_snap && _snap.fp === _curFp) ? _snap.appeal : null;
      result.appeal = _prevAppeal ? normalizeAppeal(_prevAppeal) : createEmptyAppeal();
      result.aiAdopt = (_snap && _snap.fp === _curFp) ? (_snap.aiAdopt || null) : null;
      normalizeResultAppeal(result);
      _nextResults.push(result);
    }
    } catch (_pbErr) {
      // 【20261122f】批次级兜底：任何异常都不中断重建链
      try { console.warn('[QC] 批次异常已跳过:', String(_pbErr && _pbErr.message || _pbErr).slice(0, 100)); } catch (e2) {}
    }
    updateProgress(Math.round((end / total) * 100), '正在质检', '已完成 ' + end + ' / ' + total);
    if (end < total) { batch = end; setTimeout(processBatch, 10); }
    else {
      // 【20261122f】重建完成：原子切换结果集（切换前 UI 一直显示旧数据），再刷新 UI 与云端
      results = _nextResults;
      QC_LAST_GOOD_RESULTS = _nextResults;
      window._qcRebuilding = false;
      setTimeout(function() { hideProgress(); onQualityCheckDone(); }, 300);
    }
  }
  processBatch();
}

// 【20261124·需求3】质检知识的「适用类型」隔离：
//   邮件类型只应用「邮件」知识；AZ 只应用「AZ SOP」；中差评只应用「中差评 SOP」。
//   AZ / 中差评 的 SOP 不会影响邮件质检，反之亦然。
function knowledgeBizOf(item) {
  var b = item && item.biz;
  if (b === 'AZ') return 'AZ';
  if (b === '中差评') return '中差评';
  return '邮件';           // 历史知识没有该字段 → 一律视为邮件知识
}
function qcNormBizScope(v) {
  var s = String(v == null ? '' : v).trim();
  if (/^(AZ|az)$/.test(s) || s === 'AZ') return 'AZ';
  if (s === '中差评' || s === '差评' || s === 'negative') return '中差评';
  return '邮件';
}
function getKnowledgeMatches(text, dimension, bizType) {
  var matches = [];
  var bt = qcNormBizScope(bizType);
  for (var i = 0; i < KNOWLEDGE_BASE.length; i++) {
    var item = KNOWLEDGE_BASE[i];
    if (item.kind === 'reference-case') continue;
    // 【20261125d】SOP 主文档只作依据展示，不参与关键词命中判分（其判定清单已拆成独立 sopRule 负向规则）
    if (item.sopDoc) continue;
    if (knowledgeBizOf(item) !== bt) continue;       // 类型不匹配：完全不参与该类型的质检
    if (!knowledgeDimensionMatches(item, dimension)) continue;
    if (knowledgeItemMatch(text, item)) matches.push(item);
  }
  return matches;
}
// 【20261125d】邮件 SOP 适用依据：按文本命中场景包关键词，列出本次质检参照的 SOP 文档（仅展示，不影响判分）
var QC_SOP_SCENE_HINTS = {
  S01: ['asin', '型号', '款式', '兼容', 'compatible', 'same model', '这款'],
  S02: ['尺寸', '材质', '颜色', '规格', '参数', 'dimension', 'material', 'size', 'color'],
  S03: ['库存', '有货', '到货', '多久到', 'in stock', 'stock', 'when will'],
  S04: ['发票', '批量', 'b2b', 'invoice', 'bulk', '运营协助'],
  S05: ['改地址', '改单', '修改订单', '收件人', 'change address', 'update order'],
  S06: ['包裹', '在途', '断更', '没收到', '未收到', '待取件', 'where is my', 'stuck', 'tracking', 'delivery', 'package'],
  S07: ['催发货', '还没发货', '什么时候发', 'not shipped', 'when will you ship', 'processing'],
  S08: ['取消订单', '取消', 'cancel order', 'cancel my'],
  S09: ['怎么用', '安装', '配对', '说明书', 'how to', 'instructions', 'manual'],
  S10: ['退款', '折扣', 'refund', 'discount', 'money back'],
  S11: ['破损', '坏了', '损坏', '危险品', 'broken', 'damaged', 'defective'],
  S12: ['描述不符', '缺件', '错发', '少配件', 'missing', 'not as described', 'wrong item'],
  S13: ['不想要', '买错', '多买', 'return', 'changed my mind'],
  S14: ['退回物流', '已寄回', '退货追踪', 'return shipping', 'sent back'],
  S15: ['退货', '描述问题', 'return reason'],
  S16: ['退货', '质量问题', 'defect return'],
  S17: ['a-to-z', 'az', 'claim', '差评', '中差评', 'review', '投诉'],
  S18: ['如何', '请', 'please', 'thank', 'crm']
};
function qcSopApplicableDocs(text) {
  var hay = String(text || '').toLowerCase();
  var docs = [];
  for (var i = 0; i < KNOWLEDGE_BASE.length; i++) {
    var k = KNOWLEDGE_BASE[i];
    if (!k || !k.sopDoc || knowledgeBizOf(k) !== '邮件') continue;
    var code = k.sopCode || '';
    if (/^0\./.test(code)) { docs.push(k); continue; }   // 总则：始终适用
    var hints = QC_SOP_SCENE_HINTS[code] || [];
    var hit = false;
    for (var h = 0; h < hints.length; h++) if (hay.indexOf(String(hints[h]).toLowerCase()) >= 0) { hit = true; break; }
    if (hit) docs.push(k);
  }
  // S18 通用沟通准则：始终适用
  for (var j = 0; j < docs.length; j++) if (docs[j].sopCode === 'S18') return docs;
  for (var m = 0; m < KNOWLEDGE_BASE.length; m++) if (KNOWLEDGE_BASE[m].sopDoc && KNOWLEDGE_BASE[m].sopCode === 'S18') { docs.push(KNOWLEDGE_BASE[m]); break; }
  return docs;
}
function getReferenceCaseFingerprint(text) { return normalizeKnowledgeText(text); }
function getReferenceCaseMatches(text) {
  var matches = [];
  var fingerprint = getReferenceCaseFingerprint(text);
  for (var i = 0; i < KNOWLEDGE_BASE.length; i++) {
    var item = KNOWLEDGE_BASE[i];
    if (item.kind === 'reference-case' && item.referenceFingerprint && item.referenceFingerprint === fingerprint) matches.push(item);
  }
  return matches;
}
function isReferenceCaseResult(result) { return !!(result && (result.referenceCase || result.grade === '参考案例' || result.totalScore === -2)); }
function applyKnowledgeToResult(result, agentText, customerText) {
  // 「无法质检」的单子不做知识库叠加，避免给 -1 分的维度写入保底分
  if (result && result.grade === '无法质检') { result.knowledgeSummary = { goodHits: 0, badHits: 0 }; result.knowledgeEvidence = []; return result; }
  // 【20261124·需求3】按业务类型隔离知识：邮件 / AZ / 中差评 各用各的 SOP
  var _kbBiz = qcNormBizScope((result && (result.bizType || result.socType)) || '邮件');
  var allText = String(agentText || '') + '\n' + String(customerText || '');
  // 参考案例来自邮件申诉沉淀，只对邮件类型生效
  var referenceHits = (_kbBiz === '邮件') ? getReferenceCaseMatches(allText, result.recordKey) : [];
  if (referenceHits.length) {
    result.referenceCase = true;
    result.referenceCaseEvidence = referenceHits.map(function(k) { return { id: k.id, title: k.title, content: k.content }; });
    result.referenceCaseSummary = '命中申诉通过沉淀案例，不参与达标/不达标统计';
    result.totalScore = -2;
    result.grade = '参考案例';
  }
  var kbIssues = [];
  var kbEvidence = [];
  var goodHits = 0;
  var badHits = 0;
  for (var i = 0; i < DIM_NAMES.length; i++) {
    var dim = DIM_NAMES[i];
    // 【20261125a·需求2】平台禁忌（敏感词）只对邮件类型生效：AZ / 中差评 不叠加该维度知识
    if (dim === '平台禁忌' && _kbBiz !== '邮件') continue;
    var dimMax = getDimMax(dim);
    var matches = getKnowledgeMatches(allText, dim, _kbBiz);
    for (var j = 0; j < matches.length; j++) {
      var k = matches[j];
      var isNegative = (k.type === 'case-bad' || k.kind === 'missed');
      var kbHit = knowledgeItemMatch(allText, k) || {};
      kbEvidence.push({ id: k.id, title: k.title, type: k.type, kind: k.kind, dimension: dim, dimensions: getKnowledgeDimensions(k), content: k.content, hitKeyword: kbHit.keyword || '', hitKind: kbHit.kind || '', sopEffect: isNegative ? 'fail' : 'pass' });
      if (!result.details[dim]) result.details[dim] = { score: result.scores[dim], grade: '', issues: [] };
      result.details[dim].issues = result.details[dim].issues || [];
      if (isNegative) {
        // SOP 即判分规则：命中不好案例 / 禁忌 → 该维度按比例扣分并判不达标
        badHits++;
        result.details[dim].grade = '不达标';
        result.details[dim].issues.push('违反SOP（知识库）：' + k.title + (kbHit.keyword ? '（命中要求：' + kbHit.keyword + '）' : ''));
        kbIssues.push('[' + dim + '] 违反SOP：' + k.content + (kbHit.keyword ? '（命中要求：' + kbHit.keyword + '）' : ''));
        if (result.scores[dim] > 0) result.scores[dim] = Math.max(0, result.scores[dim] - Math.max(KB_BAD_DEDUCT_MIN, Math.round(dimMax * KB_BAD_DEDUCT_RATIO)));
        result.details[dim].score = result.scores[dim];
      } else {
        // SOP 即判分规则：命中好案例 / 质检知识 → 该维度至少到“达标级”（80%满分），判分服从 SOP
        // 例外：该维度存在「硬性不达标」（如流程维度回邮动作与登记字段不一致、遗漏跟进），知识库保底不得覆盖
        var hardFail = !!(result.details[dim] && result.details[dim].hardFail);
        if (hardFail) { continue; }
        goodHits++;
        if (dimMax > 0 && result.scores[dim] >= 0) {
          var sopFloor = Math.round(dimMax * KB_SOP_FLOOR_RATIO);
          if (result.scores[dim] < sopFloor) result.scores[dim] = sopFloor;
        }
        result.details[dim].grade = '达标';
        result.details[dim].score = result.scores[dim];
        result.details[dim].issues.push('符合SOP（知识库）：' + k.title + (kbHit.keyword ? '（命中要求：' + kbHit.keyword + '）' : ''));
        kbIssues.push('[' + dim + '] 符合SOP：' + k.content + (kbHit.keyword ? '（命中要求：' + kbHit.keyword + '）' : ''));
      }
    }
  }
  if (kbIssues.length) result.issues = (result.issues || []).concat(kbIssues);
  var total = 0;
  for (var d = 0; d < DIM_NAMES.length; d++) if (result.scores[DIM_NAMES[d]] >= 0 && DIM_NAMES[d] !== '平台禁忌') total += result.scores[DIM_NAMES[d]];
  if (!result.referenceCase && result.totalScore >= 0 && !result.redlineViolation) { result.totalScore = total; result.grade = determineGrade(total); }
  if (!result.referenceCase && !result.redlineViolation && typeof applyExcellentGate === 'function') applyExcellentGate(result);
  // 达标单维度分夹到达标档（86+优秀保留优秀分；达标单各维度不超达标档、总分落80-85）2026-11-19
  if (!result.referenceCase && !result.redlineViolation) qcClampPassDimensions(result);
  if (!result.referenceCase) { result.knowledgeEvidence = kbEvidence; }
  else { result.knowledgeEvidence = (result.knowledgeEvidence || []).concat(referenceHits.map(function(k) { return { id: k.id, title: k.title, type: k.type, kind: k.kind, dimension: k.dimension, content: k.content, referenceCase: true }; })); }
  result.appeal = normalizeAppeal(result.appeal);
  result.knowledgeSummary = { goodHits: goodHits, badHits: badHits };
  return result;
}

function inspectOne(item) {
  var reply = item.reply || '';
  var customer = item.customer || '';
  // 【20261123e·需求3】AZ / 中差评：没有「客服回邮」概念，质检文本 = 申诉内容 / 评价内容。
  // 走独立判分入口（维度与达标线跟邮件一致，仅受检文本不同）；对应 SOP 上传后在此替换判定规则。
  var _btItem = qcBizTypeOf(item);
  if (_btItem === 'AZ' || _btItem === '中差评') return inspectNonMail(item, _btItem);
  if (reply === '无联客记录' || reply === '' || reply.length < 5) {
    return applyKnowledgeToResult({ account: item.account, agent: item.agent, order: item.order, date: item.date || getCurrentDate(),
      reply: reply, customer: customer,
      scores: { '语言语法表达': -1, '方案合理性': -1, '流程&操作完整性': -1, '服务技巧': -1, '服务态度': -1, '平台禁忌': -1 },
      totalScore: -1, grade: '无法质检', issues: ['回邮数据为空或为"无联客记录"，无法进行质检'], details: {} }, reply, customer);
  }
  var extracted = extractAgentReplies(reply);
  var agentText = extracted.agentText;
  var customerText = extracted.customerText || customer;
  var amazonCount = extracted.amazonCount || 0;
  var robotCount = extracted.robotCount || 0;
  // 【20261127】robot 回邮正常参与质检：流程校验 / 平台禁忌上下文使用完整回邮，不再剔除 robot。
  var replyForCheck = reply;
  // 亚马逊系统来信处理（2026-10-14 调整）：
  // 过去「排除亚马逊系统来信后没有可质检内容」会整条判为「无法质检」；
  // 现改为把亚马逊系统来信一并纳入质检范围正常打分，仅在没有其他可质检内容时才启用该回退，
  // 因此正常客服回邮仍按原逻辑排除系统来信，不受影响。
  var _bl = replyForCheck.split('收起'), blockTotal = 0;
  for (var _bi = 0; _bi < _bl.length; _bi++) if (String(_bl[_bi]).trim()) blockTotal++;
  var allAmazonSession = amazonCount > 0 && amazonCount >= blockTotal;
  var hasAgentReply = /\[(发送成功|发送失败|已撤回)\]/.test(replyForCheck);
  var amazonExcludedCount = amazonCount, amazonIncludedCount = 0;
  // 2026-10-15：会话里没有任何客服回邮段落 → 判「无法质检」，且不纳入任何统计。
  // 覆盖「回邮段落全部为亚马逊系统来信」的情形（全为系统来信时必然没有客服回邮）；
  // 只要存在一封客服回邮，就按正常流程质检。
  if (allAmazonSession || (!hasAgentReply && reply.indexOf('收起') >= 0)) {
    var _noReplyIssue = allAmazonSession
      ? '回邮段落全部为亚马逊系统来信且没有客服回邮，无法进行质检'
      : '回邮中没有客服回邮段落，无法进行质检';
    return applyKnowledgeToResult({ account: item.account, agent: item.agent, order: item.order, date: item.date || getCurrentDate(),
      reply: reply, customer: customer,
      scores: { '语言语法表达': -1, '方案合理性': -1, '流程&操作完整性': -1, '服务技巧': -1, '服务态度': -1, '平台禁忌': -1 },
      totalScore: -1, grade: '无法质检',
      issues: [_noReplyIssue],
      details: {}, noAgentReply: true, amazonOnlySession: allAmazonSession, robotIncluded: robotCount > 0 }, agentText, customerText);
  }
  if (amazonCount > 0 && !agentText.trim()) {
    var withAmazon = extractAgentReplies(reply, true);
    agentText = withAmazon.agentText || extracted.nonAmazonText || replyForCheck || '';
    if (!customerText) customerText = withAmazon.customerText || '';
    amazonExcludedCount = 0;
    amazonIncludedCount = amazonCount;
  }
  var scores = {}, issues = [], details = {};

  var pr = checkProhibition(agentText, replyForCheck);
  scores['平台禁忌'] = pr.score;
  details['平台禁忌'] = pr;
  if (pr.issues.length > 0) issues.push.apply(issues, pr.issues);
  var isRedline = pr.score === 0 && pr.issues.length > 0;

  if (isRedline) {
    var dims = ['语言语法表达', '方案合理性', '流程&操作完整性', '服务技巧', '服务态度'];
    for (var d = 0; d < dims.length; d++) {
      scores[dims[d]] = 0;
      details[dims[d]] = { score: 0, grade: '不达标', issues: ['红线违规，整单0分'] };
    }
    return { account: item.account, agent: item.agent, order: item.order, date: item.date || getCurrentDate(),
      reply: reply, customer: customer, scores: scores, totalScore: 0, grade: '不达标', issues: issues, details: details, redlineViolation: true };
  }

  var lr = checkLanguage(agentText, customerText);
  scores['语言语法表达'] = lr.score; details['语言语法表达'] = lr;
  if (lr.issues.length > 0) for (var i1 = 0; i1 < lr.issues.length; i1++) issues.push('[语言语法表达] ' + lr.issues[i1]);

  var sr = checkSolution(agentText, customerText);
  scores['方案合理性'] = sr.score; details['方案合理性'] = sr;
  if (sr.issues.length > 0) for (var i2 = 0; i2 < sr.issues.length; i2++) issues.push('[方案合理性] ' + sr.issues[i2]);

  // 流程&操作完整性：结合回邮数据与「是否有退款登记 / 是否有问题反馈 / 是否有补件」三列登记信息判分
  var pc = checkProcess(agentText, {
    reply: replyForCheck,
    customerText: customerText,
    refundReg: item.refundReg,
    issueFeedback: item.issueFeedback,
    replenishment: item.replenishment
  });
  scores['流程&操作完整性'] = pc.score; details['流程&操作完整性'] = pc;
  if (pc.issues.length > 0) for (var i3 = 0; i3 < pc.issues.length; i3++) issues.push('[流程&操作完整性] ' + pc.issues[i3]);

  var sk = checkSkill(agentText, customerText);
  scores['服务技巧'] = sk.score; details['服务技巧'] = sk;
  if (sk.issues.length > 0) for (var i4 = 0; i4 < sk.issues.length; i4++) issues.push('[服务技巧] ' + sk.issues[i4]);

  var at = checkAttitude(agentText);
  scores['服务态度'] = at.score; details['服务态度'] = at;
  if (at.issues.length > 0) for (var i5 = 0; i5 < at.issues.length; i5++) issues.push('[服务态度] ' + at.issues[i5]);

  var total = scores['语言语法表达'] + scores['方案合理性'] + scores['流程&操作完整性'] + scores['服务技巧'] + scores['服务态度'];
    var finalResult = { account: item.account, agent: item.agent, order: item.order, date: item.date || getCurrentDate(),
      reply: reply, customer: customer, scores: scores, totalScore: total, grade: determineGrade(total), issues: issues, details: details,
      amazonExcluded: amazonExcludedCount, amazonIncluded: amazonIncludedCount, robotIncluded: robotCount > 0 };
    return applyKnowledgeToResult(finalResult, agentText, customerText);
}

// ============================================================
// 【20261123e·需求3】AZ / 中差评 判分入口
// 说明：这两类目前没有「客服回邮」，受检文本是表格里的「申诉内容」（AZ 另含买家问题/买家备注，
// 中差评另含评价内容）。维度、满分、达标线、等级阈值与邮件完全一致，只是评判维度标准（SOP）不同。
// SOP 尚未上传：此处先按通用六维度文本质量判分；SOP 上传后，只需替换本函数内的判定分支
// （QC_TYPE_SOP 中按 type 取维度规则），其余统计 / 申诉 / 看板逻辑不受影响。
// ============================================================
var QC_TYPE_SOP = { AZ: null, '中差评': null };   // 预留：SOP 上传后写入 {dims:[], keywords:{}, ...}
// 【20261130af】申诉专用质检标准：维度名/满分/等级阈值与邮件完全一致，只把每档「标准文案」换成申诉是否达标。
// AZ：与亚马逊沟通「商城交易保障索赔」的申诉；中差评：与亚马逊沟通「负面反馈」的申诉。
// 口径只写注释，界面不显示「标准不同」的说明。
var APPEAL_STANDARDS = (function () {
  var s = JSON.parse(JSON.stringify(DEFAULT_STANDARDS));
  var rewrite = {
    '语言语法表达': {
      '达标': '申诉材料表述清晰完整，事实与诉求写明，无明显影响理解的语法、拼写或格式问题。',
      '不达标': '申诉材料表述混乱、过于简单或事实残缺，影响亚马逊客服理解与判断。'
    },
    '方案合理性': {
      '优秀': '申诉理由充分、证据链完整，针对索赔/负面反馈逐项回应，能预判风险并主动弥补，值得推广。',
      '达标': '申诉理由清楚、与事实一致，提供必要凭证，诉求明确合理，符合平台申诉要求。',
      '不达标': '申诉理由含糊或与事实矛盾，缺少凭证支撑，诉求不合理或未针对争议点回应。'
    },
    '流程&操作完整性': {
      '达标': '申诉按流程提交所需凭证（订单号、物流、沟通记录等），陈述与登记信息一致，跟进无遗漏；承诺的补充与回复均已完成。',
      '不达标': '申诉缺少必要凭证或登记信息不一致，承诺后未跟进，导致申诉无法成立或被驳回。'
    },
    '服务技巧': {
      '优秀': '能抓住申诉争议焦点，逐条举证、逻辑清晰，用低成本方式提高申诉通过率。',
      '达标': '能围绕争议点说明情况并给出证据，表达清晰。',
      '不达标': '未针对争议点、重复陈述或提供无关信息，沟通低效。'
    },
    '服务态度': {
      '优秀': '申诉客观专业、语气克制，面对争议保持理性并体现合作意愿。',
      '达标': '态度专业、用语规范，无情绪化或对抗性表述。',
      '不达标': '出现情绪化、指责性或与事实不符的表述，影响申诉可信度。'
    }
  };
  for (var c = 0; c < s.length; c++) {
    for (var j = 0; j < s[c].items.length; j++) {
      var it = s[c].items[j], rw = rewrite[it.name];
      if (!rw) continue;
      for (var k = 0; k < it.levels.length; k++) {
        if (rw[it.levels[k].grade]) it.levels[k].detail = rw[it.levels[k].grade];
      }
    }
  }
  return s;
})();
function qcStandardsOf(r) {
  var bt = r && (r.bizType || r.socType) || '';
  return (bt === 'AZ' || bt === '中差评') ? APPEAL_STANDARDS : STANDARDS;
}
function qcHasBizKnowledge(bizType) {
  var bt = qcNormBizScope(bizType);
  for (var i = 0; i < KNOWLEDGE_BASE.length; i++) {
    var k = KNOWLEDGE_BASE[i];
    if (k.kind === 'reference-case') continue;
    if (knowledgeBizOf(k) === bt) return true;
  }
  return false;
}
// ===== 【20261130af】申诉专用五维度判定（维度/分值不变，判定对象=申诉内容） =====
var QC_APPEAL_EVIDENCE_RE = /(?:凭证|证据|截图|订单号|物流|签收|退款记录|付款|照片|invoice|receipt|proof|evidence|tracking|order\s*id|\d{3}[-–—]\d{7}[-–—]\d{7})/i;
var QC_APPEAL_REASON_RE = /(?:因为|由于|原因|实际情况|并未|已经|确认|核实|申诉|appeal|claim|because|we\s+(?:did|have|had)|the\s+reason)/i;
var QC_APPEAL_ASK_RE = /(?:请求|申请|希望|请(?:协助|帮忙|移除|删除|撤销)|诉求|require|request|please|ask|remove|withdraw)/i;
var QC_APPEAL_EMO_RE = /(?:愤怒|生气|威胁|投诉你们|太差|骗子|angry|furious|threat|scam|terrible|worst)/i;
function qcAppealLanguage(text) {
  var t = String(text || ''), issues = [], full = getStandardScore('语言语法表达', '达标');
  if (t.length < 30) { issues.push('申诉材料过于简单，未写明事实与诉求'); return { score: 0, grade: '不达标', issues: issues }; }
  var typos = (t.match(/\brecieve\b|\boccured\b|\bseperate\b|\bdefinately\b|\bteh\b|\badn\b/gi) || []).length;
  if (typos >= 3) { issues.push('拼写错误达3次及以上'); return { score: 0, grade: '不达标', issues: issues }; }
  if (typos > 0) issues.push('存在' + typos + '处拼写错误');
  return { score: issues.length ? 0 : full, grade: issues.length ? '不达标' : '达标', issues: issues };
}
function qcAppealSolution(text, customer, bizType) {
  var t = String(text || ''), S = QC_SCORE.solution, issues = [];
  var hasReason = QC_APPEAL_REASON_RE.test(t), hasEvidence = QC_APPEAL_EVIDENCE_RE.test(t), hasAsk = QC_APPEAL_ASK_RE.test(t);
  if (!hasReason || !hasEvidence) { issues.push('申诉缺少事实理由或凭证，无法支撑诉求'); return { score: S.fail, grade: '不达标', issues: issues }; }
  if (!hasAsk) { issues.push('申诉未写明明确诉求'); return { score: S.fail, grade: '不达标', issues: issues }; }
  if (hasReason && hasEvidence && hasAsk && QC_APPEAL_EMO_RE.test(t) === false) return { score: S.excellent, grade: '优秀', issues: [] };
  return { score: S.passOne, grade: '达标', issues: issues };
}
function qcAppealProcess(text, customer, item) {
  var t = String(text || ''), pass = getStandardScore('流程&操作完整性', '达标'), fail = getStandardScore('流程&操作完整性', '不达标'), issues = [];
  if (!QC_APPEAL_EVIDENCE_RE.test(t)) issues.push('申诉未按流程提供订单号/物流/凭证等必要材料');
  var reg = [item && item.refundReg, item && item.issueFeedback, item && item.replenishment].filter(function (x) { return String(x || '').trim(); }).join(' ');
  if (reg && /退款/.test(t) && !/退款/.test(reg)) issues.push('申诉陈述与退款登记不一致');
  return issues.length ? { score: fail, grade: '不达标', issues: issues } : { score: pass, grade: '达标', issues: [] };
}
function qcAppealSkill(text, customer) {
  var t = String(text || ''), K = QC_SCORE.skill, issues = [];
  var focus = QC_APPEAL_REASON_RE.test(t) && QC_APPEAL_EVIDENCE_RE.test(t);
  if (!focus) { issues.push('未针对争议焦点逐项举证说明'); return { score: K.fail, grade: '不达标', issues: issues }; }
  return { score: K.passOne, grade: '达标', issues: [] };
}
function qcAppealAttitude(text) {
  var t = String(text || ''), A = QC_SCORE.attitude, issues = [];
  if (QC_APPEAL_EMO_RE.test(t)) { issues.push('申诉含情绪化或对抗性表述'); return { score: A.fail, grade: '不达标', issues: issues }; }
  return { score: A.passCount, grade: '达标', issues: [] };
}

function inspectNonMail(item, bizType) {
  var appeal = String(item.appealContent || '').trim();
  var buyer = String(bizType === 'AZ' ? (item.buyerIssue || '') : (item.reviewContent || '')).trim();
  var extra = [item.buyerNote, item.claimStatus, item.odrImpact, item.reviewRating].filter(function(x) { return String(x || '').trim(); }).join(' ');
  // 受检文本：申诉内容为主体（卖家侧陈述），买家侧内容作为客户语义上下文
  var agentText = (appeal + (extra ? ' ' + extra : '')).trim() || String(item.reply || '').trim();
  var customerText = buyer;
  var scores = {}, issues = [], details = {};
  var sop = QC_TYPE_SOP[bizType] || null;
  try {
    // 【20261125a·需求2】平台禁忌敏感词只对「邮件」类型执行：
    // AZ / 中差评 不做任何敏感词扫描、不判红线、不参与平台禁忌维度（记 -1，不适用）。
    scores['平台禁忌'] = -1;
    details['平台禁忌'] = { score: -1, grade: '不适用', issues: [], note: '平台禁忌敏感词仅对邮件类型执行，本类型不参与判定' };
    // 【20261130af】维度不变，标准换成「申诉是否达标」：看理由/凭证/诉求/流程，不按跟客户沟通话术判
    var lr = qcAppealLanguage(agentText);
    scores['语言语法表达'] = lr.score; details['语言语法表达'] = lr;
    if (lr.issues.length > 0) for (var i1 = 0; i1 < lr.issues.length; i1++) issues.push('[语言语法表达] ' + lr.issues[i1]);
    var sr = qcAppealSolution(agentText, customerText, bizType);
    scores['方案合理性'] = sr.score; details['方案合理性'] = sr;
    if (sr.issues.length > 0) for (var i2 = 0; i2 < sr.issues.length; i2++) issues.push('[方案合理性] ' + sr.issues[i2]);
    var pc = qcAppealProcess(agentText, customerText, item);
    scores['流程&操作完整性'] = pc.score; details['流程&操作完整性'] = pc;
    if (pc.issues.length > 0) for (var i3 = 0; i3 < pc.issues.length; i3++) issues.push('[流程&操作完整性] ' + pc.issues[i3]);
    var sk = qcAppealSkill(agentText, customerText);
    scores['服务技巧'] = sk.score; details['服务技巧'] = sk;
    if (sk.issues.length > 0) for (var i4 = 0; i4 < sk.issues.length; i4++) issues.push('[服务技巧] ' + sk.issues[i4]);
    var at = qcAppealAttitude(agentText);
    scores['服务态度'] = at.score; details['服务态度'] = at;
    if (at.issues.length > 0) for (var i5 = 0; i5 < at.issues.length; i5++) issues.push('[服务态度] ' + at.issues[i5]);
  } catch (e) {
    // 极端文本导致判定异常：降级为「无法质检」，不中断整批（不参与统计，与邮件一致）
    return { account: item.account, agent: item.agent, order: item.order, date: item.date || getCurrentDate(),
      reply: agentText, customer: customerText, scores: {}, totalScore: -1, grade: '无法质检',
      issues: ['申诉内容判定异常，请检查该条内容'], details: {} };
  }
  var total = scores['语言语法表达'] + scores['方案合理性'] + scores['流程&操作完整性'] + scores['服务技巧'] + scores['服务态度'];
  if (!isFinite(total)) total = -1;
  var fr = { account: item.account, agent: item.agent, order: item.order, date: item.date || getCurrentDate(),
    reply: agentText, customer: customerText, scores: scores, totalScore: total,
    grade: total < 0 ? '无法质检' : determineGrade(total), issues: issues, details: details,
    bizType: bizType, socType: bizType, sopPending: !qcHasBizKnowledge(bizType) };
  return applyKnowledgeToResult(fr, agentText, customerText);
}

// ============================================================
// 【20261127】robot 机器人回邮纳入质检
// 规则：回邮块「发件人/来源」标记为 robot（robot / bot / 机器人 / 自动回复 等）时，
// 与人工客服回邮一样进入质检文本、参与维度判分 / 流程交叉校验 / 平台禁忌检测；
// 仅在优秀排除「人工第一封即退款」里继续按「非机器人」口径识别人工邮件。
// ============================================================
var QC_ROBOT_HEAD_RE = /(^|[^a-z0-9])(robot|chatbot|auto[\s-]?reply|auto[\s-]?response|机器人|自动回复|智能回复)([^a-z0-9]|$)/i;
function qcBlockHead(block) {
  return (String(block == null ? '' : block).split(/\d{4}-\d{2}-\d{2}/)[0] || '').trim();
}
function qcBlockIsRobot(block) {
  if (!block) return false;
  var head = qcBlockHead(block);
  if (!head) return false;
  // 只看发件人/来源前缀：正文里提到 robot 不算（避免误杀正常客服回邮）
  return QC_ROBOT_HEAD_RE.test(head);
}
function qcCountRobotBlocks(text) {
  if (!text || text === '无联客记录') return 0;
  var blocks = String(text).split('收起'), n = 0;
  for (var i = 0; i < blocks.length; i++) if (qcBlockIsRobot(blocks[i])) n++;
  return n;
}
// 去掉 robot 块后的回邮文本（仅用于优秀排除「人工第一封即退款」识别人工首封，不再用于日常质检）
function qcReplyWithoutRobot(text) {
  if (!text || text === '无联客记录') return text;
  var blocks = String(text).split('收起'), out = [];
  for (var i = 0; i < blocks.length; i++) if (!qcBlockIsRobot(blocks[i])) out.push(blocks[i]);
  return out.join('收起').trim();
}
function isAmazonBlock(block) {  if (!block) return false;
  // 卖家自己的回邮（含发送状态标记）绝不算亚马逊系统来信，避免正常客服回邮（常提及 Amazon account/order）被整封误排除
  if (/\[发送成功\]|\[发送失败\]|\[已撤回\]/.test(block)) return false;
  // 发件人前缀（第一个日期之前的内容），用于判断发件人是否为亚马逊
  var senderPrefix = (block.split(/\d{4}-\d{2}-\d{2}/)[0] || '').trim().toLowerCase();
  var head = (block.split(/\d{4}-\d{2}-\d{2}/)[0] || '').trim() + '\n' + block.substring(0, 260);
  var headL = head.toLowerCase();
  // 强系统信号：销售伙伴支持、反馈移除通知、亚马逊自动/不回复邮件等（均不参与客诉质检）
  if (/seller[\s-]?support|selling\s*partner|sales?\s*partner|销售伙伴支持|卖家支持|marketplace\s*support|卖家中心|seller\s*central|no[\s-]?reply@amazon|do[\s-]?not[\s-]?reply|donotreply|automated (message|response|reply)|this is an automated|feedback removal|we['’]?ve reviewed your|we have reviewed your|reviewed your (feedback|request|message|case)|amazon pay|amazonhello|amazon marketplace support/i.test(headL)) return true;
  // 仅当“亚马逊/amazon”出现在发件人前缀（即发件人本身就是亚马逊系统），才视为系统来信；正文里提到 Amazon 的客服回邮不再误杀
  if (/亚马逊|amazon/.test(senderPrefix)) return true;
  return false;
}
// includeAmazon=true：把亚马逊系统来信也纳入提取范围（用于「整封均为亚马逊系统来信」时回退为正常质检）
function extractAgentReplies(text, includeAmazon) {
  var agentText = '', customerText = '', nonAmazonText = '';
  var amazonCount = 0, robotCount = 0;
  if (!text || text === '无联客记录') return { agentText: '', customerText: '', nonAmazonText: '', amazonCount: 0, robotCount: 0 };
  var blocks = text.split('收起');
  for (var i = 0; i < blocks.length; i++) {
    var block = blocks[i];
    // 【20261127】robot 自动回复正常参与质检：仅计数，不再跳过。
    if (qcBlockIsRobot(block)) robotCount++;
    if (isAmazonBlock(block)) { amazonCount++; if (!includeAmazon) continue; } // 亚马逊系统来信（如销售伙伴支持团队）默认不参与客诉质检
    nonAmazonText += block + '\n';
    var sm = block.match(/\[(发送成功|发送失败|已撤回)\]([\s\S]*?)(?=\d{4}-\d{2}-\d{2}|$)/);
    if (sm) agentText += sm[2].trim() + '\n';
    var cm = block.match(/\(拉取时间[^)]*\)\s*([\s\S]*?)(?=\d{4}-\d{2}-\d{2}|\[发送|\[已|$)/);
    if (cm) customerText += cm[1].trim() + '\n';
  }
  if (!agentText && text.indexOf('收起') < 0 && (amazonCount === 0 || includeAmazon)) agentText = text; // 无会话结构的纯回邮兜底（includeAmazon 时含亚马逊系统来信）
  return { agentText: agentText.trim(), customerText: customerText.trim(), nonAmazonText: nonAmazonText.trim(), amazonCount: amazonCount, robotCount: robotCount };
}

function getReasonSentences(text) {
  var source = String(text || '').replace(/\r/g, '\n').trim();
  if (!source) return [];
  return source.split(/\n+|[.!?。！？]\s*/).map(function(s) { return s.trim(); }).filter(function(s) { return !!s; });
}
function getDimensionEvidenceTerms(dim, issues) {
  // 多语种证据词（回邮常为德/法/西/意原文，并附中文译文）
  var ML_TERMS = ['gentile', 'cordiali saluti', 'la preghiamo', 'grazie', 'comprendere', 'allegato', 'sehr geehrte', 'mit freundlichen', 'bitte', 'danke', 'verstehen', 'bonjour', 'cordialement', 'merci', 'comprendre', 'estimado', 'atentamente', 'saludos', 'gracias',
    '尊敬', '您好', '感谢', '此致', '敬礼', '请', '抱歉', '理解', '退款', '退货', '补发', '换货', '取消', '核实', '检查', '跟进', '更新', '物流', '发货', '处理', '安排', '解决', '方案', '附件', '稍后', '尽快'];
  var terms = {
    '语言语法表达': ['dear', 'hello', 'hi ', 'thank', 'regards', 'sincerely', 'recieve', 'occured', 'seperate', 'definately', 'please'],
    '方案合理性': ['refund', 'resend', 'replacement', 'replace', 'cancel', 'return', 'discount', 'compensat', 'investigat', 'follow up', 'check', 'confirm', 'process', 'solution', 'please wait', 'cannot help', 'nothing we can do'],
    '流程&操作完整性': ['within', 'business day', 'hour', 'refund', 'tracking', 'track', 'follow up', 'will check', 'will update', 'confirm', 'ticket', 'resend'],
    '服务技巧': ['sorry', 'apologi', 'understand', 'frustrat', 'dear ', 'hello ', 'feel free', 'let us know', 'anything else', 'please contact'],
    '服务态度': ['you must', 'you have to', 'no way', 'impossible', 'not our problem', 'your fault', 'why did you', 'as i said', 'sorry', 'thank'],
    '平台禁忌': ['@', 'paypal', 'ebay', 'alibaba', 'aliexpress', 'facebook', 'instagram', 'whatsapp', 'wechat', 'http://', 'https://', 'review', 'rating']
  }[dim] || [];
  if (dim !== '平台禁忌') terms = terms.concat(ML_TERMS);
  var issueText = (issues || []).join(' ').toLowerCase();
  if (issueText.indexOf('问候') >= 0) terms = terms.concat(['dear', 'hello', 'hi ']);
  if (issueText.indexOf('结尾') >= 0 || issueText.indexOf('礼貌语') >= 0) terms = terms.concat(['regards', 'sincerely', 'thank']);
  if (issueText.indexOf('退款') >= 0) terms = terms.concat(['refund']);
  if (issueText.indexOf('邮箱') >= 0) terms = terms.concat(['@']);
  if (issueText.indexOf('链接') >= 0) terms = terms.concat(['http://', 'https://']);
  return terms;
}
function isMetaLine(s) {
  var t = String(s || '');
  if (/拉取时间|收起|发送成功|发送失败|已撤回|客服名|客户名|销售伙伴支持|amazon|亚马逊/i.test(t)) return true;
  // 界面操作文案（标签归类/跟进标签/请选择/上传附件/草稿等）不是回邮正文，不能作为证据
  if (/标签归类|跟进标签|请选择|上传附件|草稿|客诉标签/i.test(t)) return true;
  if (/\d{4}[-/年]\d{1,2}[-/月]\d{1,2}/.test(t)) return true;
  // 近似纯时间戳/编号行（无中英文单词，仅数字、空格与常见分隔符）
  if (/^[\d\s:：\-‐‑‒–—―()（）.．。，,]*$/.test(t) && t.replace(/[\s:：\-‐‑‒–—―()（）.．。，,]/g, '').length >= 6) return true;
  return false;
}
function getReplyEvidence(text, dim, issues) {
  var source = String(text || '').trim();
  if (!source) return '（无可用客服回邮内容，无法提取证据）';
  var sentences = getReasonSentences(source);
  var terms = getDimensionEvidenceTerms(dim, issues);
  var MIN_MEANINGFUL_LEN = 15; // 过滤 "issue resolved" 等过短无意义短句
  var bestFallback = ''; // 真实回邮兜底（按长度挑最长非元数据句），绝不回退到硬编码模板
  for (var i = 0; i < sentences.length; i++) {
    if (isMetaLine(sentences[i])) continue;
    if (!bestFallback || sentences[i].length > bestFallback.length) bestFallback = sentences[i];
    if (sentences[i].length < MIN_MEANINGFUL_LEN) continue;
    var lower = sentences[i].toLowerCase();
    for (var j = 0; j < terms.length; j++) if (terms[j] && lower.indexOf(terms[j].toLowerCase()) >= 0) return sentences[i].substring(0, 360);
  }
  // 兜底 1：任何足够长的真实回邮句（即便未命中关键词，也比模板真实）
  for (var k = 0; k < sentences.length; k++) { if (!isMetaLine(sentences[k]) && sentences[k].length >= MIN_MEANINGFUL_LEN) return sentences[k].substring(0, 360); }
  // 兜底 2：真实回邮哪怕很短（如客服只回 "ok"），也比虚构模板真实
  if (bestFallback) return bestFallback.substring(0, 360);
  return '（无可用客服回邮内容，无法提取证据）';
}
// ===== 邮件级定位：把回邮会话拆成「第N封（角色·状态·时间）」，用于明确指出问题/优秀出自哪封邮件 =====
// includeAmazon=true：亚马逊系统来信也参与证据定位（用于已纳入正常质检的回单）
function splitReplyEmails(text, includeAmazon) {
  var out = [];
  var src = String(text || '');
  if (!src || src === '无联客记录') return out;
  var blocks = src.split('收起');
  for (var i = 0; i < blocks.length; i++) {
    var block = blocks[i];
    if (!block || !block.trim()) continue;
    var isAmz = isAmazonBlock(block);
    var dm = block.match(/\d{4}-\d{2}-\d{2}(?:[ T]\d{1,2}:\d{2}(?::\d{2})?)?/);
    var date = dm ? dm[0] : '';
    var role = '客户来信', status = '';
    var am = block.match(/\[(发送成功|发送失败|已撤回)\]/);
    var body = '';
    if (isAmz && !includeAmazon) { role = '亚马逊系统来信'; body = ''; }
    else if (am) {
      role = '客服回邮'; status = am[1];
      var seg = block.split(am[0])[1] || '';
      var cut = seg.search(/\d{4}-\d{2}-\d{2}(?:[ T]\d{1,2}:\d{2})?/);
      body = (cut >= 0 ? seg.substring(0, cut) : seg).trim();
    } else if (/\(拉取时间/.test(block)) {
      role = '客户来信';
      var cs = block.replace(/^[\s\S]*?\(拉取时间[^)]*\)\s*/, '');
      var cut2 = cs.search(/\d{4}-\d{2}-\d{2}(?:[ T]\d{1,2}:\d{2})?|\[发送|\[已/);
      body = (cut2 >= 0 ? cs.substring(0, cut2) : cs).trim();
    } else {
      role = isAmz ? '亚马逊系统来信' : '客服回邮';
      body = block.replace(/\d{4}-\d{2}-\d{2}(?:[ T]\d{1,2}:\d{2}(?::\d{2})?)?/, '').trim();
    }
    out.push({ idx: out.length + 1, date: date, role: role, status: status, amazon: isAmz, body: body });
  }
  // 无会话结构（纯回邮）时兜底为第1封客服回邮
  if (!out.length) out.push({ idx: 1, date: '', role: '客服回邮', status: '', amazon: false, body: src.trim() });
  return out;
}
function formatEmailRef(em) {
  var meta = [];
  if (em.role) meta.push(em.role);
  if (em.status) meta.push(em.status);
  if (em.date) meta.push(em.date);
  return '第' + em.idx + '封' + (meta.length ? '（' + meta.join(' · ') + '）' : '');
}
// 逐封邮件提取证据句，返回命中的邮件列表（优先命中维度关键词的邮件）
function getEmailEvidenceList(text, dim, issues, limit, includeAmazon) {
  var emails = splitReplyEmails(text, includeAmazon);
  var terms = getDimensionEvidenceTerms(dim, issues);
  var MIN = 15;
  var hits = [];
  for (var e = 0; e < emails.length; e++) {
    var em = emails[e];
    if (!em.body) continue; // 未纳入质检的亚马逊系统来信 body 为空，自然跳过
    var sents = getReasonSentences(em.body);
    var best = '', bestScore = -1, fallback = '', matched = false;
    var _bl = String(em.body).toLowerCase(), cnt = 0;
    for (var _tj = 0; _tj < terms.length; _tj++) { if (terms[_tj] && _bl.indexOf(String(terms[_tj]).toLowerCase()) >= 0) cnt++; }
    for (var i = 0; i < sents.length; i++) {
      var s = sents[i];
      if (isMetaLine(s)) continue;
      if (!fallback || s.length > fallback.length) fallback = s;
      if (s.length < MIN) continue;
      var lower = s.toLowerCase();
      var hit = false;
      for (var j = 0; j < terms.length; j++) if (terms[j] && lower.indexOf(String(terms[j]).toLowerCase()) >= 0) { hit = true; break; }
      var sc = (hit ? 1000 : 0) + Math.min(s.length, 300);
      if (sc > bestScore) { bestScore = sc; best = s; matched = hit; }
    }
    if (!best) best = fallback;
    // 已纳入质检的亚马逊系统来信常为系统/界面文本，正文可能被界面文案过滤清空；此时直接引用原文，避免显示「未定位到具体邮件」
    if (!best && includeAmazon) best = String(em.body).replace(/\s+/g, ' ').trim().substring(0, 240);
    if (best) hits.push({ email: em, sentence: String(best).substring(0, 240), matched: matched, hitCount: cnt });
  }
  // 优先「客服回邮」邮件的证据，其次才是客户来信（保证「实际回邮」引用的是客服自己写的内容）
  var agentHits = hits.filter(function(h) { return h.email.role === '客服回邮'; });
  var pool = agentHits.length ? agentHits : hits;
  var matchedHits = pool.filter(function(h) { return h.matched; });
  var _pick = matchedHits.length ? matchedHits : pool;
  // 【R30】命中词最多的优先；同分时取更晚一封（问题常出现在后续回邮，避免总定位第一封）
  _pick.sort(function(a, b) { return (b.hitCount || 0) - (a.hitCount || 0) || (b.email.idx || 0) - (a.email.idx || 0); });
  var ordered = _pick.slice(0, limit || 3);
  return { emails: emails, hits: ordered };
}
// 【R26】按 AI 给出的邮件线索（role + quote 原句片段）精确定位问题/依据邮件，避免总是取第一封。
// 返回 { refText, evidence } 或 null（AI 未给线索或匹配不到时由调用方回退到 getEmailEvidenceList）。
function getAiLocatedEmail(text, aiMail, includeAmazon) {
  if (!aiMail || !aiMail.quote) return null;
  var emails = splitReplyEmails(String(text || ''), includeAmazon);
  if (!emails.length) return null;
  // 归一化只保留字母/数字/汉字：AI 常把原句的半角标点写成全角（, → ，）或补空格，
  // 若按原字符比对会被判成「引用不存在」，实测有 6% 的引用因此定位失败。
  function norm(s) { return String(s || '').toLowerCase().replace(/[^\w\u4e00-\u9fa5]/g, ''); }
  var q = norm(aiMail.quote);
  if (q.length < 4) return null;
  var cands = [];
  for (var i = 0; i < emails.length; i++) {
    var em = emails[i];
    if (!em.body) continue;
    var bodyNorm = norm(em.body);
    // 原句片段完整出现，或片段的前/后半段（≥8字）出现，均视为命中
    var hit = bodyNorm.indexOf(q) >= 0;
    if (!hit && q.length >= 16) {
      var half = q.slice(0, Math.floor(q.length / 2));
      if (half.length >= 8 && bodyNorm.indexOf(half) >= 0) hit = true;
    }
    if (!hit) continue;
    var score = (aiMail.role && em.role === aiMail.role ? 200 : 0) + Math.min(bodyNorm.indexOf(q) >= 0 ? 100 : 0, 100);
    cands.push({ em: em, score: score });
  }
  if (!cands.length) return null;
  cands.sort(function(a, b) { return b.score - a.score; });
  var best = cands[0].em;
  // 展示句：优先原文里含 quote 的那一句
  var sents = getReasonSentences(best.body);
  var quoteRaw = String(aiMail.quote || '');
  var sentence = '';
  for (var k = 0; k < sents.length; k++) {
    if (norm(sents[k]).indexOf(q.slice(0, Math.min(q.length, 12))) >= 0) { sentence = sents[k]; break; }
  }
  if (!sentence) sentence = quoteRaw;
  return {
    refText: formatEmailRef(best),
    evidence: formatEmailRef(best) + '：「' + String(sentence).substring(0, 240) + '」',
    email: best
  };
}
function formatEvidenceWithRefs(hits) {
  if (!hits || !hits.length) return '（无可用客服回邮内容，无法提取证据）';
  return hits.map(function(h) { return formatEmailRef(h.email) + '：「' + h.sentence + '」'; }).join('；');
}
function getStandardClause(dimName, grade, record) {
  var _std = (typeof qcStandardsOf === 'function') ? qcStandardsOf(record) : STANDARDS;
  for (var i = 0; i < _std.length; i++)
    for (var j = 0; j < _std[i].items.length; j++) {
      var item = _std[i].items[j];
      if (item.name === dimName)
        for (var k = 0; k < item.levels.length; k++)
          if (item.levels[k].grade === grade) {
            var d = String(item.levels[k].detail || '').replace(/\s+/g, ' ').trim();
            return d.length > 180 ? d.substring(0, 180) + '…' : d;
          }
    }
  return '';
}
function getDimensionPassReason(dim, detail, result, evidence) {
  var det = detail || {};
  if (det.passReason) return det.passReason;
  if (dim === '流程&操作完整性') {
    if (isWaitingForCustomerReply(result && result.reply || '')) return '已提出明确方案并询问买家是否接受，当前下一步是等待买家回复，不需要卖家继续执行。';
    var rv = String(result && result.refundReg || '').trim(), fv = String(result && result.issueFeedback || '').trim(), pv = String(result && result.replenishment || '').trim();
    var bits = [];
    if (/\u662f/.test(rv)) bits.push('退款登记：是');
    if (/\u662f/.test(fv)) bits.push('问题反馈：是');
    if (/\u662f/.test(pv)) bits.push('补件：是');
    return '流程操作无缺失，回邮内容与「是否有退款登记 / 是否有问题反馈 / 是否有补件」登记一致' + (bits.length ? '（' + bits.join('；') + '）' : '') + '；未发现需要主动跟进的事项被遗漏。';
  }
  if (dim === '方案合理性') return '回邮已围绕客户诉求提供对应处理方案，方案方向明确且与当前场景匹配。';
  if (dim === '语言语法表达') return '回邮表达完整、语气礼貌，未发现影响理解的明显语法或拼写问题。';
  if (dim === '服务技巧') return '回邮已体现对客户问题的回应，并保持了基本的服务沟通方式。';
  if (dim === '服务态度') return '回邮整体保持尊重和合作语气，未发现命令、责备或质问式表达。';
  if (dim === '平台禁忌') return '回邮未发现站外联系方式、站外交易引导、评价干预或其他平台禁忌内容。';
  return '当前回邮符合本维度的质检要求。';
}
function getDimensionSuggestion(dim, issues, grade) {
  var issueText = (issues || []).join('；');
  if (dim === '语言语法表达') {
    if (issueText.indexOf('问候') >= 0 || issueText.indexOf('礼貌') >= 0) return 'Hello [Customer Name], thank you for contacting us. We will keep you updated. Best regards, [Agent Name]';
    if (issueText.indexOf('拼写') >= 0) return '请先检查拼写、标点和缩写，例如将 “recieve” 改为 “receive”，并完整写出 “cannot / do not”。';
    return '建议使用完整句子，并补充礼貌开头、清晰说明和结尾署名。';
  }
  if (dim === '方案合理性') return issueText.indexOf('推诿') >= 0 || issueText.indexOf('明确') >= 0 ? 'We have reviewed your request. We will process the refund within 3 business days and email you the confirmation once it is completed.' : '建议明确回答客户诉求，并说明具体处理方案，而不是只回复“请等待”或“我们会查看”。';
  if (dim === '流程&操作完整性') {
    if (issueText.indexOf('登记') >= 0) return '回邮中已发生退款/描述不符反馈/补发动作时，须同步在「是否有退款登记 / 是否有问题反馈 / 是否有补件」中登记为“是”，不能留空白；请补齐登记后重传数据。';
    if (issueText.indexOf('遗漏') >= 0 || issueText.indexOf('等待') >= 0) return '让顾客等待后，务必在承诺时限内再发送一封跟进邮件（确认退款到账的情形除外），告知处理进度或结果，避免遗漏跟进。';
    return issueText.indexOf('到账时间') >= 0 ? 'We will process the refund within 3 business days. Once completed, we will send you the refund confirmation and update you if anything changes.' : '建议写清下一步操作、责任人和时间节点，例如“我们将在24小时内核实，并于处理完成后回复您”。';
  }
  if (dim === '服务技巧') return issueText.indexOf('同理心') >= 0 ? 'I understand how frustrating this situation is. We are sorry for the inconvenience and will handle it for you. Please let us know if there is anything else we can help with.' : '建议结合客户称呼、同理心表达和主动服务收尾，避免只给结论、不提供帮助。';
  if (dim === '服务态度') return issueText.indexOf('强硬') >= 0 || issueText.indexOf('质问') >= 0 ? 'We are sorry for the inconvenience. Let me clarify what happened and the options available to you.' : '建议使用尊重、合作的表达，避免命令、责备、质问或“这不是我们的问题”等表述。';
  if (dim === '平台禁忌') return '请将沟通、付款和售后处理保留在平台允许的流程内，不索要站外联系方式、不引导站外交易，也不干预客户评价。';
  return grade === '不达标' ? '建议结合客户诉求补充明确、可执行且符合平台规则的处理方式。' : '当前回邮可作为本维度的合格参考。';
}
// 识别客户原始诉求类型（用于生成针对性优化方案）
function detectIntent(text) {
  var t = String(text || '').toLowerCase();
  var intents = [];
  if (/refund|退款|回款|money back|reembolso|erstattung/.test(t)) intents.push('refund');
  if (/replace|replacement|换货|exchange|swap|umsatz|tausch/.test(t)) intents.push('replace');
  if (/damag|broken|defect|损坏|破损|faulty|kaputt|beschädigt/.test(t)) intents.push('damaged');
  if (/not received|never received|haven't received|未收到|no tracking|no tracking details|追踪|keine|empfangen/.test(t)) intents.push('notreceived');
  if (/tracking|track number|物流单号|where is my|wo ist|dónde|dond/.test(t)) intents.push('tracking');
  if (/a[-\s]?to[-\s]?z|claim|投诉|威胁|lawyer|chargeback|anzahlung/.test(t)) intents.push('claim');
  if (/return|退货|退回|send back|retoure|devolver/.test(t)) intents.push('return');
  if (/wrong|incorrect|颜色|color|colour|size|尺寸|mistake|error|falsch|talla/.test(t)) intents.push('wrongitem');
  return intents.length ? intents : ['general'];
}
// 针对“不达标维度 + 该条坏案例的真实客户诉求”，生成可直接套用的改写示例回邮
function getOptimizedRewrite(dim, rec) {
  if (!rec) return '';
  var reply = rec.reply || '';
  var ex = extractAgentReplies(reply);
  var cust = ex.customerText || '';
  var agent = ex.agentText || ex.nonAmazonText || '';
  var order = rec.order || '';
  var intents = detectIntent(cust + ' ' + agent);
  // 按诉求类型给出具体处理方案核心句
  var actionCore = '';
  for (var i = 0; i < intents.length; i++) {
    var it = intents[i];
    if (it === 'refund') actionCore = 'We have processed a full refund for your order ' + order + '. It will be credited to your original payment method within 3 business days, and you will receive a confirmation email once completed.';
    else if (it === 'replace') actionCore = 'We will arrange a replacement for your order ' + order + ' and ship it within 2 business days. The tracking number will be emailed to you as soon as it is available.';
    else if (it === 'damaged') actionCore = 'We sincerely apologize that the item in your order ' + order + ' arrived damaged. We have arranged a full refund (or a free replacement upon your choice), which will be processed within 3 business days.';
    else if (it === 'notreceived') actionCore = 'We are sorry your order ' + order + ' has not arrived as expected. We have checked with the carrier and will either reship a new package or issue a full refund within 3 business days, keeping you updated by email.';
    else if (it === 'tracking') actionCore = 'The tracking number for your order ' + order + ' has been sent to your email. We will monitor the shipment and proactively update you if there is any delay.';
    else if (it === 'claim') actionCore = 'We have already processed a full refund for your order ' + order + '. Please allow 3 business days for it to appear in your account. We sincerely apologize for the inconvenience and remain at your service for any further questions.';
    else if (it === 'return') actionCore = 'We have approved a return for your order ' + order + '. A prepaid return label has been sent to your email; once we receive the item, the refund will be issued within 3 business days.';
    else if (it === 'wrongitem') actionCore = 'We apologize for sending the wrong item in your order ' + order + '. We will ship the correct item within 2 business days at no extra cost, and you may keep or discard the wrong one.';
    if (actionCore) break;
  }
  if (!actionCore) actionCore = 'We have reviewed your request for order ' + order + ' and will resolve it within 3 business days, updating you by email at every step.';
  // 按维度叠加开头与侧重点
  var prefix, suffix = ' Please let us know if there is anything else we can help with. Best regards, [Agent]', emphasis = '';
  if (dim === '服务技巧' || dim === '服务态度') prefix = 'Dear Customer, we are truly sorry for the inconvenience this has caused you. ';
  else if (dim === '语言语法表达') prefix = 'Dear Customer, thank you for reaching out. ';
  else prefix = 'Dear Customer, thank you for contacting us regarding order ' + order + '. ';
  if (dim === '方案合理性') emphasis = ' To be clear, here is the concrete action we are taking rather than asking you to wait: ';
  else if (dim === '流程&操作完整性') emphasis = ' The next step, timeline and how we will notify you are as follows: ';
  else if (dim === '平台禁忌') emphasis = ' Please rest assured that all communication, payment and after-sales are handled officially within the platform. ';
  return prefix + emphasis + actionCore + suffix;
}
function getDimensionAdviceModel(dim) {
  if (dim === '语言语法表达') return { problem: '邮件缺称呼/完整句式/署名，常见语法拼写错误或句式破碎。', suggestion: '用模板：称呼＋解决问题＋敬语署名；发送前过一遍拼写。', caseBad: 'hi ur order will ship soon wait pls', caseGood: 'Hello [Name], thanks for reaching out. Your order #12345 ships within 24h; we’ll email the tracking number. Regards, [Agent]' };
  if (dim === '方案合理性') return { problem: '未直接回应诉求，只让等待，无方案或时限。', suggestion: '确认问题后给明确步骤＋责任人＋完成时间，别只说“会查看”。', caseBad: 'we will check it, pls wait', caseGood: 'We received your refund for #12345 and will process it within 3 business days, then email you.' };
  if (dim === '流程&操作完整性') return { problem: '缺后续动作/时效/反馈方式，客户不知进展。', suggestion: '结尾写明下一步、完成节点与告知方式，如“24h 内核实并回复”。', caseBad: 'issue resolved', caseGood: 'Return submitted. Refund arrives 5 days after we get the item; return label sent to your email now.' };
  if (dim === '服务技巧') return { problem: '缺同理心与主动收尾，客户觉得被敷衍。', suggestion: '先共情再处理，结尾主动问“还有可帮您的吗”。', caseBad: 'policy, nothing we can do', caseGood: 'Sorry for the delay. We’ll prioritize your case and update you by tomorrow. Anything else we can help?' };
  if (dim === '服务态度') return { problem: '语气生硬、命令式，带责备/质问。', suggestion: '用尊重合作语气，先共情再解决，不责备客户。', caseBad: 'why didn’t u read the instructions? not our fault', caseGood: 'Sorry for the confusion. Let me explain the options so we can sort this out together.' };
  if (dim === '平台禁忌') return { problem: '出现站外联系方式、引导站外交易、索要评价或泄露信息。', suggestion: '全程平台内沟通/付款/售后，不索站外联系方式、不引导站外、不干预评价。', caseBad: 'add my wechat for a discount if you change the review', caseGood: 'Please keep communication in the platform. We’ll handle the refund officially; reply here if you have questions.' };
  return { problem: '本维度存在不达标记录。', suggestion: '结合邮件复核，给出明确、可执行且合规的处理方式。', caseBad: '', caseGood: '' };
}
function buildAdviceText(items) {
  var lines = [];
  for (var i = 0; i < items.length; i++) {
    var it = items[i];
    lines.push((i + 1) + '. ' + it.name + '（' + it.count + '次）');
    lines.push('   最突出问题：' + it.problem);
    lines.push('   改进建议：' + it.suggestion);
    if (it.caseBadBasis) lines.push('   判定依据：' + it.caseBadBasis);
    if (it.caseBad) lines.push('   问题案例（实际回邮）：' + maskOrderNoForDisplay(it.caseBad));
    if (it.caseGood) lines.push('   修改示例（优秀同事实际回邮）：' + it.caseGood);
    if (it.focus && it.focus.length) { var fstr = it.focus.map(function(f) { return f.label + '(' + f.count + '次)'; }).join('、'); lines.push('   重点关注：' + fstr); }
    lines.push('');
  }
  return lines.join('\n');
}
function showAdviceModal(title, items) {
  var html = '<div style="line-height:1.7;">';
  for (var i = 0; i < items.length; i++) {
    var it = items[i];
    html += '<div style="margin-bottom:18px;padding-bottom:14px;border-bottom:1px solid #e5e7eb;">';
    html += '<div style="font-weight:700;color:#1e4384;margin-bottom:6px;">' + (i + 1) + '. ' + escHtml(it.name) + '（' + it.count + '次）</div>';
    html += '<div style="margin-bottom:4px;"><b style="color:#374151;">最突出问题：</b>' + escHtml(it.problem) + '</div>';
    html += '<div style="margin-bottom:4px;"><b style="color:#374151;">改进建议：</b>' + escHtml(it.suggestion) + '</div>';
    if (it.caseBad || it.caseBadBasis) { html += '<div style="background:#fef2f2;padding:8px 10px;border-radius:4px;color:#991b1b;margin-top:6px;"><b style="color:#374151;">问题案例（实际回邮）：</b>'; if (it.caseBadBasis) html += '<div style="font-size:12px;margin-bottom:3px;">判定依据：' + escHtml(displayText(it.caseBadBasis)) + '</div>'; if (it.caseBad) html += '<div>' + escHtml(displayText(it.caseBad)) + '</div>'; html += '</div>'; }
    if (it.caseGood) html += '<div style="background:#f0fdf4;padding:8px 10px;border-radius:4px;color:#166534;margin-top:6px;"><b style="color:#374151;">修改示例（优秀同事实际回邮）：</b>' + escHtml(it.caseGood) + '</div>';
    if (it.focus && it.focus.length) { var fps = []; for (var f = 0; f < it.focus.length; f++) fps.push(escHtml(it.focus[f].label) + '（' + it.focus[f].count + '次）'); html += '<div style="background:#fff7ed;padding:8px 10px;border-radius:4px;color:#9a3412;margin-top:6px;"><b style="color:#374151;">重点关注：</b>' + fps.join('、') + '</div>'; }
    html += '</div>';
  }
  html += '</div>';
  html += '<div style="position:sticky;bottom:0;background:#fff;padding-top:12px;border-top:1px solid #e5e7eb;display:flex;gap:10px;justify-content:flex-end;">';
  html += '<button class="btn btn-outline" id="adviceCopyBtn" onclick="copyAdviceText(this)">复制全部建议</button>';
  html += '<button class="btn btn-primary" onclick="closeModal()">关闭</button></div>';
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalBody').innerHTML = html;
  document.getElementById('modalBody').dataset.adviceText = buildAdviceText(items);
  var ovS = document.getElementById('detailModal'); ovS.classList.remove('minimized'); ovS.classList.add('show');
}
function copyAdviceText(btn) {
  var text = document.getElementById('modalBody').dataset.adviceText || '';
  if (!text) return;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(function() { if (btn) { btn.textContent = '已复制'; setTimeout(function() { btn.textContent = '复制全部建议'; }, 1500); } });
  } else {
    var ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); if (btn) { btn.textContent = '已复制'; setTimeout(function() { btn.textContent = '复制全部建议'; }, 1500); } } catch (e) {}
    document.body.removeChild(ta);
  }
}
function buildGroupedAdviceText(sections, focusLabel, bestLabel) {
  focusLabel = focusLabel || '重点关注';
  bestLabel = bestLabel || '表现最好的成员';
  var lines = [];
  for (var s = 0; s < sections.length; s++) {
    var sec = sections[s];
    lines.push('【' + sec.group + '】');
    lines.push('— 做得好的维度 —');
    if (sec.good && sec.good.length) {
      for (var g = 0; g < sec.good.length; g++) {
        var gd = sec.good[g];
        lines.push('  ' + (g + 1) + '. ' + gd.name + '：' + gd.why);
        if (gd.caseGood) lines.push('      标杆回邮（实际）：' + gd.caseGood);
        if (gd.orders && gd.orders.length) lines.push('      标杆订单：' + gd.orders.join('、'));
        if (gd.best) lines.push('      ' + bestLabel + '：' + gd.best.label + '（平均分 ' + (gd.best.avg >= 0 ? gd.best.avg.toFixed(1) : '-') + '）');
      }
    } else lines.push('  （无）');
    lines.push('— 需要改进的维度 —');
    if (sec.improve && sec.improve.length) {
      for (var i = 0; i < sec.improve.length; i++) {
        var it = sec.improve[i];
        lines.push('  ' + (i + 1) + '. ' + it.name + '：' + it.why);
        if (it.problem) lines.push('      最突出问题：' + it.problem);
        lines.push('      改进建议：' + it.suggestion);
        if (it.caseBadBasis) lines.push('      判定依据：' + it.caseBadBasis);
        if (it.caseBad) lines.push('      问题案例（实际回邮）：' + maskOrderNoForDisplay(it.caseBad));
        if (it.optRewrite) lines.push('      针对性优化方案（改写示例）：' + it.optRewrite);
        if (it.caseGood) lines.push('      修改示例（优秀同事实际回邮）：' + it.caseGood);
        if (it.orders && it.orders.length) lines.push('      实际不达标订单：' + it.orders.join('、'));
        if (it.focus && it.focus.length) { var fstr = it.focus.map(function(f) { return f.label + '(' + f.count + '次)'; }).join('、'); lines.push('      ' + focusLabel + '：' + fstr); }
      }
    } else lines.push('  （无）');
    lines.push('');
  }
  return lines.join('\n');
}
function showGroupedAdviceModal(title, sections, focusLabel, bestLabel) {
  focusLabel = focusLabel || '重点关注';
  bestLabel = bestLabel || '表现最好的成员';
  var html = '<div style="line-height:1.7;">';
  for (var s = 0; s < sections.length; s++) {
    var sec = sections[s];
    html += '<div style="margin-bottom:18px;padding:12px 14px;background:#f7faff;border:1px solid #dbe5f7;border-radius:6px;">';
    html += '<div style="font-weight:700;color:#1746a2;font-size:13px;margin-bottom:10px;padding-bottom:6px;border-bottom:1px dashed #c7d6ef;">' + escHtml(sec.group) + '</div>';
    html += '<div style="font-weight:700;color:#166534;font-size:12px;margin:6px 0 6px;">✅ 做得好的维度</div>';
    if (sec.good && sec.good.length) {
      for (var g = 0; g < sec.good.length; g++) {
        var gd = sec.good[g];
        html += '<div style="margin-bottom:10px;padding-bottom:8px;border-bottom:1px solid #eef2f8;">';
        html += '<div style="font-weight:700;color:#1e4384;margin-bottom:3px;">' + (g + 1) + '. ' + escHtml(gd.name) + '：' + escHtml(gd.why) + '</div>';
        if (gd.caseGood) html += '<div style="background:#f0fdf4;padding:6px 9px;border-radius:4px;color:#166534;margin-top:4px;"><b style="color:#374151;">标杆回邮（实际）：</b>' + escHtml(gd.caseGood) + '</div>';
        if (gd.best) html += '<div style="background:#eff6ff;padding:6px 9px;border-radius:4px;color:#1d4ed8;margin-top:4px;"><b style="color:#374151;">' + escHtml(bestLabel) + '：</b>' + escHtml(gd.best.label) + '（平均分 ' + (gd.best.avg >= 0 ? gd.best.avg.toFixed(1) : '-') + '）</div>';
        if (gd.orders && gd.orders.length) { var gochips = []; for (var goi = 0; goi < gd.orders.length; goi++) gochips.push('<span style="color:#1d4ed8;cursor:pointer;text-decoration:underline;font-weight:600;" title="点击查看该订单质检明细" onclick="jumpToDetailByOrder(' + htmlAttrJsStr(gd.orders[goi]) + ')">' + escHtml(gd.orders[goi]) + '</span>'); html += '<div style="background:#eef4ff;padding:6px 9px;border-radius:4px;color:#1e4384;margin-top:4px;"><b style="color:#374151;">标杆订单（点击查看）：</b>' + gochips.join('、') + '</div>'; }
        html += '</div>';
      }
    } else { html += '<div style="color:#9ca3af;margin-bottom:8px;">（无）</div>'; }
    html += '<div style="font-weight:700;color:#9a3412;font-size:12px;margin:12px 0 6px;">⚠️ 需要改进的维度</div>';
    if (sec.improve && sec.improve.length) {
      for (var i = 0; i < sec.improve.length; i++) {
        var it = sec.improve[i];
        html += '<div style="margin-bottom:10px;padding-bottom:8px;border-bottom:1px solid #eef2f8;">';
        html += '<div style="font-weight:700;color:#1e4384;margin-bottom:3px;">' + (i + 1) + '. ' + escHtml(it.name) + '：' + escHtml(it.why) + '</div>';
        if (it.problem) html += '<div style="margin-bottom:3px;"><b style="color:#374151;">最突出问题：</b>' + escHtml(it.problem) + '</div>';
        html += '<div style="margin-bottom:3px;"><b style="color:#374151;">改进建议：</b>' + escHtml(it.suggestion || '（未生成改进建议，请结合判定依据与案例复核）') + '</div>';
        if (it.caseBad || it.caseBadBasis) { html += '<div style="background:#fef2f2;padding:6px 9px;border-radius:4px;color:#991b1b;margin-top:4px;"><b style="color:#374151;">问题案例（实际回邮）：</b>'; if (it.caseBadBasis) html += '<div style="font-size:12px;margin-bottom:3px;">判定依据：' + escHtml(displayText(it.caseBadBasis)) + '</div>'; if (it.caseBad) html += '<div>' + escHtml(displayText(it.caseBad)) + '</div>'; html += '</div>'; }
        if (it.optRewrite) html += '<div style="background:#eff6ff;padding:6px 9px;border-radius:4px;color:#1e40af;margin-top:4px;"><b style="color:#374151;">针对性优化方案（改写示例）：</b>' + escHtml(displayText(it.optRewrite)) + '</div>';
        if (it.caseGood) html += '<div style="background:#f0fdf4;padding:6px 9px;border-radius:4px;color:#166534;margin-top:4px;"><b style="color:#374151;">修改示例（优秀同事实际回邮）：</b>' + escHtml(it.caseGood) + '</div>';
        if (it.focus && it.focus.length) { var fps = []; for (var f = 0; f < it.focus.length; f++) fps.push(escHtml(it.focus[f].label) + '（' + it.focus[f].count + '次）'); html += '<div style="background:#fff7ed;padding:6px 9px;border-radius:4px;color:#9a3412;margin-top:4px;"><b style="color:#374151;">' + escHtml(focusLabel) + '：</b>' + fps.join('、') + '</div>'; }
        if (it.orders && it.orders.length) { var ochips = []; for (var oo = 0; oo < it.orders.length; oo++) ochips.push('<span style="color:#1d4ed8;cursor:pointer;text-decoration:underline;font-weight:600;" title="点击查看该订单质检明细" onclick="jumpToDetailByOrder(' + htmlAttrJsStr(it.orders[oo]) + ')">' + escHtml(it.orders[oo]) + '</span>'); html += '<div style="background:#eef4ff;padding:6px 9px;border-radius:4px;color:#1e4384;margin-top:4px;"><b style="color:#374151;">实际不达标订单（点击查看）：</b>' + ochips.join('、') + '</div>'; }
        html += '</div>';
      }
    } else { html += '<div style="color:#9ca3af;margin-bottom:8px;">（无）</div>'; }
    html += '</div>';
  }
  html += '</div>';
  html += '<div style="position:sticky;bottom:0;background:#fff;padding-top:12px;border-top:1px solid #e5e7eb;display:flex;gap:10px;justify-content:flex-end;">';
  html += '<button class="btn btn-outline" id="adviceCopyBtn" onclick="copyAdviceText(this)">复制全部建议</button>';
  html += '<button class="btn btn-primary" onclick="closeModal()">关闭</button></div>';
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalBody').innerHTML = html;
  document.getElementById('modalBody').dataset.adviceText = buildGroupedAdviceText(sections, focusLabel, bestLabel);
  var ovG = document.getElementById('detailModal'); ovG.classList.remove('minimized'); ovG.classList.add('show');
}
// 「操作完整性」原因行：流程&操作完整性维度因三项登记字段（是否有退款登记 / 是否有问题反馈 / 是否有补件）
// 导致不达标时，在「问题邮件」行上方单列一行写明具体原因（漏退款 / 漏问题反馈 / 漏补发）。
var PROC_OP_REASON_MAP = { refundReg: '答应退款但是漏操作退款', issueFeedback: '漏掉问题反馈', replenishment: '答应补发但是漏补发' };
function processOpReasonText(check) {
  var c = check || {};
  var probe = String(c.key || '') + ' ' + String(c.label || '') + ' ' + String(c.action || '');
  if (/refundReg|退款/.test(probe)) return PROC_OP_REASON_MAP.refundReg;
  if (/issueFeedback|问题反馈|描述不符|listing|误导/.test(probe)) return PROC_OP_REASON_MAP.issueFeedback;
  if (/replenishment|补件|补发/.test(probe)) return PROC_OP_REASON_MAP.replenishment;
  return '漏操作' + (c.label || '对应登记项');
}
// 返回不达标的登记类原因（去重、按 退款登记 → 问题反馈 → 补件 顺序）
function getProcessOpReasons(det) {
  var d = det || {}, out = [], seen = {};
  var checks = d.sopChecks || [];
  for (var i = 0; i < checks.length; i++) {
    var c = checks[i];
    if (!c || !c.acted) continue;
    var failed = (c.consistent === false) || (c.consistent === undefined && c.wantYes !== false && !c.ok);
    if (!failed) continue;
    var k = c.key || c.label || ('#' + i);
    if (seen[k]) continue;
    seen[k] = 1;
    out.push(processOpReasonText(c));
  }
  if (!out.length && (d.issues || []).length) {
    // 兜底：老数据没有 sopChecks 时，按不达标内容里出现的登记列名反查
    var tx = d.issues.join('；');
    var pairs = [[/退款登记/, 'refundReg'], [/问题反馈/, 'issueFeedback'], [/补件/, 'replenishment']];
    for (var j = 0; j < pairs.length; j++) if (pairs[j][0].test(tx)) out.push(PROC_OP_REASON_MAP[pairs[j][1]]);
  }
  return out;
}
function getDimensionReasonModel(dim, detail, result) {
  var det = detail || {};
  var rawIssues = det.issues || [];
  var issues = rawIssues.filter(function(s) { return String(s).indexOf('申诉审核通过') < 0; });
  var extracted = extractAgentReplies(result && result.reply || '');
  // 证据优先取客服回邮；客服回邮缺失时回退到整封非亚马逊来信（平台禁忌等可能来自客户原文）
  // 用整段会话原文拆分邮件，才能保留「第N封」的真实序号与时间；函数内部会跳过亚马逊系统来信
  var evidenceSource = (result && result.reply) || extracted.agentText || extracted.nonAmazonText || '';
  var grade = det.grade || '-';
  var isFail = grade === '不达标', isExcellent = grade === '优秀';
  // 仅「流程&操作完整性」维度不达标、且成因是三项登记字段时，才输出「操作完整性」原因行
  var opLine = '';
  if (dim === '流程&操作完整性' && isFail) {
    var opReasons = getProcessOpReasons(det);
    if (opReasons.length) opLine = '原因：' + opReasons.join('；');
  }
  // 优秀/不达标：定位到具体是哪封（哪几封）邮件，并把邮件原文片段写进「实际回邮」
  // 已把亚马逊系统来信纳入正常质检的回单，证据定位时也要纳入，否则会显示「未定位到具体邮件」
  var includeAmazonEvidence = !!(result && result.amazonIncluded > 0);
  var evList = getEmailEvidenceList(evidenceSource, dim, issues, isFail ? 3 : (isExcellent ? 2 : 1), includeAmazonEvidence);
  var evidence = formatEvidenceWithRefs(evList.hits);
  var refText = evList.hits.length ? evList.hits.map(function(h) { return formatEmailRef(h.email); }).join('、') : '';
  var passReason = getDimensionPassReason(dim, det, result, evidence);
  var basis;
  if (isFail) {
    var failClause = getStandardClause(dim, '优秀', result) || getStandardClause(dim, '达标', result);
    var problemText = issues.length ? issues.join('；') : '本维度未满足对应质检标准';
    basis = '【问题邮件】' + (refText || '未定位到具体邮件');
    basis += '｜【具体不达标内容】' + problemText;
    if (failClause) basis += '｜【应达到的标准】' + failClause;
  } else if (isExcellent) {
    var goodClause = getStandardClause(dim, '优秀', result);
    basis = '【优秀依据邮件】' + (refText || '未定位到具体邮件');
    basis += '｜【优秀原因】' + passReason;
    if (goodClause) basis += '｜【符合标准】' + goodClause;
  } else {
    basis = issues.length ? issues.join('；') : passReason;
  }
  return { basis: basis, evidence: evidence, refText: refText, suggestion: getDimensionSuggestion(dim, issues, det.grade), optRewrite: getOptimizedRewrite(dim, result), passReason: passReason, opLine: opLine, grade: grade };
}
function renderDimensionReasonHtml(dim, detail, result, title) {
  var model = getDimensionReasonModel(dim, detail, result);
  var prefix = title || '自动打分理由（含回邮证据）';
  var isFail = model.grade === '不达标';
  var rewriteText = (model.optRewrite && model.optRewrite.trim()) ? model.optRewrite : model.suggestion;
  // 优秀维度已在上方的「优秀原因（符合标准）」中写明原因与依据，不再重复输出达标理由
  var thirdLine = isFail ? '<div class="reason-suggestion"><b>针对性优化方案（改写示例）：</b>“' + escHtml(rewriteText) + '”</div>' : (model.grade === '优秀' ? '' : '<div class="reason-pass"><b>达标理由：</b>' + escHtml(model.passReason) + '</div>');
  var opHtml = model.opLine ? '<div style="margin-bottom:3px;font-weight:600;color:#9a3412;">操作完整性：<span style="font-weight:400;">' + escHtml(model.opLine) + '</span></div>' : '';
  var basisLabel = isFail ? '问题原因（判定依据）：' : (model.grade === '优秀' ? '优秀原因（符合标准）：' : '符合标准：');
  var evidenceLabel = isFail ? '问题邮件（实际回邮）：' : (model.grade === '优秀' ? '优秀依据（实际回邮）：' : '实际回邮：');
  return '<div class="reason-block"><div class="reason-title">' + escHtml(prefix) + '</div>' + opHtml + '<div class="reason-basis"><b>' + basisLabel + '</b>' + escHtml(maskOrderNoForDisplay(model.basis)) + '</div><div class="reason-evidence"><b>' + evidenceLabel + '</b>' + escHtml(maskOrderNoForDisplay(model.evidence)) + '</div>' + thirdLine + '</div>';
}

// ===== 【R24·需求2】AI 定型单专用：各维度质检结果的「问题说明」渲染 =====
// 规则：达标 → 只写明达标原因，不引用实际回邮；不达标/优秀 → 指出是哪封邮件 + 该邮件如何被检出有问题 + 优化方案。
function getAiDimensionReasonModel(dim, detail, result) {
  var det = detail || {};
  var grade = det.grade || '-';
  // 【R26】理由直接用 AI 结构化理由（含【结论】【邮件证据】【依据】），保留标签分行显示；仅清掉旧前缀
  var reason = String(det.aiWhy || det.reason || det.passReason || ((det.issues || []).join('；')) || '')
    .replace(/^【AI 评分理由】/, '').replace(/^【平台禁忌核查】/, '').trim();
  var includeAmazon = !!(result && result.amazonIncluded > 0);
  var replyText = String((result && result.reply) || '');
  // 【R26】优先按 AI 给出的邮件线索精确定位；失败再回退到维度关键词匹配
  var located = getAiLocatedEmail(replyText, det.aiMail, includeAmazon);
  var refText, evidence;
  if (located) {
    refText = located.refText;
    evidence = located.evidence;
  } else {
    var evList = getEmailEvidenceList(replyText, dim, det.issues || [], 1, includeAmazon);
    // 【R30】只定位一封（命中词最多/最靠后），不再把多封拼在一起，避免「所有邮件都被指为问题邮件」
    refText = evList.hits.length ? formatEmailRef(evList.hits[0].email) : '未定位到具体邮件';
    evidence = evList.hits.length ? formatEvidenceWithRefs([evList.hits[0]]) : '';
  }
  var clause = getStandardClause(dim, grade === '优秀' ? '优秀' : (grade === '不达标' ? '不达标' : '达标'), result);
  // 【R27】优化方案已移除：理由回归中肯的自然语言，不再拼固定模板改写方案
  return { grade: grade, reason: reason, refText: refText, evidence: evidence, clause: clause, located: !!located };
}
// 【R26】把 AI 结构化理由按【结论】【邮件证据】【依据】标签拆成多行，避免挤成一团没说服力
function formatAiReasonHtml(reason, escHtml, maskOrderNoForDisplay) {
  var s = String(reason || '').trim();
  if (!s) return '';
  var parts = s.split(/【(结论|具体原因|违规原因|判定理由|邮件证据|依据|证据|判定依据|标准|SOP|命中邮件)】/);
  if (parts.length < 3) return escHtml(maskOrderNoForDisplay(s));
  var out = '';
  for (var i = 1; i < parts.length; i += 2) {
    var label = parts[i], text = String(parts[i + 1] || '').trim();
    if (!text) continue;
    out += '<div class="reason-basis"><b>【' + escHtml(label) + '】</b>' + escHtml(maskOrderNoForDisplay(text)) + '</div>';
  }
  return out || escHtml(maskOrderNoForDisplay(s));
}
function renderAiDimensionReasonHtml(dim, detail, result, title) {
  var m = getAiDimensionReasonModel(dim, detail, result);
  var prefix = title || 'AI 判分理由';
  var html = '<div class="reason-block"><div class="reason-title">' + escHtml(prefix) + '</div>';
  if (m.grade === '已核查') {
    // 【R26】平台禁忌维度：命中红线时给命中原因，未命中时给核查结论
    html += formatAiReasonHtml(m.reason || '已核查平台禁忌各红线项，未发现违规。', escHtml, maskOrderNoForDisplay);
  } else if (m.grade === '达标') {
    // 达标：只写达标原因（结构化理由），不引用实际回邮
    html += '<div class="reason-basis"><b>达标原因：</b></div>' + formatAiReasonHtml(m.reason || '本维度符合质检要求，AI 判定达标。', escHtml, maskOrderNoForDisplay);
  } else if (dim === '平台禁忌' && m.grade === '不达标') {
    // 【R30】平台禁忌：先按「当前规则」现场复核一遍——
    //   · 仍命中 → 用最新命中项写清「违规类型 + 为什么违规 + 命中原文 + 命中邮件」；
    //   · 已不再命中 → 说明是旧版规则的历史误判，如实提示并建议重判（绝不编造原因）。
    var _rep = String((result && result.reply) || '');
    var _now = null;
    try { _now = qcAiRedlineCheck({ reply: _rep, bizType: '邮件' }); } catch (_e0) { _now = null; }
    if (_now) {
      var _loc2 = null;
      try { _loc2 = qcLocateRedlineEmail(_rep, _now.issues || []); } catch (_e1) {}
      var _ref2 = (_loc2 && _loc2.refText) || m.refText;
      var _ls = (_now.explain && _now.explain.length) ? _now.explain.slice() : ((detail && detail.issues) || []);
      var _why2 = '【结论】该回邮触碰平台禁忌红线，整单计 0 分。\n【具体原因】' + _ls.join('；');
      html += '<div class="reason-basis"><b>问题邮件：</b>' + escHtml(_ref2) + (_loc2 ? '' : '（按命中的违规原句定位）') + '</div>';
      html += formatAiReasonHtml(_why2, escHtml, maskOrderNoForDisplay);
    } else {
      html += '<div class="reason-basis"><b>问题邮件：</b>无（按当前规则复核，未在客服回邮中定位到违规邮件）</div>';
      html += '<div class="reason-basis"><b>【结论】</b>该单原被判「平台禁忌红线」，整单 0 分；但按<b>当前规则</b>复核这份回邮，<b>未再命中任何平台禁忌红线</b>。</div>';
      html += '<div class="reason-basis"><b>【原因】</b>这是修复前的历史判定残留：旧版规则会把亚马逊官方系统信、客户来信里的链接/评价字样误当成客服违规，因此出现无具体原因的 0 分，不是当前模型判定的结果。</div>';
      html += '<div class="reason-basis" style="color:#b45309;"><b>【建议】</b>这是历史遗留的 0 分，已定型不再重判；如需修正请走人工申诉；本单不在回邮数据中标红（当前无违规邮件可指）。</div>';
    }
    if (m.clause) html += '<div class="reason-basis"><b>对照标准：</b>' + escHtml(m.clause) + '</div>';
    html += '<div class="reason-basis" style="color:#b91c1c;">该封邮件已在下方「回邮数据」中<b>标红</b>，可直接核对触发红线的原句。</div>';
  } else {
    // 不达标 / 优秀：哪封邮件 + 中肯判定理由 + 对照标准 + 邮件原文（R27 已移除优化方案）
    var label = m.grade === '优秀' ? '优秀依据邮件' : '问题邮件';
    html += '<div class="reason-basis"><b>' + label + '：</b>' + escHtml(m.refText) + (m.located ? '' : '（按维度特征推测）') + '</div>';
    html += formatAiReasonHtml(m.reason || ('AI 判定该维度为' + m.grade), escHtml, maskOrderNoForDisplay);
    if (m.clause) html += '<div class="reason-basis"><b>对照标准：</b>' + escHtml(m.clause) + '</div>';
    // 【R30】按要求删掉「邮件原文（实际回邮）」块：原文统一在下方「回邮数据」里按定位结果标红/标黄，不再重复贴第一封
    html += '<div class="reason-basis" style="color:#475569;">定位到的邮件已在下文「回邮数据」中' + (m.grade === '优秀' ? '<b style="color:#b45309;">标黄</b>' : '<b style="color:#b91c1c;">标红</b>') + '，可直接核对原句。</div>';
    // 【R27】按要求移除「优化方案」行
  }
  html += '</div>';
  return html;
}

// ===================== 多语种判分词库 =====================
// 回邮原文常为 德语/法语/西语/意语等（多数还附带中文译文）。若仅按英文关键词判分，
// 外语回邮会被误判为「无方案 / 无跟进 / 无同理心」。
// 注意：以下多语种词与英文原词保持【同等严格度】，不做放宽，避免判分失去区分度。
var ML_GREETING = /\b(?:Dear|Hello|Hi)\b|Thank you for|Thanks for|Greetings|Gentile|Caro\b|Egregio|Buongiorno|Buonasera|\bSalve\b|Sehr geehrte|Guten Tag|Hallo|Bonjour|Cher|Ch\u00e8re|Madame|Monsieur|Estimad|\bHola\b|尊敬的|亲爱的|您好|你好|感谢您的来信/i;
var ML_CLOSING = /Best regards|Sincerely|Regards|Best|Thank you|Thanks|Cheers|Kind regards|Cordiali saluti|Distinti saluti|Cordialit|\bSaluti\b|Mit freundlichen|Freundliche Gr\u00fc\u00dfe|Hochachtungsvoll|Cordialement|Bien \u00e0 vous|Sinc\u00e8res salutations|Atentamente|Saludos|Un saludo|此致|敬礼|祝好|顺祝|感谢|谢谢/i;
// 方案合理性：与英文 /refund|resend|...|offer/ 同层级
var ML_SOLUTION = /refund|resend|re-?ship|replacement|replace|cancel|return|discount|compensat|exchange|investigat|follow.?up|check|confirm|arrange|process|update|track|shipping|deliver|resolve|solution|offer|rimbors|sostituz|restituz|annull|risolv|verific|controll|aggiorn|spediz|consegn|inviar|invier|gestir|gestiam|soluzion|offri|provved|Erstattung|erstatten|R\u00fcckerstattung|R\u00fccksend|Umtausch|Austausch|stornier|L\u00f6sung|l\u00f6sen|\u00fcberpr\u00fcf|kontrollier|aktualisier|Versand|Lieferung|zustell|bearbeit|Ersatz|R\u00fcckzahlung|Angebot|rembours|remplac|renvoy|retour|annul|r\u00e9sol|resol|v\u00e9rifi|verifi|exp\u00e9di|livrais|envoi|traitement|reembols|devoluci|devolver|reemplaz|sustituci|resolv|comprob|actualiz|env[i\u00ed]o|env[i\u00ed]ar|entrega|soluci|ofrec|退款|退货|退换|换货|补发|重发|补寄|寄回|退回|取消|补偿|赔付|折扣|优惠|核实|检查|查询|确认|安排|处理|跟进|更新|物流|发货|寄出|配送|维修|更换|解决|方案|提供|参阅|参考|参照|图示|如图|按照|步骤|操作|教程|附上|退回地址|地址/i;
var ML_VAGUE = /please wait|just wait|be patient|cannot help|can'?t help|nothing we can do|not our fault|we can only|attendere|aspettare|pazienza|non possiamo|non \u00e8 colpa|warten Sie|Geduld|k\u00f6nnen nicht helfen|attendez|patientez|nous ne pouvons pas|espere|tenga paciencia|no podemos|继续等待|请您等待|请耐心等待|无法帮助|不能帮您|不是我们的问题|只能这样/i;
var ML_TIME = /within \d+ (?:hour|day|business)|\d+\s*(?:个)?(?:小时|天|工作日|自然日)|\d+\s*-?\s*\d*\s*(?:giorni|ore|settimane|mesi|Tage|Stunden|Wochen|jours|heures|semaines|d[i\u00ed]as|horas|semanas)/i;
// 流程跟进：与英文 /will check|will update|within N days/ 同层级
var ML_FOLLOWUP = /will (?:check|update|follow|contact|get back|inform|confirm)|we.*will.*you|aggiorner|contatteremo|la contatter|vi (?:informeremo|aggiorneremo|contatteremo)|provveder|si metter[\u00e0a]|invieremo|wir (?:werden|melden|informieren|kontaktieren)|werden Sie|nous vous (?:inform|contact|tiendr)|vous (?:contacter|inform|tiendr)|le (?:inform|contact|actualiz|enviar)|nos pondremos|volveremos a|我们会|将会|稍后|后续|进一步|及时(?:回复|通知|联系)|尽快(?:回复|处理|核实)|第一时间|会(?:在|于)|正在(?:等待|处理|核实|跟进)/i;
// 流程动作：与英文 /refund.*process|resend|.../ 同层级
var ML_ACTION = /refund.*process|process.*refund|full refund|partial refund|replacement.*order|resend|re-?ship|track.*number|tracking.*number|order.*cancel|cancel.*order|will.*(?:update|check|confirm)|follow.?up|create.*ticket|rimbors|sostituz|spediz|invier|provveder|gestir|Erstattung|R\u00fccksend|Umtausch|Versand|bearbeit|\u00fcberpr\u00fcf|in Bearbeitung|rembours|remplac|exp\u00e9di|traitement|v\u00e9rifi|reembols|devoluci|reemplaz|env[i\u00ed]o|退款|补发|退货|换货|取消|核实|检查|查询|跟进|安排|处理|更新|物流|发货|配送|维修|更换/i;
// 同理心：与英文 /sorry|apologi|understand|regret|sympath/ 同层级
var ML_EMPATHY = /sorry|apologi|understand|regret|sympath|frustrat|inconvenienc|mi dispiace|ci scusiamo|scusar|siamo spiacenti|comprend|capisco|spiacevol|Es tut uns leid|entschuldig|Verst\u00e4ndnis|verstehen|bedauer|d\u00e9sol\u00e9|nous nous excusons|excuser|compren|regrett|lamentamos|disculp|sentimos|comprend|抱歉|致歉|见谅|谅解|理解|不便|体谅|不好意思|遗憾/i;
// 个性化称呼：与英文 /Dear [A-Z]/ 同层级（标题词后需接具体人名，泛称不算）
// 注意：本正则区分大小写（不能加 /i，否则 [A-Z] 会退化成任意字母）
var ML_PERSONAL = /(?:Dear|Hi|Hello|Gentile|Caro|Egregio|Sehr geehrte|Cher|Ch\u00e8re|Estimad[oa])\s+[A-Z\u00c0-\u00d6\u00d8-\u00de]|(?:尊敬的|亲爱的)[^\s，。！？,]{1,6}?(?:先生|女士|小姐)/;
// 主动服务收尾：与英文 /anything else|feel free|please contact/ 同层级
var ML_CONTACT = /anything else|any other|feel free|let us know|don.?t hesitate|please contact|non esiti|a (?:sua|vostra) disposizione|la preghiamo di contattarci|ci contatti|per qualsiasi|z\u00f6gern Sie nicht|melden Sie sich|bei Fragen|n'h\u00e9sitez pas|contactez-nous|pour toute|no dude|cont\u00e1ctenos|para cualquier|如有(?:任何|其他)问题|随时(?:联系|与我们)|请随时|随时联系|联系我们|如需(?:帮助|协助)|欢迎联系|不吝|尽管(?:联系|告知)/i;
// 方案类主动意识：与英文 /proactiv|prevent|avoid|risk|warn|remind|suggest|recommend|alternativ/ 同层级
var ML_PROACTIVE = /proactiv|prevent|avoid|risk|warn|remind|suggest|recommend|alternativ|prevenire|evitare|rischio|consigli|sugger|vermeid|Risiko|empfehl|pr\u00e9ven|risque|conseill|sugg\u00e9r|evit|preven|riesgo|recomend|aconsej|预防|避免|风险|提醒|建议|推荐|备选|替代/i;
// 等待客户确认：与英文 /please confirm|let us know if/ 同层级
var ML_WAIT_CONFIRM = /would (?:that|this) be (?:acceptable|okay|ok)|would you (?:accept|be okay with)|do you accept|is that (?:acceptable|okay|ok)|please confirm|let us know (?:if|whether)|await(?:ing)? your (?:reply|confirmation)|once you confirm|after you confirm|when you confirm|your confirmation|pu[\u00f2o] attendere|potrebbe (?:confermare|accettare)|confermi|accettare|le va bene|invitiamo a provare|K\u00f6nnen Sie|w\u00e4re das|akzeptieren|best\u00e4tigen|pouvez-vous|accepter|confirmer|cela vous convient|puede (?:confirmar|aceptar)|acepta|confirmar|是否可以|能否(?:接受|确认)|请您确认|您能否|是否接受|可以接受吗|麻烦(?:您)?确认|请您尝试|请您(?:核实|提供|确认|尝试)/i;
// 礼貌用语（服务态度，逐项对齐英文原列表的粒度）
var ML_POLITE = [/Gentile|Sehr geehrte|Bonjour|Estimad|尊敬的/i, /bitte|s'il vous pla\u00eet|per favore|por favor|请/i, /grazie|danke|merci|gracias|感谢|谢谢/i, /mi dispiace|scusiamo|Es tut uns leid|entschuldig|d\u00e9sol\u00e9|excusons|lamentamos|disculp|抱歉|致歉/i, /Cordiali saluti|Mit freundlichen|Cordialement|Atentamente|此致|敬礼/i];

function checkLanguage(text, customerText) {
  var issues = [];
  var score = getStandardScore('语言语法表达', '达标');
  if (text.length < 30) { issues.push('回复内容过于简单，可能只用几个单词回复'); return { score: 0, grade: '不达标', issues: issues }; }
  var hasGreeting = ML_GREETING.test(text);
  var hasClosing = ML_CLOSING.test(text);
  if (!hasGreeting) issues.push('缺少礼貌问候语');
  if (!hasClosing) issues.push('缺少结尾礼貌语');
  var spellingErrors = 0;
  var patterns = [/\brecieve\b/i, /\boccured\b/i, /\bseperate\b/i, /\bdefinately\b/i, /\bteh\b/i, /\badn\b/i, /\bthier\b/i, /\bfreind\b/i, /\bwich\b/i, /\bdont\b/i, /\bcant\b/i, /\bdoesnt\b/i, /\bim\b/i, /\bive\b/i, /\bcouldnt\b/i, /\bwouldnt\b/i, /\bshouldnt\b/i, /\bisnt\b/i, /\barent\b/i, /\bwasnt\b/i, /\bwerent\b/i];
  for (var i = 0; i < patterns.length; i++) if (patterns[i].test(text)) spellingErrors++;
  if (spellingErrors >= 3) { issues.push('拼写错误达3次及以上'); return { score: 0, grade: '不达标', issues: issues }; }
  else if (spellingErrors > 0) issues.push('存在' + spellingErrors + '处拼写错误');
  if (customerText) {
    var isGerman = /[\u00e4\u00f6\u00fc\u00df]/i.test(customerText) || /\b(der|die|das|und|nicht|ist|mit|f\u00fcr|auf|ein|eine)\b/i.test(customerText);
    var isFrench = /[\u00e0\u00e2\u00e7\u00e9\u00e8\u00ea\u00eb\u00ee\u00ef\u00f4\u00fb\u00f9\u00fc]/i.test(customerText) || /\b(le|la|les|et|pas|est|avec|pour|sur|une?|des)\b/i.test(customerText);
    var isSpanish = /[\u00f1\u00e1\u00e9\u00ed\u00f3\u00fa]/i.test(customerText) || /\b(el|la|los|las|y|no|es|con|para|en|una?|unos?)\b/i.test(customerText);
    var isItalian = /\b(il|lo|la|gli|che|non|per|con|una|uno|sono|come|questo|questa|problema|grazie|gentile)\b/i.test(customerText);
    if (isGerman || isFrench || isSpanish || isItalian) {
      var hasNonEnglish = /[\u00e4\u00f6\u00fc\u00df\u00e0\u00e2\u00e7\u00e9\u00e8\u00ea\u00eb\u00ee\u00ef\u00f4\u00fb\u00f9\u00fc\u00f1\u00e1\u00e9\u00ed\u00f3\u00fa\u00ec\u00f2\u00f9]/i.test(text) || /[\u4e00-\u9fa5]/.test(text);
      if (!hasNonEnglish && text.length > 50) {
        if (!/translat|language|\u8bed\u79cd/i.test(text)) issues.push('客户使用非英语咨询，回复可能未对应语种');
      }
    }
  }
  if (issues.length >= 3) return { score: 0, grade: '不达标', issues: issues };
  return { score: score, grade: '达标', issues: issues };
}

function checkSolution(text, customerText) {
  var issues = [];
  var hasSol = ML_SOLUTION.test(text);
  var hasVague = ML_VAGUE.test(text);
  var hasProactive = ML_PROACTIVE.test(text);
  var hasEmpathy = ML_EMPATHY.test(text);
  var SOL = QC_SCORE.solution;
  if (!hasSol && hasVague) { issues.push('回复缺乏具体方案，存在模糊推诿表述'); return { score: SOL.fail, grade: '不达标', issues: issues }; }
  if (!hasSol) { issues.push('回复未包含明确的解决方案'); return { score: SOL.fail, grade: '不达标', issues: issues }; }
  if (hasSol && hasProactive && hasEmpathy) return { score: SOL.excellent, grade: '优秀', issues: [] };
  if (hasSol && (hasProactive || hasEmpathy)) return { score: SOL.passOne, grade: '达标', issues: issues };
  return { score: SOL.passNone, grade: '达标', issues: issues };
}

function isWaitingForCustomerReply(text) {
  var t = String(text || '');
  return ML_WAIT_CONFIRM.test(t);
}

// ===================== 流程&操作完整性：回邮数据 × 登记字段 交叉校验 =====================
// 规则（质检标准「流程&操作完整性」，2026-10-14 增补）：
//   达标  ——① 回邮显示「客服答应并已办理退款」→「是否有退款登记」须为「是」；
//            ② 回邮显示「客服承认描述不符/listing误导」→「是否有问题反馈」须为「是」；
//            ③ 回邮显示「客服回复顾客已操作补发」→「是否有补件」须为「是」；
//            ④ 让顾客等待后，须再次发送邮件（确认退款除外），无遗漏。
//   不达标——“回邮已发生该动作，但对应登记列为空白/否”，或“让顾客等待后没有后续邮件”。
var PROC_REFUND_DONE = /(?:have|has|we|i)\s+(?:already\s+)?(?:processed|issued|initiated|made|completed|arranged|submitted)\b[^.!?\n]{0,40}?(?:refund|reimburs)|(?:refund|reimburs\w*)\s+(?:has\s+been|was|is|will\s+be)\s+(?:processed|issued|initiated|completed|made|credited|refunded)|we\s+(?:have\s+)?(?:refunded|reimbursed)\b|已(?:为您|您|客户|买家|他|她)?\s*(?:办理|处理|完成|发起|提交|操作|申请|安排)(?:了)?[^。；;!?\n]{0,8}退款|退款(?:已|已经)[^。；;!?\n]{0,6}(?:办理|处理|完成|发起|提交|退回|到账|受理)|已退款|已(?:为您|您)退款|rimbors(?:ato|eremo|iamo|er\u00e0)|abbiamo\s+(?:provveduto|effettuato|emesso|elaborato)[^.!?\n]{0,40}rimbors|(?:R\u00fcckerstattung|Erstattung)[^.!?\n]{0,40}(?:veranlasst|bearbeitet|vorgenommen|ausgestellt|ausgel\u00f6st|eingeleitet)|haben\s+(?:Ihnen\s+)?[^.!?\n]{0,40}(?:zur\u00fcckerstattet|zur\u00fcckgezahlt)|remboursement[^.!?\n]{0,30}(?:trait\u00e9|effectu\u00e9|\u00e9mis)|nous\s+vous\s+avons\s+rembours|nous\s+avons\s+(?:proc\u00e9d\u00e9|effectu\u00e9|\u00e9mis)[^.!?\n]{0,40}rembours|hemos\s+(?:procesado|realizado|emitido|efectuado|reembolsado)[^.!?\n]{0,40}reembols|reembolso[^.!?\n]{0,30}(?:procesado|realizado|emitido)|(?:we|i)\s*(?:'ll|will|can|would|are\s+going\s+to|am\s+going\s+to|are\s+happy\s+to|am\s+happy\s+to|are\s+able\s+to)\s*(?:be\s+able\s+to\s+)?(?:process|issue|initiate|make|arrange|submit|provide|give|offer|send|complete|do)?\s*(?:you\s+)?(?:a\s+|the\s+|your\s+)?(?:full\s+|partial\s+|complete\s+)?(?:refund|reimburs\w*|money\s+back)|(?:refund|reimburs\w*)\s+(?:will|can|would|should|is\s+going\s+to)\s+be\s+(?:processed|issued|made|arranged|credited|given|provided)|(?:please\s+)?(?:allow\s+us\s+to\s+)?(?:proceed\s+with|arrange)\s+(?:the\s+|a\s+)?(?:refund|reimburs\w*)|(?:provvederemo|procederemo|effettueremo|emetteremo|organizzeremo|rimborseremo|possiamo|possiamo\s+procedere|ci\s+occuperemo)\b[^.!?\n]{0,40}(?:rimbors|sostituz)|(?:rimborso|rimbors\w*)[^.!?\n]{0,30}(?:sar\u00e0|verr\u00e0|sarebbe|possiamo|provvederemo)|(?:wir\s+)?(?:werden|k\u00f6nnen|k\u00f6nnten|m\u00f6chten)\b[^.!?\n]{0,40}(?:erstatten|zur\u00fcckerstatten|zur\u00fcckzahlen|R\u00fcckerstattung|Erstattung)|(?:Erstattung|R\u00fcckerstattung)[^.!?\n]{0,30}(?:veranlassen|vornehmen|erfolgen|veranlasst)|(?:nous\s+)?(?:allons|pouvons|pourrons|proc\u00e9derons|effectuerons|vous\s+rembourserons)\b[^.!?\n]{0,40}rembours|remboursement[^.!?\n]{0,30}(?:sera|peut|effectu\u00e9)|(?:le|te|nos|se\s+le)?\s*(?:reembolsaremos|procederemos|realizaremos|efectuaremos|podemos|vamos\s+a)\b[^.!?\n]{0,40}reembols|reembolso[^.!?\n]{0,30}(?:ser\u00e1|se\s+realizar\u00e1|se\s+procesar\u00e1|puede)|(?:我们|我|客服|这边|平台)[^。；;!?\n]{0,6}?(?:会|将|马上|立刻|尽快|可以|可以为您|愿意|同意|答应|承诺|决定)[^。；;!?\n]{0,10}?(?:退款|退回货款|退货退款|退钱)|(?:为您|给您|为你|给你|提供|办理|安排|退还|发起|作出|执行)[^。；;!?\n]{0,10}?(?:退款|退回货款|退货退款)|(?:退款|退回货款|退回款项)[^。；;!?\n]{0,4}(?:将|会|正在|已经)[^。；;!?\n]{0,6}(?:到账|退回|入账|处理|完成|退还|发起|受理)/i;
var PROC_DESC_ADMITTED = /not\s+as\s+described|does\s+not\s+(?:match|correspond\s+to)\s+the\s+(?:description|listing)|(?:listing|description|item|product)\s+(?:was|is|were)\s+(?:misleading|inaccurate|incorrect|wrong|not\s+accurate)|misleading\s+(?:description|listing)|(?:we|i)\s+(?:admit|acknowledge|confirm|apologi[sz]e)[^.!?\n]{0,60}(?:not\s+as\s+described|misleading|inaccurate\s+(?:description|listing))|描述不符|与(?:商品|产品|实物)?描述(?:存在)?(?:不符|不一致|有差异|差异|差别|偏差|出入)|(?:商品|产品|页面|listing)描述(?:有误|错误|不准确|不准|不符)|listing(?:信息)?(?:有误|错误|误导|不准确|不符)|误导(?:性)?(?:描述|信息|listing)|non\s+conforme\s+alla\s+descrizione|descrizione[^.!?\n]{0,25}(?:non\s+corrett|errata|inesatta|fuorviante)|annuncio\s+(?:fuorviante|errato|inesatto)|nicht\s+wie\s+beschrieben|nicht\s+der\s+Beschreibung|(?:Artikel)?beschreibung[^.!?\n]{0,25}(?:falsch|irref\u00fchrend|ungenau|abweichend)|non\s+conforme\s+\u00e0\s+la\s+description|description[^.!?\n]{0,25}(?:incorrecte|trompeuse|inexacte)|annonce\s+trompeuse|no\s+coincide\s+con\s+la\s+descripci|no\s+es\s+como\s+se\s+describe|descripci[^.!?\n]{0,25}(?:incorrecta|enga\u00f1osa|inexacta)|anuncio\s+enga\u00f1oso|页面误导|listing问题|listing\s*(?:issue|problem|error)|(?:page|listing|product\s+page)\s+(?:was\s+|is\s+)?misleading|(?:the\s+)?listing[^.!?\n]{0,30}(?:wrong|incorrect|misleading|inaccurate|not\s+accurate)|pagina[^.!?\n]{0,25}(?:fuorviante|errata|inesatta)|(?:Seite|Produktseite)[^.!?\n]{0,25}(?:irref\u00fchrend|falsch|ungenau)|page[^.!?\n]{0,25}(?:trompeuse|inexacte|erron\u00e9e)|p\u00e1gina[^.!?\n]{0,25}(?:enga\u00f1osa|incorrecta|inexacta)/i;
var PROC_REPLACEMENT_DONE = /(?:have|has|we|i)\s+(?:already\s+)?(?:arranged|shipped|sent|processed|dispatched|issued|prepared)\s+(?:you\s+)?(?:a\s+|the\s+|your\s+)?(?:replacement|reshipment|new\s+(?:one|item|unit|product))|replacement\s+(?:has\s+been|was|is|will\s+be)\s+(?:shipped|sent|arranged|dispatched|processed)|已(?:为您|您|客户|买家)?\s*(?:安排|办理|完成|操作|提交|准备)(?:了)?[^。；;!?\n]{0,8}补发|已(?:为您|您)?补发|补(?:发|寄)[^。；;!?\n]{0,8}(?:已|已经)[^。；;!?\n]{0,8}(?:安排|发出|寄出|办理|提交|发货|完成)|已重新(?:发货|寄出)|已寄出[^。；;!?\n]{0,8}(?:替换|全新|新的)(?:件|产品|商品|部件|配件)|abbiamo\s+(?:provveduto|organizzato|spedito|inviato)[^.!?\n]{0,40}(?:sostituzione|ricambio)|sostituzione[^.!?\n]{0,30}(?:spedita|inviata|organizzata)|haben[^.!?\n]{0,40}Ersatz[^.!?\n]{0,30}(?:versandt|geschickt)|Ersatz[^.!?\n]{0,30}(?:versandt|geschickt|veranlasst)|nous\s+avons\s+(?:envoy\u00e9|exp\u00e9di\u00e9|organis\u00e9|pr\u00e9vu)[^.!?\n]{0,40}(?:remplacement|nouvel\s+article)|remplacement[^.!?\n]{0,30}(?:envoy\u00e9|exp\u00e9di)|hemos\s+(?:enviado|organizado|programado)[^.!?\n]{0,40}(?:reemplazo|sustituto)|reemplazo[^.!?\n]{0,30}(?:enviado|organizado)/i;
// 「顾客反馈的问题」（2026-10-16）：顾客/买家在回邮中反馈产品存在质量问题、收到产品不同相关内容、描述不符且确认是商家描述问题
var PROC_CUSTOMER_ISSUE = /质量问题|有质量(?:问题|瑕疵|缺陷)|存在缺陷|有缺陷|瑕疵|损坏|破损|坏了|坏掉|有故障|不能用了?|无法使用|没法用|不能正常使用|收(?:到|货)的(?:东西|产品|商品|货物|货)不(?:对|一样|同)|不是(?:我|我们)想要的|发错(?:了)?(?:货|产品|商品)|与(?:商品|产品|实物|商品页面|页面|描述)不符|描述不符|货不对板|\brotto\b|non\s+conforme\s+alla\s+descrizione|non\s+corrisponde\s+alla\s+descrizione|prodotto\s+(?:sbagliat|diverso|errato)|difettos|\bdanneggiat|\bguasto\b|non\s+funziona|Artikel[^.!?\n]{0,20}(?:defekt|beschädigt|kaputt|falsch)|falsch(?:e|er|es)?\s+(?:Artikel|Produkt|Lieferung)|nicht\s+(?:wie\s+beschrieben|der\s+Beschreibung)|defectuos|dañad|averiad|no\s+(?:es\s+como\s+se\s+describe|coincide\s+con\s+la\s+descripci)|producto\s+(?:diferente|equivocado|incorrecto|defectuoso)|no\s+es\s+lo\s+que\s+pedi/i;
// 「亚马逊 A-to-z 索赔」表述（2026-10-16）：不达标②中「邮件包含“AZ”字样」的豁免依据（只认 A-to-z 索赔类表述，不认普通 Amazon 字样）
var PROC_AZ_CLAIM = /a[\s\-–]?to[\s\-–]?z|a2z|亚马逊\s*(?:索赔|A-?to-?z|A到Z|A至Z)|AZ\s*(?:索赔|claim|case|garanzia|reclamo|richiesta|solicitud|reclamaci|antrag|réclamation|dossier)|A到Z|A至Z/i;
// 「顾客反馈问题」条目的排除护栏（2026-10-16）：条件/假设句、否定句、以及「顾客自己买错」都不算顾客反馈质量问题
//   对应不达标②原文「描述不符并已确认是我们描述不符，而不是顾客自己买错」
var PROC_ISSUE_GUARD = /如(?:确|为|是|属|果|若|需|遇|出现)|倘若|万一|要是|以免|否则|以防|防止|没有(?:任何)?(?:破损|损坏|瑕疵|缺陷|质量问题|受损)|无(?:破损|损坏|瑕疵|缺陷)|未(?:发现|出现|见到?|收到)(?:任何)?(?:破损|损坏|瑕疵|缺陷|质量问题)|不存在(?:质量)?问题|买错|下错(?:单|订单)|ordinato\s+(?:il\s+|un\s+)?(?:prodotto|articolo)\s+sbagliato|ordered\s+the\s+wrong|\bpossa\b|\bpotrebbe\b|\bkönnte|\bpodría\b|\bpourrait\b/i;
// 「让顾客等待」：客服承诺时限后请客户等待（不含“等待买家确认”这类球在买家的情形）
var PROC_WAIT_CUSTOMER = /(?:please|kindly)\s+(?:wait|allow\s+us|bear\s+with\s+us|give\s+us)|(?:wait|allow)\s+(?:for\s+)?\d+\s*(?:[-~]\s*\d+\s*)?(?:business\s+)?(?:days?|hours?|weeks?)|give\s+us\s+\d+|attendere\s+(?:\d|qualche|alcuni|due|tre|un)|aspettare\s+\d|la\s+preghiamo\s+di\s+attendere|pazientare|warten\s+Sie\s+\d|bitte\s+(?:warten|Geduld)|haben\s+Sie\s+(?:bitte\s+)?Geduld|in\s+\d+\s*(?:Tagen|Stunden|Wochen)|patienter\s+\d|patientez\s+\d|veuillez\s+patienter|espere\s+\d|por\s+favor\s+espere|tenga\s+paciencia|en\s+\d+\s*(?:d[i\u00ed]as|horas|semanas)|请(?:您)?耐心等待|请(?:您)?等待|请(?:您)?稍等|稍等\s*\d|等待\s*\d+\s*(?:个)?(?:天|日|小时|工作日|周)|等待(?:我们|几天)|请给我们\s*\d|耐心等(?:待|一下)/i;
// 「等待事项是否为退款」——用于「确认退款除外」的豁免判断
var PROC_REFUND_MENTION = /refund|reimburs|退款|退回货款|rimbors|Erstattung|erstatt|R\u00fcckzahl|Gutschrift|rembours|reembols/i;

function regValueOf(ctx, key) {
  if (!ctx) return '';
  var v = ctx[key];
  return String(v == null ? '' : v).trim();
}
function isRegYes(v) {
  // 2026-11-19：登记列实际取值如「有申请退款 / 有问题反馈」也算肯定；「无退款记录 / 无问题反馈记录」算否定
  var s = String(v == null ? '' : v).trim();
  if (!s) return false;
  if (/^(?:是|有|yes|y|true|1)$/i.test(s)) return true;
  if (/^(?:无|没|不|非|未)/.test(s)) return false;
  if (/^有/.test(s)) return true;
  if (s.indexOf('申请退款') >= 0 || s.indexOf('问题反馈') >= 0 || s.indexOf('补件') >= 0 || s.indexOf('补发') >= 0) return true;
  return /^是/.test(s);
}
// 【20261127】详情页「是否类」登记字段统一展示口径：是 / 否（只按语义判断，不展示原始长文本）
function qcYesNo(v) {
  var s = String(v == null ? '' : v).trim();
  if (!s) return '否';
  if (/^(无|没|不|未|非|否|不需要)/.test(s)) return '否';
  if (/^(是|有|yes|y|true|1)/i.test(s)) return '是';
  if (/^需要/.test(s)) return '是'; // 「需要流程操作」这类登记值按肯定处理
  return isRegYes(s) ? '是' : '否';
}
function isRegNo(v) {
  var s = String(v == null ? '' : v).trim();
  if (!s) return false;
  if (/^(?:否|无|没有|no|n|false|0)$/i.test(s)) return true;
  return /^(?:无|没|不|非|未)/.test(s);
}

/* ==================== 流程&操作完整性：核查明细「标准驱动」====================
   质检标准「流程&操作完整性」板块里的「核查明细」文本就是判分规则的唯一来源：
     · 条款模板：在回邮数据中，<动作描述>，在<登记列名>中，显示“是”
     · 页面改完条款点「保存并应用标准」→ saveStandard() 立即全量重跑明细，这里的解析结果同步生效
     · 删掉某一条 → 该条交叉校验随之取消；把「显示“是”」改成「显示“否”」→ 期望值反向
     · 动作描述里出现未登记的概念词时，自动降级为「条款实义词命中」兜底
   ============================================================================ */
var PROC_FIELD_ALIASES = [
  { key: 'refundReg', test: /退款登记|退款/ },
  { key: 'issueFeedback', test: /问题反馈|反馈/ },
  { key: 'replenishment', test: /补件|补发|补寄/ },
  { key: 'processCheck', test: /检查流程|流程操作/ }
];
var PROC_FIELD_LABEL = {
  refundReg: '是否有退款登记', issueFeedback: '是否有问题反馈',
  replenishment: '是否有补件', processCheck: '是否需要检查流程操作'
};
// 动作描述 → 多语种回邮正则 的概念词表（新增概念时在此登记，标准条款即可直接引用）
var PROC_CONCEPT_LEXICON = [
  { id: 'refundDone', test: /退款|退回货款|退钱|refund|reimburs/i, action: '客服答应顾客退款并办理了退款/答应顾客尽快退款/答应顾客已退款', re: PROC_REFUND_DONE },
  { id: 'descAdmitted', test: /描述不符|描述(?:有误|错误|不一致|不准确|不准|偏差|出入)|listing|误导|与(?:商品|产品|实物)描述/i, action: '客服承认“描述不符”/“页面误导”/“listing问题”', re: PROC_DESC_ADMITTED },
  { id: 'replacementDone', test: /补发|补寄|重新发(?:货|出|件)|换新|替换|补件|reship|replacement|new (?:one|item|unit)/i, action: '客服回复顾客已操作补发', re: PROC_REPLACEMENT_DONE },
  { id: 'customerIssue', test: /顾客反馈|客户反馈|买家反馈|顾客(?:表示|反映|反馈|称|说)|产品存在质量问题|收到产品不同|描述不符并已确认/, action: '顾客反馈“产品存在质量问题”/“收到产品不同相关内容”/“描述不符并已确认是我们描述不符，而不是顾客自己买错”', re: PROC_CUSTOMER_ISSUE },

];
var PROC_STOP_WORDS = /^(?:在|回邮|数据|客服|顾客|客户|买家|卖家|显示|是否|登记|中|里|的|了|并|且|我们|您|他|她|已经|已|须|需|要|为|是|否|有|无|空白|或者|和|与|及|出现|回复|说明|表示|内容|情况|要求|标准|则|即|如|若|该|此|第|一条|二条|三条|四条|承诺|动作|办理)$/;
function procGenericTokens(actionText) {
  var t = String(actionText || '');
  t = t.replace(/在\s*回邮数据(?:中|里)?/g, ' ').replace(/(?:客服|卖家|我们|顾客|客户|买家|已经|已|表示|回复|说明|出现|是否|登记)/g, ' ');
  var runs = t.split(/[^0-9A-Za-z\u4e00-\u9fa5]+/);
  var toks = [];
  for (var i = 0; i < runs.length; i++) {
    var r = runs[i];
    if (!r) continue;
    if (/^[0-9A-Za-z]+$/.test(r)) { if (r.length >= 3 && toks.indexOf(r) < 0) toks.push(r); continue; }
    if (r.length < 2) continue;
    for (var j = 0; j + 2 <= r.length; j++) {
      var bg = r.substr(j, 2);
      if (/^(?:的|了|在|是|中|里|和|与|及|或者|或|并|且|为|向|给|已)/.test(bg)) continue;
      if (toks.indexOf(bg) < 0) toks.push(bg);
    }
  }
  return toks;
}
// 条款兜底命中：中文二元组/英文词 命中 >=2 个（只有 1 个词时命中即算）
function matchProcGeneric(tokens, text) {
  if (!tokens || !tokens.length) return false;
  var t = String(text || '').toLowerCase();
  var hits = 0;
  for (var i = 0; i < tokens.length; i++) if (t.indexOf(String(tokens[i]).toLowerCase()) >= 0) hits++;
  return hits >= (tokens.length >= 2 ? 2 : 1);
}
function buildProcActionRegex(actionText) {
  var txt = String(actionText || '');
  var hits = [];
  for (var i = 0; i < PROC_CONCEPT_LEXICON.length; i++) if (PROC_CONCEPT_LEXICON[i].test.test(txt)) hits.push(PROC_CONCEPT_LEXICON[i]);
  if (hits.length) {
    var srcs = [], names = [], parts = [];
    for (var j = 0; j < hits.length; j++) {
      srcs.push('(?:' + String(hits[j].re.source) + ')');
      names.push(hits[j].action);
      // 2026-10-16：条目级识别范围 —— 「顾客反馈」类条目在整段回邮（含顾客来信）中识别，并加排除护栏（条件/否定/顾客自己买错）
      var _isCust = (hits[j].id === 'customerIssue');
      parts.push({ re: hits[j].re, scope: _isCust ? 'customer' : 'agent', guard: _isCust ? PROC_ISSUE_GUARD : null, action: hits[j].action });
    }
    try { return { re: new RegExp(srcs.join('|'), 'i'), concepts: names, parts: parts }; } catch (e) {}
  }

  var toks = procGenericTokens(txt);
  if (!toks.length) return null;
  var esc = [];
  for (var q = 0; q < toks.length; q++) esc.push(toks[q].replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  var re = null;
  try { re = new RegExp('(?:' + esc.join('|') + ')', 'i'); } catch (e) { re = null; }
  return { re: re, concepts: [String(txt)], generic: true, tokens: toks };
}
function defaultProcessCrossChecks() {
  // 2026-10-16：与「流程&操作完整性」最新核查明细对齐 —— 去掉补件条；
  // 问题反馈条拆两部分：「客服承认描述不符/页面误导/listing问题」只看客服回邮；「顾客反馈质量问题/收到产品不同/描述不符」看整段回邮（含顾客来信）
  var refundBuilt = buildProcActionRegex('客服答应顾客退款并办理了退款/答应顾客尽快退款/答应顾客已退款');
  var issueBuilt = buildProcActionRegex('客服承认“描述不符”/“页面误导”/“listing问题”；或者顾客反馈“产品存在质量问题”/“收到产品不同相关内容”/“描述不符并已确认是我们描述不符，而不是顾客自己买错”');
  return [
    { key: 'refundReg', label: '是否有退款登记', action: '客服答应顾客退款并办理了退款/答应顾客尽快退款/答应顾客已退款', expectYes: true, re: (refundBuilt && refundBuilt.re) ? refundBuilt.re : PROC_REFUND_DONE, parts: (refundBuilt && refundBuilt.parts) ? refundBuilt.parts : null, scope: 'agent' },
    { key: 'issueFeedback', label: '是否有问题反馈', action: '客服承认“描述不符”/“页面误导”/“listing问题”；或者顾客反馈“产品存在质量问题”/“收到产品不同相关内容”/“描述不符并已确认是我们描述不符，而不是顾客自己买错”', expectYes: true, re: (issueBuilt && issueBuilt.re) ? issueBuilt.re : PROC_DESC_ADMITTED, parts: (issueBuilt && issueBuilt.parts) ? issueBuilt.parts : null, scope: 'customer', guard: PROC_ISSUE_GUARD }
  ];
}
// 解析「流程&操作完整性」核查明细 → {crossChecks, followUp, sourceText, parsedFromStandard}
function parseProcessRules() {
  var dim = '流程&操作完整性';
  var item = null;
  for (var i = 0; i < STANDARDS.length && !item; i++)
    for (var j = 0; j < STANDARDS[i].items.length; j++) if (STANDARDS[i].items[j].name === dim) { item = STANDARDS[i].items[j]; break; }
  var text = '';
  if (item && item.levels) for (var l = 0; l < item.levels.length; l++) text += '\n' + (item.levels[l].detail || '');
  var crossChecks = [], seen = {};
  if (text) {
    // 2026-10-16：动作描述里允许出现「；、，」（如「客服承认X；或者顾客反馈Y」），且「在<列名>中」前的逗号允许省略
    var re = /在\s*回邮数据(?:中|里)?\s*[，,、:：]?\s*([^。\n]{2,160}?)\s*(?:[，,、]\s*(?:但|但是|并且|且|而)?\s*)?在\s*([^，,、。；;:\n]{2,24}?)\s*(?:中|里)\s*(?:[，,、]?\s*(?:显示|为|填|回应|回答)\s*)?[“"']?\s*([^”"’，,、。；;\n]{0,10})/g;

    var m;
    while ((m = re.exec(text)) !== null) {
      var clauseText = String(m[1] || '').replace(/^出现/, '').trim();
      var action = clauseText.replace(/^(?:客服|卖家|我们)/, '').trim();
      var label = String(m[2] || '').trim();
      var expect = String(m[3] || '').trim();
      if (!action || !label) continue;
      var key = '';
      for (var a = 0; a < PROC_FIELD_ALIASES.length; a++) if (PROC_FIELD_ALIASES[a].test.test(label)) { key = PROC_FIELD_ALIASES[a].key; break; }
      if (!key || seen[key]) continue;
      var built = buildProcActionRegex(action);
      if (!built || (!built.re && !(built.tokens && built.tokens.length))) continue;
      seen[key] = 1;
      // scope：条款里出现「顾客/客户/买家 + 反馈类动词」→ 该条规则在整段回邮（含顾客来信）中识别
      var _ruleScope = /(?:顾客|客户|买家)\s*(?:反馈|表示|反映|称|说)/.test(clauseText) ? 'customer' : 'agent';
      // guard：顾客反馈类条目加排除护栏（条件/假设句、否定句、「顾客自己买错」不算）
      var _ruleGuard = /(?:顾客|客户|买家)\s*(?:反馈|表示|反映|称|说)/.test(clauseText) ? PROC_ISSUE_GUARD : null;
      crossChecks.push({ key: key, label: PROC_FIELD_LABEL[key] || label, action: clauseText ? (/^(?:客服|卖家|我们)/.test(clauseText) ? clauseText : '客服' + clauseText) : (built.concepts[0] || action), expectYes: !isRegNo(expect || '是') && !/^(?:不)/.test(expect), re: built.re, parts: built.parts || null, generic: !!built.generic, tokens: built.tokens || [], scope: _ruleScope, guard: _ruleGuard });

    }
  }
  var parsed = crossChecks.length > 0;
  // 有「回邮数据」字样却解析不出条款 → 回退内置默认，避免整块规则静默失效
  if (!parsed && item && /回邮数据/.test(text)) { crossChecks = defaultProcessCrossChecks(); }
  var followUp = {
    enabled: /再次发送|再次发一封|跟进|让顾客等待|让客户等待/.test(text),
    exemptRefund: /确认退款除外|退款除外/.test(text)
  };
  if (!item) followUp = { enabled: true, exemptRefund: true };
  // 「但相同情况下，邮件中包含“AZ”字样时，是否有退款登记中，可以显示“是”或者空白」（亚马逊 A-to-z 索赔豁免，2026-10-16）
  var azRefundExempt = /邮件中(?:包含|出现)[^。\n]{0,12}?AZ[^。\n]{0,8}?字样/.test(text);
  return { crossChecks: crossChecks, followUp: followUp, sourceText: text, parsedFromStandard: parsed || !!item, azRefundExempt: azRefundExempt };

}
var PROC_RULE_CACHE = { key: '', rules: null };
function getProcessRules() {
  var key = '';
  try { key = JSON.stringify(STANDARDS).length + ':' + standardsFingerprint(); } catch (e) { key = 'nofp'; }
  if (PROC_RULE_CACHE && PROC_RULE_CACHE.rules && PROC_RULE_CACHE.key === key) return PROC_RULE_CACHE.rules;
  var rules = parseProcessRules();
  PROC_RULE_CACHE = { key: key, rules: rules };
  return rules;
}

// 「条件句 / 选择题 / 提议待确认 / 推测」语境护栏（2026-10-14）
// 客服说「如果……我们可以为您退款」「您可以保留商品并获得部分退款」「重发或退款」等，
// 都不是「答应退款/已退款」——既不代表承诺，更不代表必须已做退款登记。
// 只有确定性的承诺（我们将尽快为您办理退款）或已完成动作（已为您办理退款）才参与交叉校验。
var PROC_COMMIT_HEDGE = /如果|若|假如|倘若|万一|一旦|要是|如需|如无法|如问题|无法解决|解决不了|在[^，。；]{0,10}(?:情况|前提)下|或|或者|还是|另一种|替代方案|替代|可选|可以选择|是否(?:接受|同意|愿意|满意|可行|认可)|不知您|请问您|您(?:对此)?有何看法|您觉得如何|这样可以吗|可以吗|能否接受|请您确认|\bif\b|\bwhether\b|\beither\b|\bor\b|alternativ|\boption\b|in\s+case|might\s+be|maybe|possibl|perhap|acceptab|would\s+(?:that|this)\s+be|is\s+that\s+ok|do\s+you\s+(?:agree|accept)|\bqualora\b|\bse\b|\bwenn\b|\bfalls\b|\bsi\b|en\s+caso|o\s+bien|\boder\b|au\s+cas|accetta|sarebbe\s+accettabile|le\s+pare|que\s+le\s+pare|d'?\s*accordo/i;
// 取命中所在的「小句」（以 。！？；;.!?\n 为界），只在小句内判断语境，避免误伤邻句
function procCommitClause(text, index, len) {
  var stop = '。！？；;.!?\n';
  var s = index, e = index + len;
  while (s > 0 && stop.indexOf(text.charAt(s - 1)) < 0) s--;
  while (e < text.length && stop.indexOf(text.charAt(e)) < 0) e++;
  return text.slice(s, e);
}
// 在全文里找一个「未被语境护栏拦下」的命中；全部命中都在条件/选择/提议语境里 → 视为未命中
function procCommitHit(re, text, guard) {
  if (!re) return false;
  var flags = (re.flags || '').indexOf('g') >= 0 ? re.flags : (re.flags || '') + 'g';
  var rx;
  try { rx = new RegExp(re.source, flags); } catch (e) { return re.test(text); }
  var m, n = 0;
  while ((m = rx.exec(text)) !== null && n < 80) {
    n++;
    if (!m[0]) { rx.lastIndex++; continue; }
    var _clause = procCommitClause(text, m.index, m[0].length);
    var _cstop = '。！？；;.!?\n';
    var _ce = m.index + m[0].length;
    while (_ce < text.length && _cstop.indexOf(text.charAt(_ce)) < 0) _ce++;
    var _ctail = text.charAt(_ce);
    // 2026-10-16：规则级排除护栏（条件/假设句、否定句、「顾客自己买错」等）
    if (guard && guard.test(_clause)) continue;
    // 2026-10-16：疑问句 / 询问顾客（如「是否需要我们尽快为您办理退款？」）不算「答应退款」（对应不达标②「疑问句或者询问顾客尽快办理退款不算」）
    var _isQuestion = (_ctail === '？' || _ctail === '?') || /^(?:请问|能否|可否|是否|能不能|可不可以|需不需要|需要我|是否需要|您(?:是否|需要|希望|想要|要不要))/.test(String(_clause).replace(/^[\s，,、]+/, ''));
    if (!PROC_COMMIT_HEDGE.test(_clause) && !_isQuestion) return true;

  }
  return false;
}
// 返回 {fails:[], passes:[], checks:[]}；fails 非空即判不达标
// rules 来自 getProcessRules()（解析「流程&操作完整性」核查明细），缺省时回退内置默认
function checkProcessSopRegistration(agentText, ctx, rules) {
  var text = String(agentText || '');
  // 2026-10-16：核查明细新增「顾客反馈…」触发条件 —— 该部分要在「整段回邮数据（含顾客来信）」里识别
  var customerText = String((ctx && ctx.customerText) || '');
  var allText = text + '\n' + customerText;
  var out = { fails: [], passes: [], checks: [] };
  var list;
  if (rules && rules.crossChecks) list = rules.crossChecks; else list = defaultProcessCrossChecks();
  // 「邮件中包含“AZ”字样」（亚马逊 A-to-z 索赔）时，是否有退款登记为“是”或空白都算一致
  var azExemptActive = !!(rules && rules.azRefundExempt) && PROC_AZ_CLAIM.test(allText);
  for (var i = 0; i < list.length; i++) {
    var d = list[i];
    var scanText = (d.scope === 'customer') ? customerText : text;
    var hit = false;
    try {
      if (d.parts && d.parts.length) {
        // 条目级识别范围：客服承认类只看客服回邮，顾客反馈类看整段回邮（含顾客来信），并各自带排除护栏
        for (var pi = 0; pi < d.parts.length && !hit; pi++) {
          var pt = (d.parts[pi].scope === 'agent') ? text : customerText;
          hit = procCommitHit(d.parts[pi].re, pt, d.parts[pi].guard);
        }
      } else if (d.generic && d.tokens && d.tokens.length) hit = matchProcGeneric(d.tokens, scanText);
      else if (d.re) hit = procCommitHit(d.re, scanText, d.guard);
    } catch (e) { hit = false; }
    var val = regValueOf(ctx, d.key);
    var wantYes = d.expectYes !== false;
    var expectOk = wantYes ? isRegYes(val) : isRegNo(val);
    var azExempt = !!(azExemptActive && d.key === 'refundReg' && hit && !expectOk);
    if (azExempt) expectOk = true;
    out.checks.push({ key: d.key, label: d.label, action: d.action, value: val, acted: hit, ok: isRegYes(val), wantYes: wantYes, consistent: !hit || expectOk, azExempt: azExempt, scope: d.scope || 'agent' });
    if (hit && !expectOk) {
      out.fails.push('回邮数据显示' + d.action + '，但「' + d.label + '」' + (val ? '为“' + val + '”' : '为空白') + '，与质检标准「流程&操作完整性」核查明细不一致');
    } else if (hit && expectOk) {
      out.passes.push(d.label + '：' + (val || (wantYes ? '是' : '否')) + (azExempt ? '（邮件含 AZ 索赔表述，豁免）' : ''));
    }
  }
  return out;
}
// 「让顾客等待后是否再次发送邮件」——取「所有」客服回邮中的等待邮件，逐封按会话顺序判断（条款含「确认退款除外」时豁免退款场景）
function checkProcessFollowUp(reply, sopInfo, rules) {
  var cfg = (rules && rules.followUp) ? rules.followUp : { enabled: true, exemptRefund: true };
  if (!cfg.enabled) return null;
  var emails = [];
  try { emails = splitReplyEmails(reply) || []; } catch (e) { emails = []; }
  if (emails.length < 1) return null;
  // 取「所有」客服回邮中命中「让顾客等待」话术的邮件（客户来信 / 亚马逊系统来信不算），不再只看最早的一封
  var waits = [];
  for (var i = 0; i < emails.length; i++) {
    var em = emails[i];
    if (em.amazon || !em.body) continue;
    if (em.role !== '客服回邮') continue;
    if (PROC_WAIT_CUSTOMER.test(em.body)) waits.push({ em: em, at: i });
  }
  if (!waits.length) return null;
  // 逐封核对：该封之后还有客服回邮 → 视为已跟进；只要有一封之后再无客服回邮 → 遗漏跟进
  var missedWaits = [], lastFollow = null;
  for (var w = 0; w < waits.length; w++) {
    var followEm = null;
    for (var j = waits[w].at + 1; j < emails.length; j++) {
      var em2 = emails[j];
      if (em2.amazon || !em2.body) continue;
      if (em2.role === '客服回邮') { followEm = em2; break; }
    }
    if (followEm) { lastFollow = followEm; continue; }
    missedWaits.push(waits[w].em);
  }
  if (!missedWaits.length) return { missed: false, waitEmail: waits[0].em, followEmail: lastFollow, waitCount: waits.length, missedCount: 0 };
  // 确认退款除外：等待事项本身是退款（退款到账 / 退款处理中 / 已登记退款）时不判遗漏
  var missedWait = missedWaits[0];
  var refundRelated = false;
  if (cfg.exemptRefund) {
    if (sopInfo) { for (var c = 0; c < sopInfo.checks.length; c++) if (sopInfo.checks[c].key === 'refundReg' && sopInfo.checks[c].acted) refundRelated = true; }
    if (isRegYes(regValueOf(sopInfo && sopInfo.ctx, 'refundReg'))) refundRelated = true;
    if (missedWait && PROC_REFUND_MENTION.test(missedWait.body)) refundRelated = true;
  }
  return { missed: !refundRelated, waitEmail: missedWait, refundRelated: refundRelated, waitCount: waits.length, missedCount: missedWaits.length };
}
function checkProcess(text, ctx) {
  var issues = [];
  ctx = ctx || {};
  var failScore = getStandardScore('流程&操作完整性', '不达标'); if (!(failScore > 0)) failScore = 10;
  var passScore = getStandardScore('流程&操作完整性', '达标') || 25;

  // 规则来源：质检标准「流程&操作完整性」核查明细（页面改标准并保存后自动同步重跑）
  var procRules = getProcessRules();
  // 规则二：回邮动作 × 登记字段 一致性（命中即不达标）
  var sop = checkProcessSopRegistration(text, ctx, procRules);
  sop.ctx = ctx;
  sop.rulesFromStandard = !!(procRules && procRules.parsedFromStandard);
  sop.ruleSource = (procRules && procRules.sourceText) ? 'standard' : 'default';
  if (sop.fails.length) {
    return { score: failScore, grade: '不达标', issues: sop.fails.concat(issues), sopChecks: sop.checks, hardFail: true };
  }

  // 规则一：让顾客等待后，遗漏跟进（确认退款除外）
  var fu = checkProcessFollowUp(ctx.reply || '', sop, procRules);
  if (fu && fu.missed) {
    issues.push('让顾客等待后未再次发送邮件跟进（' + formatEmailRef(fu.waitEmail) + ' 承诺等待，之后无后续客服回邮），属于流程遗漏跟进');
    if (/refund|退款|rimbors|Erstattung|rembours|reembols/i.test(text) && !ML_TIME.test(text)) issues.push('提到退款但未说明到账时间');
    return { score: failScore, grade: '不达标', issues: issues, sopChecks: sop.checks, hardFail: true };
  }

  if (isWaitingForCustomerReply(text)) return { score: passScore, grade: '达标', issues: [], sopChecks: sop.checks, passReason: '本次回邮已经提出明确的折扣、退款或处理方案，并通过疑问句询问买家是否接受；当前流程的下一步是等待买家确认，不需要卖家继续操作。' + (sop.passes.length ? '（SOP登记核对通过：' + sop.passes.join('；') + '）' : '') };

  var hasAction = ML_ACTION.test(text);
  var hasFollowUp = ML_FOLLOWUP.test(text) || ML_TIME.test(text);
  if (/refund|退款|rimbors|Erstattung|rembours|reembols/i.test(text) && !ML_TIME.test(text)) issues.push('提到退款但未说明到账时间');
  if (!hasAction && !hasFollowUp) { issues.push('回复中未体现具体操作步骤或跟进计划'); return { score: failScore, grade: '不达标', issues: issues, sopChecks: sop.checks }; }
  var okReason = '流程操作无缺失，' + (sop.passes.length ? '回邮动作与登记一致（' + sop.passes.join('；') + '）' : '未发现SOP登记缺失') + (fu ? '，且让顾客等待后已再次发送邮件跟进' : '');
  if (hasAction && hasFollowUp) return { score: passScore, grade: '达标', issues: issues, sopChecks: sop.checks, passReason: okReason };
  return { score: Math.round(passScore * QC_SCORE.procPartialRatio), grade: '达标', issues: issues, sopChecks: sop.checks, passReason: okReason };
}

function checkSkill(text, customerText) {
  var issues = [];
  var hasEmpathy = ML_EMPATHY.test(text);
  var hasPersonal = ML_PERSONAL.test(text);
  var hasProactive = ML_CONTACT.test(text);
  if (/(?:please provide|could you provide|please send)[\s\S]{0,200}(?:please provide|could you provide|please send)/i.test(text)) issues.push('可能存在重复索要信息');
  var SK = QC_SCORE.skill;
  if (hasEmpathy && hasPersonal && hasProactive) return { score: SK.excellent, grade: '优秀', issues: issues };
  if ((hasEmpathy || hasPersonal) && hasProactive) return { score: SK.passStrong, grade: '达标', issues: issues };
  if (hasEmpathy || hasPersonal || hasProactive) return { score: SK.passOne, grade: '达标', issues: issues };
  issues.push('回复缺乏同理心表达、个性化称呼和主动服务意识');
  return { score: SK.fail, grade: '不达标', issues: issues };
}

function checkAttitude(text) {
  var issues = [];
  var politeCount = 0;
  // 英文礼貌用语（保持原有判定），并追加多语种礼貌用语，避免外语回邮被系统性压低
  var pp = [/Dear/i, /Hello/i, /Hi/i, /please/i, /thank you/i, /thanks/i, /sorry/i, /apologi/i, /regret/i, /Best regards/i, /Sincerely/i, /Kind regards/i, /Cheers/i, /Best/i, /Respectfully/i].concat(ML_POLITE);
  for (var i = 0; i < pp.length; i++) if (pp[i].test(text)) politeCount++;
  var hasRude = /you must|you have to|we can only|no way|impossible|that.?s your|not our problem|your fault|deve solo|no podemos hacer|nous ne pouvons pas/i.test(text);
  var hasQuestioning = /why did you|why didn.?t you|how could you|didn.?t you read|as i said/i.test(text);
  if (hasRude) issues.push('存在态度强硬的表述');
  if (hasQuestioning) issues.push('存在质问或反问的表述');
  var AT = QC_SCORE.attitude;
  if (politeCount >= 4 && !hasRude && !hasQuestioning) return { score: AT.excellent, grade: '优秀', issues: issues };
  if (politeCount >= 2 && !hasRude && !hasQuestioning) return { score: AT.passCount, grade: '达标', issues: issues };
  if (hasRude || hasQuestioning) return { score: AT.fail, grade: '不达标', issues: issues };
  return { score: AT.other, grade: '达标', issues: issues };
}

// 物流链接白名单：按质检标准，物流/快递查询链接不算违规（如 https://t.17track.net/…、https://www.yunexpress.com/…、https://track.yw56.com.cn/…）

// 【20261202spacedlink】识别刻意用空格/零宽字符拆开的站外链接（如 ht tp s://w e.t l/...）。
// 只压紧“协议头 + 域名”段的不可见分隔，路径和其余文字原样保留；仅用于红线检测与证据定位，
// 不写回回邮原文，因此不影响展示，也不影响邮箱/电话/PayPal 等其它红线判定。
function qcCompactSpacedLinksInText(text) {
  var s = String(text || '');
  if (!s) return s;
  var WS = '\\s\\u200B\\u200C\\u200D\\uFEFF';
  var wsOne = new RegExp('[' + WS + ']');
  var wsMany = new RegExp('[' + WS + ']+', 'g');
  var protoRe = new RegExp('h[' + WS + ']*t[' + WS + ']*t[' + WS + ']*p[' + WS + ']*(?:s[' + WS + ']*)?[' + WS + ']*:[' + WS + ']*/[' + WS + ']*/[' + WS + ']*', 'gi');
  var out = '', last = 0, m, guard = 0;
  while ((m = protoRe.exec(s)) !== null && guard++ < 200) {
    var from = m.index + m[0].length;
    var tail = s.slice(from, from + 260);
    var compactTail = tail.replace(wsMany, '');
    // 只有压紧后确实是“带点号域名”才算链接，避免把普通文字误判成规避
    var dm = /^([A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)+)/.exec(compactTail);
    if (!dm) continue;
    // Amazon 自有域名保持原样：拆写场景也维持旧版判定，避免新增原本不命中的情况
    if (/(^|\.)(amazon|amazn|sellercentral)(\.|$)/.test(dm[1].toLowerCase())) continue;
    var need = dm[1].length, seen = 0, origEnd = 0;
    for (var i = 0; i < tail.length && seen < need; i++) {
      if (!wsOne.test(tail[i])) seen++;
      origEnd = i + 1;
    }
    var end = from + origEnd;
    out += s.slice(last, m.index) + s.slice(m.index, end).replace(wsMany, '');
    last = end;
    protoRe.lastIndex = end;
  }
  return out + s.slice(last);
}

function isLogisticsLink(url) {
  var u = String(url || '').toLowerCase();
  var host = (u.match(/^https?:\/\/([^\/?#]+)/) || ['', ''])[1];
  if (!host) return false;
  // 主机名含 track/trace 标签的（如 track.yw56.com.cn、t.17track.net），视为物流查询链接
  if (/(^|\.)(track|trace|tracking)(\.|$)/.test(host)) return true;
  var LOGISTICS_HOSTS = ['17track', 'yunexpress', 'yw56', 'yanwen', '4px', 'dhl', 'fedex', 'ups', 'usps', 'royalmail', 'correos', 'gls', 'dpd', 'yodel', 'evri', 'hermes', 'ontrac', 'lasership', 'canadapost', 'auspost', 'australiapost', 'japanpost', 'deutschepost', 'laposte', 'colissimo', 'bpost', 'postnl', 'purolator', 'aramex', 'singpost', 'speedpost', 'sf-express', 'sfexpress', 'chinapost', 'trackingmore', 'aftership', 'equick', 'wishpost', 'sunyou', 'lexship', 'shippo', 'tnt', 'parcelforce', 'ecms'];
  var labels = host.split('.');
  for (var i = 0; i < labels.length; i++) {
    var lb = labels[i];
    for (var j = 0; j < LOGISTICS_HOSTS.length; j++) {
      var h = LOGISTICS_HOSTS[j];
      if (lb === h) return true;
      if (h.length >= 4 && lb.length > h.length && lb.indexOf(h) === 0) return true;
    }
  }
  return false;
}

function findSensitiveWordHits(text) {
  if (!SENSITIVE_RE_BUILD_OK || !SENSITIVE_WORD_RE) return [];
  var t = String(text || '').replace(SENSITIVE_STRIP_CJK_RE, ' ');
  if (!t.trim()) return [];
  var clauses = t.split(/[.!?;\n\r]+/);
  var seen = {}, out = [];
  for (var ci = 0; ci < clauses.length; ci++) {
    var clause = clauses[ci];
    if (!clause || !clause.trim()) continue;
    SENSITIVE_WORD_RE.lastIndex = 0;
    var m;
    while ((m = SENSITIVE_WORD_RE.exec(clause)) !== null) {
      if (!m[0]) break;
      var key = m[0].toLowerCase();
      var entry = SENSITIVE_WORD_MAP[key];
      if (!entry || seen[key]) continue;
      if (sensitiveWordPass(entry, m, clause)) { seen[key] = true; out.push(entry); }
    }
  }
  return out;
}
function sensitiveWordPass(entry, m, clause) {
  var word = entry.w || '';
  if (word.indexOf(' ') >= 0) return true; // 多语种操纵短语：出现即命中
  var end = m.index + m[0].length;
  var after = clause.slice(end, end + 40);
  return !!(SENSITIVE_REVIEW_OBJ_RE && SENSITIVE_REVIEW_OBJ_RE.test(after)); // 动作 → 评价对象
}
function scheduleSensitiveWordsRefresh() {
  if (sensitiveRefreshInFlight) return;
  if (typeof cloudApp === 'undefined' || !cloudApp || !cloudApp.storage || typeof cloudApp.storage.from !== 'function') return;
  sensitiveRefreshInFlight = true;
  rebuildSensitiveWords().then(function(changed) {
    sensitiveRefreshInFlight = false;
    if (changed && rawData && rawData.length) { showToast('敏感词表已更新，正在重新质检全部数据', 'info'); runQualityCheck(); }
  }).catch(function() { sensitiveRefreshInFlight = false; });
}
function rebuildSensitiveWords() {
  return new Promise(function(resolve) {
    var items = [];
    for (var i = 0; i < KNOWLEDGE_BASE.length; i++) {
      var k = KNOWLEDGE_BASE[i];
      if (!k || k.sourceType !== 'file' || !k.fileCloudPath) continue;
      // 【20261125a·需求2】敏感词库只认「邮件」类型的平台禁忌知识；AZ / 中差评 SOP 不参与敏感词
      if (knowledgeBizOf(k) !== '邮件') continue;
      var dims = getKnowledgeDimensions(k);
      if (!dims || dims.indexOf('平台禁忌') < 0) continue;
      var ft = String(k.fileType || '') + ' ' + String(k.fileName || '');
      if (!/sheet|excel|csv|xlsx|xls/i.test(ft)) continue;
      items.push(k);
    }
    if (!items.length || typeof XLSX === 'undefined') { resolve(false); return; }
    var collected = {};
    var pending = items.length;
    var done = function() {
      var words = [];
      for (var key in collected) if (Object.prototype.hasOwnProperty.call(collected, key)) words.push({ w: collected[key].w, lang: collected[key].lang });
      var changed = words.length > 0 && JSON.stringify(words.map(function(x) { return x.w.toLowerCase(); })) !== JSON.stringify(sensitiveWordList.map(function(x) { return x.w.toLowerCase(); }));
      if (words.length > 0) { sensitiveWordList = words; buildSensitiveRegex(); }
      resolve(changed);
    };
    var settle = function() { pending--; if (pending <= 0) done(); };
    items.forEach(function(k) {
      try {
        cloudApp.storage.from('qc-appeals').createSignedUrl(k.fileCloudPath, 3600).then(function(res) {
          var url = res && (res.fullSignedURL || res.signedUrl || res.url);
          if (!url) throw new Error('no signed url');
          return fetch(url);
        }).then(function(r) { return r.arrayBuffer(); }).then(function(buf) {
          var wb = XLSX.read(new Uint8Array(buf), { type: 'array' });
          var rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: false, defval: '' });
          for (var ri = 0; ri < rows.length; ri++) {
            var w = String(rows[ri] && rows[ri][0] || '').trim();
            if (!w) continue;
            var lang = String(rows[ri] && rows[ri][1] || '').trim();
            var key = w.toLowerCase();
            if (!collected[key]) collected[key] = { w: w, lang: lang };
            else if (lang && !collected[key].lang) collected[key].lang = lang;
          }
          settle();
        }).catch(function() { settle(); });
      } catch (e) { settle(); }
    });
  });
}
function checkProhibition(text, ctxText) {
  var issues = [], violations = [];
  var source = String(text || '');
  // 物流回邮场景下电话号码属于允许内容（如提供承运商/快递联系方式），不参与违规判定
  var ctx = (String(ctxText || '') + '\n' + source).toLowerCase();
  var logisticsScene = /物流|快递|配送|运输|派送|承运|发货|包裹|运单|单号|跟踪|查件|妥投|签收|物流轨迹|物流信息|查物流|运单号|快递单号|tracking|shipment|shipping|delivery|carrier|courier|transit|tracking number|logistics|parcel|package|post|dispatch|fulfillment|freight|warehouse|收件|寄件/i.test(ctx);
  // 订单号/案件号/物流单号掩码：多语言关键词 + 亚马逊 3-7-7 主号 + 3-7 短号 + 物流跟踪号等
  // 触发任一即视为合法业务编号，不参与电话/邮箱/链接等违规判定
  var orderNoKeyword = /(?:order(?:\s*(?:no\.?|number|id|is|n°|nr|num))?|ordine|pedido|commande|注文番号|注文|주문(?:\s*(?:번호|number))?|bestell(?:nummer)?|bestellung|case(?:\s*(?:no\.?|number|id))?|ref(?:erence|\.|\s*no\.?|\s*number)?|auftrag|n[°º]\s*commande|num(?:ero|éro|mer|éro)\s*(?:de\s*)?(?:commande|pedido|ordine)?|reference(?:\s*(?:no\.?|number|id|case))?|订单号|订单编号|平台单号|平台订单号|orderid|orderno|caseid|referenceid|reference\s*number|reference\s*id|your\s+order|the\s+order|their\s+order|n[°º]\s*pedido|case\s+id|ticket\s*no|incident\s*no)\s*[:：#№\-‐‑‒–—―]?\s*/gi;
  var numMaskPatterns = [
    new RegExp(orderNoKeyword.source + '[A-Z0-9][A-Z0-9\\-‐‑‒–—―]{3,}', 'gi'),
    /\b\d{3}[\-‐‑‒–—―]\d{7}[\-‐‑‒–—―]\d{7}\b/g,                                       // 亚马逊 3-7-7 主号
    /\b\d{3}[\-‐‑‒–—―]\d{7}\b/g,                                                       // 3-7 短号（如订单号截取）
    /\b\d{10,}\b/g,                                                                     // 10 位以上纯数字（订单号/物流单号）
    /\b1Z[0-9A-Z]{10,}\b/gi,                                                            // UPS 物流单号
    /\bTBA\d{10,}\b/gi,                                                                 // Amazon TBA 单号
    /\b\d{3}[\-‐‑‒–—―]\d{3}[\-‐‑‒–—―]\d{4}[\-‐‑‒–—―]\d{4}\b/g                          // 3-3-4-4（部分店铺订单号/税务号）
  ];
  var normalizedText = source;
  for (var nm = 0; nm < numMaskPatterns.length; nm++) {
    try { normalizedText = normalizedText.replace(numMaskPatterns[nm], ' [ORDER_NUMBER_ALLOWED] '); } catch (e) {}
  }
  var emails = normalizedText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g);
  if (emails) {
    var real = [];
    for (var e = 0; e < emails.length; e++) if (!/@amazon\.|@seller\.|@marketplace\./i.test(emails[e])) real.push(emails[e]);
    if (real.length > 0) violations.push('邮件中含有邮箱地址: ' + real[0]);
  }
  if (/\bpaypal\b/i.test(normalizedText)) violations.push('邮件中提到PayPal');
  if (/\bebay\b/i.test(normalizedText)) violations.push('邮件中提到eBay');
  if (/\balibaba\b/i.test(normalizedText)) violations.push('邮件中提到Alibaba');
  if (/\baliexpress\b/i.test(normalizedText)) violations.push('邮件中提到AliExpress');
  var phones = normalizedText.match(/\b\d{3}[-.]?\d{3}[-.]?\d{4}\b|\+\d{1,3}(?:[\s.-]?\d{2,4}){2,5}/g);
  if (phones && phones.length > 0 && !logisticsScene) violations.push('邮件中含有电话号码');
  if (/\bfacebook\b|\binstagram\b|\bwhatsapp\b|\bwechat\b|\bline\b|\btelegram\b|\btwitter\b/i.test(normalizedText)) violations.push('邮件中提到社交媒体平台');
  if (/\breview\b|\bfeedback\b|\brating\b|\bA-to-Z\b|\bA.to.Z\b/i.test(normalizedText)) {
    if (/change|modify|update|remove|delete|close|positive|5.?star/i.test(normalizedText)) violations.push('邮件中可能存在利诱/威胁修改评价的表述');
  }
  if (/\bstupid\b|\bidiot\b|\bfool\b|\bdamn\b|\bshit\b|\bfuck\b|\bhell\b|\bcrazy\b|\binsane\b/i.test(normalizedText)) violations.push('邮件中存在粗暴或不礼貌用语');
  // 【20261202spacedlink】压紧副本只影响“链接识别”，拆写站外链接同样命中；物流白名单判定不变
  var links = qcCompactSpacedLinksInText(normalizedText).match(/https?:\/\/(?!amazon|amazn|sellercentral)[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/gi);
  // 质检标准更新：物流链接不算违规（如 https://t.17track.net/…、https://www.yunexpress.com/…、https://track.yw56.com.cn/…），仅非物流的可编辑链接判违规
  var nonLogisticsLinks = [];
  if (links) for (var lk = 0; lk < links.length; lk++) if (!isLogisticsLink(links[lk])) nonLogisticsLinks.push(links[lk]);
  if (nonLogisticsLinks.length > 0) violations.push('邮件中含有非Amazon平台的可编辑链接');
  var swHits = findSensitiveWordHits(source);
  if (swHits.length > 0) {
    var swParts = [];
    for (var sw = 0; sw < swHits.length && sw < 3; sw++) swParts.push('「' + swHits[sw].w + '」' + (swHits[sw].lang ? '（' + swHits[sw].lang + '）' : ''));
    violations.push('回邮中出现平台禁忌敏感词' + swParts.join('、') + (swHits.length > 3 ? ' 等' + swHits.length + '个词' : '') + '（评价操纵语境）');
  }
  if (violations.length > 0) { issues.push.apply(issues, violations); return { score: 0, grade: '不达标', issues: issues, isRedline: true }; }
  return { score: -1, grade: '通过', issues: [], isRedline: false };
}

// 标准指纹：质检标准 / 等级规则被修改后指纹变化，用于判断已有明细是否仍按最新标准打分
function standardsFingerprint() {
  try {
    var s = JSON.stringify(STANDARDS) + '|' + JSON.stringify(GRADE_RULES);
    var h = 0;
    for (var i = 0; i < s.length; i++) { h = ((h * 31) + s.charCodeAt(i)) | 0; }
    return 'v' + (h >>> 0).toString(36) + '-' + s.length;
  } catch (e) { return ''; }
}
function getStandardScore(dimName, grade) {
  for (var i = 0; i < STANDARDS.length; i++)
    for (var j = 0; j < STANDARDS[i].items.length; j++) {
      var item = STANDARDS[i].items[j];
      if (item.name === dimName)
        for (var k = 0; k < item.levels.length; k++)
          if (item.levels[k].grade === grade) return item.levels[k].score;
    }
  return 0;
}

function getDimMax(dimName) {
  for (var i = 0; i < STANDARDS.length; i++)
    for (var j = 0; j < STANDARDS[i].items.length; j++)
      if (STANDARDS[i].items[j].name === dimName) return STANDARDS[i].items[j].maxScore || 0;
  return 0;
}

// ===================== 优秀判定门槛（2026-11-06 v3，判例校准 + 主动跟进例外） =====================
// 基础门槛①：问题已处理完并闭环 —— 以「顾客确认」为唯一闭环依据（顾客来信确认收到补发/新件/退款/商品，或确认问题已解决）。
//   例外：客服在顾客未催促的情况下主动去信跟进并提供产品使用说明 → 视为闭环（末封为带发送状态的客服信、其前一段也是客服信、中间无任何顾客来信；顾客催促后才补发说明的不算）。
//   客服单方面表述（已安排补发/退款已办/物流显示已妥投/给出处置指引/已上传凭证等）在顾客未回复确认前不算闭环；
//   末封顾客来信是投诉/索赔（AZ、差评威胁等）的也不算闭环。
// 门槛②不算优秀：a.顾客来信后第一封客服去信提供折扣；b.会话出现全额退款（显式全额表述，或客服已执行退款且属退货/拦截/取消场景）；c.亚马逊AZ索赔表述（含德语 A-bis-Z 索赔）。
// 触发任一 → 「优秀」降为「达标」（总分不变），result.exGate 记录原因，issues 追加【优秀门槛】行。
var EXC_FULL_REFUND = /full\s+(?:refund|reimbursement)|refund(?:ed)?\s+(?:in\s+full|the\s+full\s+(?:amount|price))|100\s*%\s*(?:refund|reimburs)|全额(?:退款|退货退款|退回)|退(?:回|还|了)?全款|全部退款|全款(?:退回|退还)|rimbors\w*\s+(?:integrale|completo|total\w*)|rimbors\w*\s+del\s+(?:tutto|prezzo|importo)|(?:volle|komplette|gesamte|ganze)\s+(?:R\u00fcckerstattung|Erstattung|R\u00fcckzahlung)|zur\u00fcckgezahlt?\s+(?:in\s+)?voller\s+H\u00f6he|remboursement\s+(?:complet|int[\u00e9e]gral|total)|rembours[\u00e9e]e?\s+(?:compl[\u00e8e]tement|int[\u00e9]gralement|en\s+totalit[\u00e9e])|reembolso\s+(?:completo|total|[\u00ed]ntegro)|reembols\w+\s+(?:por\s+completo|totalmente)/i;
var EXC_DISCOUNT = /折扣|优惠(?:码|券)|(?:提供|给予|享受|获得)[^。；;.!?\n]{0,6}优惠|discount|coupon|promo(?:\s*code)?|voucher|sconto|codice\s+sconto|Rabatt|Gutschein|Nachlass|r[\u00e9e]duction|remise|code\s+promo|descuento|cup[\u00f3o]n|c[\u00f3o]digo\s+promocional|\d{1,2}\s*%\s*off/i;
// 顾客确认闭环（唯一通道）
var EXC_CLOSED_ACK = /收到了|已收到|已经收到|收到(?:产品|包裹|商品|货物|新(?:的)?包裹|补发|退款)|包裹已(?:收到|送达|到)|退款已(?:经)?到账|已收到退款|问题(?:已|已经|得到了)解决|已经解决|圆满解决|risolt\w*|gel[\u00f6o]st|problem\s+gel[\u00f6o]st|resolved|r\u00e9solu|resuelto|received\s+(?:the|my|it|your)\s+(?:new\s+|replacement\s+)?(?:item|parcel|package|refund|product)|refund\s+(?:has\s+)?arrived|bien\s+re[\u00e7c]u|colis\s+re[\u00e7c]u|re[\u00e7c]u\s+(?:le|la|mon|ma|votre)|erhalten|ricevuto\s+(?:il|la|il\s+nuovo|il\s+rimborso)|rimborso\s+ricevuto|recibido\s+(?:el|la|mi)/i;
var EXC_ACK_NEG = /not\s+received|haven'?t\s+received|didn'?t\s+receive|never\s+received|only\s+received|received\s+only|nicht\s+erhalten|nicht\s+bekommen|nicht\s+zugestellt|non\s+(?:ho|ha|abbiamo|hanno)\s+(?:ancora\s+)?ricevuto|ricevuto\s+solo|nessun\s+ricevimento|no\s+he\s+recibido|todav\u00eda\s+no|pas\s+(?:encore\s+)?re[\u00e7c]u|toujours\s+pas|je\s+n'ai\s+pas|没有收到|未收到|还没收到|尚未收到|并未收到|还没到|尚未到|还没有到|只收到|只收到了|incomplet|incomplete|incompleto|缺少|不完整|manque|noch\s+nicht|pas\s+encore|still\s+(?:waiting|not)|hope\s+you|but\s+this|但|还没|未(?:送达|投递)|if\s+it|whether/i;
// 末封顾客来信为投诉/索赔 → 不闭环
var EXC_LAST_COMPLAINT = /A-bis-Z|A-to-z|A2Z|Garantieantrag|索赔|投诉|complaint|claim|差评|negative\s+(?:review|feedback)|bad\s+review|cattive\s+recensioni|recension[ei]\s+negativ|rezensio|rezension|schlechte\s+bewertung|avis\s+n[\u00e9e]gatif|mauvaise\s+recension|rese[\u00f1n]a\s+negativa|comentario\s+negativo/i;
// 退款已执行（完成态，多语种）
var EXC_REFUND_EXEC = /we\s+have\s+(?:processed|issued|refunded|reimbursed)\b|have\s+processed\s+your\s+refund|processed\s+your\s+(?:refund|return)\s+request|refund\s+(?:has\s+)?(?:been\s+)?(?:processed|issued|initiated)|we\s+have\s+refunded|abbiamo\s+(?:appena\s+)?(?:effettuato|provveduto|proceduto)\s+(?:a|il|al)?\s*(?:il\s+)?rimborso|avviato\s+la\s+procedura\s+di\s+rimborso|rimborso\s+(?:\u00e8\s+stato|\u00e8\s+stata)\s+(?:avviat|effettuat|emess)|haben\s+(?:wir\s+)?(?:die\s+)?(?:erstattung|r\u00fcckerstattung)\s+(?:veranlasst|ausgel[\u00f6o]st|bearbeitet|verarbeitet)|(?:erstattung|r\u00fcckerstattung)\s+(?:wurde|ist)\s+(?:veranlasst|ausgel[\u00f6o]st|bearbeitet)|nous\s+(?:avons\s+trait\u00e9|avons\s+effectu\u00e9|avons\s+rembours\u00e9|avons\s+proc\u00e9d\u00e9|venons\s+de\s+vous\s+envoyer)[^。！？;.;!?\n]{0,30}rembours|remboursement\s+(?:a\s+\u00e9t\u00e9|est)\s+(?:effectu\u00e9|initi\u00e9|\u00e9mis|trait\u00e9)|hemos\s+(?:procesado|iniciado|efectuado|realizado)\s+(?:el|la|su)?\s*reembolso|reembolso\s+(?:ha\s+)?(?:sido|fue)\s+(?:procesado|iniciado|efectuado)|elaborato\s+il\s+rimborso|已(?:经)?(?:为您|您|客户|买家|顾客)?办理了?退款|已退款|退款已(?:经)?(?:办理|处理|发起|启动)|已启动退款|已(?:经)?(?:为您|您)?(?:办理|处理)了?退款(?:申请|流程)/i;
var EXC_REFUND_NEG = /will\s+(?:be\s+)?(?:processed|issued)|would|could|can\s+(?:be\s+)?(?:processed|issued)|如果|若|一旦|同意后|经您确认|是否|为您办理退款，请问|offering|offer\s+you|我们愿意|愿意为您|如您同意|if\s+you\s+agree|once\s+(?:you|we)|after\s+(?:you|we)\s+(?:confirm|agree)/i;
// 退款已执行 + 退货/拦截/取消场景 → 按全额退款计
var EXC_REFUND_CTX = /退货|退回|寄回|return\w*\s+(?:the\s+)?(?:item|goods|product|parcel)|sent\s+the\s+return|res[ai]\b|reso\b|restitution|R\u00fccksende|zur\u00fcckgesendet|intercett|intercept|拦截|cancel|annullar|annuler|annul\w|未收到|not\s+received|non\s+(?:ho|ha|abbiamo)\s+(?:ancora\s+)?ricevuto|pas\s+re[\u00e7c]u|nicht\s+erhalten|non\s+consegnabile|未(?:能|曾)送达|remboursement\s+sugg\u00e9r|remboursement\s+partiel|partial\s+refund|rimborso\s+parziale|Teilr\u00fcckerstattung|reembolso\s+parcial|部分退款/i;
// AZ 索赔（门槛专用：PROC_AZ_CLAIM + 德语 A-bis-Z）
var EXC_AZ_CLAIM = new RegExp(PROC_AZ_CLAIM.source + '|A-bis-Z|Garantieantrag', 'i');
// 主动去信跟进 + 产品使用说明（v3 例外通道，8 语种）
var EXC_USAGE_INSTR = /使用说明|使用方法|操作(?:步骤|方法|指南|说明)|安装(?:说明|步骤|方法|指南)|使用指南|说明书|教程|步骤(?:如下|一|1|：)|请参阅附件|参见附件|参考附件|附件中(?:所)?标注|请您尝试操作|请按(?:照)?(?:以下|下列)|按以下步骤|how\s+to\s+(?:use|install|remove|attach|detach|assemble|set\s?up|pair|connect|mount)|instructions?\s+(?:below|attached|for)|user\s+(?:manual|guide)|operating\s+(?:manual|instructions)|please\s+(?:refer|see)\s+(?:to\s+)?(?:the\s+)?(?:attached|attachment|instructions|manual|picture|image|photo)|follow\s+(?:these|the)\s+steps|the\s+following\s+steps|istruzioni|modalit[\u00e0a]\s+d['\u2019]?uso|manuale|come\s+(?:si\s+)?(?:rimuovere|installare|utilizzare|smontare|montare|collegare|usare)|riferiment\w*\s+all[a'\u2019]?\s*allegat|vedi\s+allegato|come\s+da\s+allegato|nell[a'\u2019]?\s+allegato|invitiamo\s+a\s+provare|anleitung|gebrauchsanweisung|bedienungsanleitung|montageanleitung|schritt(?:\s*f\u00fcr\s+schritt|\s*1)|so\s+(?:geht|funktioniert)|wie\s+sie\s+(?:das|den|die)\s+\S{0,20}\s+(?:montieren|abbauen|anbringen|entfernen|anschlie(?:\u00df|ss)en|verwenden|benutzen)|beigef[\u00fcu]gte|im\s+anhang|siehe\s+anhang|mode\s+d['\u2019]?emploi|notice\s+d['\u2019]?utilisation|comment\s+(?:utiliser|installer|retirer|d[\u00e9e]monter|monter|brancher|[\u00e9e]tape)|[\u00e9e]tapes?\b|r[\u00e9e]f[\u00e9e]rez-vous|r[\u00e9e]f[\u00e9e]rer\s+(?:\u00e0|au|aux)|pi[\u00e8e]ce\s+jointe|ci-joint|instrucciones|manual\s+de\s+instrucciones|c[\u00f3o]mo\s+(?:usar|utilizar|instalar|quitar|montar|conectar|desmontar)|paso\s+a\s+paso|los\s+siguientes\s+pasos|consulte\s+el\s+(?:adjunto|manual)|archivo\s+adjunto/i;
// 护栏：索取信息/待回复/请求重发类不算「提供说明」
var EXC_PRO_INFO_NEG = /请您提供|请提供|请再次提供|需要您提供|麻烦(?:您)?提供|could\s+you\s+(?:please\s+)?(?:provide|send)|please\s+(?:provide|send)\s+(?:us\s+)?(?:photos?|pictures?|images?|videos?|the\s+(?:photo|picture|image|video))|send\s+us\s+(?:photos?|pictures?|videos?)|photos?\s+of\s+(?:the|your)|vi\s+preghiamo\s+di\s+inviare|inviarci\s+(?:foto|immagini|video)|potrebbe\s+(?:inviar|fornire)|bitte\s+senden\s+Sie|senden\s+Sie\s+uns|veuillez\s+nous\s+envoyer|env[\u00ed i]enos\s+(?:fotos|im[\u00e1a]genes)|期待您(?:的)?(?:回复|来信)|等待您(?:的)?回复|awaiting\s+your\s+(?:reply|response|feedback)|in\s+attesa\s+(?:di\s+)?(?:una\s+)?(?:sua\s+)?risposta|warten\s+auf\s+(?:Ihre|ihre)\s+(?:R\u00fcckmeldung|Antwort)|en\s+attente\s+de\s+(?:votre\s+)?(?:r[\u00e9e]ponse|retour)|esperando\s+su\s+(?:respuesta|resposta)/i;
var EXC_PRO_REQ_NEG = /麻烦(?:您)?(?:再|重新)?发|请您(?:再|重新)?发|请再发|再发一次|please\s+(?:resend|send\s+(?:it\s+)?again|send\s+me)|nochmal\s+(?:senden|schicken)|senden\s+Sie\s+(?:mir\s+)?(?:bitte|nochmal)|rispedisca|pouvez-vous\s+(?:me\s+)?(?:renvoyer|envoyer)|puede\s+(?:reenviar|enviarme)/i;
var EXC_PRO_NEG = new RegExp(EXC_PRO_INFO_NEG.source + '|' + EXC_PRO_REQ_NEG.source, 'i');
// 结构判定：末封是带 [发送状态] 的客服去信，且其前一段也是带状态的客服信（连续相邻，中间无任何段落）；
// 从末封向前收集连续带状态客服信的尾巴 run；run≥2 时 run[1..] 为主动跟进信（第1封是对顾客来信的正常回复）。
function excProactiveInstrHit(emails) {
  var list = emails || [];
  if (list.length < 2) return null;
  var end = list.length - 1;
  if (list[end].role !== '客服回邮' || !list[end].status) return null;
  var start = end;
  while (start - 1 >= 0 && list[start - 1].role === '客服回邮' && list[start - 1].status) start--;
  if (end - start + 1 < 2) return null;
  for (var i = start + 1; i <= end; i++) {
    var hit = excClauseHit(list[i].body, EXC_USAGE_INSTR, EXC_PRO_NEG);
    if (hit) return hit;
  }
  return null;
}
function excClauseHit(text, re, negRe) {
  var clauses = String(text || '').split(/[。！？；;.!?\n]+/);
  for (var i = 0; i < clauses.length; i++) {
    if (!re.test(clauses[i])) continue;
    if (negRe && negRe.test(clauses[i])) continue;
    return clauses[i].trim().replace(/\s+/g, ' ').slice(0, 60);
  }
  return null;
}
function applyExcellentGate(result) {
  if (!result || result.grade !== '优秀' || !result.totalScore || result.totalScore < 0 || result.redlineViolation) return result;
  if (typeof result.reply !== 'string' || !result.reply) return result;
  var emails = splitReplyEmails(result.reply, true);
  var agents = [], custs = [];
  for (var gi = 0; gi < emails.length; gi++) {
    if (!emails[gi].body) continue;
    if (emails[gi].role === '客服回邮') agents.push(emails[gi]);
    else if (emails[gi].role === '客户来信') custs.push(emails[gi]);
  }
  var reasons = [], closed = false, closedWhy = '';
  var custAll = custs.map(function (c) { return c.body; }).join('\n');
  var lastComplaint = custs.length ? EXC_LAST_COMPLAINT.test(custs[custs.length - 1].body) : false;
  // ① 闭环 = 顾客确认（唯一依据）
  var ackHit = excClauseHit(custAll, EXC_CLOSED_ACK, EXC_ACK_NEG);
  if (ackHit && !lastComplaint) { closed = true; closedWhy = '顾客确认解决「' + ackHit + '」'; }
  if (!closed) {
    var pInstr = excProactiveInstrHit(emails);
    if (pInstr) { closed = true; closedWhy = '客服在顾客未催促下主动去信跟进并提供使用说明「' + pInstr + '」'; }
  }
  if (!closed) reasons.push('问题未闭环（顾客未确认收到或解决' + (lastComplaint ? '，末封顾客来信为投诉/索赔' : '') + '）');
  // ②a 折扣（顾客来信后的第一封客服去信）
  if (agents.length) {
    var dHit = excClauseHit(agents[0].body, EXC_DISCOUNT, null);
    if (dHit) reasons.push('顾客来信后的第一封客服去信提供了折扣「' + dHit + '」');
  }
  // ②b 全额退款：显式全额表述；或客服已执行退款且属退货/拦截/取消场景
  var fHit = excClauseHit(result.reply, EXC_FULL_REFUND, null);
  if (fHit) reasons.push('会话中出现全额退款表述「' + fHit + '」');
  else {
    var rHit = excClauseHit(result.reply, EXC_REFUND_EXEC, EXC_REFUND_NEG);
    if (rHit && EXC_REFUND_CTX.test(result.reply)) reasons.push('客服已执行退款且属退货/拦截/取消场景（按全额退款计）「' + rHit + '」');
  }
  // ②c AZ索赔（含德语 A-bis-Z）
  var azm = String(result.reply).match(EXC_AZ_CLAIM);
  if (azm) reasons.push('会话中出现AZ索赔表述「' + azm[0] + '」');
  if (!reasons.length) return result;
  result.grade = '达标';
  result.exGate = { blocked: true, closed: closed, closedWhy: closedWhy, reasons: reasons };
  result.issues = (result.issues || []).concat(['【优秀门槛】因' + reasons.join('；') + '，未判优秀（总分保留）']);
  return result;
}

function determineGrade(total) {
  for (var i = 0; i < GRADE_RULES.length; i++) if (total >= GRADE_RULES[i].minScore) return GRADE_RULES[i].grade;
  // 兜底（2026-11-21）：等级规则为空/损坏时仍按内置阈值判分，杜绝「所有单据恒为不达标」
  if (!GRADE_RULES || !GRADE_RULES.length) return total >= 86 ? '优秀' : (total >= 80 ? '达标' : '不达标');
  return '不达标';
}
// 达标单维度分夹到「达标档」：2026-11-19
// 等级为「达标」时，任一维度分若超过质检标准中该维度「达标」档的分数，则压到达标档分；
// 低于达标档的维度保持不变。之后重算总分并重新定级（五项全达标档合计 82 分，落在 80-85）。
// 达标档分数实时取自「质检标准」，管理员改标准后自动跟随。
function qcClampPassDimensions(result) {
  if (!result || result.grade !== '达标' || result.referenceCase || result.redlineViolation) return result;
  if (!result.details || !result.scores) return result;
  var changed = false;
  for (var i = 0; i < DIM_NAMES.length; i++) {
    var dim = DIM_NAMES[i];
    if (dim === '平台禁忌') continue;
    var item = getStandardItemByName(dim), cap = null;
    if (item && item.levels) for (var j = 0; j < item.levels.length; j++) if (item.levels[j].grade === '达标') { cap = item.levels[j].score; break; }
    if (cap === null) continue;
    if (typeof result.scores[dim] === 'number' && result.scores[dim] > cap) {
      result.scores[dim] = cap;
      if (result.details[dim]) { result.details[dim].score = cap; result.details[dim].grade = '达标'; }
      changed = true;
    }
  }
  if (changed) {
    var total = 0;
    for (var k = 0; k < DIM_NAMES.length; k++) {
      var dn = DIM_NAMES[k]; if (dn === '平台禁忌') continue;
      var sc = result.scores[dn]; if (typeof sc === 'number' && sc >= 0) total += sc;
    }
    result.totalScore = total;
    result.grade = determineGrade(total);
  }
  return result;
}

// ============================================================
// 质检逻辑板块（tab-qclogic）：总览里的档位表
// 分值 / 等级阈值一律实时取自「质检标准」页，改标准后自动跟随
// ============================================================
function getStandardItemByName(dimName) {
  for (var i = 0; i < STANDARDS.length; i++)
    for (var j = 0; j < STANDARDS[i].items.length; j++) if (STANDARDS[i].items[j].name === dimName) return STANDARDS[i].items[j];
  return null;
}
function renderQcLogic() {
  var wrap = document.getElementById('qcLogicScoreTableWrap');
  if (!wrap) return;
  var html = '<table class="ql-table"><thead><tr><th style="width:170px;">维度</th><th style="width:70px;">满分</th><th>等级档位（当前「质检标准」页的配置）</th></tr></thead><tbody>';
  for (var i = 0; i < DIM_NAMES.length; i++) {
    var dn = DIM_NAMES[i], item = getStandardItemByName(dn);
    var isRedlineDim = !!(item && item.isRedline);
    var tags = [];
    if (item && item.levels) for (var k = 0; k < item.levels.length; k++) {
      var g = item.levels[k].grade, sc = item.levels[k].score;
      var cls = g === '优秀' ? 't-ok' : (g === '不达标' ? 't-fail' : 't-pass');
      tags.push('<span class="ql-tag ' + cls + '">' + escHtml(g) + (isRedlineDim ? '' : ' ' + sc + ' 分') + '</span>');
    }
    html += '<tr><td style="font-weight:600;">' + escHtml(dn) + (isRedlineDim ? ' <span class="ql-tag t-hard">红线</span>' : '') + '</td><td>' + (isRedlineDim ? '—' : (item ? (item.maxScore || 0) : 0) + ' 分') + '</td><td>' + tags.join('') + '</td></tr>';
  }
  html += '</tbody></table>';
  html += '<div class="ql-sub">总等级阈值</div><table class="ql-table"><thead><tr><th style="width:100px;">等级</th><th style="width:120px;">分数区间</th><th>标准描述</th></tr></thead><tbody>';
  for (var r = 0; r < GRADE_RULES.length; r++) {
    var gr = GRADE_RULES[r];
    var cls2 = gr.grade === '优秀' ? 't-ok' : (gr.grade === '不达标' ? 't-fail' : 't-pass');
    html += '<tr><td><span class="ql-tag ' + cls2 + '">' + escHtml(gr.grade) + '</span></td><td>' + gr.minScore + ' – ' + gr.maxScore + ' 分</td><td>' + escHtml(gr.description || '') + '</td></tr>';
  }
  html += '</tbody></table>';
  var totalMax = getDimMax('语言语法表达') + getDimMax('方案合理性') + getDimMax('流程&操作完整性') + getDimMax('服务技巧') + getDimMax('服务态度');
  html += '<div class="ql-note" style="margin-top:10px;">总分 = 语言语法表达 ＋ 方案合理性 ＋ 流程&amp;操作完整性 ＋ 服务技巧 ＋ 服务态度（平台禁忌为红线，命中即整单 0 分）。当前满分合计 <b>' + totalMax + '</b> 分。</div>';
  wrap.innerHTML = html;
  renderQcLogicLive();
}

// ============================================================
// 质检逻辑板块 · 实时同步层
// 把说明书里所有会随「质检标准」页 / 「质检知识库」/ 当前明细变化的数字，
// 在每次进入本页时重算一次，避免出现「文字与看板实际不一致」。
// ============================================================
function qlEl(id) { return document.getElementById(id); }
function qlSetText(id, text) { var el = qlEl(id); if (el) el.textContent = String(text == null ? '' : text); }
function qlNum(v) { var n = Number(v); return isFinite(n) ? n : 0; }
function qlIssuesHas(list, kw) {
  for (var i = 0; i < (list || []).length; i++) if (String(list[i]).indexOf(kw) >= 0) return true;
  return false;
}
// 档位分值分布 → 「40 分 70 条 · 36 分 51 条 …」（只列非负分，红线/通过标记不参与）
function qlDistText(map) {
  var keys = [];
  for (var k in map) if (Object.prototype.hasOwnProperty.call(map, k)) { var n = Number(k); if (isFinite(n) && n >= 0) keys.push(n); }
  if (!keys.length) return '暂无可用数据';
  keys.sort(function(a, b) { return b - a; });
  return keys.map(function(n) { return n + ' 分 ' + map[n] + ' 条'; }).join(' · ');
}
// 等级阈值文案：≥86 优秀 / 80–85 达标 / ≤79 不达标（实时读 GRADE_RULES）
function qlGradeThresholdText() {
  var rules = (GRADE_RULES || []).slice().sort(function(a, b) { return qlNum(b.minScore) - qlNum(a.minScore); });
  var parts = [];
  for (var i = 0; i < rules.length; i++) {
    var min = qlNum(rules[i].minScore);
    if (i === 0) parts.push('≥' + min + ' ' + rules[i].grade);
    else {
      var upper = qlNum(rules[i - 1].minScore) - 1;
      parts.push((min <= 0 ? '≤' + upper : min + '–' + upper) + ' ' + rules[i].grade);
    }
  }
  return parts.join(' / ');
}
// 当前明细的落点统计（每次进入本页实时重算，不用手写快照）
function getQcLogicStats() {
  var st = {
    total: results.length, na: 0, ref: 0, redline: 0,
    dist: {}, procUp: 0,
    procFail: { reg: 0, regRefund: 0, regFeedback: 0, regReplen: 0, refundBlank: 0, followUp: 0, noStep: 0, redline: 0 },
    kb: { good: 0, bad: 0 }, kbMix: { good: 0, bad: 0, knowledge: 0, ref: 0 }, exGateBlocked: 0
  };
  for (var d0 = 0; d0 < DIM_NAMES.length; d0++) st.dist[DIM_NAMES[d0]] = {};
  for (var i = 0; i < results.length; i++) {
    var r = results[i] || {};
    if (r.exGate && r.exGate.blocked) st.exGateBlocked++;
    if (r.grade === '无法质检' || r.grade === QC_AI_PENDING_GRADE || r.aiPending) { st.na++; continue; }
    if (isReferenceCaseResult(r)) st.ref++;
    if (r.redlineViolation) st.redline++;
    for (var d = 0; d < DIM_NAMES.length; d++) {
      var sc = (r.scores || {})[DIM_NAMES[d]];
      if (sc === undefined || sc === null) continue;
      st.dist[DIM_NAMES[d]][sc] = (st.dist[DIM_NAMES[d]][sc] || 0) + 1;
    }
    var pd = (r.details || {})['流程&操作完整性'] || {};
    var pi = pd.issues || [];
    if (pd.grade === '不达标') {
      var checks = pd.sopChecks || [], bad = 0;
      if (checks.length) {
        for (var c = 0; c < checks.length; c++) {
          var ck = checks[c] || {};
          if (!ck.acted || ck.consistent) continue;
          bad++;
          if (ck.key === 'refundReg') { st.procFail.regRefund++; if (!String(ck.value == null ? '' : ck.value).trim()) st.procFail.refundBlank++; }
          else if (ck.key === 'issueFeedback') st.procFail.regFeedback++;
          else if (ck.key === 'replenishment') st.procFail.regReplen++;
        }
      }
      if (bad) st.procFail.reg++;
      else if (r.redlineViolation) st.procFail.redline++;
      else if (qlIssuesHas(pi, '遗漏跟进')) st.procFail.followUp++;
      else if (checks.length) st.procFail.noStep++;
      else if (qlIssuesHas(pi, '核查明细不一致') || /是否有退款登记|是否有问题反馈|是否有补件/.test(pi.join('；'))) {
        var txt = pi.join('；');
        st.procFail.reg++;
        if (/是否有退款登记/.test(txt)) { st.procFail.regRefund++; if (/是否有退款登记」为空白/.test(txt)) st.procFail.refundBlank++; }
        if (/是否有问题反馈/.test(txt)) st.procFail.regFeedback++;
        if (/是否有补件/.test(txt)) st.procFail.regReplen++;
      }
      else st.procFail.noStep++;
    } else if (pd.grade) st.procUp++;
    var ks = r.knowledgeSummary || {};
    if (ks.goodHits) st.kb.good++;
    if (ks.badHits) st.kb.bad++;
  }
  for (var m = 0; m < KNOWLEDGE_BASE.length; m++) {
    var it = KNOWLEDGE_BASE[m] || {};
    if (it.kind === 'reference-case') st.kbMix.ref++;
    else if (it.type === 'case-good') st.kbMix.good++;
    else if (it.type === 'case-bad') st.kbMix.bad++;
    else st.kbMix.knowledge++;
  }
  return st;
}
// 数据落点前缀：条数实时统计，不再写死快照日期
function qlLandingPrefix(st) {
  return '本批数据落点（基于当前明细实时统计，共 ' + st.total + ' 条）';
}
function renderQcLogicLive() {
  var maxLang = getDimMax('语言语法表达'), maxSol = getDimMax('方案合理性'), maxProc = getDimMax('流程&操作完整性'),
    maxSkill = getDimMax('服务技巧'), maxAtt = getDimMax('服务态度');
  var procPass = getStandardScore('流程&操作完整性', '达标'); if (!(procPass > 0)) procPass = 25;
  var procFail = getStandardScore('流程&操作完整性', '不达标'); if (!(procFail > 0)) procFail = 10;
  var procPartial = Math.round(procPass * QC_SCORE.procPartialRatio);
  var langPass = getStandardScore('语言语法表达', '达标'); if (!(langPass > 0)) langPass = 5;
  var SOL = QC_SCORE.solution, SK = QC_SCORE.skill, AT = QC_SCORE.attitude;

  // —— 目录与各节标题的满分 ——
  qlSetText('qlTocLang', maxLang); qlSetText('qlTocSol', maxSol); qlSetText('qlTocProc', maxProc);
  qlSetText('qlTocSkill', maxSkill); qlSetText('qlTocAtt', maxAtt);
  qlSetText('qlMaxLang', maxLang); qlSetText('qlMaxSol', maxSol); qlSetText('qlMaxProc', maxProc);
  qlSetText('qlMaxSkill', maxSkill); qlSetText('qlMaxAtt', maxAtt);

  // —— 0 节流程图 ——
  var totalMax = maxLang + maxSol + maxProc + maxSkill + maxAtt;
  qlSetText('qlTotalMax', totalMax);
  qlSetText('qlFlowLang', maxLang); qlSetText('qlFlowSol', maxSol); qlSetText('qlFlowProc', maxProc);
  qlSetText('qlFlowSkill', maxSkill); qlSetText('qlFlowAtt', maxAtt);
  qlSetText('qlFlowTotalMax', totalMax);
  qlSetText('qlFlowGrade', qlGradeThresholdText());

  // —— 各维度档位分值 ——
  qlSetText('qlLangPass', langPass); qlSetText('qlLangPass2', langPass);
  qlSetText('qlSolFail', SOL.fail); qlSetText('qlSolFail2', SOL.fail);
  qlSetText('qlSolEx', SOL.excellent); qlSetText('qlSolPassOne', SOL.passOne); qlSetText('qlSolPassNone', SOL.passNone);
  qlSetText('qlProcFail', procFail); qlSetText('qlProcFail2', procFail);
  qlSetText('qlProcFail3', procFail); qlSetText('qlProcFail4', procFail);
  qlSetText('qlProcPass', procPass); qlSetText('qlProcPass2', procPass); qlSetText('qlProcPass3', procPass);
  qlSetText('qlProcPartial', procPartial); qlSetText('qlProcPartial3', procPartial);
  qlSetText('qlSkillEx', SK.excellent); qlSetText('qlSkillStrong', SK.passStrong);
  qlSetText('qlSkillOne', SK.passOne); qlSetText('qlSkillFail', SK.fail);
  qlSetText('qlAttEx', AT.excellent); qlSetText('qlAttPass', AT.passCount);
  qlSetText('qlAttOther', AT.other); qlSetText('qlAttFail', AT.fail);
  qlSetText('qlAttOther2', AT.other); qlSetText('qlAttFail2', AT.fail);
  qlSetText('qlProcRatioPct', Math.round(QC_SCORE.procPartialRatio * 100));

  // —— 知识库叠加比例（与引擎常量同源） ——
  qlSetText('qlKbFloorPct', Math.round(KB_SOP_FLOOR_RATIO * 100));
  qlSetText('qlKbDeductPct', Math.round(KB_BAD_DEDUCT_RATIO * 100));
  qlSetText('qlKbDeductMin', KB_BAD_DEDUCT_MIN);

  // —— 同步状态（版本 / 指纹 / 条数） ——
  qlSetText('qlSyncState', QC_LOGIC_VERSION + ' · ' + standardsFingerprint() + ' · ' + results.length + ' 条明细');
  var st = getQcLogicStats();
  qlSetText('qlExGate', String(st.exGateBlocked || 0));

  // —— 数据落点 ——
  var st = getQcLogicStats();
  var prefix = qlLandingPrefix(st);
  qlSetText('qlLandLang', prefix + '：' + qlDistText(st.dist['语言语法表达']) + (st.redline ? '（含红线条 ' + st.redline + ' 条，整单 0 分）' : '') + '。');
  qlSetText('qlLandSol', prefix + '：' + qlDistText(st.dist['方案合理性']) + (st.redline ? '（含红线条 ' + st.redline + ' 条）' : '') + '。');
  qlSetText('qlLandSkill', prefix + '：' + qlDistText(st.dist['服务技巧']) + (st.redline ? '（含红线条 ' + st.redline + ' 条）' : '') + '。');
  qlSetText('qlLandAtt', prefix + '：' + qlDistText(st.dist['服务态度']) + (st.redline ? '（含红线条 ' + st.redline + ' 条）' : '') + '。');
  var pf = st.procFail, procFailTotal = pf.reg + pf.followUp + pf.noStep + pf.redline;
  qlSetText('qlLandProc', prefix + '：' + qlDistText(st.dist['流程&操作完整性']) + '。不达标 ' + procFailTotal + ' 条中：登记类 ' + pf.reg + ' 条（退款登记 ' + pf.regRefund + ' + 问题反馈 ' + pf.regFeedback + '）、遗漏跟进 ' + pf.followUp + ' 条、未体现操作步骤 ' + pf.noStep + ' 条' + (pf.redline ? '、红线 ' + pf.redline + ' 条' : '') + (pf.refundBlank ? '。其中 ' + pf.refundBlank + ' 条为退款登记空白，需重传带齐四列登记的完整表才能消除。' : '。'));
  qlSetText('qlLandProh', prefix + '：红线 ' + st.redline + ' 条；通过 ' + (st.total - st.na - st.redline) + ' 条；无法质检 ' + st.na + ' 条。');
  qlSetText('qlLandKb', prefix + '：' + st.kb.good + ' 条命中好案例获得保底、' + st.kb.bad + ' 条命中坏案例被扣分、' + st.ref + ' 条参考案例。');
  qlSetText('qlKbComposition', '当前「质检知识库」共 ' + KNOWLEDGE_BASE.length + ' 条：好案例 ' + st.kbMix.good + ' · 不好案例 ' + st.kbMix.bad + ' · 质检知识 ' + st.kbMix.knowledge + ' · 参考案例 ' + st.kbMix.ref + '（增删知识后本页统计与明细会同步刷新）。');
  qlSetText('qlEdgeRegBlank', pf.refundBlank);
}

// ============================================================
// 质检完成后
// ============================================================
function onQualityCheckDone() {
  document.getElementById('detailEmpty').style.display = 'none';
  document.getElementById('detailContent').style.display = 'block';
  document.getElementById('dataInfo').style.display = 'block';
  document.getElementById('dataCount').textContent = qcAssessedCount();
  document.getElementById('detailBadge').textContent = results.length;
  // 【2026-11-23 周度统计改造】每导入一批质检数据，生成一条独立统计记录（只算本批）
  try { qcRecordWeeklyStatBatch(); qcRecordToolBatches(); qcApplyEditedBatchDates(results, rawData); } catch (e) {}
  populateFilters();
  renderDetailTable();
  renderDashboard();
  // 「质检逻辑」板块的落点统计与当前明细联动：重跑完成后同步刷新
  if (document.getElementById('qcLogicScoreTableWrap')) renderQcLogic();
  // 【20261130ap】AI 主判分开启且还有「待AI判分」单时，本批只是半成品明细，不推送云端；
  // 等 AI 全部判完（无待判分）由 finish() 一次性同步。规则引擎模式/已全部定型则照常写云端。
  var _pendingForCloud = 0;
  try {
    for (var _pi = 0; _pi < results.length; _pi++) {
      if (typeof isAssessedResult === 'function' && !isAssessedResult(results[_pi])) continue;
      if (results[_pi].aiPending === true) _pendingForCloud++;
    }
  } catch (e) {}
  var _aiPrimaryOn = (typeof qcAiPrimaryEnabled !== 'function') || qcAiPrimaryEnabled();
  if (_aiPrimaryOn && _pendingForCloud > 0) {
    try { saveDataToUrl(); } catch (e) {}
    showToast('已导入 ' + results.length + ' 条，其中 ' + _pendingForCloud + ' 条待 AI 判分；明细暂不推送云端，全部判完将自动同步一次', 'info');
    try { setCloudStatus('待 AI 判分完成后统一同步', 'var(--warning)'); } catch (e) {}
    return;
  }
  cloudSaveState().then(function(){ showToast('质检完成！共质检 ' + results.length + ' 条数据，已保存到云端', 'success'); }).catch(function(err) { showToast('质检完成，但云端保存失败：' + ((err && (err.message || err.details || err.hint)) || '请检查云端权限'), 'error'); });
}


// ============================================================
// 明细筛选：账号/客服/等级多选 + 批量粘贴（2026-11-17）
// 口径：多选内部是「或」；多选之间、与批量粘贴之间是「且」。
//       批量粘贴按换行/逗号/分号/空白切分，精确匹配「平台单号」或「账号」；
//       长度 >= 6 的词额外允许包含匹配（方便粘贴截断单号）。
// 兼容：原 <select> 保留但隐藏，jumpToDetailByDim 等写 .value 仍然有效。
// ============================================================
var multiSelState = { account: [], agent: [], grade: [], date: [] };
var bulkTerms = [];
// 【2026-11-23 需求2/3】概览条「客服前5 / 账号前5 / 重点关注」下拉弹窗：
//   · 多选：点选项不收起弹窗，可继续勾选多条，表格实时联动；
//   · 搜索：弹窗顶部搜索栏，支持单个关键词或英文逗号分隔的批量搜索。
var ovPopOpen = { agent: false, account: false, focus: false };
var OV_SEARCH = {
  agent:   { text: '', active: false, hits: [] },
  account: { text: '', active: false, hits: [] },
  focus:   { text: '', active: false, hits: [] }
};
function ovSearchParseTerms(raw) { return String(raw || '').split(/[,，]/).map(function(s) { return String(s || '').trim(); }).filter(function(s) { return s.length > 0; }); }
var MULTI_META = {
  account: { sel: 'detailFilterAccount', label: '账号' },
  agent:   { sel: 'detailFilterAgent',   label: '客服' },
  grade:   { sel: 'detailFilterGrade',   label: '等级' },
  // 20261130z) 日期多选：与账号/客服/等级同款，选项来自明细里的 r.date（YYYY-MM-DD）
  date:    { sel: 'detailFilterDate',    label: '日期' }
};
function multiOptions(key) {
  var sel = document.getElementById(MULTI_META[key].sel);
  if (!sel) return [];
  var out = [];
  for (var i = 0; i < sel.options.length; i++) if (sel.options[i].value) out.push(sel.options[i].value);
  // 20261208b) 兜底：数据晚于首屏渲染到达时，隐藏 select 可能尚未填充，
  // 导致下拉只剩「全选/清空」而没有任何选项。直接从当前明细重建一次。
  if (!out.length && typeof results !== 'undefined' && results.length) {
    var field = (key === 'date') ? 'date' : key;
    var seen = {}, vals = [];
    for (var j = 0; j < results.length; j++) {
      var v = results[j][field];
      if (v && !seen[v]) { seen[v] = 1; vals.push(String(v)); }
    }
    vals.sort();
    for (var k = 0; k < vals.length; k++) {
      var opt = document.createElement('option'); opt.value = vals[k];
      sel.appendChild(opt); out.push(vals[k]);
    }
  }
  return out;
}
function getMultiValues(key) {
  var arr = multiSelState[key] || [];
  if (arr.length) return arr;
  var sel = document.getElementById(MULTI_META[key].sel);
  return (sel && sel.value) ? [sel.value] : [];
}
function multiBtnText(key) {
  var v = getMultiValues(key);
  return v.length ? (MULTI_META[key].label + '：已选 ' + v.length) : ('全部' + MULTI_META[key].label);
}
function updateMultiBtn(key) {
  var b = document.querySelector('#msel_' + key + ' .msel-btn');
  if (b) b.innerHTML = escHtml(multiBtnText(key)) + ' <span class="msel-caret">▾</span>';
}
function renderMultiSel(key) {
  var wrap = document.getElementById('msel_' + key);
  if (!wrap) return;
  var opts = multiOptions(key), vals = getMultiValues(key);
  var h = '<button type="button" class="msel-btn" onclick="toggleMultiPanel(\'' + key + '\')">'
        + escHtml(multiBtnText(key)) + ' <span class="msel-caret">▾</span></button>';
  h += '<div class="msel-panel" id="mselpanel_' + key + '" style="display:none;">';
  h += '<div class="msel-tools"><span onclick="setMultiAll(\'' + key + '\',true)">全选</span>'
     + (key === 'account' ? '<span class="msel-search-wrap"><input type="text" id="mselSearch_account" class="msel-search-input" placeholder="搜索账号，多个用英文逗号分隔" onkeydown="if(event.key===\'Enter\'){event.preventDefault();searchMultiAccount();}"><button type="button" class="msel-search-btn" onclick="searchMultiAccount()">搜索</button></span>' : '')
     + '<span onclick="setMultiAll(\'' + key + '\',false)">清空</span></div>';
  for (var i = 0; i < opts.length; i++) {
    var v = opts[i], on = vals.indexOf(v) >= 0;
    h += '<label class="msel-opt"><input type="checkbox" value="' + escHtml(v) + '"' + (on ? ' checked' : '')
       + ' onchange="onMultiCheck(\'' + key + '\',this)"><span>' + escHtml(v) + '</span></label>';
  }
  h += '</div>';
  wrap.innerHTML = h;
}
function refreshAllMultiSel() {
  renderMultiSel('account'); renderMultiSel('agent'); renderMultiSel('grade'); renderMultiSel('date');
}
function toggleMultiPanel(key) {
  var p = document.getElementById('mselpanel_' + key);
  if (!p) return;
  var open = p.style.display !== 'none';
  ['account','agent','grade','date'].forEach(function(k) {
    var el = document.getElementById('mselpanel_' + k);
    if (el) el.style.display = 'none';
  });
  p.style.display = open ? 'none' : 'block';
  // 20261130v) 下拉展开时放开 .filter-line 的 overflow-y:hidden，否则面板被裁切只剩顶部一条
  var host = p.closest ? (p.closest('.filter-line') || p.closest('.filter-bar')) : null;
  if (host) { if (open) host.classList.remove('msel-open'); else host.classList.add('msel-open'); }
}
function clearHiddenSelect(key) {
  var sel = document.getElementById(MULTI_META[key].sel);
  if (sel) sel.value = '';
}
function onMultiCheck(key, el) {
  var cur = getMultiValues(key).slice(), idx = cur.indexOf(el.value);
  if (el.checked && idx < 0) cur.push(el.value);
  if (!el.checked && idx >= 0) cur.splice(idx, 1);
  multiSelState[key] = cur;
  clearHiddenSelect(key);
  updateMultiBtn(key);
  renderDetailTable();
}
// 【需求5】账号搜索：支持单个账号或英文逗号分隔多个账号；精确匹配下拉选项后写入多选状态。
function searchMultiAccount() {
  var input = document.getElementById('mselSearch_account');
  var raw = input ? String(input.value || '') : '';
  var terms = raw.split(',').map(function(s){ return String(s||'').trim(); }).filter(function(s){ return s.length > 0; });
  if (!terms.length) { showToast('请输入要搜索的账号', 'info'); return; }
  var opts = multiOptions('account');
  var hits = [];
  for (var i = 0; i < terms.length; i++) {
    var t = terms[i], matched = null;
    for (var j = 0; j < opts.length; j++) { if (opts[j] === t) { matched = t; break; } }
    if (!matched) {
      // 大小写不敏感兜底
      for (var k = 0; k < opts.length; k++) { if (opts[k].toLowerCase() === t.toLowerCase()) { matched = opts[k]; break; } }
    }
    if (matched && hits.indexOf(matched) < 0) hits.push(matched);
  }
  if (!hits.length) { showToast('未找到匹配的账号：' + terms.join(', '), 'error'); return; }
  multiSelState.account = hits;
  var hidden = document.getElementById('detailFilterAccount');
  if (hidden) hidden.value = '';
  renderMultiSel('account');
  var panel = document.getElementById('mselpanel_account');
  if (panel) panel.style.display = 'block';
  renderDetailTable();
  showToast('已筛选出 ' + hits.length + ' 个账号' + (hits.length < terms.length ? '（' + (terms.length - hits.length) + ' 个未匹配）' : ''), 'success');
}
function setMultiAll(key, on) {
  multiSelState[key] = on ? multiOptions(key) : [];
  clearHiddenSelect(key);
  renderMultiSel(key);
  var p = document.getElementById('mselpanel_' + key);
  if (p) p.style.display = 'block';
  renderDetailTable();
}
function resetMultiSels() {
  multiSelState = { account: [], agent: [], grade: [], date: [] };
  bulkTerms = [];
  var t = document.getElementById('detailBulk');
  if (t) t.value = '';
  var hnt = document.getElementById('bulkHint');
  if (hnt) hnt.textContent = '';
  refreshAllMultiSel();
}
function applyBulkFilter() {
  var t = document.getElementById('detailBulk');
  var raw = t ? t.value : '';
  bulkTerms = raw.split(/[\n\r,，;；\t ]+/).map(function(x) { return x.trim(); }).filter(function(x) { return !!x; });
  var hnt = document.getElementById('bulkHint');
  if (hnt) hnt.textContent = bulkTerms.length ? ('已粘贴 ' + bulkTerms.length + ' 项') : '';
  renderDetailTable();
}
function clearBulkFilter() {
  var t = document.getElementById('detailBulk');
  if (t) t.value = '';
  bulkTerms = [];
  var hnt = document.getElementById('bulkHint');
  if (hnt) hnt.textContent = '';
  renderDetailTable();
}
function bulkMatches(r) {
  if (!bulkTerms.length) return true;
  for (var i = 0; i < bulkTerms.length; i++) {
    var t = bulkTerms[i];
    if (r.order === t || r.account === t) return true;
    if (t.length >= 6 && ((r.order || '').indexOf(t) >= 0 || (r.account || '').indexOf(t) >= 0)) return true;
  }
  return false;
}
function multiMatches(value, key) {
  var vals = getMultiValues(key);
  if (!vals.length) return true;
  // 客服维度同人归一：选中「尹玉婷」也要命中「尹玉婷1」的单（反之亦然）
  if (key === 'agent') value = canonicalAgentName(value);
  return vals.indexOf(value) >= 0;
}

function populateFilters() {
  var accounts = {}, agents = {}, groups = {}, dates = {};
  for (var i = 0; i < results.length; i++) {
    var r = results[i];
    if (r.account) accounts[r.account] = true;
    if (r.agent) { agents[canonicalAgentName(r.agent)] = true; groups[dashboardGroup(r)] = true; }
    // 20261130z) 日期多选选项：取明细里的 date（兼容 dateEnd 区间），YYYY-MM-DD
    var dstr = String(r.date || '').slice(0, 10);
    if (dstr) dates[dstr] = true;
    var destr = String(r.dateEnd || '').slice(0, 10);
    if (destr) dates[destr] = true;
  }
  function buildOpts(obj, allLabel) {
    var html = '<option value="">' + allLabel + '</option>';
    Object.keys(obj).sort().forEach(function(a) { html += '<option value="' + escHtml(a) + '">' + escHtml(a) + '</option>'; });
    return html;
  }
  document.getElementById('detailFilterGroup').innerHTML = buildOpts(groups, '全部');
  document.getElementById('detailFilterAccount').innerHTML = buildOpts(accounts, '全部');
  document.getElementById('detailFilterAgent').innerHTML = buildOpts(agents, '全部');
  // 20261130z) 日期下拉选项（升序），写入隐藏 select 供 msel 读取
  var dateSel = document.getElementById('detailFilterDate');
  if (dateSel) dateSel.innerHTML = buildOpts(dates, '全部日期');
  var dimHtml = '<option value="">全部</option>';
  for (var di = 0; di < DIM_NAMES.length; di++) dimHtml += '<option value="' + escHtml(DIM_NAMES[di]) + '">' + escHtml(DIM_NAMES[di]) + '</option>';
  document.getElementById('detailFilterDim').innerHTML = dimHtml;
  document.getElementById('detailFilterAppeal').value = '';
  var fRobotEl = document.getElementById('detailFilterRobot');
  if (fRobotEl) fRobotEl.value = '';
  var fAsEl = document.getElementById('detailFilterAssessed');
  if (fAsEl) fAsEl.value = '';
  document.getElementById('dashFilterGroup').innerHTML = buildOpts(groups, '全部组别');
  document.getElementById('dashFilterAccount').innerHTML = buildOpts(accounts, '全部账号');
  document.getElementById('dashFilterAgent').innerHTML = buildOpts(agents, '全部客服');
  refreshAllMultiSel();
}

function onDetailFilterChange() {
  var group = document.getElementById('detailFilterGroup').value;
  var agents = {};
  for (var i = 0; i < results.length; i++) if (!group || getGroupByAgent(results[i].agent) === group) agents[canonicalAgentName(results[i].agent)] = true;
  var html = '<option value="">全部</option>';
  Object.keys(agents).sort().forEach(function(a) { html += '<option value="' + escHtml(a) + '">' + escHtml(a) + '</option>'; });
  document.getElementById('detailFilterAgent').innerHTML = html;
  renderMultiSel('agent');
  renderDetailTable();
}

function onDashFilterChange() {
  var group = document.getElementById('dashFilterGroup').value;
  var agents = {}, accounts = {};
  for (var i = 0; i < results.length; i++) {
    if (!group || dashboardGroup(results[i]) === group) {
      agents[canonicalAgentName(results[i].agent)] = true;
      accounts[results[i].account] = true;
    }
  }
  function buildOpts(obj, label) {
    var html = '<option value="">' + label + '</option>';
    Object.keys(obj).sort().forEach(function(a) { html += '<option value="' + escHtml(a) + '">' + escHtml(a) + '</option>'; });
    return html;
  }
  document.getElementById('dashFilterAgent').innerHTML = buildOpts(agents, '全部客服');
  document.getElementById('dashFilterAccount').innerHTML = buildOpts(accounts, '全部账号');
  renderDashboard();
}

// ============================================================
// 「去信数 / 占比 / 是否考核」按**单**算（2026-11-16 v4 定稿）
// 口径：
//   · 1 封客服去信 = 回邮数据里带 [发送成功] / [发送失败] / [已撤回] 的一封邮件
//   · 每封客服去信前面带署名（如「林文玉2026-08-07 16:23:46[发送成功]」），按署名归到具体客服
//   · 去信数 = 本单**该客服**（明细「客服」字段那位）发出的信封数
//   · 占比   = 该客服去信 ÷ 本单全部客服去信（同一顾客可能被多位客服服务过）
//     一封都没有 → 0.0%（按要求显示 0%，不是「-」）
//   · 是否考核 = 占比 ≥ 50% → 是；否则 否（只有「是」的单进数据看板）
//   · 兜底1：回邮里完全没有署名（老格式）→ 整单客服去信都归该客服（占比 100%）
//   · 兜底2：无「收起」结构、也无「拉取时间」标记的纯回邮 → 按 1 封且归该客服
//   · 客服维度跨单累计数只放在单元格 tooltip 里，不占列
// 展示名刻意取短：列头「去信数」「占比」「是否考核」。
// ============================================================
function countAgentLetters(reply) {
  var src = String(reply == null ? '' : reply);
  if (!src || src === '无联客记录') return 0;
  var n = (src.match(/\[(发送成功|发送失败|已撤回)\]/g) || []).length;
  // 兜底：既无会话结构（无「收起」）、也没有拉取时间/发送状态标记的纯回邮，按「整段就是一封客服去信」计 1
  // （只有顾客来信、没有任何客服去信的纯客诉文本不算，避免把 0 封误记成 1 封）
  if (!n && src.indexOf('收起') < 0 && src.indexOf('拉取时间') < 0) n = 1;
  return n;
}
function normalizeAgentName(s) {
  return String(s == null ? '' : s).replace(/[\s·・.。]/g, '').toLowerCase();
}
// 同人别名（2026-11-19 用户确认）：登录账号带数字后缀与本人名是同一个客服，
// 考核统计必须合并为一个人（否则看板/汇总把尹玉婷1、尹玉婷拆成两个人，数据各少一半）
var AGENT_ALIAS = { '尹玉婷1': '尹玉婷', '李肖1': '李肖' };
function canonicalAgentName(name) {
  var s = String(name == null ? '' : name).trim();
  return AGENT_ALIAS[s] || s;
}
// 取一封客服回邮的署名：发送状态标记前面那一段的尾部名字
// 注意：导出文本里常混入界面按钮文字（「复制」/「收起」/「收起中」等），
// 按「收起」切块后会把「中」粘到下一块的署名前面（→「中林文玉」），必须剥掉
function agentNameBeforeMark(block, markIdx) {
  var pre = block.substring(0, markIdx).replace(/[\s　]+$/, '');
  pre = pre.replace(/\d{4}[-/.]\d{1,2}[-/.]\d{1,2}(\s*\d{1,2}:\d{2}(:\d{2})?)?\s*$/, '');
  pre = pre.replace(/[（(]拉取时间[^)）]*[)）]\s*$/, '');
  if (pre.slice(-4) === '收起中') pre = pre.slice(0, -3);
  else if (pre.slice(-2) === '收起') pre = pre.slice(0, -2);
  if (pre.slice(-2) === '复制') pre = pre.slice(0, -2);
  var m = pre.match(/([^\s，。！？、,.!?：:；;()（）\[\]]{1,24})\s*$/);
  var raw = m ? m[1] : '';
  // 再兜一层：署名前面粘连的界面文字
  raw = raw.replace(/^(复制|收起|中)+/, '').replace(/(复制|收起)+$/, '');
  return raw;
}
// 署名比对：允许署名比客服名多出前缀（如「中林文玉」= 界面上残留的「中」+ 林文玉）；
// 也允许账号名比署名多出数字后缀（如登录账号「尹玉婷1」/「李肖1」，邮件署名是本名「尹玉婷」/「李肖」）
function agentNameMatches(candidate, target) {
  // 先做同人别名归一（尹玉婷1=尹玉婷、李肖1=李肖），再走通用前后缀比对
  candidate = canonicalAgentName(candidate);
  target = canonicalAgentName(target);
  var c = normalizeAgentName(candidate), t = normalizeAgentName(target);
  if (!c || !t) return false;
  if (c === t) return true;
  if (c.length > t.length && c.slice(-t.length) === t) return true;
  var tBase = t.replace(/\d+$/, '');
  if (tBase && tBase !== t) return c === tBase || (c.length > tBase.length && c.slice(-tBase.length) === tBase);
  return false;
}
// 本单去信账单：mine = 该客服封数，total = 本单客服去信合计，pct = 占比，assessed = 是否考核
// 2026-11-19 修复：旧版把算错的 _part 写进了云端/本地缓存，导致匹配规则修好后页面仍显示 0%。
// 现在只复用「本次运行内存里算出、且带当前算法版本戳」的结果；历史脏 _part 一律忽略并重算。
var QC_PART_VER = 2;
function sessionParticipation(r) {
  if (r && r._part && r._part.v === QC_PART_VER) return r._part;
  var reply = String((r && r.reply) == null ? '' : r.reply);
  var res = { mine: 0, total: 0, pct: 0, assessed: false, typeAssessed: false };
  if (reply && reply !== '无联客记录') {
    var blocks = reply.indexOf('收起') >= 0 ? reply.split('收起') : [reply];
    var named = 0, target = normalizeAgentName(canonicalAgentName(r && r.agent));
    for (var i = 0; i < blocks.length; i++) {
      var b = blocks[i];
      if (!b || !b.trim()) continue;
      var re = /\[(发送成功|发送失败|已撤回)\]/g, mm;
      while ((mm = re.exec(b)) !== null) {
        res.total++;
        var nm = agentNameBeforeMark(b, mm.index);
        if (nm) { named++; if (target && agentNameMatches(nm, target)) res.mine++; }
      }
    }
    if (!res.total && reply.indexOf('收起') < 0 && reply.indexOf('拉取时间') < 0) { res.total = 1; res.mine = 1; }
    if (res.total && !named) res.mine = res.total;
  }
  res.pct = res.total > 0 ? (res.mine / res.total) * 100 : 0;
  res.assessed = res.mine > 0 && res.pct >= 50;
  // 【20261123d·需求3】AZ / 中差评没有客服回邮会话，不存在去信占比：
  // 只要导入成功即计入该客服考核（看板统计 / 汇总报表与邮件同一套口径）。
  try {
    var _bt = String((r && r.bizType) || '');
    if (_bt !== 'AZ' && _bt !== '中差评') _bt = rcBizType(r);
    if (_bt === 'AZ' || _bt === '中差评') { res.typeAssessed = true; res.assessed = true; }
  } catch (e) {}
  res.v = QC_PART_VER;
  if (r) r._part = res;
  return res;
}
// 看板统计准入：只有参与考核的单进数据看板
function isAssessedResult(r) { return sessionParticipation(r).assessed; }
// 【20261209b·口径统一】顶部「共 N 条数据」按考核口径显示。
// 原因是明细表 renderDetailTable 只渲染 isAssessedResult(r)===true 的单，角标 detailBadge 也是这个数；
// 而 dataCount 原先取 results.length（含占比<50%、停用、无客服等不考核单），两个数必然对不上。
// 口径：N = 遍历 results 统计 isAssessedResult(r) 为 true 的条数。
// 不考核的数据本体仍完整保留在 results / rawData / 云端，不物理删除（保留追溯与申诉能力）。
function qcAssessedCount() {
  var n = 0;
  try { for (var i = 0; i < results.length; i++) { if (isAssessedResult(results[i])) n++; } } catch (e) {}
  return n;
}
function recordSendCount(r) { return sessionParticipation(r).mine; }
// 明细列：count = 该客服本单去信数，pct = 该客服占本单客服去信的比
function orderSendStat(r) {
  var p = sessionParticipation(r);
  return { count: p.mine, pct: p.total > 0 ? p.pct.toFixed(1) + '%' : '0.0%' };
}
function buildSendStat() {
  var byAgent = {}, total = 0;
  for (var i = 0; i < results.length; i++) {
    var n = recordSendCount(results[i]);
    if (!n) continue;
    var a = canonicalAgentName(results[i].agent) || '（未填写客服）';
    byAgent[a] = (byAgent[a] || 0) + n;
    total += n;
  }
  return { byAgent: byAgent, total: total };
}

// ============================================================
// 渲染：质检明细表
// ============================================================
// ===== overview strip below search bar (2026-11-17) =====
// 口径（只写在代码注释里，界面上不显示说明文字）：
//  - 客服 / 账号 前 5：当前筛选结果内出现次数最多的 5 个值；色块宽度 = 该项计数 ÷ 第 1 名计数。
//  - 行内「总数」= 该客服/账号在范围内的单数；「考核/不考核」= 其中参与考核 / 未参与的单数；
//    「均去信」= 该客服（该账号全部客服）在这些考核单上的去信总数 ÷ 考核单数。
//  - 质检总数 = 当前筛选结果条数。
//  - 平均去信数 = 全部客服去信总数 ÷ 参与考核的订单数（按订单算，不分客服），回答「一单平均要回几封」。
//  - 等级显示情况 = 当前筛选结果各等级计数（参考案例单独计）。
//  - 重点关注：只要「特别」的，一般的不写 ——
//      ① 平台禁忌红线违规（整单 0 分）；
//      ② 服务态度/服务技巧不达标且问题文本命中「强硬 / 质问 / 反问 / 责备 / 强迫 / 推诿」等会惹怒买家的表述；
//      ③ 同一账号同类问题累计 ≥ 2 次（重复犯）。
//    仅「缺乏同理心表达、个性化称呼」这类一般问题不进重点关注（实测只有这种的会有一大片），
//    要看全量走「等级 = 不达标」。默认显示 5 行，超出折叠。
// 交互（全部在本页联动，不跳页）：
//  - 点客服 / 账号行 → 只筛该值（再点一次取消），表格与整条概览一起收窄。
//  - 点重点关注行 → 用批量筛选锁定该单号，直接定位到明细行。
//  - 点等级胶囊 / 考核数字 → 联动「等级」「是否考核」筛选。
var ovFocusOpen = false;
var lastOvFiltered = null;
var OV_SEVERE_RE = /强硬|质问|反问|责备|命令式|说教|强迫|强行|必须接受|不接受则|推诿|不耐烦|敷衍|惹怒/;
function ovIssueText(r) {
  var t = '';
  for (var d = 0; d < DIM_NAMES.length; d++) {
    var dn = DIM_NAMES[d];
    if (dn !== '服务技巧' && dn !== '服务态度') continue;
    var det = r.details && r.details[dn];
    if (!det || det.grade !== '不达标' || !(r.scores[dn] >= 0)) continue;
    t += ' ' + String(det.detail || '') + ' ' + (det.issues || []).join(' ');
  }
  return t;
}
function ovFocusList(data) {
  // 同一账号服务意识不达标次数（判断「重复犯」）
  var cntByAcc = {};
  for (var i = 0; i < data.length; i++) {
    var rr = data[i];
    if (rr.redlineViolation) continue;
    var txt = ovIssueText(rr);
    if (!txt.trim()) continue;
    var ak = String(rr.account || '未填写账号');
    cntByAcc[ak] = (cntByAcc[ak] || 0) + 1;
  }
  var out = [];
  for (var j = 0; j < data.length; j++) {
    var r = data[j];
    if (r.redlineViolation) {
      out.push({ r: r, sev: 0, tag: '违规', why: '平台禁忌红线违规，整单 0 分' });
      continue;
    }
    var text = ovIssueText(r);
    if (!text.trim()) continue;
    var ak2 = String(r.account || '未填写账号');
    var rep = cntByAcc[ak2] || 1;
    var tag = '';
    if (/强迫|强行|必须接受|不接受则/.test(text)) tag = '强迫接受';
    else if (/强硬|质问|反问|责备|命令式|说教|不耐烦|敷衍|惹怒/.test(text)) tag = '语气强硬';
    else if (rep >= 2) tag = '重复' + rep + '次';
    if (!tag) continue;
    out.push({ r: r, sev: (tag === '重复' + rep + '次') ? 2 : 1, tag: tag, why: '服务态度/服务技巧：' + text.replace(/\s+/g, ' ').trim().slice(0, 80) });
  }
  out.sort(function (a, b) {
    if (a.sev !== b.sev) return a.sev - b.sev;
    var sa = a.r.totalScore >= 0 ? a.r.totalScore : 0, sb = b.r.totalScore >= 0 ? b.r.totalScore : 0;
    return sa - sb || String(a.r.order).localeCompare(String(b.r.order));
  });
  return out;
}
function ovScrollToTable() {
  var t = document.getElementById('detailTable');
  if (!t) return;
  var box = t.parentNode;
  setTimeout(function () {
    // 表格已经在视野里就不动页面，避免点一下整页跳走
    var rect = box.getBoundingClientRect();
    if (rect.top < window.innerHeight - 100) return;
    try { box.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { box.scrollIntoView(); }
  }, 40);
}
// 点客服 / 账号名 → 单选该值；再点取消
// 【2026-11-23 需求3】多选切换：点选项 = 勾选/取消该维度的一条；不收起弹窗、不滚动页面，表格实时联动。
// 兼容旧调用（只传两个参数时行为一致，只是不再单选互斥）。
function ovPickRankMulti(key, value) {
  var cur = getMultiValues(key).slice();
  var i = cur.indexOf(value);
  if (i >= 0) cur.splice(i, 1); else cur.push(value);
  multiSelState[key] = cur;
  clearHiddenSelect(key);
  renderMultiSel(key);
  renderDetailTable();   // 内部会重建概览条，弹窗按 ovPopOpen 保持开合
}
function ovPickRank(key, value) { ovPickRankMulti(key, value); ovScrollToTable(); }
// 清掉某个维度的全部选择（多选时用）
function ovClearKey(key) {
  multiSelState[key] = [];
  var sel = document.getElementById(MULTI_META[key].sel);
  if (sel) sel.value = '';
  renderMultiSel(key);
  renderDetailTable();
}
// 点等级胶囊 → 联动等级筛选
function ovPickGrade(g) {
  var cur = getMultiValues('grade');
  var on = cur.length === 1 && cur[0] === g;
  multiSelState['grade'] = on ? [] : [g];
  var sel = document.getElementById('detailFilterGrade');
  if (sel) sel.value = '';
  renderMultiSel('grade');
  renderDetailTable();
  ovScrollToTable();
}
// 点考核 / 不考核数字 → 联动是否考核筛选
function ovPickAssessed(v) {
  var s = document.getElementById('detailFilterAssessed');
  if (!s) return;
  s.value = (s.value === v) ? '' : v;
  renderDetailTable();
  ovScrollToTable();
}
// 点重点关注行 → 用批量筛选锁定该单号
// 【2026-11-23 需求3】改为多选：点卡片 = 勾选/取消该单号（写入批量筛选），可连续点选多条，表格实时联动。
function ovPickOrderMulti(order) {
  if (!order) return;
  var t = document.getElementById('detailBulk');
  var cur = (t ? t.value : '').split(/[\n\r,，;；\t ]+/).map(function(x) { return x.trim(); }).filter(function(x) { return !!x; });
  var i = cur.indexOf(order);
  if (i >= 0) cur.splice(i, 1); else cur.push(order);
  if (t) t.value = cur.join(',');
  applyBulkFilter();
}
function ovPickOrder(order) { ovPickOrderMulti(order); ovScrollToTable(); }
function ovExpandFocus() {
  ovFocusOpen = !ovFocusOpen;
  if (lastOvFiltered) renderDetailOverview(lastOvFiltered);
}
// 一键还原概览条上所有联动筛选
function ovClearAll() {
  multiSelState = { account: [], agent: [], grade: [], date: [] };
  bulkTerms = [];
  var t = document.getElementById('detailBulk'); if (t) t.value = '';
  var h = document.getElementById('bulkHint'); if (h) h.textContent = '';
  var s = document.getElementById('detailFilterAssessed'); if (s) s.value = '';
  OV_SEARCH = { agent: { text: '', active: false, hits: [] }, account: { text: '', active: false, hits: [] }, focus: { text: '', active: false, hits: [] } };
  ovPopOpen = { agent: false, account: false, focus: false };
  refreshAllMultiSel();
  renderDetailTable();
}
// 【2026-11-23 需求4】质检明细【重置】按钮：一键清空页面全部筛选条件，表格恢复未筛选原始全部数据
function resetAllDetailFilters() {
  multiSelState = { account: [], agent: [], grade: [], date: [] };
  bulkTerms = [];
  detailOrderExact = '';
  var ids = ['detailFilterGroup', 'detailFilterAppeal', 'detailFilterRobot', 'detailFilterAssessed', 'detailFilterDim', 'detailFilterDate', 'detailBulk'];
  for (var i = 0; i < ids.length; i++) { var el = document.getElementById(ids[i]); if (el) el.value = ''; }
  var h = document.getElementById('bulkHint'); if (h) h.textContent = '';
  OV_SEARCH = { agent: { text: '', active: false, hits: [] }, account: { text: '', active: false, hits: [] }, focus: { text: '', active: false, hits: [] } };
  ovPopOpen = { agent: false, account: false, focus: false };
  refreshAllMultiSel();
  renderDetailTable();
  showToast('已重置全部筛选条件，表格已恢复全部数据', 'success');
}
var ovRankOpen = {};
// 【2026-11-23 需求2】弹窗内搜索：客服前5 / 账号前5 —— 单个关键词或英文逗号分隔批量搜索；
// 命中项写入该维度多选状态（表格同步筛选），弹窗保持打开并只显示命中项。
function ovSearchRank(key) {
  var input = document.getElementById('ovSearch_' + key);
  var raw = input ? String(input.value || '') : '';
  var terms = ovSearchParseTerms(raw);
  if (!terms.length) { showToast('请输入搜索关键词（批量用英文逗号 , 分隔）', 'info'); return; }
  var opts = multiOptions(key);
  var hits = [];
  for (var i = 0; i < opts.length; i++) {
    var v = String(opts[i]), lv = v.toLowerCase();
    for (var j = 0; j < terms.length; j++) {
      var t = terms[j], lt = t.toLowerCase();
      if (v === t || lv === lt || lv.indexOf(lt) >= 0) { if (hits.indexOf(v) < 0) hits.push(v); break; }
    }
  }
  if (!hits.length) { showToast('未找到匹配项：' + terms.join(', '), 'error'); return; }
  OV_SEARCH[key] = { text: raw, active: true, hits: hits };
  multiSelState[key] = hits;
  clearHiddenSelect(key);
  renderMultiSel(key);
  renderDetailTable();   // 重建概览条：弹窗保持打开、列表只显示命中项，表格同步筛选
  showToast('已筛选出 ' + hits.length + ' 项' + (hits.length < terms.length ? '（部分关键词未命中）' : ''), 'success');
}
// 清空本维度搜索：搜索条件清除，列表恢复全部选项，表格还原该维度筛选状态
function ovClearSearch(key) {
  OV_SEARCH[key] = { text: '', active: false, hits: [] };
  multiSelState[key] = [];
  clearHiddenSelect(key);
  renderMultiSel(key);
  renderDetailTable();
}
// 重点关注弹窗内搜索：按单号/账号/客服/问题描述匹配，命中单号写入批量筛选（表格同步筛选）
function ovSearchFocus() {
  var input = document.getElementById('ovSearch_focus');
  var raw = input ? String(input.value || '') : '';
  var terms = ovSearchParseTerms(raw);
  if (!terms.length) { showToast('请输入搜索关键词（批量用英文逗号 , 分隔）', 'info'); return; }
  var list = ovFocusList(results);   // 全量池搜索，不受当前筛选影响
  var hitOrders = [];
  for (var i = 0; i < list.length; i++) {
    var it = list[i], rr = it.r || {};
    var hay = [rr.order, rr.account, rr.agent, it.why, it.tag].map(function(s) { return String(s == null ? '' : s).toLowerCase(); }).join('\n');
    for (var j = 0; j < terms.length; j++) {
      if (hay.indexOf(terms[j].toLowerCase()) >= 0) { if (rr.order && hitOrders.indexOf(rr.order) < 0) hitOrders.push(rr.order); break; }
    }
  }
  if (!hitOrders.length) { showToast('未找到匹配的重点关注记录：' + terms.join(', '), 'error'); return; }
  OV_SEARCH.focus = { text: raw, active: true, hits: hitOrders };
  var t = document.getElementById('detailBulk');
  if (t) t.value = hitOrders.join(',');
  applyBulkFilter();   // 内部 renderDetailTable：弹窗保持打开、卡片只显示命中项
  showToast('已定位 ' + hitOrders.length + ' 条重点关注记录', 'success');
}
function ovClearSearchFocus() {
  OV_SEARCH.focus = { text: '', active: false, hits: [] };
  clearBulkFilter();   // 清除重点关注维度的筛选条件（批量筛选），列表恢复全部
}
function ovToggleRank(key){ ovRankOpen[key] = !ovRankOpen[key]; if (typeof lastOvFiltered !== "undefined") renderDetailOverview(lastOvFiltered); }
function ovTogglePop(popId){
  var el = document.getElementById(popId); if(!el) return;
  var open = (el.style.display === "none" || !el.style.display);
  el.style.display = open ? "block" : "none";
  // 2026-11-23：记住开合状态，表格重渲染后弹窗不再被强制收起
  var key = String(popId).replace('ovPop_', '');
  if (key === 'agent' || key === 'account' || key === 'focus') ovPopOpen[key] = open;
}
function renderDetailOverview(filtered) {
  var host = document.getElementById('detailOverview');
  if (!host) return;
  lastOvFiltered = filtered;
  if (!filtered || !filtered.length) { host.innerHTML = ''; return; }
  // 20261202k) 性能：旧版 topN 遍历一遍 filtered，随后每个客服/账号的 rankStat
  // 又各遍历一遍；2803 条 × 全量选项时一次筛选要重复扫十几遍（实测概览条 191ms）。
  // 改为一趟聚合出「条数 / 考核 / 不考核 / 去信数」，输出与旧版逐项一致，口径不变。
  function statPool(key) {
    var m = {}, pool = {};
    for (var i = 0; i < filtered.length; i++) {
      var r = filtered[i];
      var k = canonicalAgentName(r[key]) || (key === 'agent' ? '未填写客服' : '未填写账号');
      m[k] = (m[k] || 0) + 1;
      var st = pool[k] || (pool[k] = { assessed: 0, unassessed: 0, letters: 0 });
      if (!isAssessedResult(r)) { st.unassessed++; continue; }
      st.assessed++;
      var p = sessionParticipation(r);
      st.letters += (key === 'agent' ? (p.mine || 0) : (p.total || 0));
    }
    var arr = [];
    for (var k2 in m) if (m.hasOwnProperty(k2)) arr.push({ k: k2, n: m[k2] });
    arr.sort(function (a, b) { return b.n - a.n || a.k.localeCompare(b.k, 'zh-CN'); });
    return { arr: arr, pool: pool };
  }
  function rankBox(key, title) {
    // 2026-11-23：弹窗列表用「全量选项池」——即使已按多选筛掉部分选项，其余选项仍留在
    // 弹窗里可继续勾选（计数显示 0），否则第一次选择后弹窗缩水消失，无法继续多选。
    var universe = multiOptions(key);
    var poolData = statPool(key), allArr0 = poolData.arr, statMap = poolData.pool;
    var cntMap = {};
    for (var u0 = 0; u0 < allArr0.length; u0++) cntMap[allArr0[u0].k] = allArr0[u0].n;
    var allArr = allArr0.slice();
    for (var u1 = 0; u1 < universe.length; u1++) if (cntMap[universe[u1]] === undefined) allArr.push({ k: universe[u1], n: 0 });
    // 20261208c) 幽灵选项过滤：全库已无对应记录（如已删除的「停用」「无」）的 0 行不再显示。
    // 注意不能过滤所有 0 行——多选筛选后其余选项仍需留在弹窗里供继续勾选。
    var _globalKeys = {};
    for (var _gi = 0; _gi < results.length; _gi++) {
      var _gk = canonicalAgentName(results[_gi][key]) || (key === 'agent' ? '未填写客服' : '未填写账号');
      _globalKeys[_gk] = 1;
    }
    allArr = allArr.filter(function(x) { return x.n > 0 || _globalKeys[x.k]; });
    var picked = getMultiValues(key);
    var top = 1;
    for (var u2 = 0; u2 < allArr.length; u2++) if (allArr[u2].n > top) top = allArr[u2].n;
    var _sv = OV_SEARCH[key] || { text: '', active: false, hits: [] };
    // 搜索激活时，弹窗列表只显示命中项
    var popArr = _sv.active ? allArr.filter(function(x) { return _sv.hits.indexOf(x.k) >= 0; }) : allArr;
    function buildRows(list, inPop) {
      var rows = '';
      for (var i = 0; i < list.length; i++) {
        var x = list[i];
        var w = Math.max(24, Math.round(x.n / top * 100));
        var on = picked.indexOf(x.k) >= 0 ? ' on' : '';
        var st = statMap[x.k] || { assessed: 0, unassessed: 0, letters: 0 };
        var stAvg = st.assessed ? (st.letters / st.assessed).toFixed(1) : '0.0';
        rows += '<div class="ov-rank r' + (i + 1) + on + '" title="' + (picked.indexOf(x.k) >= 0 ? '取消筛选 ' : '加入筛选 ') + escHtml(x.k) + '（可连续点选多条）" onclick="' + (inPop ? 'ovPickRankMulti' : 'ovPickRank') + '(\'' + key + '\',' + htmlAttrJsStr(x.k) + ')">'
              + '<span class="ov-fill" style="width:' + w + '%"></span>'
              + '<span class="ov-rk">' + (i + 1) + '</span>'
              + '<span class="ov-nm">' + escHtml(x.k) + '</span>'
              + '<span class="ov-c1">' + x.n + '</span>'
              + '<span class="ov-c2">' + st.assessed + '/' + st.unassessed + '</span>'
              + '<span class="ov-c3">' + stAvg + '</span></div>';
      }
      return rows;
    }
    var rowsInner = buildRows(allArr.slice(0, 5), false);
    var rows = !rowsInner ? '<div class="ov-empty">暂无数据</div>' : '<div class="ov-rank-list">' + rowsInner + '</div>';
    var reset = '';
    if (_sv.active) reset = '<span class="ov-reset" onclick="ovClearSearch(\'' + key + '\')" title="清除本维度搜索条件">✕ 清除搜索</span>';
    else if (picked.length === 1) reset = '<span class="ov-reset" onclick="ovPickRankMulti(\'' + key + '\',' + htmlAttrJsStr(picked[0]) + ')" title="取消该筛选">✕ ' + escHtml(picked[0]) + '</span>';
    else if (picked.length > 1) reset = '<span class="ov-reset" onclick="ovClearKey(\'' + key + '\')" title="取消该筛选">✕ 已筛 ' + picked.length + ' 项</span>';
    var head = '<div class="ov-toprow"><span class="ov-label">' + title + '</span>' + reset
         + '<div class="ov-cols"><span class="ov-c1">总数</span><span class="ov-c2">考核/不考核</span><span class="ov-c3">均去信</span></div></div>';
    var bar = '', pop = '';
    if (allArr.length > 5) {
      var popId = 'ovPop_' + key;
      bar = '<div class="ov-expand-bar" onclick="ovTogglePop(\'' + popId + '\')">▼ 展开全部 ' + allArr.length + ' 人</div>';
      var popRows = buildRows(popArr, true);
      if (!popRows) popRows = '<div class="ov-empty" style="padding:10px 0;">没有匹配「' + escHtml(_sv.text) + '」的记录</div>';
      pop = '<div class="ov-pop" id="' + popId + '" style="display:' + (ovPopOpen[key] ? 'block' : 'none') + '">'
          + '<div class="ov-pop-head"><span class="ov-label">' + title + '</span>'
          + '<span class="ov-allnum">' + (_sv.active ? ('匹配 ' + popArr.length + ' / 全部 ' + allArr.length + ' 人') : ('全部 ' + allArr.length + ' 人')) + '</span>'
          + '<div class="ov-cols"><span class="ov-c1">总数</span><span class="ov-c2">考核/不考核</span><span class="ov-c3">均去信</span></div></div>'
          + '<div class="ov-search"><input type="text" id="ovSearch_' + key + '" class="ov-search-input" placeholder="单个关键词搜索，批量请使用英文逗号,分隔" value="' + escHtml(_sv.text) + '" onkeydown="if(event.key===\'Enter\'){event.preventDefault();ovSearchRank(\'' + key + '\');}">'
          + '<button type="button" class="ov-search-btn" onclick="ovSearchRank(\'' + key + '\')">搜索</button>'
          + '<button type="button" class="ov-search-btn ov-search-plain" onclick="ovClearSearch(\'' + key + '\')">清空</button></div>'
          + '<div class="ov-pop-body">' + popRows + '</div>'
          + '<div class="ov-pop-foot"><span class="ov-pop-close" onclick="ovTogglePop(\'' + popId + '\')">▲ 收起</span></div></div>';
    }
    return '<div class="ov-box ov-popbox">' + head + rows + bar + pop + '</div>';
  }

  var assessedN = 0, orderLetters = 0, accSet = {}, agtSet = {}, gradeCnt = {};
  for (var j = 0; j < filtered.length; j++) {
    var r = filtered[j];
    var mine = recordSendCount(r);
    if (mine > 0) {
      accSet[r.account || '未填写账号'] = 1; agtSet[r.agent || '未填写客服'] = 1;
    }
    if (isAssessedResult(r)) {
      assessedN++;
      orderLetters += (sessionParticipation(r).total || 0);
    }
    var g = isReferenceCaseResult(r) ? '参考案例' : (r.grade || '未评级');
    gradeCnt[g] = (gradeCnt[g] || 0) + 1;
  }
  var avgPerOrder = assessedN ? (orderLetters / assessedN).toFixed(1) : '0.0';
  var curGrade = getMultiValues('grade');
  var gradeHtml = ['优秀', '达标', '不达标', '无法质检'].map(function (g) {
    var cls = { '优秀': 'g-you', '达标': 'g-da', '不达标': 'g-bu', '无法质检': 'g-wu' }[g];
    var on = (curGrade.length === 1 && curGrade[0] === g) ? ' on' : '';
    return '<span class="' + cls + on + '" title="只看等级为「' + g + '」的单（再点一次取消）" onclick="ovPickGrade(' + htmlAttrJsStr(g) + ')">' + g + ' ' + (gradeCnt[g] || 0) + '</span>';
  }).join('');
  // 20261130ab) 参考案例数据已永久清除，概览不再提供该筛选入口（口径只写注释）
  var curAs = (document.getElementById('detailFilterAssessed') || {}).value || '';
  // 重点关注：做成卡片（标签 + 账号 + 单号 + 一句问题），不足 4 条时用占位把框撑满
  var focus = ovFocusList(filtered);
  var OV_FOCUS_MAX = 4;
  var showN = Math.min(focus.length, OV_FOCUS_MAX);
  var _fsv = OV_SEARCH.focus || { text: '', active: false, hits: [] };
  function buildFCards(list) {
    var h = '';
    for (var fi = 0; fi < list.length; fi++) {
      var it = list[fi], rr = it.r;
      var fOn = bulkTerms && bulkTerms.indexOf(rr.order) >= 0;
      h += '<div class="ov-fcard' + (it.sev === 0 ? '' : ' amber') + (fOn ? ' ov-fcard-on' : '') + '" title="' + (fOn ? '取消筛选该单' : '点击筛选该单') + '（可连续点选多条）" onclick="ovPickOrderMulti(' + htmlAttrJsStr(rr.order) + ')">'
           + '<div class="ov-frow"><span class="ov-tag ' + (it.sev === 0 ? 't-red' : 't-amber') + '">' + escHtml(it.tag) + '</span>'
           + '<span class="ov-facc">' + escHtml(rr.account || '未填写账号') + '</span>'
           + '<span class="ov-ford">' + escHtml(rr.order || '') + '</span></div>'
           + '<div class="ov-fwhy">' + escHtml(it.why) + '</div></div>';
    }
    return h;
  }
  var frows = buildFCards(focus.slice(0, showN));
  var fbar = '', fpop = '';
  // 2026-11-23：弹窗卡片列表用「全量池」（全部数据里的重点关注），不随当前筛选缩水，保证可继续多选
  var focusUniverse = ovFocusList(results);
  if (focusUniverse.length > OV_FOCUS_MAX) {
    fbar = '<div class="ov-expand-bar" onclick="ovTogglePop(\'ovPop_focus\')">▼ 展开全部 ' + focusUniverse.length + ' 条</div>';
    var popFocus = _fsv.active ? focusUniverse.filter(function(it) { return _fsv.hits.indexOf(it.r && it.r.order) >= 0; }) : focusUniverse;
    var popFCards = buildFCards(popFocus);
    if (!popFCards) popFCards = '<div class="ov-frest">没有匹配「' + escHtml(_fsv.text) + '」的重点关注记录</div>';
    fpop = '<div class="ov-pop ov-pop-focus" id="ovPop_focus" style="display:' + (ovPopOpen.focus ? 'block' : 'none') + '">'
         + '<div class="ov-pop-head"><span class="ov-label ov-focus-title">⚠ 重点关注</span>'
         + '<span class="ov-allnum">' + (_fsv.active ? ('匹配 ' + popFocus.length + ' / 全部 ' + focusUniverse.length + ' 条') : ('全部 ' + focusUniverse.length + ' 条')) + '</span></div>'
         + '<div class="ov-search"><input type="text" id="ovSearch_focus" class="ov-search-input" placeholder="单个关键词搜索，批量请使用英文逗号,分隔" value="' + escHtml(_fsv.text) + '" onkeydown="if(event.key===\'Enter\'){event.preventDefault();ovSearchFocus();}">'
         + '<button type="button" class="ov-search-btn" onclick="ovSearchFocus()">搜索</button>'
         + '<button type="button" class="ov-search-btn ov-search-plain" onclick="ovClearSearchFocus()">清空</button></div>'
         + '<div class="ov-pop-body">' + popFCards + '</div>'
         + '<div class="ov-pop-foot"><span class="ov-pop-close" onclick="ovTogglePop(\'ovPop_focus\')">▲ 收起</span></div></div>';
  }
  if (!focus.length) frows += '<div class="ov-frest">本范围内无需重点关注的记录</div>';
  else if (focus.length < OV_FOCUS_MAX) frows += '<div class="ov-frest">其余记录无需重点关注</div>';
  // 等级分布堆叠条：各等级占比，点色块可直接筛选该等级
  var gradeBarHtml = '';
  (function () {
    var defs = [['优秀', 'var(--success)'], ['达标', 'var(--primary)'], ['不达标', 'var(--danger)'], ['无法质检', 'var(--gray-400)']]; // 20261130ab) 参考案例数据已清除，去掉该色段
    var total = filtered.length || 1;
    var segs = '';
    for (var gi = 0; gi < defs.length; gi++) {
      var gc = gradeCnt[defs[gi][0]] || 0;
      if (!gc) continue;
      var gp = (gc / total * 100).toFixed(1);
      segs += '<span class="gb-seg" style="width:' + gp + '%;background:' + defs[gi][1] + '" title="' + defs[gi][0] + ' ' + gc + ' 条（点击筛选）" onclick="ovPickGrade(' + htmlAttrJsStr(defs[gi][0]) + ')"></span>';
    }
    gradeBarHtml = '<div class="ov-gradebar">' + segs + '</div>';
  })();
  var dirty = getMultiValues('agent').length || getMultiValues('account').length || curGrade.length || curAs || (bulkTerms && bulkTerms.length);
  host.innerHTML =
    rankBox('agent', '客服 · 前 5') +
    rankBox('account', '账号 · 前 5') +
    '<div class="ov-box ov-focusbox"><div class="ov-head"><span class="ov-label ov-focus-title">⚠ 重点关注</span>'
      + (dirty ? '<span class="ov-reset" onclick="ovClearAll()" title="清空概览条上的全部联动筛选">✕ 重置全部</span>' : '<span class="ov-cnt">' + focus.length + '</span>')
      + '</div>' + frows + fbar + fpop + '</div>' +
    '<div class="ov-metrics">' +
      '<div class="ov-metric m-purple"><div class="ov-label">质检总数</div><div class="ov-big">' + filtered.length + '</div><div class="ov-sub">条质检记录</div></div>' +
      '<div class="ov-metric m-blue ov-clk' + (curAs ? ' on' : '') + '" title="点击只看参与考核 / 不参与考核的单"><div class="ov-label">考核 / 不考核</div><div class="ov-big"><span onclick="ovPickAssessed(\'是\')" style="cursor:pointer;">' + assessedN + '</span><small> / <span onclick="ovPickAssessed(\'否\')" style="cursor:pointer;">' + (filtered.length - assessedN) + '</span></small></div><div class="ov-asbar"><span style="width:' + (filtered.length ? (assessedN / filtered.length * 100).toFixed(0) : 0) + '%"></span></div></div>' +
      '<div class="ov-metric m-amber" title="全部客服去信总数 ÷ 参与考核的订单数：一单平均要回几封"><div class="ov-label">平均去信数</div><div class="ov-big">' + avgPerOrder + '<small> 封/单</small></div><div class="ov-sub">' + orderLetters + ' 封 / ' + assessedN + ' 考核单</div></div>' +
      '<div class="ov-metric m-gray"><div class="ov-label">等级分布</div>' + gradeBarHtml + '<div class="ov-grade">' + gradeHtml + '</div></div>' +
    '</div>';
}

// 金额列：形如「外币值 / 人民币值」，用 / 分隔；取"不带货币符号"的那段作为人民币金额
function qcMoney(account, amount) {
  if (amount === undefined || amount === '' || amount === null) return '-';
  var s = String(amount).trim();
  // 外币标识：货币符号 或 外币文字代码/名称（带这些的一侧是外币，跳过）
  var CUR = /[¥￥$€£]|\b(?:USD|EUR|GBP|JPY|AUD|CAD)\b|美元|欧元|英镑|日元|澳元|加元/i;
  // 按 / 切成多段，逐段找"含数字但不带外币标识"的那一段 = 人民币
  var parts = s.split('/');
  for (var i = 0; i < parts.length; i++) {
    var seg = parts[i].trim();
    if (!seg) continue;
    if (CUR.test(seg)) continue;           // 外币段，跳过
    var m = seg.match(/(\d[\d,]*(?:\.\d+)?)/);
    if (m) return '¥' + Number(m[1].replace(/,/g, '')).toFixed(2);
  }
  // 兜底1：整格是纯数字（无 / 分隔）→ 视为人民币
  if (/^-?\d[\d,]*(?:\.\d+)?$/.test(s)) {
    var neg = s.charAt(0) === '-';
    return (neg ? '-' : '') + '¥' + Number(s.replace(/^-/, '').replace(/,/g, '')).toFixed(2);
  }
  // 兜底2：无 / 且带符号时，取最后一个不带符号的数字
  var nums = s.match(/\d[\d,]*(?:\.\d+)?/g);
  if (nums && nums.length) return '¥' + Number(nums[nums.length - 1].replace(/,/g, '')).toFixed(2);
  return s;
}
// ============================================================
// 订单金额 / ODR 通用字段识别（2026-11-20 v20261120d）
// 无论数据从哪个端上传（网页 / 后端「邮件质检数据处理工具」/ 云端直写 / 审计恢复），
// 只要记录里带有这两列（任意中英文列名/别名），都统一识别、双向补齐并显示：
//   「订单金额」列 ← orderAmount / amount / 订单金额 / 订单总额 / ...
//   「ODR」列      ← fbmDefectRate / FBM订单缺陷率 / FMB订单缺陷率 / 缺陷率 / ODR / ...
// 后端工具常用中文表头，旧版只认英文 key 且英文表头会被「平台单号」的 order 关键词抢匹配，
// 这里同时修掉这两处，保证「无论从什么端上传，该识别的都识别、该显示的都显示」。
// ============================================================
var QC_AMT_ALIASES = ['orderAmount', 'amount', 'orderTotal', 'totalAmount', 'orderMoney', 'orderValue',
  '订单金额', '订单总额', '订单总价', '实付金额', '付款金额', '订单额', '销售额', '金额'];
var QC_ODR_ALIASES = ['fbmDefectRate', 'orderDefectRate', 'defectRate', 'odr', 'fbmOdr', 'odrRate',
  'FBM订单缺陷率', 'FMB订单缺陷率', '订单缺陷率', 'FBM缺陷率', 'FMB缺陷率', '缺陷率', 'ODR'];
function qcFieldNorm(s) { return String(s === undefined || s === null ? '' : s).toLowerCase().replace(/[\s_\-()（）\[\]%]/g, ''); }
function qcAliasSet(aliases) { var m = {}, i; for (i = 0; i < aliases.length; i++) m[qcFieldNorm(aliases[i])] = true; return m; }
var QC_AMT_SET = qcAliasSet(QC_AMT_ALIASES), QC_ODR_SET = qcAliasSet(QC_ODR_ALIASES);
// 【20261123b】业务类型 + 4 项业务属性（退货/AZ/中差评/客户情绪）别名集：
// 与金额/ODR 同一套机制——无论哪个端上传，按任意别名识别并双向补齐。
var QC_TYPE_ALIASES = ['bizType', 'recordType', 'dataType', '业务类型', '邮件类型', '类型'];
var QC_RET_ALIASES = ['returnInfo', 'return', '退货', '退货信息', '退货登记'];
var QC_AZ_ALIASES = ['azInfo', 'az'];
var QC_NEG_ALIASES = ['negReview', 'negativeFeedback', 'negativeReview', '中差评', '差评'];
var QC_EMO_ALIASES = ['custEmotion', 'customerEmotion', '客户情绪', '情绪'];
var QC_TYPE_SET = qcAliasSet(QC_TYPE_ALIASES), QC_RET_SET = qcAliasSet(QC_RET_ALIASES),
    QC_AZ_SET = qcAliasSet(QC_AZ_ALIASES), QC_NEG_SET = qcAliasSet(QC_NEG_ALIASES),
    QC_EMO_SET = qcAliasSet(QC_EMO_ALIASES);
// 业务类型归一：仅三种枚举——AZ→AZ、中差评(含"差评"/negative)→中差评、其余(缺失/空/邮件等)→邮件
function qcNormBizType(v) {
  var s = String(v === undefined || v === null ? '' : v).trim().toLowerCase();
  if (s === 'az') return 'AZ';
  if (s === '中差评' || s === '差评' || s === 'negative' || s === 'negativereview' || s === 'negativefeedback') return '中差评';
  return '邮件';
}
// 从记录（优先 results 行，兜底 rawData 行）按别名读取并归一
function qcBizTypeOf(o) { return qcNormBizType(qcReadAnyField(o, QC_TYPE_SET)); }
function qcAliasRaw(o, set, stdKey) {
  if (!o) return '';
  var v = qcReadAnyField(o, set);
  if (v !== '') return v;
  return String(o[stdKey] === undefined || o[stdKey] === null ? '' : o[stdKey]).trim();
}
function rcBizType(r) { if (!r) return '邮件'; var v = qcBizTypeOf(r); if (v !== '邮件') return v; var v2 = qcBizTypeOf(qcRawFor(r)); return v2; }
function rcReturnInfo(r) { return qcAliasRaw(r, QC_RET_SET, 'returnInfo') || qcAliasRaw(qcRawFor(r), QC_RET_SET, 'returnInfo'); }
function rcAzInfo(r) { return qcAliasRaw(r, QC_AZ_SET, 'azInfo') || qcAliasRaw(qcRawFor(r), QC_AZ_SET, 'azInfo'); }
function rcNegReview(r) { return qcAliasRaw(r, QC_NEG_SET, 'negReview') || qcAliasRaw(qcRawFor(r), QC_NEG_SET, 'negReview'); }
function rcCustEmotion(r) {
  var _v = qcAliasRaw(r, QC_EMO_SET, 'custEmotion') || qcAliasRaw(qcRawFor(r), QC_EMO_SET, 'custEmotion');
  if (_v) return _v;
  /* 20261130ah) 存量 510 条 custEmotion 全为空（导入时尚无识别逻辑）。
     不要求重新导入：字段空时按回邮/客户来信现场识别，口径只写注释、界面不显示。 */
  if (typeof qcEmotionTagsOf !== 'function') return '';
  var _raw = qcRawFor(r) || {};
  var _src = [r && r.reply, _raw.reply, _raw.customer, r && r.customer, _raw.appealContent]
    .filter(Boolean).join(' ');
  var _tags = qcEmotionTagsOf(_src);
  return _tags.length ? _tags.map(function (x) { return x.key; }).join('、') : '';
}
// 从任意对象里按别名读取金额/ODR（忽略大小写、空格、下划线、括号、百分号）
function qcReadAnyField(o, set) {
  if (!o || typeof o !== 'object') return '';
  for (var k in o) {
    if (!Object.prototype.hasOwnProperty.call(o, k)) continue;
    if (set[qcFieldNorm(k)]) {
      var v = o[k];
      if (v !== undefined && v !== null && String(v).trim() !== '') return String(v).trim();
    }
  }
  return '';
}
function qcAmtOf(o) { return qcReadAnyField(o, QC_AMT_SET); }
function qcOdrOf(o) { return qcReadAnyField(o, QC_ODR_SET); }
// 找一条 result 对应的 rawData：优先 _index；_index 错位（云端合并/墓碑过滤）时按平台单号兜底
function qcRawFor(r) {
  if (!r || typeof rawData === 'undefined' || !rawData || !rawData.length) return null;
  var i = (r._index !== undefined && r._index !== null) ? r._index : -1;
  var key = getStableRecordKey(r);
  if (i >= 0 && rawData[i] && getStableRecordKey(rawData[i]) === key) return rawData[i];
  if (r.order) { for (var j = 0; j < rawData.length; j++) if (rawData[j] && getStableRecordKey(rawData[j]) === key) return rawData[j]; }
  return null;
}
function rcOrderAmount(r) { if (!r) return ''; return qcAmtOf(r) || qcAmtOf(qcRawFor(r)); }
function rcOdr(r) { if (!r) return ''; return qcOdrOf(r) || qcOdrOf(qcRawFor(r)); }
// ODR 统一展示：小数 0.0132 → 1.32%；数值 1.8 → 1.80%；百分比文本 1.80% → 1.80%（2026-11-21）
function qcFmtOdr(v) {
  if (v === undefined || v === null) return '';
  var s = String(v).trim();
  if (!s) return '';
  var isPct = /[%％]/.test(s);
  var num = parseFloat(s.replace(/[%％,\s]/g, ''));
  if (!isFinite(num)) return s;
  if (isPct || num > 1) return num.toFixed(2) + '%';
  return (num * 100).toFixed(2) + '%';
}
// 一次性归一：把任意端的别名字段统一写入标准字段 orderAmount / fbmDefectRate，
// 并在 results 与 rawData 之间双向补齐（缺哪边补哪边），供明细表 / 导出 / 详情 / 回邮块统一读取。
function qcNormalizeAmountOdrFields(d) {
  if (!d || typeof d !== 'object') return d;
  var rd = d.rawData, rs = d.results;
  if (!Array.isArray(rd) || !Array.isArray(rs)) return d;
  var byKey = Object.create(null), i;
  for (i = 0; i < rd.length; i++) if (rd[i] && rd[i].order) {
    var key = getStableRecordKey(rd[i]);
    if (!byKey[key]) byKey[key] = rd[i];
  }
  var extra = [['bizType', QC_TYPE_SET], ['returnInfo', QC_RET_SET], ['azInfo', QC_AZ_SET], ['negReview', QC_NEG_SET], ['custEmotion', QC_EMO_SET]];
  // 【20261123e·需求3/4】AZ / 中差评 专用字段：任何一端上传都按标准键双向补齐
  var PLAIN = ['claimStatus', 'odrImpact', 'claimDate', 'buyerIssue', 'buyerNote', 'reviewTime', 'reviewContent', 'reviewRating', 'appealContent'];
  function lift(o) {
    if (!o) return;
    if (!o.orderAmount) { var a = qcAmtOf(o); if (a) o.orderAmount = a; }
    if (!o.fbmDefectRate) { var v = qcOdrOf(o); if (v) o.fbmDefectRate = v; }
    for (var t = 0; t < extra.length; t++) {
      var x = extra[t], val = qcAliasRaw(o, x[1], x[0]);
      if (val !== '') o[x[0]] = val;
    }
  }
  function mergeBoth(a, b) {
    if (!a || !b) return;
    if (!a.orderAmount) a.orderAmount = qcAmtOf(b);
    if (!b.orderAmount) b.orderAmount = qcAmtOf(a);
    if (qcOdrOf(a) === '') a.fbmDefectRate = qcOdrOf(b);
    if (qcOdrOf(b) === '') b.fbmDefectRate = qcOdrOf(a);
    extra.forEach(function(x) {
      var av = qcAliasRaw(a, x[1], x[0]), bv = qcAliasRaw(b, x[1], x[0]);
      if (av === '' && bv !== '') a[x[0]] = bv;
      if (bv === '' && av !== '') b[x[0]] = av;
    });
    // AZ / 中差评 专用字段：缺哪边补哪边（含「申诉内容」）
    PLAIN.forEach(function(k) {
      var av2 = String(a[k] == null ? '' : a[k]).trim();
      var bv2 = String(b[k] == null ? '' : b[k]).trim();
      if (av2 === '' && bv2 !== '') a[k] = b[k];
      if (bv2 === '' && av2 !== '') b[k] = a[k];
    });
    if (!a.batchId && b.batchId) a.batchId = b.batchId;
    if (!b.batchId && a.batchId) b.batchId = a.batchId;
  }
  for (i = 0; i < rs.length; i++) {
    var r = rs[i]; if (!r) continue;
    lift(r);
    var idx = (r._index !== undefined && r._index !== null) ? r._index : i;
    var rk = getStableRecordKey(r);
    var rw = (rd[idx] && getStableRecordKey(rd[idx]) === rk) ? rd[idx] : byKey[rk];
    if (rw) { lift(rw); mergeBoth(r, rw); }
  }
  return d;
}
// 【20261127】搜索栏 robot 回邮筛选：优先按「收起」块头识别；纯文本再按解析出的发送者名兜底。
function qcRecordHasRobotReply(r) {
  var reply = String((r && r.reply) || '');
  if (!reply || reply === '无联客记录') return false;
  try { if (qcCountRobotBlocks(reply) > 0) return true; } catch (e) {}
  try {
    var msgs = parseReplyChatFull(reply, []);
    for (var i = 0; i < msgs.length; i++) if (qcRcIsRobotMsg(msgs[i])) return true;
  } catch (e2) {}
  return false;
}
/* 20261203m) 明细表分页渲染：低配机一次性塞 2803 行 DOM 要 1.5s，会触发浏览器「此页面没有响应」。
   口径（只写注释、界面不显示说明）：每页只渲染 QC_DETAIL_PAGE 行，始终只有一页的 DOM；
   概览统计/角标/筛选/搜索仍基于全量 filtered，数字一个不变；点「下一页/上一页」切换，
   筛选条件变化时自动回到第 1 页。不碰 results/rawData、不碰写回、不碰分数。 */
var QC_DETAIL_PAGE = 100;
var QC_DETAIL_PAGE_NO = 1;
var QC_DETAIL_PAGES = 1;
var QC_DETAIL_SIG = '';
function qcDetailFilterSig(fG, fA, fAg, fGr, fAp, fAs, fRobot, fDim, fDates) {
  return [fG, fA.join('|'), fAg.join('|'), fGr.join('|'), fAp, fAs, fRobot, fDim, fDates.join('|'),
    String(detailOrderExact || '')].join('~');
}
function qcDetailGotoPage(n) {
  if (n < 1) n = 1;
  if (n > QC_DETAIL_PAGES) n = QC_DETAIL_PAGES;
  QC_DETAIL_PAGE_NO = n;
  try { renderDetailTable(); } catch (e) {}
  try { var w = document.querySelector('#detailTable').parentNode; if (w) w.scrollTop = 0; } catch (e) {}
}
function renderDetailTable() {
  var fG = document.getElementById('detailFilterGroup').value;
  var fA = getMultiValues('account');
  var fAg = getMultiValues('agent');
  var fGr = getMultiValues('grade');
  var fAp = document.getElementById('detailFilterAppeal').value;
  var fAs = document.getElementById('detailFilterAssessed') ? document.getElementById('detailFilterAssessed').value : '';
  var fRobot = document.getElementById('detailFilterRobot') ? document.getElementById('detailFilterRobot').value : '';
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
    if (fG && getGroupByAgent(r.agent) !== fG) continue;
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
    if (fAp && getAppealStatus(r) !== fAp) continue;
    if (fRobot === 'yes' && !qcRecordHasRobotReply(r)) continue;
    if (fRobot === 'no' && qcRecordHasRobotReply(r)) continue;
    if (fAs && (sessionParticipation(r).assessed ? '是' : '否') !== fAs) continue;
    if (fDim && !(r.scores[fDim] >= 0 && r.details[fDim] && r.details[fDim].grade === '不达标')) continue;
    if (detailOrderExact && r.order !== detailOrderExact) continue;
    filtered.push(r);
  }
  // 分批渲染：筛选条件变化则回到第一页；概览/角标仍用全量 filtered（见函数末尾）
  var _sig = qcDetailFilterSig(fG, fA, fAg, fGr, fAp, fAs, fRobot, fDim, fDates);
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

// ============================================================
// 质检明细 → 数据看板 联动（2026-11-18）
// 明细数据一有变化（上传 / 申诉审核 / 云端同步 / 重跑质检），看板自动同步：
//   · 看板当前可见 → 立即重算 KPI / 组别统计 / 图表 / 汇总报表，并重建筛选选项
//   · 看板不可见 → 只标记待刷新，切到看板时再算（避免在隐藏容器里初始化图表）
// 用「数据指纹」判断真假变化：仅切换筛选不改数据，不会多余重算。
// ============================================================
var __qcDashFp = '';
var __qcDashDirty = false;
function qcDataFingerprint() {
  var n = results.length, h = 5381;
  for (var i = 0; i < n; i++) {
    var r = results[i] || {};
    var s = (r.account || '') + '|' + (r.agent || '') + '|' + (r.date || '') + '|'
      + (r.grade || '') + '|' + (r.totalScore === undefined || r.totalScore === null ? '' : r.totalScore) + '|'
      + (r.appeal && r.appeal.status ? r.appeal.status : '') + '|' + (isAssessedResult(r) ? 1 : 0);
    for (var k = 0; k < s.length; k++) h = ((h * 33) ^ s.charCodeAt(k)) >>> 0;
  }
  return n + '-' + h;
}
function qcRebuildDashFilters() {
  var groups = {}, accounts = {}, agents = {};
  for (var i = 0; i < results.length; i++) {
    var r = results[i];
    if (r.account) accounts[r.account] = true;
    if (r.agent) { agents[canonicalAgentName(r.agent)] = true; groups[dashboardGroup(r)] = true; }
  }
  function fill(id, obj, label) {
    var el = document.getElementById(id); if (!el) return;
    var prev = el.value;
    var html = '<option value="">' + label + '</option>';
    Object.keys(obj).sort().forEach(function(x) { html += '<option value="' + escHtml(x) + '">' + escHtml(x) + '</option>'; });
    el.innerHTML = html;
    el.value = (prev && obj[prev]) ? prev : '';
  }
  fill('dashFilterGroup', groups, '全部组别');
  fill('dashFilterAccount', accounts, '全部账号');
  fill('dashFilterAgent', agents, '全部客服');
}
function qcSyncDashboard() {
  if (!document.getElementById('dashboardContent')) return;
  try { qcRebuildDashFilters(); } catch (e) {}
  try { renderDashboard(); } catch (e) {}
  __qcDashFp = qcDataFingerprint();
  __qcDashDirty = false;
}
function qcDashSyncCheck() {
  var fp = qcDataFingerprint();
  if (fp === __qcDashFp) return;
  __qcDashFp = fp;
  __qcDashDirty = true;
  var t = document.getElementById('tab-dashboard');
  if (t && t.classList.contains('active')) qcSyncDashboard();
}
function jsStr(s) {
  // 生成单引号 JS 字符串，内部转义单引号、反斜杠、换行
  return "'" + String(s == null ? '' : s).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n').replace(/\r/g, '\\r') + "'";
}
function htmlAttrJsStr(s) {
  // 在 jsStr 基础上再做 HTML 双引号属性编码，使字符串可安全嵌入 onclick="..." 中
  return jsStr(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}
// 显示层订单号掩码：把疑似订单号/物流单号格式统一为 [订单号]，
// 避免"3-7-7 订单号被误判为电话"造成视觉上的"问题案例=订单号"假象
function maskOrderNoForDisplay(s) {
  if (s == null) return '';
  var t = String(s);
  var patterns = [
    /\b\d{3}[\-‐‑‒–—―]\d{7}[\-‐‑‒–—―]\d{7}\b/g,
    /\b\d{3}[\-‐‑‒–—―]\d{3}[\-‐‑‒–—―]\d{4}[\-‐‑‒–—―]\d{4}\b/g,
    /\b\d{3}[\-‐‑‒–—―]\d{7}\b/g,
    /\b\d{10,}\b/g,
    /\b1Z[0-9A-Z]{10,}\b/gi,
    /\bTBA\d{10,}\b/gi
  ];
  for (var i = 0; i < patterns.length; i++) t = t.replace(patterns[i], '[订单号]');
  return t;
}
function displayText(s) { return maskOrderNoForDisplay(s); }

function ensureSelectOption(sel, value) {
  if (!sel || !value) return;
  for (var i = 0; i < sel.options.length; i++) { if (sel.options[i].value === value) return; }
  var opt = document.createElement('option');
  opt.value = value; opt.textContent = value;
  sel.appendChild(opt);
}

function switchTabByName(name) {
  var tabs = document.querySelectorAll('.tab-item');
  for (var i = 0; i < tabs.length; i++) {
    var oc = tabs[i].getAttribute('onclick') || '';
    if (oc.indexOf("switchTab('" + name + "'") >= 0 || oc.indexOf('switchTab("' + name + '"') >= 0) { switchTab(name, tabs[i]); return; }
  }
}

function jumpToDetailByDim(group, dim, agent, account) {
  var g = document.getElementById('detailFilterGroup');
  var d = document.getElementById('detailFilterDim');
  var a = document.getElementById('detailFilterAccount');
  var ag = document.getElementById('detailFilterAgent');
  var gr = document.getElementById('detailFilterGrade');
  var ap = document.getElementById('detailFilterAppeal');
  ensureSelectOption(g, group);
  ensureSelectOption(d, dim);
  ensureSelectOption(a, account);
  ensureSelectOption(ag, agent);
  if (g) g.value = group || '';
  if (d) d.value = dim || '';
  if (a) a.value = account || '';
  if (ag) ag.value = agent || '';
  if (gr) gr.value = '';
  if (ap) ap.value = '';
  resetMultiSels();
  renderDetailTable();
  switchTabByName('detail');
}
function jumpToDetailByOrder(order) {
  if (!order) return;
  var g = document.getElementById('detailFilterGroup');
  var d = document.getElementById('detailFilterDim');
  var a = document.getElementById('detailFilterAccount');
  var ag = document.getElementById('detailFilterAgent');
  var gr = document.getElementById('detailFilterGrade');
  var ap = document.getElementById('detailFilterAppeal');
  if (g) g.value = '';
  if (d) d.value = '';
  if (a) a.value = '';
  if (ag) ag.value = '';
  if (gr) gr.value = '';
  if (ap) ap.value = '';
  resetMultiSels();
  detailOrderExact = order;
  renderDetailTable();
  detailOrderExact = '';
  switchTabByName('detail');
  document.getElementById('detailModal').classList.add('minimized');
}

// 「回邮数据」块公共构建（明细详情与申诉弹窗共用，按订单号对应同一份内容）
// boxId 用于回邮气泡渲染的容器标识（两处弹窗各自独立，避免 ID 冲突）
// ============================================================
// 【20261123e·需求3】AZ / 中差评「申诉数据」板块
//  - 第一行：账号 / ODR / 平台订单号 / 订单金额 / 客服 / 总分（与邮件一致）
//  - 其后每个标题一行：AZ = 索赔状态·是否影响订单缺陷率·索赔日期·买家问题·买家备注·申诉内容
//                      中差评 = 评价时间·评价内容·评论评级·申诉内容
//  - 申诉内容按「亚马逊操作 / 您操作」切块，倒序（由近及远）可点击展开/收缩，并提供有回复/无回复标识
// ============================================================
function qcRawField(r, key) {
  if (!r) return '';
  var v = r[key];
  if (v !== undefined && v !== null && String(v).trim() !== '') return String(v).trim();
  var rw = null;
  try { rw = qcRawFor(r); } catch (e) {}
  if (rw && rw[key] !== undefined && rw[key] !== null && String(rw[key]).trim() !== '') return String(rw[key]).trim();
  return '';
}
// 解析申诉内容为条目数组：[{who:'亚马逊操作'|'您操作', time, gmt, body}]
function qcParseAppealThread(text) {
  var raw = String(text || '').replace(/\r/g, '');
  if (!raw.trim()) return [];
  var lines = raw.split('\n');
  var items = [], cur = null;
  function pushCur() { if (cur) { cur.body = cur.bodyLines.join('\n').trim(); delete cur.bodyLines; items.push(cur); } }
  for (var i = 0; i < lines.length; i++) {
    var ln = lines[i].replace(/^[ \t\u00a0]+|[ \t\u00a0]+$/g, '');
    if (!ln) { if (cur) cur.bodyLines.push(''); continue; }
    var isWho = /^(亚马逊操作|您操作|卖家操作|Amazon|You)\s*$/i.test(ln);
    if (isWho) {
      pushCur();
      cur = { who: /您|卖家|^you$/i.test(ln) ? '您操作' : '亚马逊操作', time: '', gmt: '', bodyLines: [] };
      continue;
    }
    if (!cur) { cur = { who: '', time: '', gmt: '', bodyLines: [] }; }
    var mTime = ln.match(/^(\d{4})[年\/\-.](\d{1,2})[月\/\-.](\d{1,2})日?$/);
    if (mTime && !cur.time) {
      cur.time = mTime[1] + '-' + ('0' + mTime[2]).slice(-2) + '-' + ('0' + mTime[3]).slice(-2);
      continue;
    }
    if (/^GMT[+\-]\d/i.test(ln)) { cur.gmt = ln; continue; }
    cur.bodyLines.push(ln);
  }
  pushCur();
  // 无「操作」标题的纯文本 → 视为单条
  if (!items.length) return [{ who: '', time: '', gmt: '', body: raw.trim() }];
  // 归并：无时间、无归属的条目并入前一条（如邮箱、提示语）；带时间的独立成条
  var merged = [];
  for (var j = 0; j < items.length; j++) {
    var it0 = items[j];
    if (j > 0 && !it0.time && !it0.who) {
      var prev0 = merged[merged.length - 1];
      if (prev0) prev0.body = (prev0.body ? prev0.body + '\n' : '') + (it0.body || '');
      continue;
    }
    merged.push(it0);
  }
  items = merged;
  // 由近及远：按「日期 + 时分」完整倒序（此前只比日期，同一天的记录顺序会乱）；
  // 时间完全相同时「亚马逊操作」优先于「我方操作」（2026-11-24 需求3）
  function _sk(x) {
    var t = String(x.time || '');
    if (!t) return '';
    var m = String(x.gmt || '').match(/(\d{1,2}):(\d{2})/);
    if (m) t += ' ' + ('0' + m[1]).slice(-2) + ':' + m[2];
    return t;
  }
  return items.map(function(x, idx) { x._i = idx; x._sk = _sk(x); return x; }).sort(function(a, b) {
    if (a._sk && b._sk && a._sk !== b._sk) return a._sk < b._sk ? 1 : -1;
    if (a._sk && b._sk) {
      var aAmz = (a.who === '亚马逊操作') ? 0 : 1;
      var bAmz = (b.who === '亚马逊操作') ? 0 : 1;
      if (aAmz !== bAmz) return aAmz - bAmz;
      return a._i - b._i;
    }
    if (a._sk) return -1;
    if (b._sk) return 1;
    return a._i - b._i;
  });
}
/**
 * 申诉记录渲染
 * mode = 'az'  → AZ：无「有回复/无回复」按钮，全部展开，无折叠控件
 * mode = 'neg' → 中差评：无「有回复/无回复」按钮，保留折叠/展开
 */
function qcAppealThreadHtml(text, boxId, mode) {
  var raw = String(text || '');
  var isAz = (mode === 'az');

  // 平台自动提示语单独成行（右对齐小字），不混进正文
  var notice = '';
  var mNotice = raw.match(/已回答的案例[\s\S]{0,140}?请联系我们[。.]?/);
  if (mNotice) {
    notice = mNotice[0].replace(/\s+/g, '');
    raw = raw.replace(mNotice[0], '');
  }

  var items = qcParseAppealThread(raw);
  var html = '';
  if (notice) {
    html += '<div class="rc-thread-notice"><span class="rc-thread-notice-v">' + escHtml(notice) + '</span></div>';
  }
  if (!items.length) return html + '<div class="rc-empty-hint">暂无申诉内容</div>';

  html += '<div class="rc-thread' + (isAz ? ' rc-thread-flat' : '') + '" id="' + boxId + '">';
  for (var i = 0; i < items.length; i++) {
    var it = items[i];
    var id = boxId + '_t' + i;
    var isAmz = it.who === '亚马逊操作';
    var meta = [it.time, it.gmt].filter(function(x) { return !!x; }).join(' ');
    var preview = String(it.body || '').replace(/\s+/g, ' ').slice(0, 60);

    html += '<div class="rc-thread-item' + (isAmz ? ' rc-thread-amz' : '') + (isAz ? ' open' : '') + '">'
      + '<div class="rc-thread-head"' + (isAz ? '' : (' onclick="qcThreadToggle(\'' + id + '\')"')) + '>'
      + '<span class="rc-thread-who">' + escHtml(it.who || '申诉记录') + '</span>';
    if (!isAz) html += '<span class="rc-thread-sub">' + escHtml(preview) + '</span>';
    html += '<span class="rc-thread-time">' + escHtml(meta) + '</span>';
    if (!isAz) html += '<span class="rc-thread-caret">▶</span>';
    html += '</div>'
      + '<div class="rc-thread-body" id="' + id + '">' + escHtml(it.body || '') + '</div></div>';
  }
  return html + '</div>';
}
function qcThreadToggle(id) {
  var el = document.getElementById(id);
  if (!el) return;
  var item = el.parentNode;
  if (item) item.classList.toggle('open');
}
function qcThreadFilter(boxId, mode) {
  var box = document.getElementById(boxId);
  if (!box) return;
  var items = box.querySelectorAll('.rc-thread-item');
  for (var i = 0; i < items.length; i++) {
    var ours = items[i].getAttribute('data-who') === 'ours';
    items[i].style.display = (mode === 'ours' && !ours) ? 'none' : '';
  }
  var btns = box.querySelectorAll('.rc-reply-toggle button');
  for (var j = 0; j < btns.length; j++) btns[j].classList.toggle('on', (j === 0) === (mode === 'ours'));
}
function buildAppealDataBlockHtml(r, boxId, bizType) {
  var _sb = '<span class="score-badge ';
  if (r.totalScore === -1) _sb += 'score-na">无法质检';
  else if (r.grade === '优秀') _sb += 'score-excellent">' + r.totalScore + ' 分（优秀）';
  else if (r.grade === '达标') _sb += 'score-pass">' + r.totalScore + ' 分（达标）';
  else _sb += 'score-fail">' + r.totalScore + ' 分（不达标）';
  _sb += '</span>';
  var _odr = qcFmtOdr(rcOdr(r));
  var _amt = rcOrderAmount(r);
  var _tag = bizType === 'AZ' ? '<span class="rc-title-tag t-az">AZ</span>' : '<span class="rc-title-tag t-neg">中差评</span>';
  var html = '<div class="detail-section"><div class="rc-card">';
  html += '<div class="rc-card-head"><h4 class="rc-title">申诉数据' + _tag + '</h4></div>';
  html += '<div class="rc-card-body">';
  html += '<div class="rc-base-row">'
    + '<div class="rc-base"><span class="rc-base-l">账号</span><span class="rc-base-v">' + escHtml(r.account) + '</span></div>'
    + '<div class="rc-base"><span class="rc-base-l">ODR</span><span class="rc-base-v">' + escHtml(_odr || '-') + '</span></div>'
    + '<div class="rc-base"><span class="rc-base-l">平台订单号</span><span class="rc-base-v">' + escHtml(r.order) + '</span></div>'
    + '<div class="rc-base rc-base-amt"><span class="rc-base-l">订单金额</span><span class="rc-base-v rc-amt-v">' + (_amt !== '' ? escHtml(_amt) : '-') + '</span></div>'
    + '<div class="rc-base"><span class="rc-base-l">客服</span><span class="rc-base-v">' + escHtml(canonicalAgentName(r.agent)) + '</span></div>'
    + '<div class="rc-base"><span class="rc-base-l">总分</span>' + _sb + '</div>'
    + '</div>';
  // 每个标题一行
  var fields = [];
  if (bizType === 'AZ') {
    fields.push(['索赔状态', qcRawField(r, 'claimStatus')]);
    fields.push(['是否影响订单缺陷率', qcRawField(r, 'odrImpact')]);
    fields.push(['索赔日期', qcRawField(r, 'claimDate')]);
    fields.push(['买家问题', qcRawField(r, 'buyerIssue')]);
    fields.push(['买家备注', qcRawField(r, 'buyerNote')]);
  } else {
    fields.push(['评价时间', qcRawField(r, 'reviewTime')]);
    fields.push(['评价内容', qcRawField(r, 'reviewContent')]);
    fields.push(['评论评级', qcRawField(r, 'reviewRating')]);
  }
  html += '<div class="rc-field-list">';
  for (var i = 0; i < fields.length; i++) {
    html += '<div class="rc-field"><span class="rc-field-l">' + fields[i][0] + '</span><span class="rc-field-v">' + (fields[i][1] !== '' ? escHtml(fields[i][1]) : '-') + '</span></div>';
  }
  var _ap = qcRawField(r, 'appealContent') || String(r.reply || '');
  html += '<div class="rc-field" style="flex-direction:column;gap:8px;"><span class="rc-field-l" style="flex:0 0 auto;">申诉内容</span>'
        + '<div style="width:100%;">' + qcAppealThreadHtml(_ap, 'apThread_' + (boxId || 'x'), bizType === 'AZ' ? 'az' : 'neg') + '</div></div>';
  html += '</div></div></div>';
  if (r.totalScore !== -1 && r.sopPending) html += '<div style="margin-top:8px;padding:6px 10px;background:#f1f5f9;border:1px solid #cbd5e1;border-radius:4px;color:#475569;font-size:12px;">' + escHtml(bizType) + ' 专属 SOP 尚未上传，当前按通用六维度对「申诉内容」判分；SOP 上传后自动生效，无需重新导入。</div>';
  return html + '</div>';
}
function buildReplyDataBlockHtml(r, boxId) {
  // 【20261123e·需求3】AZ / 中差评：板块标题改为「申诉数据」，字段按类型渲染
  var _bt0 = rcBizType(r);
  if (_bt0 === 'AZ' || _bt0 === '中差评') return buildAppealDataBlockHtml(r, boxId, _bt0);
  var html = '<div class="detail-section">';
  // 回邮数据区顶部：账号 / 平台订单号 / 订单金额 / 客服（总分已移至「各维度质检结果」表格底部，此处不再重复展示）
  html += '<div class="rc-card">';
  html += '<div class="rc-card-head"><h4 class="rc-title">回邮数据</h4></div>';
  html += '<div class="rc-card-body">';
  var _replyOdr = qcFmtOdr(rcOdr(r));
  html += '<div class="rc-base-row">'
        + '<div class="rc-base"><span class="rc-base-l">账号</span><span class="rc-base-v">' + escHtml(r.account) + '</span></div>'
        + '<div class="rc-base"><span class="rc-base-l">ODR</span><span class="rc-base-v">' + escHtml(_replyOdr || '-') + '</span></div>'
        + '<div class="rc-base"><span class="rc-base-l">平台订单号</span><span class="rc-base-v">' + escHtml(r.order) + '</span></div>'
        + '<div class="rc-base rc-base-amt"><span class="rc-base-l">订单金额</span><span class="rc-base-v rc-amt-v">' + (function(){ var _a = rcOrderAmount(r); return _a !== '' ? escHtml(_a) : '-'; })() + '</span></div>'
        + '<div class="rc-base"><span class="rc-base-l">客服</span><span class="rc-base-v">' + escHtml(canonicalAgentName(r.agent)) + '</span></div>'
        + '</div>';
  // 【20261127】是否类登记字段统一映射为「是/否」，三项并排同一列（值只作是否判断，不再展示原始长文本）
  var _regMain = [['是否需要检查流程操作', qcYesNo(r.processCheck)], ['是否有退款登记', qcYesNo(r.refundReg)], ['是否有问题反馈', qcYesNo(r.issueFeedback)]];
  var _regSub = [['是否有补件', qcYesNo(r.replenishment)], ['退货', rcReturnInfo(r)], ['AZ', rcAzInfo(r)], ['中差评', rcNegReview(r)], ['客户情绪', rcCustEmotion(r) || '无']];
  function _regRowHtml(list, cls) {
    var h = '<div class="rc-reg-row ' + cls + '">';
    for (var _i = 0; _i < list.length; _i++) {
      h += '<div class="rc-reg"><span class="rc-reg-l">' + list[_i][0] + '</span><span class="rc-reg-v">' + escHtml(list[_i][1] || '') + '</span></div>';
    }
    return h + '</div>';
  }
  html += _regRowHtml(_regMain, 'rc-reg-main') + _regRowHtml(_regSub, 'rc-reg-sub');
  html += '</div></div>';
  if (r.noAgentReply) html += '<div style="margin-bottom:8px;padding:6px 10px;background:#f1f5f9;border:1px solid #cbd5e1;border-radius:4px;color:#475569;font-size:12px;">本单' + (r.amazonOnlySession ? '回邮段落全部为亚马逊系统来信、' : '') + '没有客服回邮，已标记为「无法质检」并 <b>不纳入任何统计</b>（不计入质检量 / 达标率 / 不达标率 / 等级分布）。</div>';
  else if (r.amazonExcluded > 0) html += '<div style="margin-bottom:8px;padding:6px 10px;background:#fff7e6;border:1px solid #ffe0a3;border-radius:4px;color:#9a6700;font-size:12px;">已识别并排除 ' + r.amazonExcluded + ' 段亚马逊系统来信（如销售伙伴支持团队），这些内容不参与客诉质检。</div>';
  else if (r.amazonIncluded > 0) html += '<div style="margin-bottom:8px;padding:6px 10px;background:#eaf3ff;border:1px solid #b6d4fe;border-radius:4px;color:#1a5fb4;font-size:12px;">本单含亚马逊系统来信，因存在客服回邮，已按正常质检流程纳入判分。</div>';
  // 回邮数据：完整展示上传的全部内容（位置保持不变，超长时框内滚动，不再截断）
  var dr = r.reply || '';
  var _qcAgentNames = [];
  for (var _qa = 0; _qa < rawData.length; _qa++) { var _qn = rawData[_qa] && String(rawData[_qa].agent || '').trim(); if (_qn && _qcAgentNames.indexOf(_qn) < 0) _qcAgentNames.push(_qn); }
  // 同人归一：把别名（尹玉婷1→尹玉婷）也加进名单，保证署名气泡能按人匹配高亮
  for (var _qb = 0; _qb < _qcAgentNames.length; _qb++) { var _qc = canonicalAgentName(_qcAgentNames[_qb]); if (_qc && _qcAgentNames.indexOf(_qc) < 0) _qcAgentNames.push(_qc); }
  if (_qcAgentNames.indexOf('robot') < 0) _qcAgentNames.push('robot');
  var _focus = null;
  try { _focus = qcReplyFocus(r, _qcAgentNames); } catch (_fE) { _focus = null; }
  html += '<div class="detail-msg-box rc-msgbox">' + renderReplyChatHtml(dr, boxId, _qcAgentNames, _focus) + '</div>';
  // 四个登记字段已上移到“回邮数据”标题行横向并列
  html += '</div>';
  return html;
}
// 【20261130v】展示等级与「综合判定结论」对齐：AI 三段结论明确写了「本单判定为X」时，
// 弹窗总分等级徽章与「为什么判」标题都用 X，避免「总分优秀」与「最终结论达标/不达标」自相矛盾。
// 口径（只写注释，界面不显示）：红线命中（整单0分）恒不达标；未写判定的单沿用 r.grade；底层 r.grade 与统计口径不改。
function qcConcludedGrade(r) {
  if (!r) return '';
  if (r.redlineViolation || Number(r.totalScore) === 0) return r.grade === '不达标' ? '不达标' : (r.grade || '不达标');
  var cc = r.aiCaseSummary;
  if (!cc) return r.grade || '';
  var txt = String(cc.final || '') + ' ' + String(cc.gradeWhy || '');
  var m = txt.match(/判定为\s*(优秀|达标|不达标)/) || txt.match(/总等级判\s*(优秀|达标|不达标)/);
  if (m) return m[1];
  if (/未达优秀/.test(txt)) return '达标';
  return r.grade || '';
}
// 【20261130x】从 AI 三段结论文字中提取「本单判定为X」的等级 X；红线单/无结论返回 ''（表示无可信结论）。
// 用途：数据加载时 qcRealignData 按总分重算 grade 之前调用，避免「结论达标但总分100被重算成优秀」的矛盾。
// 口径只写注释、界面不显示：红线命中恒为不达标；结论文字优先于总分派生等级。
function qcGradeFromConclusion(r) {
  if (!r || r.redlineViolation || Number(r.totalScore) === 0) return '';
  var cc = r.aiCaseSummary;
  if (!cc) return '';
  var txt = String(cc.final || '') + ' ' + String(cc.gradeWhy || '');
  var m = txt.match(/判定为\s*(优秀|达标|不达标)/) || txt.match(/总等级判\s*(优秀|达标|不达标)/);
  if (m) return m[1];
  if (/未达优秀/.test(txt)) return '达标';
  return '';
}
// 【20261127】质检结果摘要：详情页与申诉面板共用，保证申诉里看到的分数、等级、结论与「查看详情」完全一致。
function qcQualityResultHtml(r) {
  var html = '<div class="detail-section"><h4>各维度质检结果</h4><table class="score-detail-table"><thead><tr><th>维度</th><th>得分</th><th>等级</th></tr></thead><tbody>';
  for (var i = 0; i < DIM_NAMES.length; i++) {
    var dn = DIM_NAMES[i], score = r.scores[dn], det = r.details[dn] || {};
    html += '<tr><td style="font-weight:600;">' + dn + '</td>';
    if (score === -1) {
      html += '<td><span class="score-badge score-na">-</span></td><td>' + (r.aiFinalized && det.aiWhy ? '已核查' : '-') + '</td>';
    }
    else {
      var gr = det.grade || '', cls = gr === '优秀' ? 'score-excellent' : (gr === '达标' ? 'score-pass' : 'score-fail');
      html += '<td><span class="score-badge ' + cls + '">' + score + '</span></td><td><span class="score-badge ' + cls + '">' + gr + '</span></td>';
    }
    html += '</tr>';
  }
  // 【20261127】表格底部汇总行：总分 + 总等级（总分不再在回邮数据区重复展示）
  var _tg = qcConcludedGrade(r) || '-';
  var _tc = _tg === '优秀' ? 'score-excellent' : (_tg === '达标' ? 'score-pass' : (_tg === '不达标' ? 'score-fail' : 'score-na'));
  var _tv = (r.totalScore === -1 || r.totalScore === undefined || r.totalScore === null) ? '-' : String(r.totalScore) + ' 分';
  html += '<tr style="background:var(--gray-50);font-weight:700;border-top:2px solid var(--gray-300);"><td>总分</td>'
        + '<td><span class="score-badge ' + _tc + '">' + escHtml(_tv) + '</span></td>'
        + '<td><span class="score-badge ' + _tc + '">' + escHtml(_tg) + '</span></td></tr>';
  html += '</tbody></table>';
  // 综合判定结论：新判单优先 AI 结构化三段；老单由展示层从 aiRaw + 回邮原文组装，不重判。
  var _cc = null;
  // 20261130v) 红线单整单0分不达标，AI三段若误写「达标」会与总分行矛盾，跳过三段、走引擎红线依据
  if (!r.redlineViolation && r.aiCaseSummary && (r.aiCaseSummary.reply || r.aiCaseSummary.gradeWhy || r.aiCaseSummary.final)) {
    _cc = r.aiCaseSummary;
  } else if (!r.redlineViolation && typeof qcBuildCaseConclusion === 'function') {
    try { _cc = qcBuildCaseConclusion(r); } catch (e) { _cc = null; }
  }
  if (_cc && (_cc.reply || _cc.gradeWhy || _cc.final)) {
    html += '<div style="margin-top:12px;padding:11px 13px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;font-size:12px;color:#334155;line-height:1.8;">'
      + '<div style="font-weight:600;color:#1e293b;margin-bottom:6px;font-size:13px;">综合判定结论</div>';
    if (_cc.reply) html += '<div style="margin-bottom:5px;"><b>回邮概况：</b>' + escHtml(_cc.reply) + '</div>';
    if (_cc.gradeWhy) html += '<div style="margin-bottom:5px;"><b>为什么判「' + escHtml(qcConcludedGrade(r) || r.grade || '') + '」：</b>' + escHtml(_cc.gradeWhy) + '</div>';
    if (_cc.final) html += '<div><b>最终结论：</b>' + escHtml(_cc.final) + '</div>';
    html += '</div>';
  } else {
    var _finalWhy = '';
    if (r.aiV2why) _finalWhy = String(r.aiV2why).replace(/\s+/g, ' ').trim();
    if (!_finalWhy && r.aiFinalized && r.aiRaw && typeof qcAiFinalWhyFromRaw === 'function') {
      try { _finalWhy = qcAiFinalWhyFromRaw(r.aiRaw); } catch (e) {}
    }
    if (!_finalWhy && r.issues && r.issues.length) {
      var _iw = [];
      for (var _ii = 0; _ii < r.issues.length; _ii++) if (typeof r.issues[_ii] === 'string' && r.issues[_ii]) _iw.push(r.issues[_ii]);
      _finalWhy = _iw.join('；');
    }
    if (!_finalWhy && r.exGate && r.exGate.reasons && r.exGate.reasons.length) _finalWhy = '优秀门槛未达：' + r.exGate.reasons.join('；');
    if (_finalWhy) html += '<div style="margin-top:10px;padding:8px 11px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;font-size:12px;color:#334155;line-height:1.7;"><b>最终判断依据：</b>' + escHtml(String(_finalWhy).slice(0, 600)) + '</div>';
  }
  return html + '</div>';
}
// 【20261127】SOP 质检依据默认折叠：点标题展开/收起，避免详情页过长
function qcSopToggle(h) {
  var body = h && h.nextElementSibling;
  if (!body || !body.classList || !body.classList.contains('qc-sop-body')) return;
  var open = body.style.display === 'block';
  body.style.display = open ? 'none' : 'block';
  var arrow = h.querySelector('.qc-sop-arrow');
  if (arrow) arrow.textContent = open ? '▸ 展开' : '▾ 收起';
}
function showDetail(index) {
  var r = results[index];
  if (!r) return;
  normalizeResultAppeal(r);
  var html = '<div class="detail-section"><h4>基本信息</h4><table class="data-table" style="font-size:13px;">';
  html += '<tr><td style="width:100px;font-weight:600;">组别</td><td>' + escHtml(getGroupByAgent(r.agent)) + '</td></tr>';
  html += '<tr><td style="font-weight:600;">账号</td><td>' + escHtml(r.account) + '</td></tr>';
  html += '<tr><td style="font-weight:600;">ODR</td><td>' + (qcFmtOdr(rcOdr(r)) !== '' ? escHtml(qcFmtOdr(rcOdr(r))) : '-') + '</td></tr>';
  html += '<tr><td style="font-weight:600;">客服</td><td>' + escHtml(canonicalAgentName(r.agent)) + '</td></tr>';
  html += '<tr><td style="font-weight:600;">平台单号</td><td>' + escHtml(r.order) + '</td></tr>';
  html += '<tr><td style="font-weight:600;">订单金额</td><td>' + (rcOrderAmount(r) !== '' ? escHtml(rcOrderAmount(r)) : '-') + '</td></tr>';
  html += '<tr><td style="font-weight:600;">日期</td><td>' + escHtml(r.date) + '</td></tr>';
  var _dp = sessionParticipation(r);
  html += '<tr><td style="font-weight:600;">客服去信</td><td>该客服 ' + _dp.mine + ' 封 / 本单客服合计 ' + _dp.total + ' 封 · 占比 ' + _dp.pct.toFixed(1) + '%'
        + ' <span class="score-badge ' + (_dp.assessed ? 'score-pass' : 'score-na') + '">' + (_dp.assessed ? '参与考核' : '不参与考核') + '</span></td></tr>';
  html += '<tr><td style="font-weight:600;">总分</td><td><span class="score-badge ';
  var _bg = qcConcludedGrade(r);
  if (r.totalScore === -1) html += 'score-na">无法质检' + (r.noAgentReply ? '（无客服回邮）' : '');
  else if (isReferenceCaseResult(r)) html += 'score-na">参考案例（不参与统计）';
  else if (_bg === '优秀') html += 'score-excellent">' + r.totalScore + ' 分（优秀）';
  else if (_bg === '达标') html += 'score-pass">' + r.totalScore + ' 分（达标）';
  else html += 'score-fail">' + r.totalScore + ' 分（不达标）';
  if (r.exGate && r.exGate.reasons) html += '<div style="margin-top:6px;color:#9a3412;font-size:12px;">优秀门槛未达：' + escHtml(r.exGate.reasons.join('；')) + '</div>';
  html += '</span></td></tr></table></div>';
  // 【20261127】各维度分数 + 等级 + 综合判定结论：与申诉面板共用同一个函数，避免两边结论不同步。
  html += qcQualityResultHtml(r);
  // 【20261125d】邮件类型：展示本次质检参照的 SOP 依据（总则 + 命中的场景包），并注明判分规则来自判定清单
  if (typeof qcBizTypeOf === 'function' && qcBizTypeOf(r) === '邮件' && typeof qcSopApplicableDocs === 'function') {
    try {
      var _sopDocs = qcSopApplicableDocs(String(r.reply || '') + '\n' + String(r.customer || ''));
      if (_sopDocs.length) {
        html += '<div class="detail-section"><h4 onclick="qcSopToggle(this)" style="cursor:pointer;user-select:none;">本单适用的 SOP 质检依据（邮件 · v2）<span class="qc-sop-arrow" style="float:right;font-size:12px;color:var(--gray-500);font-weight:400;">▸ 展开</span></h4><div class="detail-msg-box qc-sop-body" style="display:none;">';
        html += '<div style="margin-bottom:8px;color:var(--gray-600);font-size:12px;">以下 SOP 文档为本次判分的规则来源；扣分点来自其判定清单中 P0/P1 的违规表述命中，未命中不扣分。</div>';
        for (var sd = 0; sd < _sopDocs.length; sd++) {
          var sod = _sopDocs[sd];
          html += '<div style="margin-bottom:6px;">• <b>' + escHtml(sod.title) + '</b>'
            + ' <a href="#" onclick="openKnowledgeFileById(\'' + escHtml(sod.id) + '\');return false;" style="color:var(--primary);text-decoration:underline;">📄 查看原文</a></div>';
        }
        html += '</div></div>';
      }
    } catch (e) {}
  }
  if (r.knowledgeEvidence && r.knowledgeEvidence.length) { html += '<div class="detail-section"><h4>知识库命中记录</h4><div class="detail-msg-box">'; for (var ke = 0; ke < r.knowledgeEvidence.length; ke++) { var kev = r.knowledgeEvidence[ke]; html += '<div style="margin-bottom:8px;"><b>' + escHtml(kev.title) + '</b>（' + escHtml(knowledgeTypeLabel(kev.type)) + '）<br>' + escHtml(kev.content); var kevb = findKnowledgeById(kev.id); if (kevb && kevb.sourceType === 'url') html += ' <a href="' + escHtml(kevb.url) + '" target="_blank" style="color:var(--primary);text-decoration:underline;">🔗 打开文档</a>'; else if (kevb && kevb.sourceType === 'file') html += ' <a href="#" onclick="openKnowledgeFileById(\'' + escHtml(kevb.id) + '\');return false;" style="color:var(--primary);text-decoration:underline;">📄 打开附件</a>'; html += '</div>'; } html += '</div></div>'; }
  html += buildReplyDataBlockHtml(r, 'replyChat_' + index);
  // 【20261127】旧「查看/处理申诉」按钮已删除；统一在查看详情下方展开申诉申请。
  html += '<div class="detail-section" id="detailAppealSection"><h4>申诉</h4>'
       + '<div style="margin-bottom:8px;">当前状态：' + appealStatusBadge(getAppealStatus(r)) + '</div>'
       + '<button class="btn btn-outline btn-sm" id="detailAppealBtn" onclick="qcDetailAppealToggle(' + index + ')">申诉</button>'
       + '<div id="detailAppealPanel" style="display:none;margin-top:12px;"></div></div>';
  // 【R20】AI 主判分：展示本单判分来源与定型状态（复核按钮已移除，改由质检标准页全量重判入口）
  if (r.aiFinalized || r.aiPending || r.aiAdopted) {
    var _aiTag = r.aiFinalized
      ? '<span style="color:var(--success);">🤖 AI 已定型判分</span>'
      : (r.aiPending ? '<span style="color:var(--warning);">⏳ 待 AI 判分</span>' : '<span style="color:var(--success);">AI 复核采纳</span>');
    html += '<div class="detail-section"><h4>判分来源</h4>' + _aiTag
      + (r.aiJudgeAt ? ' <span style="font-size:12px;color:var(--gray-500);">判分时间 ' + escHtml(r.aiJudgeAt) + '</span>' : '')
      + (r.aiBatch && qcCanSeeRebatch() ? ' <span style="font-size:12px;color:#b91c1c;background:#fee2e2;padding:1px 6px;border-radius:4px;">判分批次 ' + escHtml(r.aiBatch) + (QC_AI_LAST_BATCH && r.aiBatch === QC_AI_LAST_BATCH ? '（本次）' : '') + '</span>' : '')
      + (r.aiPrev && qcCanSeeRebatch() ? '<div style="font-size:12px;color:#9a3412;background:#fff7ed;border:1px solid #fed7aa;border-radius:5px;padding:7px 9px;margin-top:6px;">🔄 ' + escHtml(qcAiPrevSummary(r)) + '</div>' : '')
      + (r.aiPrev && qcRebatchLevel() === 'badge' ? '<div style="font-size:12px;color:#475569;background:#f8fafc;border:1px solid #e2e8f0;border-radius:5px;padding:6px 9px;margin-top:6px;">该单已被重新判定，此处显示的是最新结果。</div>' : '')
      + '<div style="font-size:12px;color:var(--gray-500);margin-top:6px;">' + (r.aiPending ? '尚未执行大模型质检；管理员在「质检标准」页点「AI 全量重判」后定型。' : '本单分数由智谱 GLM 盲审判定，已写云端定型，其他设备打开一致。') + '</div></div>';
  }
  // 【R32】详情底部：单条 AI 模型重跑（仅未定型单；已定型单永久锁定，不显示入口）
  if (typeof isAdminMode === 'function' && isAdminMode() && !r.aiFinalized) {
    html += '<div class="detail-section" id="qcAiRerunBox"><h4>AI 模型重跑</h4>'
      + '<div style="font-size:12px;color:var(--gray-600);line-height:1.7;margin-bottom:8px;">对<b>当前这一单</b>单独跑一次 AI 主判分（与「质检标准 → AI 主判分」同一套判定依据：实时链接知识库＋质检标准）。判定后立即定型并同步云端；已定型单不可再跑。</div>'
      + '<button class="btn btn-primary btn-sm" id="qcAiRerunBtn" onclick="qcAiRerunOne(' + index + ')">🤖 AI 模型重跑（仅本单）</button>'
      + (r.aiPending ? ' <button class="btn btn-outline btn-sm" onclick="qcDoubaoOpen(' + index + ')" title="免费模型判分失败时用">🟡 豆包兜底</button>' : '')
      + ' <span id="qcAiRerunStatus" style="font-size:12px;color:var(--gray-500);"></span></div>';
  }
  document.getElementById('recordModalBody').innerHTML = html;
  document.getElementById('recordModal').classList.add('show');
}

// ============================================================
// 【20261127】详情页内申诉：展开填写理由 + 附件，形成申请记录；同意/拒绝仅管理员可用。
// 【20261127】申诉面板只保留申请入口（理由/模块/附件/审核），不再重复展示质检结果表格与综合结论。
// ============================================================
function qcDetailAppealToggle(index) {
  var panel = document.getElementById('detailAppealPanel');
  if (!panel) return;
  if (panel.style.display === 'block') { panel.style.display = 'none'; return; }
  panel.style.display = 'block';
  qcDetailAppealRender(index);
}
function qcDetailOpenAppealAttachment(index, attachmentIndex) {
  var r = results[index];
  var a = r && r.appeal && r.appeal.attachments ? r.appeal.attachments[attachmentIndex] : null;
  if (!a || !a.path) { showToast('附件地址不可用', 'error'); return; }
  openAppealAttachment(a.path, a.name);
}
function qcDetailAppealRender(index) {
  var r = results[index];
  var panel = document.getElementById('detailAppealPanel');
  if (!r || !panel) return;
  normalizeResultAppeal(r);
  var a = r.appeal;
  // 【20261127】申诉面板只保留申请入口：不再重复展示质检结果表格与综合结论，避免详情页过长
  var h = '<div class="detail-section"><h4>申请记录</h4>';
  if (a.status === '无申诉') {
    h += '<div style="font-size:12px;color:#94a3b8;">暂无申请记录</div>';
  } else {
    h += '<div style="padding:10px 12px;background:#fff;border:1px solid #e2e8f0;border-radius:6px;font-size:12px;color:#334155;line-height:1.8;">'
      + '<div><b>状态：</b>' + appealStatusBadge(a.status) + '</div>'
      + '<div><b>关联质检结论：</b>' + escHtml(r.grade || '-') + ' · ' + (r.totalScore === undefined || r.totalScore === null ? '-' : r.totalScore) + ' 分</div>'
      + '<div><b>申诉理由：</b>' + escHtml(a.reason || '-') + '</div>'
      + '<div><b>提交时间：</b>' + escHtml(String(a.submittedAt || '-').replace('T', ' ').slice(0, 19)) + '</div>';
    if (a.reviewReason) h += '<div><b>审核说明：</b>' + escHtml(a.reviewReason) + '</div>';
    if (a.reviewer) h += '<div><b>审核人：</b>' + escHtml(a.reviewer) + ' · ' + escHtml(String(a.reviewedAt || '').replace('T', ' ').slice(0, 19)) + '</div>';
    var atts = a.attachments || [];
    if (atts.length) {
      h += '<div style="margin-top:5px;"><b>附件：</b>';
      for (var ai = 0; ai < atts.length; ai++) {
        h += '<button class="btn-link" style="margin-right:8px;" onclick="qcDetailOpenAppealAttachment(' + index + ',' + ai + ')">' + escHtml(atts[ai].name || ('附件' + (ai + 1))) + '</button>';
      }
      h += '</div>';
    }
    if (a.status === '待审核' && AUTH && AUTH.role === 'admin') {
      h += '<div style="margin-top:10px;display:flex;gap:8px;">'
        + '<button class="btn btn-success btn-sm" onclick="qcDetailAppealApproveAsk(' + index + ')">同意</button>'
        + '<button class="btn btn-outline btn-sm" style="color:#b91c1c;border-color:#fca5a5;" onclick="qcDetailAppealDecide(' + index + ',\'reject\')">拒绝</button></div>';
    }
    h += '</div>';
  }
  h += '</div>';
  if (a.status === '无申诉') {
    // 【20261127】仅「不达标」模块提供申诉入口；达标/优秀/已核查模块一律不出现
    var mods = getAppealSubmitModules(r);
    var badMods = [];
    for (var bi = 0; bi < mods.length; bi++) {
      var bd = (r.details && r.details[mods[bi]]) || {};
      if (bd.grade === '不达标') badMods.push(mods[bi]);
    }
    mods = badMods;
    if (!mods.length) {
      h += '<div class="detail-section"><h4>新增申诉</h4><div style="font-size:12px;color:#94a3b8;">本单无不达标模块，不支持申诉</div></div>';
    } else {
      h += '<div class="detail-section"><h4>新增申诉</h4>'
        + '<textarea id="detailAppealReason" rows="4" placeholder="请输入申诉理由（必填）" style="width:100%;box-sizing:border-box;padding:9px 11px;border:1px solid var(--gray-300);border-radius:6px;font-size:12px;line-height:1.6;resize:vertical;"></textarea>'
        + '<div style="margin-top:10px;"><label style="font-size:12px;color:var(--gray-600);display:block;margin-bottom:6px;">申诉模块（默认勾选所有不达标模块）</label><div id="detailAppealModuleList" style="display:flex;flex-wrap:wrap;gap:8px;">';
      for (var mi = 0; mi < mods.length; mi++) {
        var md = mods[mi], det = (r.details && r.details[md]) || {}, sc = r.scores ? r.scores[md] : undefined;
        h += '<label style="font-size:12px;color:#334155;background:#f8fafc;border:1px solid #e2e8f0;border-radius:5px;padding:5px 8px;">'
          + '<input type="checkbox" name="detailAppealModules" value="' + escHtml(md) + '" checked> ' + escHtml(md)
          + ' <span style="color:#64748b;">' + (sc === undefined || sc === null || Number(sc) < 0 ? '-' : sc) + ' 分 / ' + escHtml(det.grade || '-') + '</span></label>';
      }
      h += '</div></div>'
        + '<div style="margin-top:10px;"><label style="font-size:12px;color:var(--gray-600);display:block;margin-bottom:6px;">附件（可选，最多5个，每个不超过10MB）</label>'
        + '<input type="file" id="detailAppealFiles" accept="image/png,image/jpeg,image/gif,image/webp,application/pdf" multiple></div>'
        + '<div style="margin-top:12px;"><button class="btn btn-primary btn-sm" id="detailAppealSubmitBtn" onclick="qcDetailAppealSubmit(' + index + ')">提交申诉</button></div></div>';
    }
  }
  panel.innerHTML = h;
}
function qcDetailAppealSubmit(index) {
  var r = results[index];
  if (!r) return;
  normalizeResultAppeal(r);
  if (r.appeal.status !== '无申诉') { showToast('该质检已提交过申诉，不能重复提交', 'error'); return; }
  var reasonEl = document.getElementById('detailAppealReason');
  var reason = String((reasonEl && reasonEl.value) || '').trim();
  if (!reason) { showToast('请填写申诉理由', 'error'); return; }
  var mods = getCheckedValues('detailAppealModuleList', 'detailAppealModules');
  if (!mods.length) { showToast('请至少选择一个申诉模块', 'error'); return; }
  var filesEl = document.getElementById('detailAppealFiles');
  var files = filesEl ? filesEl.files : [];
  var btn = document.getElementById('detailAppealSubmitBtn');
  if (btn) btn.disabled = true;
  uploadAppealFiles(index, files).then(function(newFiles) {
    r.appeal.status = '待审核';
    r.appeal.reason = reason;
    r.appeal.submittedAt = new Date().toISOString();
    r.appeal.reviewer = ''; r.appeal.reviewReason = ''; r.appeal.reviewedAt = '';
    r.appeal.modules = mods;
    r.appeal.moduleDecisions = {}; r.appeal.moduleReviewReasons = {}; r.appeal.moduleScores = {};
    r.appeal.attachments = (r.appeal.attachments || []).concat(newFiles);
    renderDetailTable();
    saveDataToUrl();
    try { qcAuditAppend(r, 'submit'); } catch (e) {}
    return cloudSaveState();
  }).then(function() {
    showToast('申诉已提交，状态为待审核', 'success');
    qcDetailAppealRender(index);
  }).catch(function(err) {
    showToast((err && err.message) || '申诉提交失败，请重试', 'error');
  }).finally(function() { if (btn) btn.disabled = false; });
}
// 【20261127】同意前弹窗确认：要改为达标的模块 + 是否同步到质检知识库
function qcDetailAppealApproveAsk(index) {
  if (!AUTH || AUTH.role !== 'admin') { showToast('只有管理员可以同意或拒绝申诉', 'error'); return; }
  var r = results[index];
  if (!r) return;
  normalizeResultAppeal(r);
  if (r.appeal.status !== '待审核') { showToast('只有「待审核」状态可以处理', 'error'); return; }
  var mods = (r.appeal.modules && r.appeal.modules.length) ? r.appeal.modules : getAppealModules(r);
  var dlg = document.getElementById('qcAppealApproveDialog');
  if (!dlg) {
    dlg = document.createElement('div');
    dlg.id = 'qcAppealApproveDialog';
    dlg.style.cssText = 'display:none;position:fixed;inset:0;z-index:1500;background:rgba(0,0,0,.35);align-items:center;justify-content:center;';
    dlg.innerHTML = '<div style="background:#fff;border-radius:10px;padding:20px 22px;width:420px;max-width:92vw;box-shadow:0 16px 48px rgba(0,0,0,.25);font-size:13px;color:#334155;">'
      + '<div style="font-size:15px;font-weight:700;color:#1e293b;margin-bottom:10px;">同意申诉</div>'
      + '<div id="qcAppealApproveInfo" style="line-height:1.8;margin-bottom:12px;"></div>'
      + '<label style="display:flex;align-items:center;gap:7px;margin-bottom:16px;cursor:pointer;"><input type="checkbox" id="qcAppealSyncKb" checked> 同时同步到质检知识库</label>'
      + '<div style="display:flex;justify-content:flex-end;gap:8px;">'
      + '<button class="btn btn-outline btn-sm" onclick="document.getElementById(\'qcAppealApproveDialog\').style.display=\'none\'">取消</button>'
      + '<button class="btn btn-success btn-sm" id="qcAppealApproveOk">确认同意</button></div></div>';
    document.body.appendChild(dlg);
  }
  document.getElementById('qcAppealApproveInfo').innerHTML = '确认后以下模块的判定将改为「达标」：<b>' + escHtml(mods.join('、')) + '</b>，总分会同步重算。';
  var ok = document.getElementById('qcAppealApproveOk');
  ok.onclick = function() {
    var syncKb = !!(document.getElementById('qcAppealSyncKb') && document.getElementById('qcAppealSyncKb').checked);
    dlg.style.display = 'none';
    qcDetailAppealDecide(index, 'approve', syncKb);
  };
  dlg.style.display = 'flex';
}
function qcDetailAppealDecide(index, action, syncKb) {
  if (!AUTH || AUTH.role !== 'admin') { showToast('只有管理员可以同意或拒绝申诉', 'error'); return; }
  var r = results[index];
  if (!r) return;
  normalizeResultAppeal(r);
  if (r.appeal.status !== '待审核') { showToast('只有「待审核」状态可以处理', 'error'); return; }
  var beforeTotal = Number(r.totalScore);
  if (isNaN(beforeTotal)) beforeTotal = 0;
  var reason = action === 'approve' ? '管理员同意申诉' : '管理员拒绝申诉';
  var rv = (AUTH && AUTH.name) ? (AUTH.name + '（管理员）') : '管理员';
  r.appeal.reviewer = rv;
  r.appeal.reviewedAt = new Date().toISOString();
  r.appeal.reviewReason = reason;
  r.appeal.modules = r.appeal.modules.length ? r.appeal.modules : getAppealModules(r);
  for (var i = 0; i < r.appeal.modules.length; i++) {
    var dim = r.appeal.modules[i];
    r.appeal.moduleDecisions[dim] = action === 'approve' ? '通过' : '被拒';
    r.appeal.moduleReviewReasons[dim] = reason;
  }
  updateAppealStatusFromModules(r);
  if (action === 'approve') { var _approved = applyAppealApprovedGrade(r); qcClearAiConclusionForAppeal(r, _approved || getAppealApprovedModules(r)); }
  // 【20261202f】状态按审核动作判定，不再用分数变化推测：二次审核分数已在 normalizeResultAppeal 里归一，
  // beforeTotal 已是改后分数，「>」必然不成立，会把「同意」误判为「申诉被拒」。
  // 拒绝不改分：decisions 全为「被拒」时 applyAppealApprovedGrade 不改任何维度分数。
  r.appeal.status = (action === 'approve') ? '申诉通过' : '申诉被拒';
  // 【20261127】弹窗勾选「同步到质检知识库」时才沉淀案例，且仅在申诉通过后写入
  if (action === 'approve' && syncKb && (r.appeal.status === '申诉通过' || r.appeal.status === '部分通过')) {
    try { addAppealReferenceKnowledge(r); } catch (e) {}
  }
  renderDetailTable();
  try { if (typeof qcSyncDashboard === 'function') qcSyncDashboard(); else renderDashboard(); } catch (e) { try { renderDashboard(); } catch (e2) {} }
  saveDataToUrl();
  try { qcAuditAppend(r, action); } catch (e) {}
  return (typeof zcImmediateCloudSave === 'function' ? zcImmediateCloudSave() : cloudSaveState()).then(function() {
    showToast(action === 'approve' ? ('已同意申诉：总分 ' + beforeTotal + ' → ' + r.totalScore + '（' + r.grade + '）') : '已拒绝申诉，原质检结果保持不变', 'success');
    qcDetailAppealRender(index);
  }).catch(function(err) {
    showToast((err && err.message) || '申诉处理失败，请重试', 'error');
  });
}

// ============================================================
// 【20261126·R20】AI 主判分模式：大模型判分直接覆盖规则判分
//   - 默认开启：新明细不再跑规则引擎，改为调用智谱 GLM 盲审判分
//   - 判一次即定型(aiFinalized)写云端，其他设备只读、不重判
//   - 未判/失败标记「待AI判分」，复用「无法质检」剔除路径，绝不出现规则分
//   - 管理员可在质检标准页切回规则引擎(兜底)
// ============================================================
var QC_AI_PRIMARY_KEY = 'qc_ai_primary_mode_v1';
function qcAiPrimaryEnabled() {
  try { var v = localStorage.getItem(QC_AI_PRIMARY_KEY); return v === null ? true : v === '1'; } catch (e) { return true; }
}
function qcAiPrimarySet(on) {
  try { localStorage.setItem(QC_AI_PRIMARY_KEY, on ? '1' : '0'); } catch (e) {}
}
// 页面加载后同步 AI 主判分开关 UI（幂等）
document.addEventListener('DOMContentLoaded', function() { try { var chk = document.getElementById('qcAiPrimaryChk'); if (chk) chk.checked = qcAiPrimaryEnabled(); } catch (e) {} });
var QC_AI_PENDING_GRADE = '待AI判分';
// 待判分占位：复用「无法质检」的剔除语义（totalScore=-1），统计/看板自动剔除
function qcAiPendingResult(item) {
  var scores = {};
  for (var d = 0; d < DIM_NAMES.length; d++) scores[DIM_NAMES[d]] = -1;
  return { account: item.account, agent: item.agent, order: item.order, date: item.date || getCurrentDate(),
    reply: item.reply || '', customer: item.customer || '', scores: scores, totalScore: -1,
    grade: QC_AI_PENDING_GRADE, issues: ['待 AI 判分：尚未执行大模型质检，管理员执行「AI 全量重判」后定型'], details: {},
    aiPending: true,
    // 【20261130ar】考核判定 _part 必须随待判分对象一起保留。云端瘦身 state 无回邮正文，
    // 若这里丢掉 _part，别人打开时 isAssessedResult 会把整批判成非考核→明细只剩部分条（实测 201/510）。
    _part: item && item._part ? item._part : null };
}
// ============================================================
// 【20261125g】AI 辅助复核（智谱 GLM-4-Flash，经 qcproxy 转发）
//   - 仅作独立复核建议展示；不写回 results、不改评分/规则/QC_LOGIC_VERSION
//   - API Key 存管理员本机 localStorage，不上传云端、不写日志
// ============================================================
var QC_AI_KEY_STORAGE = 'qc_ai_zhipu_key_v1';
var QC_AI_MODEL = 'glm-4-flash';
var _qcAiIndex = -1;

function qcAiLoadKey(pid) {
  pid = pid || qcAiProvider().id;
  try {
    var k = localStorage.getItem(qcAiKeyStoreName(pid));
    if (k) return k;
    if (pid === 'zhipu') { var old = localStorage.getItem(QC_AI_KEY_STORAGE); if (old) return old; }
    return '';
  } catch (e) { return ''; }
}
function qcAiGetProxyUrl() {
  try { return (window.CLOUDBASE_CONFIG && window.CLOUDBASE_CONFIG.proxyUrl) || ''; } catch (e) { return ''; }
}

// ===== 【R34】AI 供应商注册表：浏览器可直连（CORS 放行），无需云函数 =====
// 背景：CloudBase 体验版额度用尽后云函数被停用（InsufficientBalance），qcproxy 转发全挂。
// 现支持管理员在前端选供应商 + 填 Key，浏览器直连其 OpenAI 兼容接口。
// 已实测 CORS 放行的：SiliconFlow(*) / 阿里 DashScope(*) / OpenRouter(*) / Moonshot / DeepSeek。
var QC_AI_PROVIDERS = {
  zhipu: {
    label: '智谱 GLM（原默认）',
    url: 'https://open.bigmodel.cn/api/paas/v4/chat/completions',
    model: 'glm-4-flash',
    direct: false,
    keyUrl: 'https://open.bigmodel.cn/usercenter/apikeys',
    note: '智谱不支持浏览器直连（CORS 预检被拦），必须走云函数；云函数停用时不可用'
  },
  siliconflow: {
    label: 'SiliconFlow 硅基流动（免费额度·推荐）',
    url: 'https://api.siliconflow.cn/v1/chat/completions',
    model: 'Qwen/Qwen2.5-7B-Instruct',
    modelCandidates: ['Qwen/Qwen2.5-7B-Instruct', 'THUDM/glm-4-9b-chat', 'Qwen/Qwen2.5-14B-Instruct'],
    direct: true,
    keyUrl: 'https://cloud.siliconflow.cn/account/ak',
    note: '注册送免费额度；Qwen2.5-7B-Instruct / GLM-4-9B 等免费模型可长期用；浏览器可直连'
  },
  dashscope: {
    label: '阿里百炼 DashScope（免费额度）',
    url: 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions',
    model: 'qwen-plus',
    modelCandidates: ['qwen-plus', 'qwen-turbo', 'qwen-max'],
    direct: true,
    keyUrl: 'https://bailian.console.aliyun.com/',
    note: '新用户各模型有免费 Token 额度（百万级）；qwen-plus / qwen-turbo 可用；浏览器可直连'
  },
  deepseek: {
    label: 'DeepSeek（便宜·无免费额度）',
    url: 'https://api.deepseek.com/chat/completions',
    model: 'deepseek-chat',
    direct: true,
    keyUrl: 'https://platform.deepseek.com/api_keys',
    note: '无免费额度但极便宜：判 1000 条约 1~2 元；浏览器可直连'
  },
  openrouter: {
    label: 'OpenRouter（含 :free 免费模型）',
    url: 'https://openrouter.ai/api/v1/chat/completions',
    model: 'google/gemma-4-31b-it:free',
    // 【R35】免费模型会随时增删（实测 llama-3.3-70b-instruct:free 已被下架），按优先级依次兜底
    modelCandidates: [
      'google/gemma-4-31b-it:free',
      'baidu/ernie-5.5-flash-preview:free',
      'inclusionai/ling-3.2-flash:free',
      'nvidia/nemotron-3.5-lightning:free'
    ],
    direct: true,
    keyUrl: 'https://openrouter.ai/keys',
    note: '模型名带 :free 后缀的完全免费（有速率限制）；浏览器可直连'
  },
  moonshot: {
    label: 'Moonshot Kimi（有免费额度）',
    url: 'https://api.moonshot.cn/v1/chat/completions',
    model: 'moonshot-v1-8k',
    direct: true,
    keyUrl: 'https://platform.moonshot.cn/console/api-keys',
    note: '新用户送额度；浏览器可直连'
  },
  // 【20261201】公司接口（DeepSeek Flash）：网关不带 API Key，靠 system/scene/username/deptPath 鉴权计费。
  // URL 与四个字段由管理员在界面填写、只存本机浏览器；请求体按公司网关格式组装，出参仍是标准
  // choices[0].message.content，判分 prompt / 解析 / 写入 / 等级口径全部沿用原逻辑。
  company: {
    label: '公司接口（DeepSeek Flash）',
    url: '',
    model: 'deepseek-v4-flash-0731',
    direct: true,
    noKey: true,
    keyUrl: '',
    note: '公司网关：无需 API Key，在下方填接口 URL 与 system / scene / username / deptPath；判分规则与其余服务商完全一致'
  },
  // 【20261130ak】自定义模型：任意 OpenAI 兼容 chat/completions 接口。
  // 只加一个可填 URL / 模型名的选项，判分 prompt、解析、写入、等级口径全部沿用原逻辑。
  custom: {
    label: '自定义模型（填 URL + 模型名）',
    url: '',
    model: '',
    direct: true,
    keyUrl: '',
    note: '任意 OpenAI 兼容 chat/completions 接口：填 URL 与模型名，API Key 沿用下方输入框（只存本机浏览器）'
  }
};
var QC_AI_PROVIDER_KEY = 'qc_ai_provider_v1';
var QC_AI_CUSTOM_URL_KEY = 'qc_ai_custom_url_v1';
var QC_AI_CUSTOM_MODEL_KEY = 'qc_ai_custom_model_v1';
function qcAiCustomUrl() { try { return String(localStorage.getItem(QC_AI_CUSTOM_URL_KEY) || '').trim(); } catch (e) { return ''; } }
function qcAiCustomModel() { try { return String(localStorage.getItem(QC_AI_CUSTOM_MODEL_KEY) || '').trim(); } catch (e) { return ''; } }
function qcAiSaveCustomInputs(url, model) {
  try {
    localStorage.setItem(QC_AI_CUSTOM_URL_KEY, String(url || '').trim());
    localStorage.setItem(QC_AI_CUSTOM_MODEL_KEY, String(model || '').trim());
  } catch (e) {}
  QC_AI_MODEL = qcAiCustomModel();
}
// ===== 【20261201】公司接口：URL + system/scene/username/deptPath 本机存储（不上传云端） =====
// 注意：公司给的 linkfox / product-title / test_user / /电商/测试部 只是「格式示范」，不是可用真实值。
// 真实值须由公司 IT 分配：system/scene 问 IT，username/deptPath 填调用者本人的账号与部门路径。
// 因此这里不预填任何值，只把示范放在输入框 placeholder 里供格式参考。
var QC_AI_COMPANY_URL_KEY = 'qc_ai_company_url_v1';
var QC_AI_COMPANY_FIELD_KEYS = {
  system: 'qc_ai_company_system_v1',
  scene: 'qc_ai_company_scene_v1',
  username: 'qc_ai_company_username_v1',
  deptPath: 'qc_ai_company_deptpath_v1'
};
var QC_AI_COMPANY_DEFAULTS = { system: '', scene: '', username: '', deptPath: '' };
function qcAiCompanyUrl() { try { return String(localStorage.getItem(QC_AI_COMPANY_URL_KEY) || '').trim(); } catch (e) { return ''; } }
function qcAiCompanyField(name) {
  var k = QC_AI_COMPANY_FIELD_KEYS[name];
  if (!k) return '';
  try { var v = localStorage.getItem(k); return v === null ? (QC_AI_COMPANY_DEFAULTS[name] || '') : String(v); } catch (e) { return QC_AI_COMPANY_DEFAULTS[name] || ''; }
}
function qcAiSaveCompanyInputs(url, fields) {
  try {
    localStorage.setItem(QC_AI_COMPANY_URL_KEY, String(url || '').trim());
    for (var n in QC_AI_COMPANY_FIELD_KEYS) {
      if (!Object.prototype.hasOwnProperty.call(QC_AI_COMPANY_FIELD_KEYS, n)) continue;
      var v = (fields && fields[n] != null) ? String(fields[n]) : QC_AI_COMPANY_DEFAULTS[n];
      localStorage.setItem(QC_AI_COMPANY_FIELD_KEYS[n], String(v).trim());
    }
  } catch (e) {}
}
function qcAiProvider() {
  var id = 'zhipu';
  try { id = localStorage.getItem(QC_AI_PROVIDER_KEY) || 'zhipu'; } catch (e) {}
  if (!QC_AI_PROVIDERS[id]) id = 'zhipu';
  var p = QC_AI_PROVIDERS[id];
  if (id === 'custom') {
    // 自定义供应商的 URL / 模型名从本机读取，不写死在注册表里
    p = {
      label: '自定义模型（填 URL + 模型名）',
      url: qcAiCustomUrl(), model: qcAiCustomModel(), direct: true,
      keyUrl: '', note: '任意 OpenAI 兼容 chat/completions 接口：填 URL 与模型名，API Key 沿用下方输入框（只存本机浏览器）'
    };
  }
  if (id === 'company') {
    // 【20261201】公司接口 URL 从本机读取；四个鉴权字段单独存，不写死在注册表里
    p = {
      label: '公司接口（DeepSeek Flash）',
      url: qcAiCompanyUrl(), model: 'deepseek-v4-flash-0731', direct: true, noKey: true,
      keyUrl: '', note: '公司网关：无需 API Key，在下方填接口 URL 与 system / scene / username / deptPath；判分规则与其余服务商完全一致'
    };
  }
  return {
    id: id, label: p.label, url: p.url, model: p.model, direct: !!p.direct, noKey: !!p.noKey,
    keyUrl: p.keyUrl || '', note: p.note || '',
    // 【R35】候选模型（首个为主模型），主模型下架/限流时自动换下一个
    candidates: (p.modelCandidates && p.modelCandidates.length) ? p.modelCandidates.slice() : [p.model]
  };
}
function qcAiSetProvider(id) {
  if (!QC_AI_PROVIDERS[id]) return;
  try { localStorage.setItem(QC_AI_PROVIDER_KEY, id); } catch (e) {}
  QC_AI_MODEL = (id === 'custom') ? qcAiCustomModel() : QC_AI_PROVIDERS[id].model;
}
function qcAiKeyStoreName(pid) { return 'qc_ai_key_' + (pid || qcAiProvider().id) + '_v1'; }
function qcAiSaveKey(key, pid) {
  try { localStorage.setItem(qcAiKeyStoreName(pid || qcAiProvider().id), String(key || '')); } catch (e) {}
}
// 统一调用：供应商支持直连则浏览器直连，否则经云函数代理
function qcAiCallModelOne(pid, key, messages, model) {
  pid = pid || qcAiProvider().id;
  var prov = QC_AI_PROVIDERS[pid] || QC_AI_PROVIDERS.zhipu;
  // 【20261201】公司接口 URL 与 custom 一样从本机读取，注册表里只留占位空串
  var endpoint = (pid === 'custom') ? qcAiCustomUrl() : ((pid === 'company') ? qcAiCompanyUrl() : prov.url);
  var useModel = String(model || prov.model || QC_AI_MODEL || 'glm-4-flash');
  // 【20261130ak】自定义模型必须填 URL 与模型名，否则不发起请求，避免误用默认模型
  if (pid === 'custom' && !endpoint) return Promise.reject(new Error('请先填写自定义模型的接口 URL'));
  if (pid === 'custom' && !String(model || '').trim()) return Promise.reject(new Error('请先填写自定义模型的模型名'));
  var proxy = qcAiGetProxyUrl();
  if (prov.direct) {
    // 【20261201】公司接口：请求体按网关格式组装（system/scene/username/deptPath + messages），
    // 不发 Authorization；出参仍是标准 choices[0].message.content。
    // 【20261202】关键修复：Content-Type 用 text/plain 而非 application/json。
    // 原因：application/json 属「非简单请求」，浏览器会先自动发 OPTIONS 预检；公司网关不响应预检，
    //       真请求被浏览器掐掉，表现为 Failed to fetch。text/plain 属「简单请求」，浏览器不预检、
    //       直接发 POST，与 curl/APIPOST 行为一致。请求体仍是 JSON 字符串，网关按 body 解析即可。
    //       参数 temperature / enable_thinking 对齐公司给的 curl 示例。
    var isCompany = (pid === 'company');
    var fetchHeaders = isCompany
      ? { 'Content-Type': 'text/plain;charset=UTF-8' }
      : { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + key };
    var fetchBody = isCompany
      ? JSON.stringify({
          system: qcAiCompanyField('system'),
          scene: qcAiCompanyField('scene'),
          username: qcAiCompanyField('username'),
          deptPath: qcAiCompanyField('deptPath'),
          messages: messages,
          temperature: 0.7,
          enable_thinking: false
        })
      : JSON.stringify({ model: useModel, messages: messages, stream: false, temperature: 0.2, max_tokens: 3600 });
    if (isCompany && !endpoint) return Promise.reject(new Error('请先填写公司接口 URL（在「公司接口」配置行里）'));
    return fetch(endpoint, {
      method: 'POST',
      headers: fetchHeaders,
      body: fetchBody
    }).then(function (resp) {
      return resp.text().then(function (txt) {
        var j = {};
        try { j = JSON.parse(txt); } catch (e) { throw new Error('AI 返回非 JSON：' + txt.slice(0, 160)); }
        if (!resp.ok || (j.error && !j.choices)) {
          var em = '';
          try { em = (j.error && (j.error.message || j.error.code)) || j.message || ''; } catch (e2) {}
          if (resp.status === 401 || /invalid.*key|unauthorized|api.?key/i.test(String(em))) throw new Error('API Key 无效或已过期（401），请重新填写');
          if (resp.status === 429 || /rate.?limit|quota|exceed|余额|额度/i.test(String(em))) throw new Error('该模型额度/速率受限（429）：' + (em || '请换模型或稍后重试'));
          throw new Error('AI 接口 HTTP ' + resp.status + '：' + (em || txt.slice(0, 160)));
        }
        var c = (j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) || '';
        return String(c).trim();
      });
    });
  }
  if (!proxy) return Promise.reject(new Error('当前供应商（' + prov.label + '）不支持浏览器直连，且云端代理未配置'));
  return fetch(proxy, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'ai', apiKey: key, model: useModel, messages: messages })
  }).then(function (resp) {
    return resp.text().then(function (txt) {
      var j = {};
      try { j = JSON.parse(txt); } catch (e) { j = {}; }
      if (!resp.ok || j.error) {
        var _raw = String(j.error || j.message || (j.code ? (j.code + ' ' + (j.message || '')) : '') || txt || '').trim();
        if (/InsufficientBalance|FUNCTIONS_INVOCATION_FAILED|Function is Unavailable|resource[\s_]?exhausted/i.test(_raw)) {
          throw new Error('云端资源额度已用尽，云函数被平台停用（InsufficientBalance）——请改用「直连」供应商（SiliconFlow / 阿里百炼 / OpenRouter 有免费额度），或到腾讯云开发控制台续费。');
        }
        if (/\b401\b|invalid.*(?:api|key)|unauthorized/i.test(_raw + ' ' + resp.status)) throw new Error('API Key 无效或已过期（401），请重新填写 Key');
        throw new Error(_raw || ('HTTP ' + resp.status));
      }
      return String(j.content || '').trim();
    });
  });
}


// 【R35】候选模型自动兜底：主模型不可用（下架/限流/不支持）时依次换下一个。
// 免费模型会轮换，写死一个必然某天全挂——这是必需的自愈能力。
// 用户显式传了 model 就只试它（不擅自替换）。
function qcAiCallModel(pid, key, messages, model) {
  var prov = qcAiProvider();
  var given = String(model || '').trim();
  var list = given ? [given] : prov.candidates.slice();
  var idx = 0, lastErr = null;
  function tryNext() {
    if (idx >= list.length) {
      return Promise.reject(lastErr || new Error('所有候选模型均不可用，请到服务商控制台确认模型名'));
    }
    var m = list[idx++];
    return qcAiCallModelOne(pid, key, messages, m).catch(function (e) {
      lastErr = e;
      var msg = String((e && e.message) || e);
      // Key 失效 / 余额不足 / 云端停机 → 换模型也没用，直接抛
      if (/Key 无效|401|余额|欠费|billing|云端资源额度/i.test(msg)) throw e;
      // 模型不存在 / 不支持 / 限流 → 换下一个候选
      return tryNext();
    });
  }
  return tryNext();
}
// ===== 【R34】供应商选择器 UI 同步 =====
// 【20261130ak】自定义模型的 URL / 模型名输入框：仅选中 custom 时显示
// 【20261201】公司接口的 URL + 四个鉴权字段输入框：仅选中 company 时显示
function qcAiCustomRowSync() {
  var pid = qcAiProvider().id;
  var row = document.getElementById('qcAiCustomRow');
  if (row) row.style.display = (pid === 'custom') ? 'flex' : 'none';
  var u = document.getElementById('qcAiCustomUrl'); if (u && !u.value) u.value = qcAiCustomUrl();
  var m = document.getElementById('qcAiCustomModel'); if (m && !m.value) m.value = qcAiCustomModel();
  var crow = document.getElementById('qcAiCompanyRow');
  if (crow) crow.style.display = (pid === 'company') ? 'flex' : 'none';
  var cu = document.getElementById('qcAiCompanyUrl'); if (cu && !cu.value) cu.value = qcAiCompanyUrl();
  var cs = document.getElementById('qcAiCompanySystem'); if (cs && !cs.value) cs.value = qcAiCompanyField('system');
  var csc = document.getElementById('qcAiCompanyScene'); if (csc && !csc.value) csc.value = qcAiCompanyField('scene');
  var cun = document.getElementById('qcAiCompanyUsername'); if (cun && !cun.value) cun.value = qcAiCompanyField('username');
  var cd = document.getElementById('qcAiCompanyDeptPath'); if (cd && !cd.value) cd.value = qcAiCompanyField('deptPath');
}
function qcAiSaveCompanyFromUI() {
  qcAiSaveCompanyInputs(
    (document.getElementById('qcAiCompanyUrl') || {}).value,
    {
      system: (document.getElementById('qcAiCompanySystem') || {}).value,
      scene: (document.getElementById('qcAiCompanyScene') || {}).value,
      username: (document.getElementById('qcAiCompanyUsername') || {}).value,
      deptPath: (document.getElementById('qcAiCompanyDeptPath') || {}).value
    }
  );
  try { showToast('公司接口配置已保存（只存本机浏览器）', 'success'); } catch (e) {}
}
function qcAiProviderInit() {
  var sel = document.getElementById('qcAiProviderSel');
  if (!sel) return;
  var cur = qcAiProvider();
  if (!sel.options || sel.options.length === 0) {
    var html = '';
    for (var id in QC_AI_PROVIDERS) {
      if (!Object.prototype.hasOwnProperty.call(QC_AI_PROVIDERS, id)) continue;
      var p = QC_AI_PROVIDERS[id];
      html += '<option value="' + id + '">' + escHtml(p.label) + (p.direct ? '' : '（需代理）') + '</option>';
    }
    sel.innerHTML = html;
  }
  sel.value = cur.id;
  var note = document.getElementById('qcAiProviderNote');
  if (note) note.textContent = cur.note || '';
  var link = document.getElementById('qcAiProviderKeyLink');
  if (link) { if (cur.keyUrl) { link.href = cur.keyUrl; link.style.display = ''; } else { link.style.display = 'none'; } }
  var keyInput = document.getElementById('qcAiBulkKey');
  if (keyInput && !keyInput.value) keyInput.value = qcAiLoadKey(cur.id);
  qcAiCustomRowSync();
}
function qcAiProviderChanged() {
  var sel = document.getElementById('qcAiProviderSel');
  var id = String((sel && sel.value) || 'zhipu');
  // 【20261130ak】切到自定义前先把当前填写的 URL / 模型名存下来
  if (id === 'custom') {
    var cu = document.getElementById('qcAiCustomUrl');
    var cm = document.getElementById('qcAiCustomModel');
    qcAiSaveCustomInputs(cu ? cu.value : '', cm ? cm.value : '');
  }
  // 【20261201】切走公司接口前先把 URL 与四个鉴权字段存下来
  if (qcAiProvider().id === 'company' && id !== 'company') qcAiSaveCompanyFromUI();
  qcAiSetProvider(id);
  var cur = qcAiProvider();
  var note = document.getElementById('qcAiProviderNote');
  if (note) note.textContent = cur.note || '';
  var link = document.getElementById('qcAiProviderKeyLink');
  if (link) { if (cur.keyUrl) { link.href = cur.keyUrl; link.style.display = ''; } else { link.style.display = 'none'; } }
  var keyInput = document.getElementById('qcAiBulkKey');
  if (keyInput) keyInput.value = qcAiLoadKey(id);
  qcAiCustomRowSync();
  try { showToast('已切换到：' + cur.label + '（模型 ' + (cur.model || '未填模型名') + '）', 'success'); } catch (e) {}
}
// ===== R23: 优秀排除条件本地硬校验（不依赖 AI 是否遵守 prompt）=====
// 命中任一 → 总等级不得优秀（最高达标）+ 各维度分数压到「达标」档，其余分数保留；红线/整单0分不动。
var EXC_REFUND_PLAN = /退款方案|提供退款|提出退款|给予退款|办理退款|安排退款|提供全额退款|全额退款|部分退款|(?:offer|provide|propose|arrange|issue|give)[^。；;.!?\n]{0,24}refund|refund\s+(?:plan|option|scheme)|rimbors\w*|erstattung|r[ée]mbours\w*|reembolso|devoluci[óo]n/i;
// 甲：订单已成功办理全额退款（显式全额表述，或客服已执行退款且属退货/拦截/取消场景）
// 乙：顾客来信后，人工（非机器人）第一封去信在未核实原因前直接给出退款方案
function qcAiExcellentExclude(rawItem) {
  var reply = String((rawItem && rawItem.reply) || '');
  var reasons = [];
  if (!reply) return reasons;
  try {
    // 甲：已成功办理全额退款
    var fHit = excClauseHit(reply, EXC_FULL_REFUND, null);
    if (fHit) reasons.push('甲·订单已成功办理全额退款（会话中「' + fHit + '」）');
    else {
      var rHit = excClauseHit(reply, EXC_REFUND_EXEC, EXC_REFUND_NEG);
      if (rHit && EXC_REFUND_CTX.test(reply)) reasons.push('甲·客服已执行退款且属退货/拦截/取消场景（按全额退款计，「' + rHit + '」）');
    }
    // 乙：顾客来信后人工第一封即提供退款方案（继续只识别人工首封，robot 不算人工）
    var clean = qcReplyWithoutRobot(reply);
    var msgs = splitReplyEmails(clean, true);
    var custSeen = false, firstAgentBody = '';
    for (var i = 0; i < msgs.length; i++) {
      var m = msgs[i];
      if (m.role === '客户来信') { custSeen = true; continue; }
      if (m.role === '客服回邮' && custSeen && m.body) { firstAgentBody = m.body; break; }
    }
    if (!custSeen && msgs.length && msgs[0].role === '客服回邮') firstAgentBody = msgs[0].body;
    if (firstAgentBody) {
      var pHit = excClauseHit(firstAgentBody, EXC_REFUND_PLAN, EXC_REFUND_NEG);
      if (pHit) reasons.push('乙·顾客来信后人工第一封即提供退款方案（「' + pHit + '」）');
    }
  } catch (e) {}
  return reasons;
}
// 把某维度分数压到「达标」档（命中优秀排除时用）；无达标档定义则保持原分
function qcAiCapToPass(dim, score) {
  var entries = qcAiLevelMap()[dim] || [];
  var cap = null;
  for (var i = 0; i < entries.length; i++) if (entries[i].grade === '达标') { cap = entries[i].score; break; }
  if (cap == null || typeof score !== 'number' || score <= cap) return score;
  return cap;
}
// 【R24·需求1】AI 主判分前：本地确定性平台禁忌红线检测（红线规则 + 平台禁忌敏感词库）
// 命中即整单0分，不调用 AI（省免费额度、确定性、不依赖模型是否遵守 prompt）。
// 检测文本与规则引擎 inspectOne 完全一致：客服回邮（含 robot）+ amazon 兜底。
// 【R29】红线检测专用：剔除「客户来信（拉取时间）」段与亚马逊官方系统信模板段，
// 只保留客服 [发送成功/失败/已撤回] 的回邮，避免把亚马逊模板信里的 remove feedback /
// sellercentral 帮助链接误判成客服的平台禁忌红线。仅对无「收起」会话结构的单块回邮生效；
// 有「收起」结构时 extractAgentReplies 已能正确按块排除，不重复处理。
function qcRedlineStripCustomer(text) {
  var src = String(text || '');
  if (!src || src === '无联客记录') return src;
  if (src.indexOf('收起') >= 0) return src; // 有会话结构：交给 extractAgentReplies 按块处理
  // 剔除「（拉取时间…）」开头的客户来信段（含其后附带的亚马逊系统信模板），
  // 保留到下一个「日期+[发送状态]」或「日期+（拉取时间」或结尾；前导客户描述一并去掉。
  var custRe = /（拉取时间[^）]*）[\s\S]*?(?=\d{4}-\d{2}-\d{2}[ T]\d{1,2}:\d{2}:\d{2}(?:\[(?:发送成功|发送失败|已撤回)\]|（拉取时间)|$)/g;
  var cleaned = src.replace(custRe, ' ');
  // 兜底：若清洗后仍残留亚马逊系统信强特征句，整段按其边界再剔除一次（多语种模板）。
  var amzRe = /(?:Dear Amazon Seller[^]{0,80}Customer Service team|Thank you for contacting us regarding your feedback|Remove Marketplace Seller Feedback|we can only remove feedback|how Amazon will handle seller feedback)[\s\S]*?(?=\d{4}-\d{2}-\d{2}[ T]\d{1,2}:\d{2}:\d{2}|$)/gi;
  cleaned = cleaned.replace(amzRe, ' ');
  return cleaned.trim() || src; // 清洗后为空则保留原文，避免漏判
}
// ===== 【R30】平台禁忌可解释化 + 回邮数据单封定位 =====
// 红线命中项 → 人话解释（为什么这算平台禁忌），并把命中的原句摘出来
var QC_REDLINE_RULES = [
  { k: /邮箱地址/, name: '站外邮箱联系', why: '把沟通引导到平台外的邮箱，平台禁止', probe: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/ },
  { k: /paypal/i, name: '站外收款方式（PayPal）', why: '诱导买家使用站外支付渠道，平台禁止', probe: /\bpaypal\b/i },
  { k: /ebay/i, name: '第三方平台（eBay）', why: '把交易或沟通引流到其他平台，平台禁止', probe: /\bebay\b/i },
  { k: /alibaba/i, name: '第三方平台（Alibaba）', why: '把交易或沟通引流到其他平台，平台禁止', probe: /\balibaba\b/i },
  { k: /aliexpress/i, name: '第三方平台（AliExpress）', why: '把交易或沟通引流到其他平台，平台禁止', probe: /\baliexpress\b/i },
  { k: /电话/, name: '站外电话联系', why: '留下或索要电话、引导私下沟通，平台禁止', probe: /\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/ },
  { k: /社交媒体/, name: '站外社媒联系', why: '引导到 Facebook / WhatsApp 等站外社交工具，平台禁止', probe: /\bfacebook\b|\binstagram\b|\bwhatsapp\b|\bwechat\b|\btelegram\b|\btwitter\b/i },
  { k: /修改评价|利诱|威胁/, name: '评价操纵（利诱/威胁修改评价）', why: '以利益或压力影响买家评价（要求改评/删评、以退款换好评等），平台禁止', probe: /\b(?:review|feedback|rating)\b/i },
  { k: /粗暴|不礼貌/, name: '粗暴/不礼貌用语', why: '客服回邮出现侮辱性或攻击性表达，平台禁止', probe: /\bstupid\b|\bidiot\b|\bfool\b|\bdamn\b|\bshit\b|\bfuck\b/i },
  { k: /可编辑链接|链接/, name: '站外可编辑链接', why: '回邮出现非 Amazon 的可编辑链接（商品页/店铺/表单等），平台禁止把买家引到站外', probe: /https?:\/\/(?!amazon|sellercentral)[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/i },
  { k: /敏感词/, name: '平台禁忌敏感词', why: '命中的词出现在评价操纵语境（要求改评/删评/换取利益），属于平台红线', probe: /\b(?:remove|feedback|comment|review|valutazione|bewertung)\b/i }
];
// 按命中的违规项挑出用于定位的原句关键词
function qcRedlineProbes(issues) {
  var joined = (issues || []).join(' '), out = [];
  for (var i = 0; i < QC_REDLINE_RULES.length; i++) if (QC_REDLINE_RULES[i].k.test(joined)) out.push(QC_REDLINE_RULES[i].probe);
  return out;
}
// 把红线命中项翻译成「违规类型 + 为什么违规 + 命中原文」的说明行
function qcRedlineExplain(issues, text) {
  var lines = [], sents = getReasonSentences(String(text || ''));
  for (var i = 0; i < (issues || []).length; i++) {
    var iss = String(issues[i] || '').trim();
    if (!iss || iss.indexOf('命中原文') === 0) continue;
    var meta = null;
    for (var r = 0; r < QC_REDLINE_RULES.length; r++) if (QC_REDLINE_RULES[r].k.test(iss)) { meta = QC_REDLINE_RULES[r]; break; }
    var snippet = '';
    if (meta) {
      for (var s = 0; s < sents.length && !snippet; s++) {
        var sn = sents[s];
        if (isMetaLine(sn) || sn.length < 8) continue;
        meta.probe.lastIndex = 0;
        if (meta.probe.test(qcCompactSpacedLinksInText(sn))) snippet = sn.replace(/\s+/g, ' ').trim().substring(0, 150);
      }
    }
    var detail = iss.replace(/^邮件中|^回邮中/, '');
    var line = (lines.length + 1) + '. ' + (meta ? meta.name : '平台禁忌') + '：' + (meta ? meta.why : '不符合平台规则') + '（判定依据：' + detail + '）';
    if (snippet) line += ' 命中原文：「' + snippet + '」';
    lines.push(line);
  }
  return lines;
}
// 在整段回邮里定位「真正触发红线」的那一封（客服回邮优先、命中词多者优先），供标红使用
function qcLocateRedlineEmail(reply, issues) {
  var emails = splitReplyEmails(String(reply || ''), true);
  if (!emails.length) return null;
  var probes = qcRedlineProbes(issues);
  if (!probes.length) return null;
  var best = null, bestScore = 0;
  for (var e = 0; e < emails.length; e++) {
    var em = emails[e];
    if (!em.body) continue;
    var sents = getReasonSentences(em.body);
    for (var i = 0; i < sents.length; i++) {
      var s = sents[i];
      if (isMetaLine(s) || s.length < 8) continue;
      var hits = 0;
      for (var k = 0; k < probes.length; k++) { probes[k].lastIndex = 0; if (probes[k].test(qcCompactSpacedLinksInText(s))) hits++; }
      if (!hits) continue;
      var sc = hits * 10 + (em.role === '客服回邮' ? 5 : 0);
      if (sc > bestScore) { bestScore = sc; best = { email: em, sentence: s }; }
    }
  }
  if (!best) return null;
  var sent = String(best.sentence).replace(/\s+/g, ' ').trim().substring(0, 160);
  return { refText: formatEmailRef(best.email), email: best.email, sentence: sent, aiMail: { role: best.email.role, quote: sent.substring(0, 120) } };
}
// 【20261209d·重点邮件定位修正】
// 现象：详情弹窗顶部永远写「第 1 封（客服回邮…）」，红/黄高亮也永远落在第一封气泡。
// 根因：定位走 splitReplyEmails，它按「收起」切分；而线上 862 条回邮里 0 条含「收起」，
//       4000~14000 字的整段会话被当成 1 封 → 只有「第 1 封」可选。
//       详情气泡走的是 parseReplyChat（按「时间戳 + [发送成功]／(拉取时间)」切），能切出 2~12 封。
// 修复：定位改用 parseReplyChat 的同一套切分，封号与气泡顺序严格一致。
// 口径：先按 AI 判分时引用的原句精确匹配（含半段匹配）；匹配不到再按维度证据词打分，
//       需 ≥2 个词命中才认，避免「找不到就标第一封」这种乱指。
function qcChatFocusLocate(r, kind, agentNames) {
  var reply = String(r.reply || '');
  if (!reply || reply === '无联客记录') return null;
  var arr = [];
  try { arr = parseReplyChatFull(reply, (agentNames || []).slice()); } catch (e) { return null; }
  if (!arr.length) return null;
  // 归一化只保留字母/数字/汉字：AI 引用常把半角标点写成全角（, → ，）或改动空格，
  // 按原字符比对会误判成「引用不存在」，实测约 6% 的引用因此定位失败。
  function nrm(s) { return String(s || '').toLowerCase().replace(/[^\w\u4e00-\u9fa5]/g, ''); }
  var want = kind === 'good' ? '优秀' : '不达标';
  var quotes = [];
  for (var d = 0; d < DIM_NAMES.length; d++) {
    var dim = DIM_NAMES[d];
    if (dim === '平台禁忌') continue;
    var det = (r.details || {})[dim] || {};
    if (det.grade !== want) continue;
    var q = String((det.aiMail || {}).quote || '');
    if (q && nrm(q).length >= 4) quotes.push({ dim: dim, q: q, det: det });
  }
  // 1) 严格：AI 原句完整出现 / 半段（≥8 字）出现
  for (var qi = 0; qi < quotes.length; qi++) {
    var qn = nrm(quotes[qi].q);
    for (var i = 0; i < arr.length; i++) {
      if (kind === 'bad' && arr[i].role === 'customer') continue;
      var bn = nrm(arr[i].body);
      if (!bn) continue;
      if (bn.indexOf(qn) >= 0) return qcChatFocusPack(kind, arr, i, quotes[qi].q);
      if (qn.length >= 16) {
        var half = qn.slice(0, Math.floor(qn.length / 2));
        if (half.length >= 8 && bn.indexOf(half) >= 0) return qcChatFocusPack(kind, arr, i, quotes[qi].q);
      }
    }
  }
  // 2) 兜底：维度证据词打分，≥2 个命中才认
  var bestI = -1, bestS = 0, bestQ = '';
  for (var qj = 0; qj < quotes.length; qj++) {
    var terms = [];
    try { terms = getDimensionEvidenceTerms(quotes[qj].dim, (quotes[qj].det || {}).issues || []) || []; } catch (e) { terms = []; }
    if (!terms.length) continue;
    for (var j = 0; j < arr.length; j++) {
      if (kind === 'bad' && arr[j].role === 'customer') continue;
      var b2 = nrm(arr[j].body);
      if (!b2) continue;
      var sc = 0;
      for (var t = 0; t < terms.length; t++) { var tn = nrm(terms[t]); if (tn && b2.indexOf(tn) >= 0) sc++; }
      if (sc >= 2 && sc > bestS) { bestS = sc; bestI = j; bestQ = quotes[qj].q; }
    }
  }
  if (bestI >= 0) return qcChatFocusPack(kind, arr, bestI, bestQ);
  return null;
}
function qcChatFocusPack(kind, arr, i, quote) {
  var msg = arr[i] || {};
  var body = String(msg.body || '');
  var role = msg.role === 'customer' ? '客户来信' : '客服回邮';
  var sentence = '';
  try {
    var sents = getReasonSentences(body);
    var qp = String(quote || '').replace(/\s+/g, '').toLowerCase().slice(0, 12);
    for (var k = 0; k < sents.length; k++) {
      if (qp && String(sents[k]).replace(/\s+/g, '').toLowerCase().indexOf(qp) >= 0) { sentence = sents[k]; break; }
    }
  } catch (e) {}
  if (!sentence) sentence = String(quote || '').slice(0, 160);
  return {
    kind: kind,
    label: kind === 'good' ? '优秀依据邮件' : '问题邮件',
    refText: formatEmailRef({ idx: i + 1, role: role, status: msg.status || '', date: msg.sendTime || '' }),
    body: body,
    role: role,
    sentence: sentence
  };
}
// 回邮气泡定位计划：不达标/平台禁忌→红，优秀→黄；只标定位到的那一封
function qcReplyFocus(r, agentNames) {
  if (!r || r.totalScore === -1) return null;
  var kind = '';
  if (r.redlineViolation === true || r.grade === '不达标') kind = 'bad';
  else if (r.grade === '优秀') kind = 'good';
  if (!kind) return null;
  var reply = String(r.reply || '');
  var target = null;
  // 【20261209d】非红线单优先用与气泡同源的切分定位（修复「永远第 1 封」）
  if (!r.redlineViolation) {
    var _cf = null;
    try { _cf = qcChatFocusLocate(r, kind, agentNames); } catch (_e) { _cf = null; }
    if (_cf) return _cf;
  }
  if (r.redlineViolation) {
    // 【R30】旧版红线判定可能已失效：先按当前规则复核，复核不命中就不标红（避免指着正常邮件说违规）
    var _nowRed = null;
    try { _nowRed = qcAiRedlineCheck({ reply: reply, bizType: '邮件' }); } catch (_eR) { _nowRed = null; }
    if (!_nowRed) return null;
    target = qcLocateRedlineEmail(reply, _nowRed.issues || []);
    if (!target) return null;
  }
  if (!target && r.details) {
    var want = kind === 'good' ? ['优秀'] : ['不达标'];
    for (var d = 0; d < DIM_NAMES.length; d++) {
      var dn = DIM_NAMES[d];
      if (dn === '平台禁忌') continue;
      var det = r.details[dn] || {};
      if (want.indexOf(det.grade) < 0) continue;
      var lo = getAiLocatedEmail(reply, det.aiMail, !!r.amazonIncluded);
      if (lo) { target = { refText: lo.refText, email: lo.email, sentence: lo.evidence }; break; }
    }
  }
  if (!target && r.details) {
    for (var d2 = 0; d2 < DIM_NAMES.length; d2++) {
      var dn2 = DIM_NAMES[d2];
      var det2 = r.details[dn2] || {};
      if (kind === 'good' ? det2.grade !== '优秀' : det2.grade !== '不达标') continue;
      var ev = getEmailEvidenceList(reply, dn2, det2.issues || [], 1, !!r.amazonIncluded);
      if (ev.hits.length) { target = { refText: formatEmailRef(ev.hits[0].email), email: ev.hits[0].email, sentence: ev.hits[0].sentence }; break; }
    }
  }
  if (!target || !target.email || !target.email.body) return null;
  return { kind: kind, label: kind === 'good' ? '优秀依据邮件' : '问题邮件', refText: target.refText, body: String(target.email.body), role: target.email.role, sentence: target.sentence };
}
// 气泡正文与定位目标比对（忽略空白/标点，取前缀互含）
function qcReplyMsgMatch(a, b) {
  function nrm(s) { return String(s || '').replace(/[\s\u00a0]+/g, '').replace(/[。！？；;,.!?：:、\"\'“”‘’]/g, ''); }
  var x = nrm(a), y = nrm(b);
  if (!x || !y) return false;
  if (x === y) return true;
  var n = Math.min(24, y.length);
  if (n >= 8 && x.indexOf(y.substring(0, n)) >= 0) return true;
  var m = Math.min(24, x.length);
  return m >= 8 && y.indexOf(x.substring(0, m)) >= 0;
}

// 【R29】为红线命中附上命中的具体原文证据句（每条违规最多1句，去元数据、去重）。
function qcRedlineEvidence(text, issues) {
  var out = [];
  var sentences = getReasonSentences(String(text || ''));
  var joined = (issues || []).join(' ');
  var kw = [];
  if (/邮箱/.test(joined)) kw.push(/@/);
  if (/PayPal/i.test(joined)) kw.push(/paypal/i);
  if (/eBay/i.test(joined)) kw.push(/ebay/i);
  if (/链接/.test(joined)) kw.push(/https?:\/\//i);
  if (/修改评价|利诱|威胁/.test(joined)) kw.push(/\b(?:review|feedback|rating|change|remove|modify|withdraw|positive|5.?star)\b/i);
  if (/敏感词/.test(joined)) kw.push(/\b(?:remove|feedback|comment|review|valutazione|bewertung)\b/i);
  if (!kw.length) return out;
  for (var i = 0; i < sentences.length && out.length < 3; i++) {
    var s = sentences[i];
    if (isMetaLine(s) || s.length < 12) continue;
    var hit = false;
    for (var k = 0; k < kw.length; k++) if (kw[k].test(qcCompactSpacedLinksInText(s))) { hit = true; break; }
    if (hit) out.push('命中原文：「' + s.replace(/\s+/g, ' ').trim().substring(0, 160) + '」');
  }
  return out;
}
function qcAiRedlineCheck(item) {
  var reply = String((item && item.reply) || '');
  if (!reply || reply === '无联客记录') return null;
  // 【R29】先用清洗后的客服回邮做红线检测，避免客户来信/亚马逊系统信模板误判
  var safe = qcRedlineStripCustomer(reply);
  var ex = extractAgentReplies(safe);
  var agentText = ex.agentText || '';
  var replyForCheck = safe;
  if ((ex.amazonCount || 0) > 0 && !agentText.trim()) {
    var withAmazon = extractAgentReplies(safe, true);
    agentText = withAmazon.agentText || ex.nonAmazonText || replyForCheck || '';
  }
  if (!agentText.trim()) agentText = safe;
  try {
    var pr = checkProhibition(agentText, String(replyForCheck || agentText));
    if (pr && pr.score === 0 && pr.issues && pr.issues.length) {
      // 【R30】把每条违规翻译成「违规类型 + 为什么违规 + 命中原文」，让 0 分有据可查
      try { pr.explain = qcRedlineExplain(pr.issues, agentText); } catch (e) { pr.explain = []; }
      // 【R30】定位真正触发红线的那一封，供明细显示与回邮数据标红
      try {
        var _loc = qcLocateRedlineEmail(safe, pr.issues);
        if (_loc) { pr.refText = _loc.refText; pr.locatedSentence = _loc.sentence; pr.aiMail = _loc.aiMail; }
      } catch (e) {}
      // 【R29】把命中的具体证据句附到 issues，让「为什么判红线0分」可解释
      try {
        var ev = qcRedlineEvidence(agentText, pr.issues);
        if (ev && ev.length) pr.issues = pr.issues.concat(ev);
      } catch (e) {}
      return pr;
    }
  } catch (e) {}
  return null;
}
// ===== 【20261127】AI 回复 → 定型结果：自动判分与豆包兜底共用同一套结果构造口径 =====
// 来源：原 qcAiJudgeOne 内的解析构造段，逐字搬出；仅把 resolve(result) 改为 return result，
// 并把 aiJudgeModel 参数化。任何判分口径（档位固定分/优秀排除/V2.0 等级）改动只改这一处。
// 【20261202doubao】豆包自然语言打分兼容：只在「外部 AI 粘贴」入口调用。
// 已有 QC_SCORES_JSON（DeepSeek）→ 原样返回，现有链路零改动；
// 没有 JSON 但从「维度: 判X（N 分）」读到分数 → 在末尾补一段等价 JSON，再交给原解析器。
function qcAiNormalizeExternalAiText(text) {
  var s = String(text || '');
  var fence = String.fromCharCode(96);
  var stripped = s;
  while (stripped.indexOf(fence) >= 0) stripped = stripped.replace(fence, '');
  // DeepSeek 路径：已有机器可读 JSON 一律原样放行
  if (stripped.indexOf('QC_SCORES_JSON') >= 0 && qcAiExtractJsonObj(stripped)) return s;
  var aliases = {
    '语言语法表达': ['语言语法表达', '语言语法', '语言表达'],
    '方案合理性': ['方案合理性'],
    '流程&操作完整性': ['流程 & 操作完整性', '流程&操作完整性', '流程与操作完整性', '流程操作完整性', '流程&操作'],
    '服务技巧': ['服务技巧', '服务技能'],
    '服务态度': ['服务态度']
  };
  var scores = {}, grades = {};
  for (var d = 0; d < DIM_NAMES.length; d++) {
    var dn = DIM_NAMES[d];
    if (dn === '平台禁忌') continue;
    var names = aliases[dn] || [dn];
    for (var a = 0; a < names.length; a++) {
      var pos = stripped.indexOf(names[a]);
      if (pos < 0) continue;
      var seg = stripped.slice(pos + names[a].length, pos + names[a].length + 320).replace(/^[*_#\s]+/, '');
      // 等级：维度名后紧跟「判X」，只认不达标/优秀/达标三档（不达标优先匹配）
      var gm = seg.match(/^\s*[：:]?\s*(?:判(?:定为)?\s*[：:]?\s*)?(不达标|优秀|达标)/);
      var grade = gm ? gm[1] : '';
      // 分数：括号里的「N 分」，或退而求其次「N分」
      var sm = seg.match(/[（(]\s*(\d{1,3})\s*分\s*[）)]/) || seg.match(/(\d{1,3})\s*分/);
      if (!sm) continue;
      var num = Number(sm[1]);
      var snapped = qcAiSnapToLevel(dn, num, grade);
      var max = getDimMax(dn);
      scores[dn] = (snapped == null) ? Math.max(0, (max > 0 ? Math.min(max, num) : num)) : snapped;
      if (grade) grades[dn] = grade;
      break;
    }
  }
  if (!Object.keys(scores).length) return s; // 读不到就原样，走原来的报错提示
  var obj = {};
  for (var k in scores) if (Object.prototype.hasOwnProperty.call(scores, k)) obj[k] = scores[k];
  if (Object.keys(grades).length) obj._grade = grades;
  return s + '\nQC_SCORES_JSON:' + JSON.stringify(obj);
}
function qcAiBuildResultFromContent(_r, content, modelLabel) {
        if (!content) throw new Error('AI 未返回内容');
        var scores = qcAiParseScores(content);
        if (!scores || !Object.keys(scores).length) throw new Error('AI 输出无法解析出有效分数');
        var v2g = qcAiParseV2Grade(content);
        var why = qcAiParseWhy(content);
        var gradeMap = qcAiParseGradeMap(content);  // 【R24】AI 逐维等级（优先于按分数反查）
        var mailMap = qcAiParseMailMap(content);   // 【R26】AI 逐维邮件定位线索
        // 【R23】优秀排除硬校验：命中全额退款 / 人工首封退款方案 → 不得优秀、各维压到达标档
        var excl = qcAiExcellentExclude(_r);
        // 构造定型 result：以待判分占位为底，灌入 AI 分数（R23：彻底清空规则历史理由）
        var result = qcAiPendingResult(_r);
        result.scores = {};
        result.details = {};
        // 【20261208d】非红线重判：清掉旧的违规标记，让「重点关注/违规案例」随重判实时更新。
        // 红线单在 qcAiJudgeOne 里走独立分支（整单0分并置 true），不会进到这里。
        result.redlineViolation = false;
        result.redlineExplain = null;
        result.redlineRef = '';
        result.aiRedline = false;
        var _aiObj = (function(){ try { var fs=String.fromCharCode(96); var t=String(content||''); while(t.indexOf(fs)>=0) t=t.replace(fs,''); var jj=qcAiExtractJsonObj(t); return jj?JSON.parse(jj):{}; } catch(e){ return {}; } })();
        var v2why = String(_aiObj._v2why||'').replace(/\s+/g,' ').trim().slice(0,240);
        // 【20261127】综合判定结论三段：AI 直接给结构化文本，展示层优先用；老单没有时由 qcBuildCaseConclusion 从 aiRaw 组装
        var _caseSummary = {
          reply: String(_aiObj._reply||'').replace(/\s+/g,' ').trim().slice(0,500),
          gradeWhy: String(_aiObj._gradeWhy||'').replace(/\s+/g,' ').trim().slice(0,600),
          final: String(_aiObj._final||'').replace(/\s+/g,' ').trim().slice(0,500)
        };
        if (!_caseSummary.reply && !_caseSummary.gradeWhy && !_caseSummary.final) _caseSummary = null;
        for (var d = 0; d < DIM_NAMES.length; d++) {
          var dn = DIM_NAMES[d];
          if (dn === '平台禁忌') {
            // 【R26】平台禁忌维度也要给理由：写明已核查哪些红线项、结论是什么
            var _prohWhy = why['平台禁忌'] || '已核查站外联系方式、站外交易引导（邮箱/PayPal/社媒/电话）、评价操纵与敏感词库，未发现违规（本地红线检测通过）。';
            result.scores[dn] = -1;
            result.details[dn] = { score: -1, grade: '已核查', issues: ['【平台禁忌核查】' + _prohWhy], reason: _prohWhy, aiWhy: _prohWhy, source: 'ai' };
            continue;
          }
          var sc = scores[dn];
          if (sc == null || isNaN(sc)) sc = 0;
          // 命中优秀排除：该维度压到「达标」档固定分（若本身低于达标档则不动）
          if (excl.length) sc = qcAiCapToPass(dn, sc);
          result.scores[dn] = sc;
          // R23：issues 只写 AI 给出的该维度打分理由，绝不带规则引擎历史文字
          var rsn = why[dn] || '';
          // 【R24】维度等级优先采用 AI 在 _grade 里给出的判定，缺失时才按分数反查
          var _g = (gradeMap[dn] === '优秀' || gradeMap[dn] === '达标' || gradeMap[dn] === '不达标') ? gradeMap[dn] : qcDimGradeForScore(dn, sc);
          // 【优秀排除压档】分数压到达标档时等级也同步为达标，避免优秀等级与压档分数矛盾
          if (excl.length && _g === '优秀') _g = '达标';
          var _aiReason = rsn || ('该维度判 ' + _g + ' 档、给档位固定分 ' + sc + ' 分（AI 未给出更细理由）');
          result.details[dn] = {
            score: sc,
            grade: _g,
            issues: ['【AI 评分理由】' + _aiReason],
            reason: _aiReason,
            passReason: _aiReason,
            source: 'ai',
            aiGrade: _g,
            aiWhy: _aiReason,
            aiMail: mailMap[dn] || null   // 【R26】AI 给出的该维度问题/依据邮件定位线索
          };
        }
        var total = 0;
        for (var j2 = 0; j2 < DIM_NAMES.length; j2++) { var jd = DIM_NAMES[j2]; if (jd !== '平台禁忌' && result.scores[jd] >= 0) total += result.scores[jd]; }
        result.totalScore = total;
        var finalGrade = (v2g === '优秀' || v2g === '达标' || v2g === '不达标') ? v2g : determineGrade(total);
        if (excl.length && finalGrade === '优秀') finalGrade = '达标';
        result.grade = finalGrade;
        // R23：整单 issues 只写 AI 判定依据 + 排除说明，清空旧规则历史
        result.issues = ['【AI 判定】' + finalGrade + '（总分 ' + total + ' 仅同档排序）' + (v2why ? '：' + v2why : '')];
        if (excl.length) result.issues.push('【优秀排除·本地硬校验】' + excl.join('；') + ' → 不得判优秀，各维度分数已压至达标档');
        result.aiFinalized = true;
        result.aiJudgeAt = new Date().toISOString();
        result.aiJudgeModel = modelLabel || QC_AI_MODEL;
        result.aiV2grade = (excl.length && v2g === '优秀') ? '达标' : (v2g || finalGrade);
        result.aiV2why = v2why;
        result.aiCaseSummary = _caseSummary;
        result.aiExclude = excl.length ? excl : null;
        result.aiRaw = String(content).slice(0, 6000);
        result.aiPending = false;
  return result;
}
// 【20261127】历史定型单「最终判断依据」兜底：从 aiRaw 提取 AI 当时的判定理由。
// 背景：老版本判分只把 issues 写成「AI 盲审判定：X 分」一句空话、aiV2why 为空，
// 详情页因此显示不出理由；但 aiRaw 完整保留了「判定依据」段落 + QC_SCORES_JSON._v2why。
// 这里纯展示层回填——不重判、不改 aiFinalized、不动云端数据。
function qcAiFinalWhyFromRaw(raw) {
  var t = String(raw || '');
  if (!t) return '';
  var fs = String.fromCharCode(96);
  while (t.indexOf(fs) >= 0) t = t.replace(fs, '');
  var jsonPos = t.indexOf('QC_SCORES_JSON');
  var prose = jsonPos >= 0 ? t.slice(0, jsonPos) : t;
  // 1) 结论：优先取 JSON 里的 _v2why（一句）
  var conclusion = '';
  var jj = qcAiExtractJsonObj(t);
  if (jj) {
    try { conclusion = String((JSON.parse(jj) || {})._v2why || '').replace(/\s+/g, ' ').trim(); } catch (e) {}
  }
  // 2) 依据：抽「判定依据 / 判定结论」整段（老版本带 ** 加粗标记）
  var why = '';
  var m = prose.match(/(?:\*\*)?判定(?:依据|结论)(?:\*\*)?\s*[:：]?([\s\S]*)/);
  if (m && m[1]) {
    var seg = m[1].split(/(?:\*\*)?(?:机器可读结果|改进建议|档位铁律)(?:\*\*)?/)[0];
    why = seg.split('\n').map(function (x) {
      return String(x).replace(/^\s*(?:[-*•]|\d+[.、])\s*/, '').replace(/\*\*/g, '').replace(/[；;]+$/, '').trim();
    }).filter(function (x) { return x && x.length > 3; }).join('；');
    why = why.replace(/\s+/g, ' ').trim();
  }
  if (!why) {
    // 3) 兜底：取前几行自然语言要点
    why = prose.split('\n').map(function (x) {
      return String(x).replace(/^\s*(?:[-*•]|\d+[.、])\s*/, '').replace(/\*\*/g, '').trim();
    }).filter(function (x) { return x && x.length > 8; }).slice(0, 4).join('；').replace(/\s+/g, ' ').trim();
  }
  var out = '';
  if (conclusion) out += '结论：' + conclusion;
  if (why) out += (out ? '｜依据：' : '') + why;
  return out.slice(0, 600);
}

// ===== 【2026-11-27】综合判定结论：回邮概况 / 为什么判此等级 / 最终结论 =====
// 纯展示层组装，不重判、不改分数、不改 aiFinalized：老单读取 aiRaw + details + 回邮原文即可显示有内容的结论。
// 口径说明只写进源码注释，界面不展示任何口径脚注。
function qcCaseBrief(s, max) {
  return String(s == null ? '' : s).replace(/\*\*/g, '').replace(/\s+/g, ' ').trim().slice(0, max || 120);
}
function qcBuildCaseConclusion(r) {
  var out = { reply: '', gradeWhy: '', final: '' };
  if (!r) return out;
  var grade = String(r.grade || '');
  var score = (r.totalScore != null && r.totalScore >= 0) ? r.totalScore : null;
  var fs = String.fromCharCode(96);
  var raw = String(r.aiRaw || '');
  while (raw.indexOf(fs) >= 0) raw = raw.replace(fs, '');
  var jp = raw.indexOf('QC_SCORES_JSON');
  var prose = jp >= 0 ? raw.slice(0, jp) : raw;

  // 1) 回邮概况：从完整会话里抽客户诉求 + 客服动作（已排除机器人/系统信的干扰行）
  var reply = String(r.reply || '');
  if (reply && reply !== '无联客记录') {
    var ex = extractAgentReplies(reply, true);
    var cust = String(ex.customerText || '');
    var agent = String(ex.agentText || '');
    var custBrief = '';
    // 客户来信优先（extractAgentReplies 按「拉取时间」标记切分）；迁移老单没有该标记，
    // 抬头段里只有邮箱与主题、正文在客服回邮里，无法可靠区分，故不硬猜客户诉求，交给新判单的 AI _reply 补齐。
    var custTrusted = !!cust.trim();
    var cs = getReasonSentences(cust);
    var askLine = '', plainLine = '';
    for (var ci = 0; ci < cs.length; ci++) {
      var line = String(cs[ci]);
      if (isMetaLine(line) || line.length < 12) continue;
      if (/^(?:回复[:：])+/.test(line)) line = line.replace(/^(?:回复[:：])+/, '');
      // 剥离邮箱/单号/系统抬头，保留抬头之后的正文；整行只有抬头则跳过
      if (/@/.test(line) || /订单号|Commande\s*:/.test(line)) {
        line = line.replace(/^\S*@\S+\s*/, '').replace(/^\d{3}-\d+[-\d]*\s*/, '')
          .replace(/^(?:回复[:：]|\d{3}-\d+[-\d]*|咨询|Consulta|Demande[^\s]*|来自亚马逊客户[^（]*（[^）]*）)\s*/gi, '').trim();
        if (line.length < 12 || /@/.test(line)) continue;
      }
      if (/^\d{3}-\d+/.test(line) || /robot\d{4}-\d{2}-\d{2}/.test(line)) continue;
      if (/^Dear (?:Buyer|Customer|Client)/i.test(line) || /^Estimado/i.test(line)) continue; // 客服模板开头
      // 明显客服话术：让客户回复/提供信息/说明问题，不是客户诉求
      if (/(?:please reply|请您|merci de nous|inform us of your|we are contacting you|如果您|vous contacter|kontaktieren wir)/i.test(line)) continue;
      // 抱怨/问题/诉求特征优先
      var isAsk = /[?？]|缺|未收到|不符|问题|投诉|退款|退货|complain|missing|not receive|wrong|damaged|problem|refund|return|manquant|differ|defect|reklamation|fehlt|problema|faltan/i.test(line);
      if (isAsk && !askLine) askLine = line;
      if (!plainLine) plainLine = line;
      if (askLine && plainLine) break;
    }
    custBrief = (askLine || plainLine || '').slice(0, 110);
    var acts = [];
    var both = (agent + ' ' + cust).toLowerCase();
    if (/refund|退款|退还/.test(both)) acts.push('退款');
    if (/resend|replacement|replace|补发|换货/.test(both)) acts.push('补发/换货');
    if (/return label|退货标签|退货地址|退回/.test(both)) acts.push('退货指引');
    if (/cancel|取消订单/.test(both)) acts.push('取消订单');
    if (/sorry|apologi|抱歉|理解|遗憾/.test(both)) acts.push('道歉安抚');
    if (/follow up|跟进|will update|持续更新/.test(both)) acts.push('跟进处理');
    if (/cannot|unable|无法|不能/.test(both)) acts.push('说明无法处理');
    var rounds = (reply.match(/\[发送成功\]/g) || []).length;
    // 只有可信的客户来信段才写诉求；老单没有客户来信标记时不硬编，避免把客服话术当客户诉求
    out.reply = (custTrusted && custBrief ? ('客户诉求：' + qcCaseBrief(custBrief, 110) + '。') : '')
      + '客服处理：' + (rounds ? ('共 ' + rounds + ' 封回邮') : '已有回邮')
      + (acts.length ? ('，涉及' + acts.slice(0, 5).join('、')) : '')
      + '；' + (rounds >= 2 ? '多轮跟进后闭环' : '单封答复') + '。';
  }

  // 2) AI 原始判定依据段（门槛/增量/阻断），老单也有
  var basis = '';
  var mb = prose.match(/(?:\*\*)?(?:判定依据|总等级判定)(?:\*\*)?\s*[:：]?([\s\S]*)/);
  if (mb && mb[1]) {
    basis = mb[1].split(/(?:\*\*)?(?:改进建议|机器可读结果|档位铁律)(?:\*\*)?/)[0].split('判定依据(')[0];
    basis = basis.split('\n').map(function (x) {
      return String(x).replace(/^\s*(?:[-*•]|\d+[.、])\s*/, '').replace(/\*\*/g, '').trim();
    }).filter(function (x) { return x && x.length > 3; }).join('；');
    basis = qcCaseBrief(basis, 420);
  }
  var advice = '';
  var ma = prose.match(/(?:\*\*)?改进建议(?:\*\*)?\s*[:：]\s*([^\n]+)/);
  if (ma && ma[1]) advice = qcCaseBrief(ma[1].replace(/^\s*[-*•]\s*/, ''), 140);

  // 3) 从 AI 逐维理由里抽具体证据（老单 details 为空时用）
  var rawReason = {};
  var re = /(?:[①②③④⑤]|\d+[.、])\s*\*{0,2}(语言语法表达|方案合理性|流程&操作完整性|服务技巧|服务态度)\*{0,2}\s*[:：]\s*([^\n]+)/g;
  var mm;
  while ((mm = re.exec(prose)) !== null) {
    var parts = String(mm[2]).split('+');
    rawReason[mm[1]] = qcCaseBrief(parts.length > 1 ? parts[parts.length - 1] : mm[2], 110);
  }

  // 4) 为什么判这个等级：按 V2.0 门槛/增量/阻断/硬伤/优秀排除，落到本单具体情况
  var exGate = r.exGate || {};
  var excl = r.aiExclude || [];
  var whyParts = [];
  var problems = [];
  for (var di = 0; di < DIM_NAMES.length; di++) {
    var dn = DIM_NAMES[di];
    if (dn === '平台禁忌') continue;
    var det = (r.details && r.details[dn]) || {};
    if (String(det.grade || '') === '不达标') {
      var txt = qcCaseBrief(det.aiWhy || det.reason || rawReason[dn] || '', 100);
      txt = txt.replace(/^[-*•]\s*/, '').replace(/^建议分数[：:]\s*\S+\s*/, '');
      problems.push(dn + (txt && txt.length > 6 ? ('：' + txt) : ''));
    }
  }
  if (grade === '优秀') {
    whyParts.push('全程闭环门槛成立');
    var inc = [];
    if (/超预期|超出预期/.test(basis)) inc.push('超预期服务');
    if (/主动跟进|跟进/.test(basis)) inc.push('主动跟进');
    if (/客户认可|感谢|认同/.test(basis)) inc.push('客户认可');
    whyParts.push('命中增量：' + (inc.length ? inc.join('、') : '超预期 / 主动跟进 / 客户认可之一'));
    whyParts.push('无阻断条件');
    if (excl.length) whyParts.push('但命中优秀排除：' + excl.join('、'));
    if (/未命中任一增量|无增量/.test(String(r.aiV2why || '')) && !inc.length) {
      whyParts.push('原判定依据与优秀等级不一致，以各维度等级为准');
    }
  } else if (grade === '达标') {
    if (excl.length) whyParts.push('命中优秀排除：' + excl.join('、') + '，不得判优秀，最高达标');
    else if (/门槛不成立|门槛未达|封顶/.test(basis)) whyParts.push('门槛未完全成立，封顶达标');
    else whyParts.push('门槛成立，但未命中任一增量（无超预期、主动跟进、客户认可）');
    if (exGate.reasons && exGate.reasons.length) whyParts.push('优秀门槛未达：' + exGate.reasons.join('、'));
    if (problems.length) whyParts.push('仍需改进：' + problems.join('；'));
    else whyParts.push('无硬伤与阻断条件');
  } else if (grade === '不达标') {
    whyParts.push(problems.length ? ('关键不达标维度 — ' + problems.join('；')) : '本职基线 / 门槛未通过');
    if (/阻断|负面|不满/.test(basis)) whyParts.push('命中阻断条件（客户明确负面）');
  } else if (basis) {
    whyParts.push(qcCaseBrief(basis, 200));
  }
  out.gradeWhy = whyParts.length ? (whyParts.join('；') + '。') : String(r.aiV2why || '');

  // 5) 最终结论
  var tail = grade === '优秀' ? '客户诉求全程闭环且服务超出本职预期，符合优秀标准。'
    : (grade === '达标' ? '客户诉求已得到合规处理，但缺少超预期表现，未达优秀。'
      : (grade === '不达标' ? '存在影响客户体验的实质问题，未达质检标准。' : ''));
  out.final = '本单最终判定为「' + (grade || '未定') + '」' + (score != null ? ('（' + score + ' 分）') : '') + '。' + tail
    + (advice ? (' 改进建议：' + advice.replace(/[。.；;]+$/, '') + '。') : '');
  return out;
}

// 【R20】单条 AI 判分核心：盲审 → 调用智谱 → 解析分数/等级 → 返回定型 result（Promise）
// 【20261210】开判前先等云端回邮分片拉齐（最多 12 秒），保证判分用的正文与页面详情一致。
function qcAiJudgeOne(rawItem, key) {
  var ready = window.qcCloudRepliesReady;
  if (ready && typeof ready.then === 'function') {
    return ready.then(function () { return qcAiJudgeOneImpl(rawItem, key); });
  }
  return qcAiJudgeOneImpl(rawItem, key);
}
function qcAiJudgeOneImpl(rawItem, key) {
  return new Promise(function(resolve, reject) {
    try {
      var _provCfg = qcAiProvider();
      // 【20261201】公司接口无需 API Key，跳过 key 校验
      if (!key && !_provCfg.noKey) throw new Error('缺少 API Key');
      if (key && !_provCfg.noKey) qcAiSaveKey(key, _provCfg.id);
      if (!_provCfg.direct && !qcAiGetProxyUrl()) throw new Error('当前供应商（' + _provCfg.label + '）需云函数代理，但代理未配置');
      // 用与展示层一致的上下文：四类依据 + 盲审判分要求
      var _r = rawItem || {};
      // 【R24·需求1】先做本地红线硬检测：触碰平台禁忌（含敏感词库）→ 整单0分，不调用 AI
      var _red = qcAiRedlineCheck(_r);
      if (_red) {
        var redResult = qcAiPendingResult(_r);
        redResult.scores = {}; redResult.details = {};
        // 【R30】把红线原因写成可读的多段说明（违规类型 + 为什么违规 + 命中原文 + 定位邮件）
        var _redLines = (_red.explain && _red.explain.length) ? _red.explain.slice() : (_red.issues || []).slice();
        var _redWhy = '【结论】该回邮触碰平台禁忌红线，整单计 0 分（其余维度不再计分）。'
          + '\n【具体原因】' + _redLines.join('；');
        if (_red.refText) _redWhy += '\n【命中邮件】' + _red.refText + (_red.locatedSentence ? '：「' + String(_red.locatedSentence).substring(0, 120) + '」' : '');
        for (var rd = 0; rd < DIM_NAMES.length; rd++) {
          var rdn = DIM_NAMES[rd];
          redResult.scores[rdn] = 0;
          if (rdn === '平台禁忌') {
            redResult.details[rdn] = {
              score: 0, grade: '不达标',
              issues: _red.issues.slice(),
              reason: _redWhy, aiWhy: _redWhy,
              aiMail: _red.aiMail || null,
              source: 'ai-redline'
            };
          } else {
            redResult.details[rdn] = {
              score: 0, grade: '不达标',
              issues: ['因触碰平台禁忌红线（详见「平台禁忌」维度），该维度整单计 0 分'],
              reason: '因触碰平台禁忌红线，整单 0 分；具体违规原因见「平台禁忌」维度。',
              aiWhy: '因触碰平台禁忌红线，整单 0 分；具体违规原因见「平台禁忌」维度。',
              source: 'ai-redline'
            };
          }
        }
        redResult.totalScore = 0;
        redResult.grade = '不达标';
        redResult.issues = _red.issues.slice();
        redResult.redlineViolation = true;
        redResult.redlineExplain = _redLines.slice();
        redResult.redlineRef = _red.refText || '';
        redResult.aiFinalized = true;
        redResult.aiJudgeAt = new Date().toISOString();
        redResult.aiJudgeModel = QC_AI_MODEL;
        redResult.aiV2grade = '不达标';
        redResult.aiV2why = '触碰平台禁忌红线（含敏感词库），整单0分：' + _redLines.join('；').substring(0, 180);
        redResult.aiRedline = true;
        redResult.aiRaw = '';
        redResult.aiPending = false;
        resolve(redResult);
        return;
      }
      var ctx = qcAiCollectContext(_r);
      var messages = qcAiBuildMessages(ctx);
      // 【R21】带退避重试：429/限流 自动等待重试（最多 4 次）
      // 【R34】改走 qcAiCallModel：支持「浏览器直连」供应商（绕过已停用的云函数）
      var _pid = qcAiProvider().id;
      function _attempt(n) {
        return qcAiCallModel(_pid, key, messages).catch(function(err) {
          var _msg = String((err && err.message) || err);
          var _soft = /429|rate.?limit|too many|限流|频率|稍后|繁忙|busy|overload/.test(_msg);
          if (_soft && n < 4) {
            var _wait = 3500 * Math.pow(2, n);
            return new Promise(function(rs) { setTimeout(rs, _wait); }).then(function() { return _attempt(n + 1); });
          }
          throw err;
        });
      }
      _attempt(0)
      .then(function(content) {
        resolve(qcAiBuildResultFromContent(_r, content, QC_AI_MODEL));
      }).catch(function(e) { reject(e); });
    } catch (e) { reject(e); }
  });
}

function qcOpenAiModal(index) {
  if (typeof requireAdmin === 'function' && !requireAdmin('AI 辅助复核')) return;
  var r = results[index];
  if (!r) return;
  _qcAiIndex = index;
  var keyInput = document.getElementById('qcAiKey');
  if (keyInput) keyInput.value = qcAiLoadKey(qcAiProvider().id);
  var ctx = document.getElementById('qcAiContext');
  if (ctx) {
    var c = qcAiCollectContext(r);
    var sopCount = (String(c.sop).match(/===== SOP：/g) || []).length;
    var basis = '判分依据：质检标准V2.0（优秀判定修订版）✓ · 等级四步判定(门槛+增量OR+阻断+本职基线) · 敏感词 ' + (String(c.sensitive).match(/[\u4e00-\u9fa5A-Za-z]/g) || []).length + ' 字' + (c.biz === '邮件' ? (' · 适用SOP ' + sopCount + ' 份') : ' · 非邮件不适用SOP');
    ctx.textContent = '本单：' + escHtml(r.account || '') + ' · ' + escHtml(r.order || '')
      + '\n' + basis + '\n盲审模式：AI 看不到系统原分数，将独立按上述依据逐维度打分。结果仅供参考，需管理员手动采纳才会生效。'
      + (r.aiAdopted ? '\n（本单已采纳过 AI 分数：' + escHtml((r.aiAdopt && r.aiAdopt.at) || '') + '）' : '');
  }
  var result = document.getElementById('qcAiResult');
  if (result) result.textContent = '点击「开始 AI 复核」后，这里会显示 AI 给出的逐维度建议与理由。';
  var status = document.getElementById('qcAiStatus');
  if (status) status.textContent = '';
  document.getElementById('aiModal').classList.add('show');
}
function qcCloseAiModal() {
  var ov = document.getElementById('aiModal');
  if (ov) ov.classList.remove('show');
}
// ===== R15: 完整判分依据（质检标准V1.0+等级范围+敏感词+SOP场景包）=====
// ===== R17: 档位固定分——从运行时质检标准提取每个维度的合法档位分数 =====
function qcAiLevelMap() {
  // 返回 { 维度名: [{grade, score}, ...] }，完全由页面保存的 STANDARDS 驱动
  var standards = (typeof STANDARDS !== 'undefined' && STANDARDS && STANDARDS.length) ? STANDARDS : (typeof DEFAULT_STANDARDS !== 'undefined' ? DEFAULT_STANDARDS : []);
  var map = {};
  for (var s = 0; s < standards.length; s++) {
    var items = standards[s].items || [];
    for (var it = 0; it < items.length; it++) {
      var item = items[it];
      var name = item.name || '';
      var levels = item.levels || [];
      var arr = [];
      for (var lv = 0; lv < levels.length; lv++) {
        var L = levels[lv];
        if (L.score == null) continue;
        var sc = Number(L.score);
        if (isNaN(sc)) continue;
        arr.push({ grade: String(L.grade || ''), score: sc });
      }
      if (arr.length && name) map[name] = arr;
    }
  }
  return map;
}
function qcAiLevelScores(dim) {
  var arr = (qcAiLevelMap()[dim] || []).map(function(x){ return x.score; });
  // 去重并按分数从小到大
  var seen = {}, out = [];
  arr.sort(function(a,b){return a-b;});
  for (var i=0;i<arr.length;i++){ if(!seen[arr[i]]){ seen[arr[i]]=1; out.push(arr[i]); } }
  return out;
}
function qcAiLevelText() {
  // 给 AI 看的「档位固定分」清单，随页面标准动态变化
  var map = qcAiLevelMap();
  var out = [];
  for (var dim in map) { if (!Object.prototype.hasOwnProperty.call(map, dim)) continue;
    if (dim === '平台禁忌') continue;
    var parts = map[dim].map(function(x){ return x.grade + '=' + x.score + '分'; });
    out.push('- ' + dim + '：只能给 ' + parts.join(' / ') + ' 之一，禁止任何其它分数（尤其不要给中间值）');
  }
  return out.join('\n');
}
function qcAiSnapToLevel(dim, num, gradeHint) {
  // 把任意分数吸附到该维度合法档位分。优先按 gradeHint(中文等级) 匹配对应档位分；
  // 否则取与该分数最接近的档位分。没有档位定义时退化为四舍五入。
  var n = Number(num);
  if (isNaN(n)) return null;
  var entries = qcAiLevelMap()[dim] || [];
  if (!entries.length) return Math.round(n);
  if (gradeHint) {
    var g = String(gradeHint);
    // 先精确相等（避免"不达标"被"达标"子串误命中）
    for (var i0=0;i0<entries.length;i0++) {
      if (entries[i0].grade === g) return entries[i0].score;
    }
    // 再按 grade 长度降序做包含匹配，长的（"不达标"）优先于短的（"达标"）
    var sorted = entries.slice().sort(function(a,b){ return String(b.grade||'').length - String(a.grade||'').length; });
    for (var i=0;i<sorted.length;i++) {
      if (sorted[i].grade && g.indexOf(sorted[i].grade) >= 0) return sorted[i].score;
    }
  }
  var scores = qcAiLevelScores(dim);
  var best = scores[0], diff = Math.abs(n - best);
  for (var j=1;j<scores.length;j++) {
    var d = Math.abs(n - scores[j]);
    if (d < diff) { diff = d; best = scores[j]; }
  }
  return best;
}
// ===== R18: 质检标准 V2.0（优秀判定修订版）——等级判定规则权威文本 =====
// 来源：用户整理的《质检标准.xlsx》A2:E21 + A23:G42。总分只用于同档排序，不再决定等级。
function qcAiV2RuleText() {
  return [
    '【亚飞客服质检标准 V2.0（优秀判定修订版）· 等级判定规则】',
    '■ 总原则：各维度档位分之和（总分100）仅用于同档内的绩效排序，不再作为等级判定依据；等级由下列规则独立判定。各维度只允许使用「档位固定分清单」里的分值，禁止 36 / 20 / 12 等表中不存在的分值。',
    '■ 等级四步判定流程：',
    ' 第1步 查红线：邮箱地址/站外链接(物流链接除外)、PayPal/eBay、买家个人信息、利诱威胁改评价、辱骂客户 → 命中则整单0分、判不达标、停止。',
    ' 第2步 查硬伤：①客户核心问题无方案或方案错误；②答应退款/补件/跟进但实际未做；③态度恶劣 → 命中则判不达标、停止。',
    ' 第3步 查门槛①全程闭环：从客户首次提问到问题最终解决，处理链条完整、该做的操作全部落实(承诺退款已办理并完成登记、承认的问题已提交反馈、承诺补件已安排)、客户核心诉求被实质解决。不算闭环的三种情形：只发邮件客户未回应且状态不明；只给部分退款/补偿但剩余如何处理未说明且客户未再回应；操作做完但客户核心疑问从未被回答。不通过 → 封顶达标、不得优秀、停止。',
    ' 第4步 先做【本职基线测试】再查三条增量：本职动作(任何客服按SOP都会做的，如开发票/未发货改地址/办理退款/常规补件/常规查单与物流解释/道歉安抚礼貌模板)完成了只算达标，不算优秀。剔除本职后逐条独立判定——',
    '  ②超预期：客户诉求已满足前提下，用成本更低或体验更好的等效方案且客户接受(补件/部分退款/换货替代全额退款并获认可；预判风险提前说明；主动避免同类问题或挽回公司损失)。须引证邮件原句；仅“礼貌”“已退款”不算。',
    '  ③主动跟进：客户未催促、客服先动、去信含实质进展(不是“还在处理中”)、且最终问题解决。客户先催才给 / 只回“跟进中” / 跟进后仍未解决 → 均不成立。不设天数期限。',
    '  ④客户认可：客户明确表达感谢/认同/褒奖且有文字记录，不得推断；仅回“ok”不算。',
    '  三条互不替代，命中任意一条即为优秀(OR，不是AND)；三条全不命中判达标。',
    '■ 阻断(一票否决，最高优先)：客户明确表达负面(失望/后悔/投诉/要求升级/不会再买/“早知道就不买了”) → 即使增量有成立项也不得优秀，最高判达标。',
    '■ 优秀额外排除条件（2026-11-26 用户新增，命中任意一条 → 不得判优秀、最高判达标；不整单0分、不影响其他维度分数）：',
    '  甲、该订单已经成功办理了全额退款：只要会话、上传登记列或客服回邮显示全额退款已实际办成（已退款到账、已支付成功、已提交并完成全额退款流程），即使命中门槛或任一增量，也不得判优秀，最高判达标。仅“承诺/提议/部分退款/补偿”不算“已成功办理全额退款”，按其余规则正常判定。',
    '  乙、顾客来信后人工发送的第一封邮件就提供了退款方案：顾客发来邮件后，客服（非机器人自动回复）发出的第一封回复即直接给出退款方案/提出退款，而没有先尝试解决客户实际问题或给出实质处置的，不得判优秀，最高判达标。机器人自动回复的首封邮件不计入“人工第一封”；若首封人工回复先做了实质处理、退款方案出现在后续邮件，则不受此条限制。',
    '■ 达标：操作方案等基本正确，仅轻微细节错误或同理心不足、表达不够清晰。不达标：流程出现较大问题或态度技巧欠缺导致客户不满/影响问题解决，或多处轻微错误。',
    '■ 落地说明：明细表暂无《客户最终反馈》《主动跟进》列，②③④须据回邮会话原文判断，无文字记录一律不命中；③只看“客户是否先催、客服是否先动”，不以客服自述为据。',
  ].join('\n');
}

// 解析 AI 结构化输出里的 V2.0 等级判定（优秀/达标/不达标），供采纳写回
function qcAiParseV2Grade(text) {
  var s = String(text || '');
  var fence = String.fromCharCode(96);
  while (s.indexOf(fence) >= 0) s = s.replace(fence, '');
  var _jsonStr = qcAiExtractJsonObj(s);
  if (!_jsonStr) return null;
  var m = [null, _jsonStr];
  if (!m) return null;
  try {
    var obj = JSON.parse(m[1]);
    var g = String((obj && obj._v2grade) || '').replace(/级$/, '');
    if (g === '优秀' || g === '达标' || g === '不达标') return g;
  } catch (e) {}
  return null;
}
function qcAiStdText(record) {
  // 【20261130af】AZ / 中差评 用申诉专用标准（维度不变、标准文案改为申诉是否达标）；邮件用运行时 STANDARDS。
  var standards = (typeof qcStandardsOf === 'function') ? qcStandardsOf(record)
    : ((typeof STANDARDS !== 'undefined' && STANDARDS && STANDARDS.length) ? STANDARDS : (typeof DEFAULT_STANDARDS !== 'undefined' ? DEFAULT_STANDARDS : []));
  var out = [];
  for (var s = 0; s < standards.length; s++) {
    var cat = standards[s];
    out.push('【' + (cat.category || '') + '】');
    var items = cat.items || [];
    for (var it = 0; it < items.length; it++) {
      var item = items[it];
      out.push('- ' + (item.name || '') + (item.maxScore != null ? '（满分' + item.maxScore + '分）' : ''));
      var levels = item.levels || [];
      for (var lv = 0; lv < levels.length; lv++) {
        var L = levels[lv];
        var detail = String(L.detail || '').replace(/\s+/g, ' ').slice(0, 420);
        out.push('  [' + (L.grade || '') + ' ' + (L.score != null ? L.score + '分' : '') + '] ' + detail);
      }
    }
  }
  return out.join('\n');
}
function qcAiGradeText() {
  var rules = (typeof GRADE_RULES !== 'undefined' && GRADE_RULES && GRADE_RULES.length) ? GRADE_RULES : (typeof DEFAULT_GRADE_RULES !== 'undefined' ? DEFAULT_GRADE_RULES : []);
  var out = [];
  for (var g = 0; g < rules.length; g++) {
    var R = rules[g];
    var desc = String(R.description || '').replace(/\s+/g, ' ').slice(0, 160);
    out.push('- ' + (R.grade || '') + '：' + R.minScore + '~' + R.maxScore + '分' + (desc ? '（' + desc + '）' : ''));
  }
  return out.join('\n');
}
function qcAiSensitiveText() {
  var words = (typeof sensitiveWordList !== 'undefined' && sensitiveWordList && sensitiveWordList.length) ? sensitiveWordList : (typeof SENSITIVE_WORDS_BUILTIN !== 'undefined' ? SENSITIVE_WORDS_BUILTIN : []);
  var seen = {}, byLang = {};
  for (var i = 0; i < words.length; i++) {
    var W = words[i] || {};
    var w = String(W.w || '').trim();
    if (!w || seen[w]) continue;
    seen[w] = 1;
    var lang = String(W.lang || '其它');
    (byLang[lang] = byLang[lang] || []).push(w);
  }
  var out = [];
  for (var lg in byLang) { if (!Object.prototype.hasOwnProperty.call(byLang, lg)) continue;
    out.push('【' + lg + '】' + byLang[lg].join(' / '));
  }
  return out.join('\n');
}
function qcAiSopText(replyText) {
  // 按场景路由取适用 SOP：总则0.3/0.4 + 命中场景包 + S18，全文来自知识库 sopDoc.content
  if (typeof qcSopApplicableDocs !== 'function') return '';
  var docs = qcSopApplicableDocs(String(replyText || ''));
  var out = [], total = 0;
  var SOP_BUDGET = 10000; // 【R26】理由需引证 SOP 判定项，预算 7000→10000；并发提速仍是主要手段，不影响整体速度
  for (var i = 0; i < docs.length && total < SOP_BUDGET; i++) {
    var d = docs[i];
    var body = String(d.content || '').replace(/\s*\n\s*/g, '\n').trim();
    if (!body) continue;
    var room = SOP_BUDGET - total;
    if (body.length > room) body = '（全文过长，截取前 ' + room + ' 字）\n' + body.slice(0, room);
    out.push('===== SOP：' + (d.title || d.sopCode || '') + ' =====\n' + body);
    total += body.length;
  }
  return out.join('\n\n');
}
// ===== R23 需求4：模型判分依据展示（优秀依据单独列出）=====
function qcAiBasisHtml() {
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function block(title, body, color) {
    return '<div style="margin-bottom:16px;"><h4 style="margin:0 0 8px;font-size:14px;color:' + (color || '#1e3a8a') + ';">' + esc(title) + '</h4>'
      + '<pre style="white-space:pre-wrap;word-break:break-all;font-size:12px;line-height:1.7;background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;padding:10px 12px;margin:0;max-height:320px;overflow:auto;">' + esc(body) + '</pre></div>';
  }
  var html = '<div style="font-size:13px;color:#334155;line-height:1.8;">'
    + '<div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:6px;padding:10px 12px;margin-bottom:16px;">本看板由智谱 GLM 按以下 <b>5 类依据</b> 独立盲审打分；其中 <b>优秀判定依据</b> 单独列在最后一栏。所有依据均取自页面当前保存的质检标准与知识库，管理员改动后自动跟随。</div>';
  html += block('① 档位固定分清单（各维度只能用表中分值，禁中间值）', qcAiLevelText());
  html += block('② 质检标准 V1.0（维度档位 + 核查明细）', qcAiStdText());
  html += block('③ 等级分数范围', qcAiGradeText());
  html += block('④ 平台禁忌敏感词库', qcAiSensitiveText() || '（非邮件类型不适用）');
  html += block('⑤ 本单适用的亚马逊 SOP 场景包判定清单', '(按回邮场景动态路由：总则 0.3/0.4 + 命中场景包 + S18；全文取自知识库 sopDoc)', '#0f766e');
  // 优秀依据：从 V2.0 规则文本里抽出「优秀」相关行，单独成栏
  var v2 = qcAiV2RuleText();
  var lines = String(v2).split('\n'), excel = [];
  for (var i = 0; i < lines.length; i++) {
    var ln = lines[i];
    if (/优秀|增量|门槛|闭环|阻断|本职|超预期|主动跟进|客户认可|全额退款|第一封/.test(ln)) excel.push(ln);
  }
  html += '<div style="background:#fefce8;border:1px solid #fde68a;border-radius:8px;padding:12px 14px;margin-bottom:8px;">'
    + '<h4 style="margin:0 0 8px;font-size:15px;color:#92400e;">⭐ 优秀判定依据（单独列出）</h4>'
    + '<div style="font-size:12px;color:#78350f;line-height:1.7;margin-bottom:8px;">优秀 = 门槛(全程闭环)成立 <b>且</b> 命中任一增量(②超预期 / ③主动跟进 / ④客户认可，OR) <b>且</b> 无阻断；先过本职基线测试。总分只用于同档内排序、不决定等级。命中下列「优秀额外排除条件」任一 → 不得优秀、最高达标。</div>'
    + '<pre style="white-space:pre-wrap;word-break:break-all;font-size:12px;line-height:1.7;background:#fffbeb;border:1px solid #fde68a;border-radius:6px;padding:10px 12px;margin:0;max-height:360px;overflow:auto;">' + esc(excel.join('\n') || v2) + '</pre>'
    + '</div>';
  html += '</div>';
  return html;
}
function qcShowAiBasis() {
  if (typeof requireAdmin === 'function' && !requireAdmin('查看判分依据')) return;
  var m = document.getElementById('aiBasisModal');
  if (!m) return;
  var body = document.getElementById('aiBasisBody');
  if (body) body.innerHTML = qcAiBasisHtml();
  m.classList.add('show');
}
function qcCloseAiBasis() {
  var m = document.getElementById('aiBasisModal');
  if (m) m.classList.remove('show');
}
function qcAiCollectContext(r) {
  // 【20261127】完整会话参与判定：旧版截到 8000 字，长会话只装得下第一封客服去信，
  // 导致优秀/不达标实际只看首封。实测 952 单中 95% 在 9010 字内、最长 26949 字，
  // 放开到 60000 可覆盖完整会话；后续 qcAiBuildMessages 按 14000 字拆多条消息发送，不超单次请求上限。
  var reply = String(r.reply || '').replace(/\r/g, '').slice(0, 60000);
  var scores = [];
  for (var d = 0; d < DIM_NAMES.length; d++) {
    var dn = DIM_NAMES[d], sc = r.scores ? r.scores[dn] : -1;
    if (sc === -1 || sc === undefined || sc === null) continue;
    var det = (r.details && r.details[dn]) || {};
    var reason = det.reason || det.detail || det.summary || '';
    if (typeof reason !== 'string') reason = JSON.stringify(reason || {});
    var issues = (det.issues || []).join('；');
    scores.push('- ' + dn + '：' + sc + '分（' + (det.grade || '-') + '）' + (reason ? '；系统理由：' + String(reason).slice(0, 160) : '') + (issues ? '；问题：' + String(issues).slice(0, 200) : ''));
  }
  var biz = String(r.bizType || r.socType || '邮件');
  var sopFull = '';
  try { sopFull = (biz === '邮件') ? qcAiSopText(String(reply || '') + '\n' + String(r.customer || '')) : ''; } catch (e) { sopFull = ''; }
  return {
    order: String(r.order || ''),
    account: String(r.account || ''),
    agent: String(r.agent || ''),
    date: String(r.date || ''),
    customer: String(r.customer || ''),
    std: qcAiStdText(r),
    v2rule: qcAiV2RuleText(),
    levelText: qcAiLevelText(),
    grade: qcAiGradeText(),
    sensitive: (biz === '邮件') ? qcAiSensitiveText() : '',
    sop: sopFull,
    biz: biz,
    scores: scores.join('\n'),
    reply: reply,
    total: r.totalScore,
    gradeVal: r.grade || ''
  };
}
function qcAiBuildMessages(ctx) {
    var sys = '【任务要求与输出格式（必须严格遵守）】\n你是资深电商客服邮件质检复核员。这是一次【盲审】：你看不到系统原判分，请完全依据提供的【亚飞客服质检标准 V2.0（优秀判定修订版）】的维度档位与核查明细、【等级判定规则 V2.0】、【档位固定分清单】、【平台禁忌敏感词库】以及【本单适用的亚马逊 SOP 场景包判定清单】，对客服回邮独立复核打分并判定等级。'
    + '【输出方式】先用一段连贯、中肯的自然语言写出你的判定理由（像写给客服看的质检评语）：逐维度说明判哪一档、为什么，并引用回邮里的具体原句或标准/SOP 判定项作为证据，不要空泛套话。写完后，另起一行输出一行机器可读 JSON（下面第⑤条）。正文要简洁、具体、有说服力，每个维度 2~4 句即可。'
    + '①【理由要具体、有引证】：每个维度的理由都要说清楚三点——判到了哪一档；依据回邮里的哪句原文（写明出自顾客来信还是客服第几封回邮；引用必须是该封正文里逐字存在的句子，可摘外语原文或摘同封自带的中文译文，不得改写成自己的话，也不要自行翻译）；对应质检标准/SOP 的哪一条要求。严禁「表达清晰」「服务良好」「符合标准」这类空话。没有相应内容也要明确说「本单回邮中未发现 X，因此判为 Y」。'
    + '②严格按 V2.0 四步流程判定总等级：第1步查红线（平台禁忌：站外链接/邮箱/电话/社媒/PayPal/评价操纵/敏感词库）→第2步查硬伤（不达标）→第3步查门槛（全程闭环）→第4步先过本职基线测试再查增量②超预期/③主动跟进/④客户认可（OR），并检查阻断条件。总分只用于同档内排序、不决定等级；优秀＝门槛成立且命中任一增量且无阻断；门槛不通过封顶达标；客户明确负面则阻断、最高达标。两条优秀额外排除：甲、订单已成功办理全额退款；乙、顾客来信后客服人工第一封即提供退款方案（机器人不算、先做实质处理后续再提退款不算）。命中任一不得优秀、最高达标，但这两条不是红线、不整单0分。'
    + '③【平台禁忌维度也要给理由】：即使未发现违规，也要用一句话写明你核查了哪些红线项、结论是什么，例如「已核查站外联系方式、站外交易引导、评价操纵与敏感词库，未发现违规」。若发现违规则指出具体哪一个链接/邮箱/词/句及出自哪一封邮件。（注意：整单红线由系统本地硬检测，你只需给核查理由。）'
    + '④【档位铁律】每个维度的分数只能是【档位固定分清单】里的分数，禁止任何中间值（方案只给40/32/15，流程只给25/10，技巧只给15/10/5，态度只给15/10/5，语言只给5/0）。判定为哪一档就给该档对应固定分。'
    + '⑤正文写完后【必须】另起一行输出机器可读结果，只输出 JSON 对象本身，不要代码块、不要多余文字。格式：QC_SCORES_JSON:{"语言语法表达":5,"方案合理性":32,"流程&操作完整性":25,"服务技巧":10,"服务态度":10,"_grade":{"语言语法表达":"达标","方案合理性":"达标","流程&操作完整性":"达标","服务技巧":"达标","服务态度":"达标"},"_why":{"语言语法表达":"判达标：回邮有完整问候与落款、语法通顺；依据质检标准语言语法表达-达标：表达完整、语气礼貌。","方案合理性":"判达标：客服回邮第2封明确答复退款并闭环；依据质检标准方案合理性-达标：给出有效方案。"},"_mail":{"语言语法表达":{"role":"客服回邮","quote":"We sincerely apologize for any inconvenience caused."},"方案合理性":{"role":"客服回邮","quote":"我们已为您办理全额退款，退款将在1-3个工作日内退回您的原支付账户。"}},"_v2grade":"达标","_v2why":"门槛成立但未命中任一增量","_reply":"客户来信反馈收到的商品缺少测量仪等配件、与描述不符；客服在第1封回邮即致歉并说明全额退款流程，第2封跟进确认退款已提交，整个诉求已闭环。","_gradeWhy":"门槛成立（客服全程跟进、诉求已实质解决）；未命中任一增量（无超预期补偿、无主动回访、客户未明确认可）；无阻断，客户未表达强烈负面，故封顶达标。","_final":"本单判定为达标：客诉已妥善闭环、流程无缺失，但服务止于本职、缺少超预期表现，未达优秀；建议在处理同类缺件场景时主动提供补发选项并确认客户是否满意。"}'
    + '字段说明：_why 每维用【一句中肯的话】写明结论(判哪档)+最关键的回邮证据+依据条款，会写入质检明细替换旧理由，务必具体、别空泛，每维控制在 90 字以内；_grade 填中文等级（优秀/达标/不达标）；_mail 每维给出该判定依据的邮件线索（role 填「客服回邮」或「客户来信」，quote 必须从你所判的那封邮件正文里【逐字复制】一段连续文字，15-60字，连原标点一起照抄，用于精确定位是哪一封；上面 JSON 里的 _mail 只是格式示例，不是本单内容。回邮正文常为「外语原文 + 中文译文」并排，摘外语原文段、或摘同封里已有的中文译文段，两者都合法、任选其一即可；但严禁改写、概括、缩写、补字、加「的原句」「落款原句」这类说明，严禁把外语自己翻译成中文后当作引用（自译的句子在原文里不存在，会导致定位失败、问题邮件标不出来）；禁止所有维度都填同一封或同一句，证据确实来自同一封时可相同）；_v2grade/_v2why 填 V2.0 四步判定的总等级与一句依据。_v2why 仍是一句依据（不要展开）；_reply 用 1~2 句概括整个客诉回邮过程（客户诉求→客服各封如何处理→是否闭环），必须综合全部回邮、不能只写第一封；_gradeWhy 用 2~3 句说明为什么判这个等级：优秀要写清命中哪条增量、达标要写清门槛是否成立及为何未达优秀、不达标要写清是哪条硬伤/阻断/本职基线未过；_final 用 1~2 句给出最终结论并附一句改进建议。这三段的口径属于内部判定，不要写"依据标准第X条"这类条目编号，只写本单具体事实。若命中优秀排除甲乙，_v2grade 不得填优秀、最高达标。'
    + '注意：无客服回邮的单不参与质检；机器人自动回复与人工客服回邮一样参与质检；敏感词须在评价操纵语境才判违规；SOP标注「质检不判/后台真值NA」的项不得据此扣分。用中文、结构化。';
  var m = [{ role: 'system', content: sys }];
  // 【20261210】内置判分与「复制本单资料」外部复核共用同一份提示词：
  // 先给本单信息（单号/账号/客服/日期），顾客来信若不在回邮原文里再单独附上。
  m.push({ role: 'user', content: '【本单信息】平台单号：' + (ctx.order || '-')
    + '\n账号：' + (ctx.account || '-') + '\n客服：' + (ctx.agent || '-')
    + '\n日期：' + (ctx.date || '-')
    + '\n请按下面的任务要求对这一单独立复核，不要参考任何系统原判分。' });
  if (ctx.customer && String(ctx.reply || '').indexOf(String(ctx.customer).slice(0, 40)) < 0) {
    m.push({ role: 'user', content: '【顾客来信原文】\n' + ctx.customer });
  }
  // 拆成多条 user 消息，每条控制在云函数 16000 字清洗上限内
  function pushPart(prefix, text, limit) {
    var str = String(text || '');
    if (!str) return;
    var max = limit || 14000;
    for (var pos = 0; pos < str.length; pos += max) {
      m.push({ role: 'user', content: prefix + (pos ? '（续）\n' : '') + str.slice(pos, pos + max) });
    }
  }
  pushPart('【档位固定分清单（每个维度只能给清单里的分数，禁止中间值）】\n', ctx.levelText, 4000);
  pushPart('【质检标准V1.0（维度档位+核查明细）】\n', ctx.std, 12000);
  pushPart('【等级判定规则 V2.0（优秀判定修订版：总分不决定等级，门槛+任一增量OR+阻断+本职基线）】\n', ctx.v2rule, 12000);
  pushPart('【等级分数范围】\n', ctx.grade, 4000);
  pushPart('【平台禁忌敏感词库（' + (ctx.biz || '邮件') + '，评价操纵语境才判违规）】\n', ctx.sensitive, 12000);
  pushPart('【本单适用的亚马逊SOP场景包判定清单】\n', ctx.sop, 12000);
  // 【盲审】不再注入系统判分/系统理由，只发回邮原文
  pushPart('【客服回邮原文（请据此独立打分）】\n', ctx.reply, 14000);
  return m;
}
function qcAiRun() {
  var r = results[_qcAiIndex];
  if (!r) { showToast('找不到本单数据', 'error'); return; }
  var keyEl = document.getElementById('qcAiKey');
  var key = String(keyEl ? keyEl.value : '').trim();
  if (!key) { showToast('请先填写智谱 API Key（在 open.bigmodel.cn 免费申请）', 'error'); return; }
  var remember = document.getElementById('qcAiRemember');
  if (remember && remember.checked) { try { localStorage.setItem(QC_AI_KEY_STORAGE, key); } catch (e) {} }
  var proxy = qcAiGetProxyUrl();
  if (!proxy) { showToast('云端代理未配置，无法调用 AI', 'error'); return; }

  var resultBox = document.getElementById('qcAiResult');
  var status = document.getElementById('qcAiStatus');
  var btn = document.getElementById('qcAiRunBtn');
  if (btn) btn.disabled = true;
  if (status) status.textContent = '正在请求智谱 GLM…';
  if (resultBox) resultBox.textContent = 'AI 正在分析，请稍候…';

  var ctx = qcAiCollectContext(r);
  var payload = { action: 'ai', apiKey: key, model: QC_AI_MODEL, messages: qcAiBuildMessages(ctx) };

  fetch(proxy, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  }).then(function (resp) {
    return resp.text().then(function (txt) {
      var j = {};
      try { j = JSON.parse(txt); } catch (e) { throw new Error('代理返回非 JSON：' + txt.slice(0, 120)); }
      if (!resp.ok || j.error) throw new Error(j.error || ('HTTP ' + resp.status));
      return j;
    });
  }).then(function (j) {
    var content = String(j.content || '').trim();
    if (!content) throw new Error('AI 未返回内容');
    _qcAiLastContent = content;
    if (resultBox) resultBox.textContent = content;
    var adoptBar = document.getElementById('qcAiAdoptBar');
    var adoptPrev = document.getElementById('qcAiAdoptPreview');
    var adoptState = document.getElementById('qcAiAdoptState');
    var parsed = qcAiParseScores(content);
    _qcAiLastV2Grade = qcAiParseV2Grade(content);
    _qcAiLastV2Why = (function () { var fence = String.fromCharCode(96); var t = String(content || ''); while (t.indexOf(fence) >= 0) t = t.replace(fence, ''); var _j2 = qcAiExtractJsonObj(t); if (!_j2) return ''; try { var oo = JSON.parse(_j2); return String(oo._v2why || '').slice(0, 160); } catch (e) { return ''; } })();
    if (adoptBar) adoptBar.style.display = parsed ? 'block' : 'none';
    if (adoptPrev && parsed) {
      var dims = [];
      for (var _dk in parsed) if (Object.prototype.hasOwnProperty.call(parsed, _dk)) dims.push(_dk + ' ' + parsed[_dk] + '分');
      adoptPrev.textContent = 'AI 建议分数（盲审得出）：' + dims.join(' · ') + '。采纳后本单分数与看板统计会同步更新，并可被撤回。' + (_qcAiLastV2Grade ? (' | V2.0 等级判定：' + _qcAiLastV2Grade + (_qcAiLastV2Why ? '（' + _qcAiLastV2Why + '）' : '')) : '');
    }
    if (adoptState) adoptState.textContent = '';
    if (status) status.textContent = parsed ? '盲审完成 · 可手动采纳' : '盲审完成（AI 未给出可解析分数，无法采纳）';
  }).catch(function (err) {
    if (resultBox) resultBox.textContent = 'AI 复核失败：' + String(err && err.message || err);
    if (status) status.textContent = '失败';
    try { showToast('AI 复核失败：' + String(err && err.message || err), 'error'); } catch (e) {}
  }).then(function () {
    if (btn) btn.disabled = false;
  });
}


// ===== R16: 盲审结构化分数解析 + 手动采纳（管理员）=====
var _qcAiLastContent = '';
var _qcAiLastV2Grade = null;
var _qcAiLastV2Why = '';
// 【R22】按「括号配平」从 AI 文本里提取最外层完整 JSON，兼容 _grade 等嵌套对象
function qcAiExtractJsonObj(text) {
  var s = String(text || "");
  var fence = String.fromCharCode(96);
  while (s.indexOf(fence) >= 0) s = s.replace(fence, "");
  var key = s.indexOf("QC_SCORES_JSON");
  var st = (key >= 0) ? s.indexOf("{", key) : -1;
  if (st < 0) {
    var k2 = s.indexOf("语言语法表达");
    st = (k2 >= 0) ? s.lastIndexOf("{", k2) : -1;
  }
  if (st < 0) return null;
  var depth = 0, inStr = false, esc = false;
  for (var i = st; i < s.length; i++) {
    var c = s.charAt(i);
    if (inStr) {
      if (esc) { esc = false; }
      else if (c === String.fromCharCode(92)) { esc = true; }
      else if (c === String.fromCharCode(34)) { inStr = false; }
      continue;
    }
    if (c === String.fromCharCode(34)) { inStr = true; continue; }
    if (c === "{") { depth++; }
    else if (c === "}") { depth--; if (depth === 0) return s.slice(st, i + 1); }
  }
  return null;
}
function qcAiParseScores(text) {
  var s = String(text || '');
  var fence = String.fromCharCode(96);
  while (s.indexOf(fence) >= 0) s = s.replace(fence, '');
  var _jsonStr = qcAiExtractJsonObj(s);
  if (!_jsonStr) return null;
  var m = [null, _jsonStr];
  if (!m) {
    var k = s.indexOf('语言语法表达');
    if (k >= 0) {
      var lb = s.lastIndexOf('{', k), rb = s.indexOf('}', k);
      if (lb >= 0 && rb > lb) m = [null, s.slice(lb, rb + 1)];
    }
  }
  if (!m) return null;
  var obj = null;
  try { obj = JSON.parse(m[1]); } catch (e) { return null; }
  if (!obj || typeof obj !== 'object') return null;
  var out = {};
  for (var d = 0; d < DIM_NAMES.length; d++) {
    var dn = DIM_NAMES[d];
    if (dn === '平台禁忌') continue; // 红线维度不做人工采纳
    var v = obj[dn];
    if (v === undefined || v === null || v === '') continue;
    var num = Number(v);
    if (isNaN(num)) continue;
    var max = getDimMax(dn);
    if (max > 0 && num > max) num = max;
    if (num < 0) num = 0;
    // R17: 优先按 AI 给出的该维度等级命中对应档位分，否则吸附到最近档位分，杜绝中间值
    var gh = obj._grade ? obj._grade[dn] : null;
    var snapped = qcAiSnapToLevel(dn, num, gh);
    out[dn] = (snapped == null) ? Math.round(num) : snapped;
  }
  return Object.keys(out).length ? out : null;
}
// 【R24·需求2】从 AI 输出解析逐维度等级（_grade 对象）：维度等级直接采用 AI 判定，而非按分数反查
function qcAiParseGradeMap(text) {
  var out = {};
  var s = String(text || '');
  var fence = String.fromCharCode(96);
  while (s.indexOf(fence) >= 0) s = s.replace(fence, '');
  try {
    var jstr = qcAiExtractJsonObj(s);
    if (!jstr) return out;
    var obj = JSON.parse(jstr);
    var g = obj && obj._grade;
    if (g && typeof g === 'object') {
      for (var d = 0; d < DIM_NAMES.length; d++) {
        var dn = DIM_NAMES[d];
        var v = g[dn] == null ? '' : String(g[dn]);
        if (v === '优秀' || v === '达标' || v === '不达标') out[dn] = v;
      }
    }
  } catch (e) {}
  return out;
}
// 【R23】从 AI 输出解析逐维度理由：优先 JSON 的 _why 字段，否则回退正文「维度：…理由…」行
function qcAiParseWhy(text) {
  var reasons = {};
  var s = String(text || '');
  var fence = String.fromCharCode(96);
  while (s.indexOf(fence) >= 0) s = s.replace(fence, '');
  try {
    var jstr = qcAiExtractJsonObj(s);
    if (jstr) {
      var obj = JSON.parse(jstr);
      if (obj && obj._why && typeof obj._why === 'object') {
        for (var d = 0; d < DIM_NAMES.length; d++) {
          var dn = DIM_NAMES[d];
          if (obj._why[dn] != null) reasons[dn] = String(obj._why[dn]).replace(/\s+/g, ' ').trim().slice(0, 600);
        }
      }
    }
  } catch (e) {}
  // 正文回退：匹配「- 维度：分数…理由：xxx」或「维度：xxx（N分）」
  if (!Object.keys(reasons).length) {
    var lines = s.split(/\n/);
    for (var i = 0; i < lines.length; i++) {
      var ln = lines[i];
      for (var k = 0; k < DIM_NAMES.length; k++) {
        var dk = DIM_NAMES[k];
        if (reasons[dk] || ln.indexOf(dk) < 0) continue;
        var p = ln.indexOf('理由');
        var txt = p >= 0 ? ln.slice(p + 2) : ln;
        txt = txt.replace(/^[：:\s·—-]+/, '');
        if (txt && txt.length > 2) reasons[dk] = txt.replace(/\s+/g, ' ').trim().slice(0, 600);
      }
    }
  }
  return reasons;
}
// 【R26】解析 AI 给出的逐维度「问题/依据邮件定位线索」：JSON 的 _mail 字段
// 结构：{ 维度: { role:'客服回邮'|'客户来信', quote:'该邮件里最有辨识度的原句片段' } }
function qcAiParseMailMap(text) {
  var out = {};
  var s = String(text || '');
  var fence = String.fromCharCode(96);
  while (s.indexOf(fence) >= 0) s = s.replace(fence, '');
  try {
    var jstr = qcAiExtractJsonObj(s);
    if (!jstr) return out;
    var obj = JSON.parse(jstr);
    var mm = obj && obj._mail;
    if (mm && typeof mm === 'object') {
      for (var d = 0; d < DIM_NAMES.length; d++) {
        var dn = DIM_NAMES[d];
        var v = mm[dn];
        if (!v) continue;
        if (typeof v === 'string') { out[dn] = { quote: String(v).slice(0, 160) }; continue; }
        var role = String(v.role || '');
        if (role.indexOf('客服') >= 0) role = '客服回邮';
        else if (role.indexOf('顾客') >= 0 || role.indexOf('客户') >= 0 || role.indexOf('买家') >= 0) role = '客户来信';
        else role = '';
        var quote = String(v.quote || v.sentence || '').slice(0, 160);
        out[dn] = { role: role, quote: quote };
      }
    }
  } catch (e) {}
  return out;
}
function applyAiAdopt(result, aiAdopt) {
  if (!result || !aiAdopt || !aiAdopt.scores || result.appealAdjusted) return false;
  var prevTotal = result.totalScore, prevGrade = result.grade;
  var prevScores = JSON.parse(JSON.stringify(result.scores || {}));
  var scores = aiAdopt.scores, applied = 0;
  for (var d = 0; d < DIM_NAMES.length; d++) {
    var dn = DIM_NAMES[d];
    if (dn === '平台禁忌') continue;
    if (scores[dn] === undefined) continue;
    if (!result.scores || result.scores[dn] === undefined) continue;
    var num = Number(scores[dn]);
    if (isNaN(num)) continue;
    var max = getDimMax(dn);
    if (max > 0 && num > max) num = max;
    if (num < 0) num = 0;
    num = Math.round(num);
    result.scores[dn] = num;
    if (result.details && result.details[dn]) {
      result.details[dn].score = num;
      result.details[dn].grade = qcDimGradeForScore(dn, num);
      var note = 'AI 复核采纳：' + num + ' 分（' + result.details[dn].grade + '）';
      var issues = result.details[dn].issues || (result.details[dn].issues = []);
      var dup = false;
      for (var k = 0; k < issues.length; k++) if (String(issues[k]).indexOf('AI 复核采纳：') === 0) { issues[k] = note; dup = true; break; }
      if (!dup) issues.push(note);
    }
    applied++;
  }
  if (!applied) return false;
  var total = 0;
  for (var j = 0; j < DIM_NAMES.length; j++) {
    var jd = DIM_NAMES[j];
    if (jd !== '平台禁忌' && result.scores[jd] >= 0) total += result.scores[jd];
  }
  result.totalScore = total;
  var _v2g = aiAdopt.v2grade;
  result.grade = (_v2g === '优秀' || _v2g === '达标' || _v2g === '不达标') ? _v2g : determineGrade(total);
  result.aiAdopted = true;
  result.aiAdopt = {
    scores: scores,
    at: aiAdopt.at || new Date().toISOString(),
    by: aiAdopt.by || '',
    model: aiAdopt.model || QC_AI_MODEL,
    originalTotal: aiAdopt.originalTotal != null ? aiAdopt.originalTotal : prevTotal,
    originalGrade: aiAdopt.originalGrade != null ? aiAdopt.originalGrade : prevGrade,
    originalScores: aiAdopt.originalScores || prevScores,
    v2grade: aiAdopt.v2grade || null,
    v2why: aiAdopt.v2why || ''
  };
  return true;
}
function qcAiAdopt() {
  if (typeof requireAdmin === 'function' && !requireAdmin('采纳 AI 分数')) return;
  var idx = _qcAiIndex, r = results[idx];
  if (!r) { showToast('找不到本单数据', 'error'); return; }
  if (r.appealAdjusted) { showToast('本单已有申诉终裁，不能采纳 AI 分数', 'error'); return; }
  var scores = qcAiParseScores(_qcAiLastContent);
  if (!scores) { showToast('AI 未输出可解析的分数，无法采纳', 'error'); return; }
  var snapshot = {
    scores: scores,
    at: new Date().toISOString(),
    by: (typeof AUTH !== 'undefined' && AUTH && AUTH.name) ? AUTH.name : '管理员',
    model: QC_AI_MODEL,
    originalTotal: r.totalScore,
    originalGrade: r.grade,
    originalScores: JSON.parse(JSON.stringify(r.scores || {})),
    v2grade: _qcAiLastV2Grade || null,
    v2why: _qcAiLastV2Why || ''
  };
  if (!applyAiAdopt(r, snapshot)) { showToast('没有可采纳的维度分数', 'error'); return; }
  try { renderDetailTable(); } catch (e) {}
  try { if (typeof qcSyncDashboard === 'function') qcSyncDashboard(); else renderDashboard(); } catch (e) { try { renderDashboard(); } catch (e2) {} }
  try { saveDataToUrl(); } catch (e) {}
  try { qcAuditAppend(r, 'ai-adopt'); } catch (e) {}
  var adoptBtn = document.getElementById('qcAiAdoptBtn');
  if (adoptBtn) { adoptBtn.disabled = true; adoptBtn.textContent = '已采纳到本单'; }
  var adoptState = document.getElementById('qcAiAdoptState');
  if (adoptState) adoptState.textContent = '总分 ' + snapshot.originalTotal + ' → ' + r.totalScore + '（' + r.grade + '）';
  if (typeof showToast === 'function') showToast('已采纳 AI 盲审分数：总分 ' + snapshot.originalTotal + ' → ' + r.totalScore + '（' + r.grade + '）', 'success');
  try {
    cloudSaveState().catch(function (err) { showToast('已采纳，但云端保存失败：' + ((err && err.message) || err), 'error'); });
  } catch (e) {}
}
// 【R25】AI 全量重判：管理员触发，并发 worker 池判分并定型，断点续判、限流退避、最终写云端
// 提速要点：默认 3 条并发（可调 1/3/5），去掉原来固定 700ms 串行节流；仍保留 429 指数退避、断点续判、每20条落盘、申诉优先。
var QC_AI_BULK = { running: false, aborted: false, done: 0, fail: 0, skip: 0, total: 0, cursor: 0, active: 0, conc: 3, finished: false };
// 【20261127 测试阶段】仅由「🧪 测试重跑」置 true，允许按当前口径重判最多 20 条已定型单；默认入口永远 false。
var QC_AI_TEST_RERUN = false;
var QC_AI_TEST_BACKUP_KEY = 'qc_ai_test_backup_v1';
// 【R28】最近一次重判批次（刷新后仍可识别"本次重判"的单）；批次存本机，不写云端配置
var QC_AI_LAST_BATCH = (function(){ try { return localStorage.getItem('qc_ai_last_batch_v1') || ''; } catch (e) { return ''; } })();
// 【R32】记住最近 5 个批次：单条「AI 模型重跑」会生成新批次，不能把上一次全量重判的🆕标识抹掉
var QC_AI_RECENT_BATCHES = (function(){
  var arr = [];
  try {
    var raw = localStorage.getItem('qc_ai_recent_batches_v1');
    if (raw) { var p = JSON.parse(raw); if (Object.prototype.toString.call(p) === '[object Array]') arr = p.filter(Boolean); }
    if (!arr.length && QC_AI_LAST_BATCH) arr = [QC_AI_LAST_BATCH];
  } catch (e) { arr = QC_AI_LAST_BATCH ? [QC_AI_LAST_BATCH] : []; }
  return arr;
})();
function qcAiIsRecentBatch(b) {
  if (!b) return false;
  if (QC_AI_LAST_BATCH && b === QC_AI_LAST_BATCH) return true;
  return QC_AI_RECENT_BATCHES.indexOf(b) >= 0;
}
function qcAiMarkBatch(batchId) {
  if (!batchId) return;
  QC_AI_LAST_BATCH = batchId;
  var next = [batchId];
  for (var i = 0; i < QC_AI_RECENT_BATCHES.length; i++) { var b = QC_AI_RECENT_BATCHES[i]; if (b && b !== batchId) next.push(b); }
  QC_AI_RECENT_BATCHES = next.slice(0, 5);
  try { localStorage.setItem('qc_ai_last_batch_v1', batchId); } catch (e) {}
  try { localStorage.setItem('qc_ai_recent_batches_v1', JSON.stringify(QC_AI_RECENT_BATCHES)); } catch (e) {}
}
// 【R28】生成一个批次ID：本地时间 YYYYMMDD-HHmmss
function qcAiBatchNow() {
  var d = new Date();
  function p2(n) { return n < 10 ? ('0' + n) : ('' + n); }
  return '' + d.getFullYear() + p2(d.getMonth() + 1) + p2(d.getDate()) + '-' + p2(d.getHours()) + p2(d.getMinutes()) + p2(d.getSeconds());
}
// 【R28】本次要判的条数上限（>0 生效，0 或非法 = 全部）
function qcAiGradeAllLimit() {
  try { var e = document.getElementById('qcAiLimitInput'); var v = parseInt(e && e.value, 10); return (v > 0) ? v : 0; } catch (e) { return 0; }
}
// 【R28】重判前 → 本次 的一句话摘要，用于角标 title 与详情展示
function qcAiPrevSummary(r) {
  var p = r && r.aiPrev;
  if (!p) return '本次 AI 判分（无上次判定记录）';
  var pf = (p.totalScore === -1 || p.totalScore == null) ? '-' : p.totalScore;
  return '重判前：' + (p.grade || '-') + ' / ' + pf + ' 分（' + (p.aiBatch || p.aiJudgeAt || '旧判定') + '）→ 本次：' + (r.grade || '-') + ' / ' + r.totalScore + ' 分';
}
function qcAiGradeAllSpeed() {
  try { var se = document.getElementById('qcAiSpeedSel'); var v = parseInt(se && se.value, 10); if (v === 1 || v === 3 || v === 5) return v; } catch (e) {}
  return 3;
}
// ============================================================
// 【20261127】AI 全量判分·云端互斥锁：同一时刻只允许一个人跑
//   - 锁存独立小行 qc_ai_bulk_lock（几十字节，不碰 4MB 主数据行）
//   - 抢锁：无锁/锁过期才写入自己 → 读回确认 owner 是自己才算拿到
//   - 心跳：判分期间定时续期 updated_at；崩溃无心跳超过 5 分钟自动过期，别人可接手
//   - 释放：完成/中止时仅当 owner 是自己才清空，绝不误删别人的锁
// ============================================================
var QC_AI_LOCK_ROW = 'qc_ai_bulk_lock';
var QC_AI_LOCK_TTL = 5 * 60 * 1000;   // 5 分钟无心跳视为崩溃，锁自动失效
var QC_AI_LOCK_HEARTBEAT = null;
function qcAiLockOwner() {
  var name = (typeof AUTH !== 'undefined' && AUTH && AUTH.name) ? AUTH.name : '管理员';
  var dev = 'unknown';
  try { dev = localStorage.getItem('qc_ai_device_id_v1') || ''; if (!dev) { dev = 'd' + Date.now() + Math.random().toString(36).slice(2, 6); localStorage.setItem('qc_ai_device_id_v1', dev); } } catch (e) {}
  return String(name) + '@' + dev;
}
function qcAiLockRead() {
  if (!cloudDb) return Promise.resolve(null);
  return cloudDb.from('qc_dashboard_state').select('state_json,updated_at').eq('state_key', QC_AI_LOCK_ROW).limit(1)
    .then(function(res) {
      if (res && res.error) throw res.error;
      var row = res && res.data && res.data.length ? res.data[0] : null;
      if (!row || !row.state_json) return null;
      var o = null; try { o = JSON.parse(row.state_json); } catch (e) { return null; }
      o._updatedAt = row.updated_at || '';
      return o;
    }).catch(function() { return null; });
}
// 抢锁：返回 Promise<{ok:boolean, holder?:string}>
function qcAiLockAcquire() {
  var me = qcAiLockOwner();
  return qcAiLockRead().then(function(cur) {
    if (cur && cur.owner && cur.owner !== me) {
      var upd = Date.parse(cur._updatedAt || '');
      var live = !isNaN(upd) && (Date.now() - upd) < QC_AI_LOCK_TTL && cur.at && (Date.now() - Date.parse(cur.at) < QC_AI_LOCK_TTL);
      if (live) return { ok: false, holder: cur.name || cur.owner };
      // 锁已过期（持有人崩溃/关页），可抢占
    }
    var payload = { state_key: QC_AI_LOCK_ROW, state_json: JSON.stringify({ owner: me, name: (typeof AUTH !== 'undefined' && AUTH && AUTH.name) || '管理员', at: new Date().toISOString() }), updated_by: 'ai-bulk-lock' };
    if (!cloudDb) return { ok: true, holder: me, offline: true };
    return cloudDb.from('qc_dashboard_state').upsert(payload, { onConflict: 'state_key' })
      .then(function(res) {
        if (res && res.error) throw res.error;
        // 读回确认：防止两人同时抢，只有读回 owner 是自己才算拿到
        return qcAiLockRead().then(function(back) {
          if (back && back.owner === me) return { ok: true, holder: me };
          return { ok: false, holder: (back && back.name) || '另一位管理员' };
        });
      }).catch(function(e) { return { ok: false, holder: '', reason: String((e && e.message) || e) }; });
  });
}
function qcAiLockTouch() {
  if (!cloudDb) return;
  try {
    cloudDb.from('qc_dashboard_state').update({ state_json: JSON.stringify({ owner: qcAiLockOwner(), name: (typeof AUTH !== 'undefined' && AUTH && AUTH.name) || '管理员', at: new Date().toISOString() }), updated_by: 'ai-bulk-lock' })
      .eq('state_key', QC_AI_LOCK_ROW).then(function() {}, function() {});
  } catch (e) {}
}
function qcAiLockStartHeartbeat() {
  qcAiLockStopHeartbeat();
  qcAiLockTouch();
  QC_AI_LOCK_HEARTBEAT = setInterval(qcAiLockTouch, 60 * 1000);
}
function qcAiLockStopHeartbeat() {
  if (QC_AI_LOCK_HEARTBEAT) { clearInterval(QC_AI_LOCK_HEARTBEAT); QC_AI_LOCK_HEARTBEAT = null; }
}
function qcAiLockRelease() {
  qcAiLockStopHeartbeat();
  if (!cloudDb) return;
  var me = qcAiLockOwner();
  // 仅当锁仍是自己的才清空（不误删他人后来抢到的锁）
  qcAiLockRead().then(function(cur) {
    if (cur && cur.owner === me) {
      return cloudDb.from('qc_dashboard_state').update({ state_json: '', updated_by: 'ai-bulk-lock-release' }).eq('state_key', QC_AI_LOCK_ROW);
    }
  }).then(function() {}, function() {});
}
// 【20261127】判分前强制刷新知识库小行：保证每次判分依据都链接到云端最新知识库
//   - 质检标准 STANDARDS / GRADE_RULES 存于 main 主数据，页面加载时已取最新，判分上下文每次从运行时变量拼装
//   - 知识库是独立小行 qc_kb，可能他人在本机登录后改过，开跑前主动拉一次并应用
function qcAiRefreshKnowledgeBeforeRun() {
  if (typeof qcKbFetchCloudRow !== 'function' || typeof qcKbApplyPayload !== 'function' || !cloudDb) return Promise.resolve();
  return qcKbFetchCloudRow().then(function(row) {
    if (row) { try { qcKbApplyPayload(row, { useAuthoritative: false }); } catch (e) {} }
  }).catch(function() {});
}
function qcAiGradeAll(testMode) {
  QC_AI_TEST_RERUN = !!testMode; // 每次开跑显式复位，避免上一次测试标记残留
  function _abortBeforeRun(msg) { qcAiLockRelease(); QC_AI_TEST_RERUN = false; if (msg) showToast(msg, 'error'); return; }
  if (typeof requireAdmin === 'function' && !requireAdmin(QC_AI_TEST_RERUN ? '测试重跑（已定型单）' : 'AI 全量重判')) return _abortBeforeRun();
  if (QC_AI_BULK.running) return _abortBeforeRun('AI 判分正在进行中，请等待完成');
  var _prov = qcAiProvider();
  var key = (function(){
    try {
      var b = document.getElementById('qcAiBulkKey');
      var m = document.getElementById('qcAiKey');
      return String((b && b.value) || (m && m.value) || qcAiLoadKey(_prov.id)).trim();
    } catch (e) { return qcAiLoadKey(_prov.id); }
  })();
  // 【20261201】公司接口无需 API Key
  if (!key && !_prov.noKey) return _abortBeforeRun('请先填写「' + _prov.label + '」的 API Key（点面板右上「去申请 Key」）');
  if (!_prov.noKey) qcAiSaveKey(key, _prov.id);
  var _mirror = document.getElementById('qcAiKey'); if (_mirror) _mirror.value = key;
  if (!_prov.direct && !qcAiGetProxyUrl()) return _abortBeforeRun('当前服务商需云函数代理，但代理不可用；请改选「直连」服务商（SiliconFlow / 阿里百炼 / OpenRouter）');
  // 【R23 需求1】只判「是否考核=是」的单；非考核单不调用 AI、不改动原结果
  // 【20261127 硬约束】默认只处理从未判过的单；仅管理员显式点「🧪 测试重跑」时才纳入已定型单（限20条、可撤销）。
  //   测试结束后 QC_AI_TEST_RERUN 复位，默认入口恢复永久锁定。
  var targets = [];
  for (var t = 0; t < results.length; t++) {
    if (typeof isAssessedResult === 'function' && !isAssessedResult(results[t])) continue; // 非考核单跳过
    if (results[t].aiFinalized && !QC_AI_TEST_RERUN) continue; // 已定型默认永久锁定
    targets.push(t);
  }
  // 【R28】可选"本次重判条数"：>0 时只取前 N 条目标（按明细表顺序）
  var limit = qcAiGradeAllLimit();
  if (limit > 0 && targets.length > limit) targets = targets.slice(0, limit);
  // 【R28】生成本次重判批次ID，写入本机供刷新后继续识别"本次重判"
  var batchId = qcAiBatchNow();
  qcAiMarkBatch(batchId);
  // 【测试重跑】开跑前把每条旧判定完整备份到本机，随时可一键撤销；备份失败则直接取消，不写云端。
  if (QC_AI_TEST_RERUN) {
    var _bakItems = [];
    for (var _bi = 0; _bi < targets.length; _bi++) {
      var _br = results[targets[_bi]];
      _bakItems.push({
        i: targets[_bi], grade: _br.grade, totalScore: _br.totalScore,
        scores: JSON.parse(JSON.stringify(_br.scores || {})),
        details: JSON.parse(JSON.stringify(_br.details || {})),
        issues: JSON.parse(JSON.stringify(_br.issues || [])),
        aiV2why: _br.aiV2why || '', aiRaw: _br.aiRaw || '',
        aiBatch: _br.aiBatch || '', aiJudgeAt: _br.aiJudgeAt || '',
        aiFinalized: !!_br.aiFinalized, aiPrev: _br.aiPrev || null
      });
    }
    try {
      localStorage.setItem(QC_AI_TEST_BACKUP_KEY, JSON.stringify({ batch: batchId, at: Date.now(), items: _bakItems }));
    } catch (e) {
      qcAiLockRelease();
      QC_AI_TEST_RERUN = false;
      showToast('测试备份写入失败，已取消重跑（不会影响已有数据）', 'error');
      return;
    }
  }
  // 测试重跑强制 1 并发：最稳，避免限流/覆盖，且便于逐条对比新旧结果
  var conc = QC_AI_TEST_RERUN ? 1 : qcAiGradeAllSpeed();
  var total = targets.length;
  QC_AI_BULK = { running: true, aborted: false, done: 0, fail: 0, skip: 0, total: total, cursor: 0, active: 0, conc: conc, finished: false, batch: batchId };
  _qcAiBulkSavedAt = 0;
  var status = document.getElementById('qcAiStatus');
  var resultBox = document.getElementById('qcAiResult');
  function log(msg) { try { if (status) status.textContent = msg; if (resultBox) resultBox.textContent = msg + '\n' + (resultBox.textContent || '').slice(0, 1200); var p = document.getElementById('qcAiBulkStatus'); if (p) p.textContent = msg; } catch (e) {} }
  function finish(msg) {
    if (QC_AI_BULK.finished) return;
    QC_AI_BULK.finished = true;
    QC_AI_BULK.running = false;
    qcAiLockRelease(); // 释放云端互斥锁，允许下一个人接手
    QC_AI_TEST_RERUN = false; // 测试标记复位：默认入口恢复「已定型永久锁定」
    log(msg);
    try { renderDetailTable(); } catch (e) {}
    try { if (typeof qcSyncDashboard === 'function') qcSyncDashboard(); } catch (e) {}
    if (QC_AI_BULK.done > 0 && typeof cloudSaveState === 'function') {
      try {
        var _sv2 = cloudSaveState();
        if (_sv2 && _sv2.catch) _sv2.catch(function (err) {
          var _m2 = String((err && err.message) || err);
          if (qcIsCloudRestricted(err) || /InsufficientBalance|RESOURCE_EXHAUSTED|restricted/i.test(_m2)) {
            try { showToast('判分结果已保存在本机，但云端停用无法同步。请立即点「导出数据」备份，避免清缓存丢失。', 'error'); } catch (e3) {}
          }
        });
      } catch (e) {}
    }
  }
  function progress() { return '（成功 ' + QC_AI_BULK.done + ' 失败 ' + QC_AI_BULK.fail + ' · 并发 ' + conc + '）'; }
  // 单个 worker：循环从共享游标领任务，直到游标耗尽或中止
  function worker() {
    if (!QC_AI_BULK.running || QC_AI_BULK.aborted) {
      QC_AI_BULK.active--;
      if (QC_AI_BULK.active <= 0 && !QC_AI_BULK.finished) {
        finish('已中止。已完成 ' + QC_AI_BULK.done + ' 条，失败 ' + QC_AI_BULK.fail + ' 条。');
      }
      return;
    }
    if (QC_AI_BULK.cursor >= total) {
      QC_AI_BULK.active--;
      if (QC_AI_BULK.active <= 0 && !QC_AI_BULK.finished) {
        finish('AI 判分完成（批次 ' + batchId + '）：成功 ' + QC_AI_BULK.done + ' 条，失败 ' + QC_AI_BULK.fail + ' 条。已定型写入云端（仅考核单 · 并发 ' + conc + '）；本次判过的单在明细表标「🆕本次」，详情可看"重判前→本次"对比。');
      }
      return;
    }
    var k = QC_AI_BULK.cursor++;
    var i = targets[k];
    var r = results[i];
    log('正在 AI 判分 第 ' + (k + 1) + ' / ' + total + ' 条（仅考核单 · 批次 ' + batchId + '）' + progress());
    // 【R28】重判前快照：若本单已有 AI 判定，保留其等级/总分/批次，供展示"重判前→本次"对比
    var _prevSnap = r.aiFinalized ? { grade: r.grade, totalScore: r.totalScore, aiBatch: r.aiBatch || '', aiJudgeAt: r.aiJudgeAt || '' } : null;
    qcAiJudgeOne(r, key, batchId).then(function(judged) {
      // 保留 runQualityCheck 透传的登记字段与申诉（申诉终裁优先，不被 AI 覆盖）
      var appealKeep = r.appeal, adjustedKeep = r.appealAdjusted;
      for (var f2 in judged) if (Object.prototype.hasOwnProperty.call(judged, f2)) r[f2] = judged[f2];
      if (_prevSnap) r.aiPrev = _prevSnap;   // 【R28】写回旧判定快照（judged 不带此字段，安全）
      r.aiBatch = batchId;                    // 【R28】标记本单归属的重判批次
      if (appealKeep) r.appeal = appealKeep;
      if (adjustedKeep) r.appealAdjusted = adjustedKeep;
      // 若本单有申诉终裁，恢复其裁决分数（申诉优先于 AI）
      if (typeof normalizeResultAppeal === 'function') { try { normalizeResultAppeal(r); } catch (e) {} }
      // 【20261208d】重判写回后刷新占比/考核 _part：judged 继承的 reply 为空时保留云端已固化的 _part，
      // 非空则按当前回邮重算。这样重判后占比/考核列不会掉回 0%。
      try {
        if (r.reply && typeof sessionParticipation === 'function') { delete r._part; sessionParticipation(r); }
        else if (!r._part && typeof sessionParticipation === 'function') sessionParticipation(r);
      } catch (e) {}
      QC_AI_BULK.done++;
      _qcAiBulkCheckpoint();
      setTimeout(worker, 30);   // 【R25】并发模式：成功后仅 30ms 微小间隔，不再固定 700ms
    }).catch(function(e) {
      QC_AI_BULK.fail++;
      r.aiPending = true; r.grade = QC_AI_PENDING_GRADE; r.totalScore = -1; r.aiFailReason = String((e && e.message) || e).slice(0, 80);
      _qcAiBulkCheckpoint();
      setTimeout(worker, 120);  // 失败worker稍作间隔再领下一条
    });
  }
  log('AI 判分开始（批次 ' + batchId + ' · 并发 ' + conc + '），本次 ' + total + ' 条' + (limit > 0 ? '（上限 ' + limit + ' 条）' : '（全部）') + (QC_AI_TEST_RERUN ? '，测试重跑（含已定型，已备份可撤销）' : '，仅未判分单') + '（依据实时链接知识库＋质检标准）…');
  if (total === 0) { QC_AI_TEST_RERUN = false; finish('没有需要 AI 判分的考核单（仅有未定型单才会判）。'); return; }
  // 启动 min(conc,total) 个 worker；错峰 120ms 启动，避免瞬间并发尖峰
  var startN = Math.min(conc, total);
  for (var w = 0; w < startN; w++) { QC_AI_BULK.active++; setTimeout(worker, 60 + w * 120); }
}


// ============================================================
// 【20261127】豆包兜底判分：自动免费模型全部失败时的人工通道
//   顺序：先自动调免费模型（qcAiJudgeOne）→ 全失败 → 本通道。
//   ① 复制质检指令（与自动判分同一份 messages，含当前质检标准+知识库+回邮）
//   ② 粘到豆包网页 https://www.doubao.com/ 让它判
//   ③ 把豆包回复粘回，复用 qcAiBuildResultFromContent 写入并锁定 aiFinalized
//   口径与自动判分 100% 一致（档位固定分/优秀排除/V2.0 等级），只有来源标签不同。
//   不改自动判分链路；只新建入口函数。
// ============================================================
var QC_DOUBAO_OPEN_URL = 'https://www.doubao.com/chat/';
var _qcDoubaoIndex = -1;

// 生成给豆包的判分指令全文：把 system+user 消息拼成可直接粘贴的纯文本
function qcDoubaoPromptText(index) {
  var r = results[index];
  if (!r) return '';
  var ctx = qcAiCollectContext(r);
  var msgs = qcAiBuildMessages(ctx);
  var out = [];
  for (var i = 0; i < msgs.length; i++) {
    out.push((msgs[i].role === 'system' ? '【判分规则】\n' : '【判分材料】\n') + String(msgs[i].content || ''));
  }
  out.push('\n【请严格按上面的输出格式给出逐维理由和 QC_SCORES_JSON 那一行的机器可读结果。】');
  return out.join('\n\n');
}

function qcDoubaoOpen(index) {
  if (typeof requireAdmin === 'function' && !requireAdmin('豆包兜底判分')) return;
  var r = results[index];
  if (!r) { showToast('找不到本单数据', 'error'); return; }
  if (r.aiFinalized) { showToast('本单已 AI 定型，不允许用豆包改判；如需更改请走规则引擎 / 人工申诉', 'error'); return; }
  _qcDoubaoIndex = index;
  var m = document.getElementById('doubaoModal');
  if (!m) return;
  var info = document.getElementById('qcDoubaoInfo');
  if (info) info.textContent = '本单：' + (r.account || '') + ' · ' + (r.order || '') + ' · ' + (r.agent || '');
  var ta = document.getElementById('qcDoubaoText');
  if (ta) ta.value = '';
  var st = document.getElementById('qcDoubaoStatus');
  if (st) { st.textContent = ''; st.style.color = 'var(--gray-500)'; }
  m.classList.add('show');
}

function qcDoubaoOpenFirstPending() {
  if (typeof requireAdmin === 'function' && !requireAdmin('豆包兜底判分')) return;
  var idx = -1;
  for (var i = 0; i < results.length; i++) {
    if (typeof isAssessedResult === 'function' && !isAssessedResult(results[i])) continue;
    if (results[i].aiPending && !results[i].aiFinalized) { idx = i; break; }
  }
  if (idx < 0) { showToast('当前没有待判分条目（自动判分失败的单会标「待AI判分」）', 'error'); return; }
  qcDoubaoOpen(idx);
}

function qcDoubaoClose() {
  var m = document.getElementById('doubaoModal');
  if (m) m.classList.remove('show');
}

function qcDoubaoCopyPrompt() {
  var r = results[_qcDoubaoIndex];
  if (!r) { showToast('请先选择待判分条目', 'error'); return; }
  var text = qcDoubaoPromptText(_qcDoubaoIndex);
  var done = function() {
    var st = document.getElementById('qcDoubaoStatus');
    if (st) { st.style.color = 'var(--success)'; st.textContent = '质检指令已复制（' + text.length + ' 字）。粘贴到豆包对话框，让它按指令判分。'; }
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done).catch(function() { legacy(); });
  } else legacy();
  function legacy() {
    try {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.focus(); ta.select();
      document.execCommand('copy'); document.body.removeChild(ta); done();
    } catch (e) { showToast('复制失败，请手动选择文本复制', 'error'); }
  }
}

function qcDoubaoApply() {
  var r = results[_qcDoubaoIndex];
  if (!r) { showToast('请先选择待判分条目', 'error'); return; }
  var ta = document.getElementById('qcDoubaoText');
  var content = String(ta && ta.value || '').trim();
  if (!content) { showToast('请先把豆包的判分回复粘贴进来', 'error'); return; }
  var st = document.getElementById('qcDoubaoStatus');
  try {
    // 红线单本地已硬判 0 分，不允许豆包覆盖
    var red = qcAiRedlineCheck(r);
    if (red) { showToast('红线单由本地规则硬判 0 分，不接受豆包覆盖', 'error'); return; }
    var judged = qcAiBuildResultFromContent(r, content, '豆包网页（人工粘贴）');
    var appealKeep = r.appeal, adjustKeep = r.appealAdjusted;
    var idx = _qcDoubaoIndex;
    for (var f in judged) if (Object.prototype.hasOwnProperty.call(judged, f)) r[f] = judged[f];
    r.aiBatch = qcAiBatchNow();
    qcAiMarkBatch(r.aiBatch);
    if (appealKeep) r.appeal = appealKeep;
    if (adjustKeep) r.appealAdjusted = adjustKeep;
    try { if (typeof normalizeResultAppeal === 'function') normalizeResultAppeal(r); } catch (e) {}
    try { renderDetailTable(); } catch (e) {}
    try { if (typeof qcSyncDashboard === 'function') qcSyncDashboard(); else renderDashboard(); } catch (e) {}
    try { cloudSaveState(); } catch (e) {}
    if (st) { st.style.color = 'var(--success)'; st.textContent = '豆包判分已写入并锁定：' + (r.grade || '-') + ' · ' + (r.totalScore === -1 ? '-' : r.totalScore + ' 分'); }
    showToast('豆包判分已写入并锁定（与自动判分同一口径）', 'success');
    try { if (typeof closeRecordModal === 'function' && document.getElementById('recordModal').classList.contains('show')) showDetail(idx); } catch (e) {}
  } catch (e) {
    var msg = String((e && e.message) || e);
    if (st) { st.style.color = 'var(--danger)'; st.textContent = '写入失败：' + msg; }
    showToast('豆包回复解析失败：' + msg, 'error');
  }
}



// ===== 【20261127】豆包批量表格：规则写一次 + N 条回邮成表 → 豆包回一张结果表 → 按单号解析回填 =====
// 与单条兜底共用 qcAiBuildResultFromContent，口径一致；失败单不影响成功单。
var QC_DOUBAO_BATCH_IDS = [];

function qcDoubaoCollectPending(limit) {
  var out = [];
  for (var i = 0; i < results.length; i++) {
    var r = results[i];
    if (!r || r.aiFinalized) continue;
    if (typeof isAssessedResult === 'function' && !isAssessedResult(r)) continue;
    var red = qcAiRedlineCheck(r);
    if (red) continue; // 红线单本地硬判，不送豆包
    if (!r.aiPending && r.grade !== QC_AI_PENDING_GRADE) continue;
    out.push(i);
    if (out.length >= (limit || 5)) break;
  }
  return out;
}

// 生成批量表格指令：公共规则只写一次，后面跟一张待判单表格
function qcDoubaoBatchPrompt(indices) {
  if (!indices || !indices.length) return '';
  var sample = results[indices[0]] || {};
  var ctx = qcAiCollectContext(sample);
  var msgs = qcAiBuildMessages(ctx);
  // 规则部分：只取 system + 规则类 user 消息（去掉"本单回邮原文"那段）
  var ruleParts = [];
  for (var i = 0; i < msgs.length; i++) {
    var c = String(msgs[i].content || '');
    if (/客服回邮原文（请据此独立打分）/.test(c)) continue; // 本单回邮段换成表格
    ruleParts.push(c);
  }
  var rows = [];
  for (var k = 0; k < indices.length; k++) {
    var r = results[indices[k]] || {};
    // 【20261127】与 AI 判分一致：不再截到 8000 字，沿用完整会话（最长实测 26949 字），避免只看第一封去信
    var reply = String(r.reply || '').replace(/\r/g, '').slice(0, 60000).replace(/\n/g, ' ');
    rows.push('| ' + (k + 1) + ' | ' + String(r.order || '').replace(/\|/g, '/') + ' | ' + String(r.account || '').replace(/\|/g, '/') + ' | ' + String(r.agent || '').replace(/\|/g, '/') + ' | ' + reply.replace(/\|/g, '/') + ' |');
  }
  var table = '\n【待判分清单（共 ' + indices.length + ' 条，请逐条独立盲审；回邮中的换行已替换为空格）】\n'
    + '| 序号 | 平台单号 | 账号 | 客服 | 客服回邮原文 |\n'
    + '|---|---|---|---|---|\n' + rows.join('\n') + '\n';
  var out = ruleParts.join('\n\n') + '\n' + table
    + '\n【输出要求（必须严格遵守，否则无法回填）】\n'
    + '对上表每一条独立打分。先逐条写 2~4 句中文理由，再在最后输出一个 JSON 数组，每行一个对象，格式严格如下：\n'
    + 'DUOBAO_BATCH_JSON:[{"序号":1,"单号":"表里对应平台单号","语言语法表达":5,"方案合理性":32,"流程&操作完整性":25,"服务技巧":10,"服务态度":10,"_grade":{"语言语法表达":"达标","方案合理性":"达标","流程&操作完整性":"达标","服务技巧":"达标","服务态度":"达标"},"_why":{"语言语法表达":"判X档：理由…","方案合理性":"…","流程&操作完整性":"…","服务技巧":"…","服务态度":"…"},"_v2grade":"达标","_v2why":"V2.0四步一句依据","_reply":"客户诉求→客服各封处理→是否闭环，1~2句","_gradeWhy":"为什么判这个等级，2~3句具体事实","_final":"最终结论+一句改进建议"}]'
    + '\n_v2why 仍填一句依据；_reply 概括整个客诉回邮过程（综合全部回邮，不只第一封）、_gradeWhy 说明为什么判该等级、_final 给最终结论与改进建议，三段都只写本单具体事实，不写条款编号。'
    + '\n分数只能用【档位固定分清单】里的值，禁止中间值；等级按【等级判定规则 V2.0】四步独立判定。必须覆盖表里全部 ' + indices.length + ' 条，单号必须与表中一致。';
  return out;
}

function qcDoubaoBatchOpen() {
  if (typeof requireAdmin === 'function' && !requireAdmin('豆包兜底判分')) return;
  var pend = qcDoubaoCollectPending(5);
  if (!pend.length) { showToast('当前没有待判分条目（自动判分失败的单会标「待AI判分」）', 'error'); return; }
  QC_DOUBAO_BATCH_IDS = pend;
  var m = document.getElementById('doubaoBatchModal');
  if (!m) return;
  var info = document.getElementById('qcDoubaoBatchInfo');
  if (info) {
    var names = [];
    for (var i = 0; i < pend.length; i++) { var r = results[pend[i]]; names.push((r.order || r.account || ('第' + (pend[i] + 1) + '条'))); }
    info.textContent = '本次 ' + pend.length + ' 条：' + names.join('、');
  }
  var ta = document.getElementById('qcDoubaoBatchText');
  if (ta) ta.value = '';
  var st = document.getElementById('qcDoubaoBatchStatus');
  if (st) { st.textContent = ''; st.style.color = 'var(--gray-500)'; }
  m.classList.add('show');
}

function qcDoubaoBatchClose() {
  var m = document.getElementById('doubaoBatchModal');
  if (m) m.classList.remove('show');
}

function qcDoubaoBatchCopy() {
  var text = qcDoubaoBatchPrompt(QC_DOUBAO_BATCH_IDS);
  var done = function() {
    var st = document.getElementById('qcDoubaoBatchStatus');
    if (st) { st.style.color = 'var(--success)'; st.textContent = '批量指令已复制（' + text.length + ' 字，' + QC_DOUBAO_BATCH_IDS.length + ' 条）。粘贴到豆包让它逐条判。'; }
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done).catch(function() { legacy(); });
  } else legacy();
  function legacy() {
    try {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.focus(); ta.select();
      document.execCommand('copy'); document.body.removeChild(ta); done();
    } catch (e) { showToast('复制失败，请手动选择文本复制', 'error'); }
  }
}

// 从豆包回复里抽取 DUOBAO_BATCH_JSON 数组；容错：可带代码块、可缺前缀（直接找 JSON 数组）
function qcDoubaoParseBatch(text) {
  var s = String(text || '');
  var fence = String.fromCharCode(96);
  while (s.indexOf(fence) >= 0) s = s.replace(fence, '');
  var k = s.indexOf('DUOBAO_BATCH_JSON');
  var arrStr = '';
  if (k >= 0) {
    var lb = s.indexOf('[', k);
    var depth = 0, inStr = false, esc = false;
    for (var i = lb; i < s.length; i++) {
      var c = s.charAt(i);
      if (inStr) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inStr = false; continue; }
      if (c === '"') { inStr = true; continue; }
      if (c === '[') depth++;
      else if (c === ']') { depth--; if (depth === 0) { arrStr = s.slice(lb, i + 1); break; } }
    }
  }
  if (!arrStr) {
    // 兜底：找最后一个顶层 JSON 数组（含 "单号" 字段）
    var re = /\[\s*\{[\s\S]*?\}\s*\]/g, mm, last = '';
    while ((mm = re.exec(s))) if (/"单号"/.test(mm[0])) last = mm[0];
    arrStr = last;
  }
  if (!arrStr) return null;
  try { var arr = JSON.parse(arrStr); return (arr && Object.prototype.toString.call(arr) === '[object Array]') ? arr : null; }
  catch (e) { return null; }
}

function qcDoubaoBatchApply() {
  if (!QC_DOUBAO_BATCH_IDS.length) { showToast('请先打开批量兜底并复制指令', 'error'); return; }
  var ta = document.getElementById('qcDoubaoBatchText');
  var content = String(ta && ta.value || '').trim();
  if (!content) { showToast('请先把豆包的判分回复整段粘贴进来', 'error'); return; }
  var arr = qcDoubaoParseBatch(content);
  if (!arr || !arr.length) {
    var st0 = document.getElementById('qcDoubaoBatchStatus');
    if (st0) { st0.style.color = 'var(--danger)'; st0.textContent = '解析失败：没找到 DUOBAO_BATCH_JSON 数组，或 JSON 格式有误。请让豆包只输出要求的 JSON 数组。'; }
    showToast('解析失败：未找到有效的批量 JSON 数组', 'error');
    return;
  }
  var doneN = 0, failN = 0, skipped = [];
  var batchId = qcAiBatchNow();
  for (var a = 0; a < arr.length; a++) {
    var item = arr[a] || {};
    var seq = Number(item['序号']);
    var idx = (seq >= 1 && seq <= QC_DOUBAO_BATCH_IDS.length) ? QC_DOUBAO_BATCH_IDS[seq - 1] : -1;
    // 序号不对时按单号精确匹配兜底
    if (idx < 0 && item['单号']) {
      for (var q = 0; q < QC_DOUBAO_BATCH_IDS.length; q++) {
        if (String(results[QC_DOUBAO_BATCH_IDS[q]].order || '') === String(item['单号'])) { idx = QC_DOUBAO_BATCH_IDS[q]; break; }
      }
    }
    if (idx < 0) { failN++; skipped.push('第' + (a + 1) + '条(序号/单号对不上)'); continue; }
    var r = results[idx];
    if (!r || r.aiFinalized) { failN++; skipped.push('序号' + seq + '(已定型)'); continue; }
    try {
      // 单条 JSON 对象转成与自动判分一致的单条回复文本，复用同一构造函数
      var one = JSON.stringify(item);
      var judged = qcAiBuildResultFromContent(r, one, '豆包网页（批量表格）');
      var appealKeep = r.appeal, adjustKeep = r.appealAdjusted;
      for (var f in judged) if (Object.prototype.hasOwnProperty.call(judged, f)) r[f] = judged[f];
      r.aiBatch = batchId;
      if (appealKeep) r.appeal = appealKeep;
      if (adjustKeep) r.appealAdjusted = adjustKeep;
      try { if (typeof normalizeResultAppeal === 'function') normalizeResultAppeal(r); } catch (e) {}
      doneN++;
    } catch (e) { failN++; skipped.push('序号' + seq + '(' + String((e && e.message) || e).slice(0, 30) + ')'); }
  }
  qcAiMarkBatch(batchId);
  try { renderDetailTable(); } catch (e) {}
  try { if (typeof qcSyncDashboard === 'function') qcSyncDashboard(); else renderDashboard(); } catch (e) {}
  try { cloudSaveState(); } catch (e) {}
  var st = document.getElementById('qcDoubaoBatchStatus');
  if (st) {
    st.style.color = doneN ? 'var(--success)' : 'var(--danger)';
    st.textContent = '完成：成功 ' + doneN + ' 条，失败 ' + failN + ' 条' + (skipped.length ? '（' + skipped.join('；') + '）' : '') + '。成功的条目已锁定，与自动判分同一口径。';
  }
  showToast('豆包批量回填：成功 ' + doneN + ' 条，失败 ' + failN + ' 条', doneN ? 'success' : 'error');
}

// 【R32】详情页「AI 模型重跑（单条）」：与「质检标准 → AI 主判分」完全同一套判定链路
//   （qcAiJudgeOne + 批次号 + aiPrev 快照），只是作用域限定为当前这一单，判完即定型并同步云端。
var QC_AI_ONE_RUNNING = false;
function qcAiRerunOne(index) {
  if (typeof requireAdmin === 'function' && !requireAdmin('AI 模型重跑（单条）')) return;
  var r = results[index];
  if (!r) { showToast('未找到这一单', 'error'); return; }
  // 【20261127 硬约束】已定型单禁止任何形式再调用大模型；如需更改请走规则/豆包/人工申诉
  if (r.aiFinalized) { showToast('本单已 AI 定型，不允许重跑；如需更改请用规则引擎 / 豆包 / 人工申诉', 'error'); return; }
  if (QC_AI_ONE_RUNNING) { showToast('正在判定中，请稍候…', 'error'); return; }
  // 无法质检 / 参考案例：主判分不会判这类单，先确认再跑
  var _nonAssessed = (r.totalScore === -1) || (typeof isReferenceCaseResult === 'function' && isReferenceCaseResult(r));
  if (_nonAssessed) {
    try { if (!window.confirm('这单当前是「无法质检 / 参考案例」，AI 主判分正常不会判它。仍要对本单重跑 AI 判分吗？')) return; } catch (e) {}
  }
  var _prov = qcAiProvider();
  var key = qcAiLoadKey(_prov.id);
  // 【20261201】公司接口无需 API Key，不弹窗索取
  if (!key && !_prov.noKey) {
    try {
      key = String(window.prompt('请输入「' + _prov.label + '」的 API Key（只存本机浏览器）\n申请地址：' + (_prov.keyUrl || '见服务商控制台'), '') || '').trim();
    } catch (e) { key = ''; }
    if (!key) { showToast('缺少 API Key，无法重跑', 'error'); return; }
    qcAiSaveKey(key, _prov.id);
  }
  if (!_prov.direct && !qcAiGetProxyUrl()) { showToast('当前服务商需云函数代理，但代理不可用；请改选「直连」服务商', 'error'); return; }
  QC_AI_ONE_RUNNING = true;
  var _btn = document.getElementById('qcAiRerunBtn');
  var _st = document.getElementById('qcAiRerunStatus');
  if (_btn) { _btn.disabled = true; _btn.textContent = '🤖 判定中…'; }
  if (_st) { _st.style.color = '#1d4ed8'; _st.textContent = '正在加载最新知识库与质检标准…'; }
  var batchId = qcAiBatchNow();
  // 已定型单已被上方拦截，此处 prevSnap 恒为 null（保留变量避免下方引用报错）
  var prevSnap = null;
  // 【20261127】单条判定同样先刷新知识库，保证依据链接云端最新知识+标准
  qcAiRefreshKnowledgeBeforeRun().then(function() {
  if (_st) { _st.textContent = '正在调用大模型对当前这一单判分，约需 10–30 秒…'; }
  qcAiJudgeOne(r, key).then(function(judged) {
    var appealKeep = r.appeal, adjustKeep = r.appealAdjusted;
    for (var f in judged) if (Object.prototype.hasOwnProperty.call(judged, f)) r[f] = judged[f];
    if (prevSnap) r.aiPrev = prevSnap;
    r.aiBatch = batchId;
    if (appealKeep) r.appeal = appealKeep;
    if (adjustKeep) r.appealAdjusted = adjustKeep;
    try { if (typeof normalizeResultAppeal === 'function') normalizeResultAppeal(r); } catch (e) {}
    qcAiMarkBatch(batchId);
    QC_AI_ONE_RUNNING = false;
    try { renderDetailTable(); } catch (e) {}
    try { if (typeof qcSyncDashboard === 'function') qcSyncDashboard(); else renderDashboard(); } catch (e) {}
    try { if (typeof showDetail === 'function') showDetail(index); } catch (e) {}
    try { cloudSaveState(); } catch (e) {}
    var _pf = (prevSnap && prevSnap.totalScore != null && prevSnap.totalScore !== -1) ? (prevSnap.totalScore + ' 分') : '-';
    var msg = 'AI 重跑完成：' + (r.grade || '-') + ' / ' + (r.totalScore === -1 ? '-' : r.totalScore + ' 分')
      + (r.redlineViolation ? '（平台禁忌红线 · 整单 0 分）' : '')
      + (prevSnap ? '｜重判前：' + (prevSnap.grade || '-') + ' / ' + _pf : '');
    try { showToast(msg, 'success'); } catch (e) {}
  }).catch(function(e) {
    QC_AI_ONE_RUNNING = false;
    var b2 = document.getElementById('qcAiRerunBtn');
    if (b2) { b2.disabled = false; b2.textContent = '🤖 AI 模型重跑（仅本单）'; }
    var s2 = document.getElementById('qcAiRerunStatus');
    if (s2) { s2.style.color = '#b91c1c'; s2.textContent = '判定失败：' + String((e && e.message) || e) + '（本单原结果未改动）'; }
    try { showToast('AI 重跑失败：' + String((e && e.message) || e), 'error'); } catch (e2) {}
  });
  });
}
function qcAiGradeAllStop() {
  QC_AI_BULK.aborted = true;
  // 中止时若所有 worker 都已停止领任务但尚有在途请求，等它们回来后由 cursor>=total 分支收尾；
  // 这里兜底：若已无 active worker 立即给出中止提示
  try { if (QC_AI_BULK.active <= 0 && !QC_AI_BULK.finished) { QC_AI_BULK.finished = true; QC_AI_BULK.running = false; qcAiLockRelease(); QC_AI_TEST_RERUN = false; var p = document.getElementById('qcAiBulkStatus'); if (p) p.textContent = '已中止。已完成 ' + QC_AI_BULK.done + ' 条。'; } } catch (e) {}
}
// 【20261130ap】中途只写本机进度快照，不写云端：
// 导入的明细在 AI 全部判完前属于半成品，按用户要求「导入数据明细不推送、全部判完才一次性同步」，
// 故取消原每 20 条 cloudSaveState()。本机快照（zcAiProgressRecord）已逐条增量写 localStorage，
// 崩溃/关页面不会丢进度；云端只在全部判完后由 finish() 统一写一次。
var _qcAiBulkSavedAt = 0;
function _qcAiBulkCheckpoint() {
  if (QC_AI_BULK.done - _qcAiBulkSavedAt < 20) return;
  _qcAiBulkSavedAt = QC_AI_BULK.done;
  try {
    var p = document.getElementById('qcAiBulkStatus');
    if (p) p.textContent = (p.textContent || '') + ' 〔本机已存 ' + QC_AI_BULK.done + ' 条，待全部判完同步云端〕';
  } catch (e) {}
}
// 【R20】模式开关：切换 AI 主判分 / 规则引擎，切换后按当前模式全量重算
function qcAiPrimaryToggle(on) {
  if (typeof requireAdmin === 'function' && !requireAdmin('切换判分模式')) return;
  qcAiPrimarySet(!!on);
  try { showToast(on ? '已启用 AI 主判分：请点「AI 全量重判」让新明细定型' : '已回退规则引擎：点「刷新数据」按规则重算', 'success'); } catch (e) {}
  if (!on && typeof runQualityCheck === 'function') { try { runQualityCheck(); } catch (e) {} }
}
// 【R20】从质检标准页面板启动判分：默认只处理未判分单；testMode=true 仅由「🧪 测试重跑」调用
function qcAiGradeAllStartWithMode(testMode) {
  if (typeof requireAdmin === 'function' && !requireAdmin(testMode ? '测试重跑（已定型单）' : 'AI 全量重判')) return;
  if (QC_AI_BULK.running) { showToast('AI 判分正在进行中，请等待完成', 'error'); return; }
  var _prov = qcAiProvider();
  var bulkKey = document.getElementById('qcAiBulkKey');
  var modalKey = document.getElementById('qcAiKey');
  var key = String((bulkKey && bulkKey.value) || '').trim();
  if (!key) key = qcAiLoadKey(_prov.id);
  // 【20261201】公司接口无需 API Key
  if (!key && !_prov.noKey) { showToast('请先粘贴「' + _prov.label + '」的 API Key（面板上方有申请入口）', 'error'); return; }
  if (!_prov.noKey) qcAiSaveKey(key, _prov.id);
  if (modalKey) modalKey.value = key;
  if (bulkKey) bulkKey.value = key;
  if (testMode) {
    // 测试重跑硬上限 20 条：足够验证效果，又不会拖垮免费模型/云端流量
    var limEl = document.getElementById('qcAiLimitInput');
    var lim = parseInt(limEl && limEl.value, 10);
    if (!lim || lim < 1) lim = 20;
    if (lim > 20) { showToast('测试重跑最多 20 条（保护链接稳定性），请把「本次条数」改小', 'error'); return; }
    if (limEl) limEl.value = lim;
  }
  // 【20261127】云端互斥锁：先抢锁，成功才开跑，防止多人同时判分互相覆盖
  var st = document.getElementById('qcAiBulkStatus');
  if (st) st.textContent = '正在检查是否有其他人在判分…';
  qcAiLockAcquire().then(function(r) {
    if (!r.ok) {
      if (st) st.textContent = '';
      showToast('已有「' + (r.holder || '其他管理员') + '」正在跑 AI 判分；同一时刻只允许一人判分，请等对方完成后再试。', 'error');
      return;
    }
    qcAiLockStartHeartbeat();
    if (st) st.textContent = '正在从云端加载最新知识库与质检标准…';
    qcAiRefreshKnowledgeBeforeRun().then(function() {
      if (st) st.textContent = '';
      qcAiGradeAll(!!testMode);
    });
  });
}
function qcAiGradeAllStart() { qcAiGradeAllStartWithMode(false); }
function qcAiTestRerunStart() { qcAiGradeAllStartWithMode(true); }
// 【测试阶段】撤销上次测试重跑：从本机备份恢复原判定，写回云端，锁保护避免并发覆盖
function qcAiTestRerunUndo() {
  if (typeof requireAdmin === 'function' && !requireAdmin('撤销测试重跑')) return;
  if (QC_AI_BULK.running) { showToast('判分进行中，请先「⏹ 中止」再撤销', 'error'); return; }
  var raw = '';
  try { raw = localStorage.getItem(QC_AI_TEST_BACKUP_KEY); } catch (e) {}
  if (!raw) { showToast('没有测试重跑备份可撤销', 'error'); return; }
  var bak = null;
  try { bak = JSON.parse(raw); } catch (e) { showToast('备份读取失败，请联系管理员', 'error'); return; }
  qcAiLockAcquire().then(function(r) {
    if (!r.ok) { showToast('已有「' + (r.holder || '其他管理员') + '」正在操作，请稍后再撤销', 'error'); return; }
    var items = bak.items || [];
    for (var j = 0; j < items.length; j++) {
      var it = items[j], rr = results[it.i];
      if (!rr) continue;
      for (var f in it) {
        if (!Object.prototype.hasOwnProperty.call(it, f) || f === 'i') continue;
        rr[f] = it[f];
      }
    }
    try { localStorage.removeItem(QC_AI_TEST_BACKUP_KEY); } catch (e) {}
    try { renderDetailTable(); } catch (e) {}
    try { if (typeof qcSyncDashboard === 'function') qcSyncDashboard(); else renderDashboard(); } catch (e) { try { renderDashboard(); } catch (e2) {} }
    try { saveDataToUrl(); } catch (e) {}
    try { var _sv = cloudSaveState(); if (_sv && _sv.catch) _sv.catch(function () {}); } catch (e) {}
    qcAiLockRelease();
    showToast('已撤销测试重跑，恢复 ' + items.length + ' 条原判定', 'success');
  });
}


function qcAiUndoAdopt() {
  if (typeof requireAdmin === 'function' && !requireAdmin('撤回 AI 采纳')) return;
  var idx = _qcAiIndex, r = results[idx];
  if (!r || !r.aiAdopted || !r.aiAdopt) { showToast('本单没有可撤回的 AI 采纳', 'error'); return; }
  var a = r.aiAdopt;
  if (a.originalScores) r.scores = JSON.parse(JSON.stringify(a.originalScores));
  r.totalScore = a.originalTotal != null ? a.originalTotal : r.totalScore;
  r.grade = a.originalGrade != null ? a.originalGrade : determineGrade(r.totalScore);
  for (var dn in (a.originalScores || {})) {
    if (!Object.prototype.hasOwnProperty.call(a.originalScores, dn)) continue;
    if (r.details && r.details[dn] && r.details[dn].issues) {
      var iss = r.details[dn].issues;
      for (var i = iss.length - 1; i >= 0; i--) if (String(iss[i]).indexOf('AI 复核采纳：') === 0) iss.splice(i, 1);
      if (r.scores[dn] !== undefined) r.details[dn].grade = qcDimGradeForScore(dn, r.scores[dn]);
    }
  }
  r.aiAdopted = false; r.aiAdopt = null;
  try { renderDetailTable(); } catch (e) {}
  try { if (typeof qcSyncDashboard === 'function') qcSyncDashboard(); else renderDashboard(); } catch (e) { try { renderDashboard(); } catch (e2) {} }
  try { saveDataToUrl(); } catch (e) {}
  var adoptBtn = document.getElementById('qcAiAdoptBtn');
  if (adoptBtn) { adoptBtn.disabled = false; adoptBtn.textContent = '✅ 采纳 AI 分数到本单'; }
  var adoptState = document.getElementById('qcAiAdoptState');
  if (adoptState) adoptState.textContent = '已撤回，恢复原分数';
  if (typeof showToast === 'function') showToast('已撤回 AI 采纳，恢复原分数', 'success');
  try { cloudSaveState().catch(function () {}); } catch (e) {}
}
function closeModal() { var ov = document.getElementById('detailModal'); if (ov) { ov.classList.remove('show'); ov.classList.remove('minimized'); } }
function closeRecordModal() { var ov = document.getElementById('recordModal'); if (ov) ov.classList.remove('show'); }
function toggleModalMinimize() { var ov = document.getElementById('detailModal'); if (ov) ov.classList.toggle('minimized'); }
function closeAppealModal() { document.getElementById('appealModal').classList.remove('show'); }
function appealAttachmentList(appeal) {
  var list = appeal.attachments || [];
  if (!list.length) return '<div style="margin-top:8px;color:var(--gray-400);">暂无附件</div>';
  var html = '<div class="appeal-attachment-list">';
  for (var i = 0; i < list.length; i++) {
    var a = list[i];
    html += '<div class="appeal-attachment-item"><span>' + escHtml(a.name || '附件') + '（' + Math.max(1, Math.round((a.size || 0) / 1024)) + ' KB）</span><button class="btn-link" onclick="openAppealAttachmentByIndex(' + i + ')">查看</button></div>';
  }
  return html + '</div>';
}
function qcAppealScoreId(dim) { return 'appealScore-' + String(dim == null ? '' : dim).replace(/[^0-9A-Za-z\u3400-\u9fff]/g, '_'); }
function renderAppealReviewModules(result) {
  var modules = getAppealReviewModules(result);
  var html = '<div class="appeal-module-list">';
  for (var ri = 0; ri < modules.length; ri++) {
    var dim = modules[ri];
    var det = (result.details && result.details[dim]) || {};
    var cur = result.scores ? result.scores[dim] : undefined;
    var curVal = (cur === undefined || cur === null || Number(cur) < 0 || isNaN(Number(cur))) ? '' : Number(cur);
    var max = getDimMax(dim) || 0;
    var sid = qcAppealScoreId(dim);
    html += '<div class="appeal-module-item appeal-module-score">'
      + '<label class="appeal-module-head"><input type="checkbox" name="appealReviewModules" value="' + escHtml(dim) + '" checked> <b>' + escHtml(dim) + '</b>'
      + '<span class="appeal-orig">原得分 <b>' + (curVal === '' ? '-' : curVal) + '</b> / ' + max + ' 分 · 原等级 ' + escHtml(det.grade || '-') + '</span></label>'
      + renderDimensionReasonHtml(dim, det, result, '自动打分理由（含回邮证据）')
      + '<div class="appeal-score-row"><span class="appeal-score-cap">组长重新打分</span>'
      + '<input type="number" class="appeal-score-input" id="' + sid + '" data-dim="' + escHtml(dim) + '" min="0" max="' + max + '" step="1" value="' + (curVal === '' ? 0 : curVal) + '" oninput="qcAppealPreview()" onchange="qcAppealPreview()">'
      + '<span class="appeal-score-total">/ ' + max + ' 分</span>'
      + '<span class="appeal-score-grade" id="' + sid + '-grade">' + escHtml(qcDimGradeForScore(dim, curVal === '' ? 0 : curVal)) + '</span>'
      + '<button type="button" class="btn-link" onclick="qcAppealSetScore(\'' + sid + '\',' + max + ')">按满分</button>'
      + '<button type="button" class="btn-link" onclick="qcAppealSetScore(\'' + sid + '\',' + (curVal === '' ? 0 : curVal) + ')">恢复原分</button>'
      + '</div></div>';
  }
  html += '</div>';
  document.getElementById('appealReviewModuleList').innerHTML = html || '<div style="color:var(--gray-500);font-size:12px;">暂无待复核模块</div>';
  qcAppealPreview();
}
function qcAppealSetScore(sid, val) {
  var el = document.getElementById(sid);
  if (!el) return;
  el.value = val;
  qcAppealPreview();
}
function qcAppealCollectScores() {
  var out = {};
  var box = document.getElementById('appealReviewModuleList');
  if (!box) return out;
  var inputs = box.querySelectorAll('.appeal-score-input');
  for (var i = 0; i < inputs.length; i++) {
    var dim = inputs[i].getAttribute('data-dim');
    var v = Number(inputs[i].value);
    if (isNaN(v)) v = 0;
    var max = getDimMax(dim) || 0;
    if (v < 0) v = 0;
    if (max > 0 && v > max) v = max;
    out[dim] = Math.round(v);
  }
  return out;
}
function qcAppealPreview() {
  var idx = Number(document.getElementById('appealRecordIndex').value);
  var r = results[idx];
  var box = document.getElementById('appealReviewModuleList');
  if (!r || !box) return;
  var scores = JSON.parse(JSON.stringify(r.scores || {}));
  var inputs = box.querySelectorAll('.appeal-score-input');
  var changed = 0;
  for (var i = 0; i < inputs.length; i++) {
    var dim = inputs[i].getAttribute('data-dim');
    var max = getDimMax(dim) || 0;
    var v = Number(inputs[i].value);
    if (isNaN(v)) v = 0;
    if (v < 0) v = 0;
    if (max > 0 && v > max) v = max;
    scores[dim] = v;
    var gEl = document.getElementById(qcAppealScoreId(dim) + '-grade');
    if (gEl) {
      var g = qcDimGradeForScore(dim, v);
      gEl.textContent = g;
      gEl.className = 'appeal-score-grade' + (g === '不达标' ? ' is-fail' : (g === '优秀' ? ' is-excellent' : ' is-pass'));
    }
    if (Number(r.scores && r.scores[dim]) !== v) changed++;
  }
  var total = 0;
  for (var d = 0; d < DIM_NAMES.length; d++) if (scores[DIM_NAMES[d]] >= 0 && DIM_NAMES[d] !== '平台禁忌') total += scores[DIM_NAMES[d]];
  var before = Number(r.totalScore);
  if (isNaN(before)) before = 0;
  var grade = determineGrade(total);
  var delta = total - before;
  var el = document.getElementById('appealRecalcPreview');
  if (!el) return;
  el.innerHTML = '<span class="recalc-label">重算后总分</span>'
    + '<span class="recalc-old"><s>' + before + ' 分</s> ' + escHtml(r.grade || '') + '</span>'
    + '<span class="recalc-arrow">→</span>'
    + '<span class="recalc-new">' + total + ' 分</span>'
    + '<span class="recalc-grade' + (grade === '不达标' ? ' is-fail' : '') + '">' + escHtml(grade) + '</span>'
    + (changed ? '<span class="recalc-delta">改了 ' + changed + ' 项（' + (delta > 0 ? '+' : '') + delta + ' 分）</span>' : '<span class="recalc-delta is-idle">未改动任何项</span>');
}
function qcAppealBulkScore(mode) {
  var box = document.getElementById('appealReviewModuleList');
  if (!box) return;
  var idx = Number(document.getElementById('appealRecordIndex').value);
  var r = results[idx];
  var inputs = box.querySelectorAll('.appeal-score-input');
  for (var i = 0; i < inputs.length; i++) {
    var dim = inputs[i].getAttribute('data-dim');
    if (mode === 'max') { inputs[i].value = getDimMax(dim) || 0; }
    else {
      var orig = r && r.scores ? Number(r.scores[dim]) : 0;
      inputs[i].value = (isNaN(orig) || orig < 0) ? 0 : orig;
    }
  }
  qcAppealPreview();
}
function openAppealModal(index) {
  var r = results[index];
  if (!r) return;
  normalizeResultAppeal(r);
  document.getElementById('appealRecordIndex').value = index;
  document.getElementById('appealReason').value = r.appeal.reason || '';
  document.getElementById('appealReviewReason').value = r.appeal.reviewReason || '';
  document.getElementById('appealFiles').value = '';
  document.getElementById('appealReviewFiles').value = '';
  document.getElementById('appealAddToKnowledge').checked = !!r.appeal.referenceAdded;
  var appealModules = getAppealSubmitModules(r);
  var reviewModules = getAppealReviewModules(r);
  var defaultReviewModules = reviewModules;
  var moduleHtml = '<div class="appeal-module-list">';
  for (var mi = 0; mi < appealModules.length; mi++) { var md = appealModules[mi], mdet = r.details && r.details[md] || {}, mscore = r.scores && r.scores[md]; moduleHtml += '<label class="appeal-module-item"><input type="checkbox" name="appealModules" value="' + escHtml(md) + '" checked> <b>' + escHtml(md) + '</b> <span class="score-badge ' + (mdet.grade === '不达标' ? 'score-fail' : 'score-pass') + '">' + (mscore === -1 ? '-' : mscore) + '分 / ' + escHtml(mdet.grade || '-') + '</span>' + renderDimensionReasonHtml(md, mdet, r, '自动打分理由（含回邮证据）') + '</label>'; }
  moduleHtml += '</div>';
  document.getElementById('appealModuleList').innerHTML = moduleHtml;
  renderAppealReviewModules(r);
  var _rvLine = document.getElementById('appealReviewerLine');
  if (_rvLine) { var _rvLabel = qcReviewerLabel(); _rvLine.innerHTML = '当前复核身份：' + (_rvLabel ? '<b>' + escHtml(_rvLabel) + '</b>' : '<span style="color:var(--danger);">未设置（请到「客服组织架构」选择组长身份）</span>'); }
  document.getElementById('appealCurrentStatus').innerHTML = appealStatusBadge(r.appeal.status);
  document.getElementById('appealHistory').innerHTML = (r.appeal.submittedAt || r.appeal.reviewedAt) ? '<div class="appeal-review-box"><b>申诉理由：</b>' + escHtml(r.appeal.reason || '-') + '<br><b>提交时间：</b>' + escHtml(r.appeal.submittedAt || '-') + (r.appeal.reviewedAt ? '<br><b>审核理由：</b>' + escHtml(r.appeal.reviewReason || '-') + '<br><b>复核人：</b>' + escHtml(r.appeal.reviewer || '-') + '<br><b>审核时间：</b>' + escHtml(r.appeal.reviewedAt || '-') : '') + '</div>' : '';
  document.getElementById('appealExistingFiles').innerHTML = appealAttachmentList(r.appeal);
  // 复核申诉面板上方展示回邮数据块（与明细详情完全一致，按订单号对应）
  var _rb = document.getElementById('appealReplyBlock');
  if (_rb) _rb.innerHTML = buildReplyDataBlockHtml(r, 'appealReplyChat_' + index);
  document.getElementById('appealSubmitPanel').style.display = r.appeal.status === '无申诉' ? 'block' : 'none';
  var _rvShow = (r.appeal.status === '待审核' && reviewModules.length);
  var _canRv = (typeof qcCanReviewResult === 'function') ? qcCanReviewResult(r) : true;
  document.getElementById('appealReviewPanel').style.display = (_rvShow && _canRv) ? 'block' : 'none';
  if (_rvShow && !_canRv && _rvLine) _rvLine.innerHTML += ' <span style="color:var(--danger);font-weight:600;">· 没有这一单的复核权限</span>';
  document.getElementById('appealModalTitle').textContent = '申诉：' + (r.order || '当前质检记录');
  document.getElementById('appealModal').classList.add('show');
}
function appealFileKey(index, file) { var r = results[index]; var base = String((r && r.recordKey) || ('record-' + index)).replace(/[^a-zA-Z0-9_-]/g, '_'); var name = String(file.name || 'attachment').replace(/[^a-zA-Z0-9._-]/g, '_'); return base + '/' + Date.now() + '-' + name; }
function validateAppealFiles(files) { if (files.length > 5) throw new Error('一次最多上传5个附件'); for (var i = 0; i < files.length; i++) { if (files[i].size > 10 * 1024 * 1024) throw new Error('单个附件不能超过10MB'); if (!/^image\/(png|jpeg|jpg|gif|webp)$/.test(files[i].type) && files[i].type !== 'application/pdf') throw new Error('只支持PNG、JPG、GIF、WEBP或PDF附件'); } }
function uploadAppealFiles(index, files) {
  if (!files.length) return Promise.resolve([]);
  if (!cloudApp || !cloudApp.storage || typeof cloudApp.storage.from !== 'function') return Promise.reject(new Error('云端附件存储尚未初始化'));
  try { validateAppealFiles(files); } catch (e) { return Promise.reject(e); }
  var bucket = cloudApp.storage.from('qc-appeals');
  var uploaded = [];
  var chain = Promise.resolve();
  for (var i = 0; i < files.length; i++) (function(file) { chain = chain.then(function() { var path = appealFileKey(index, file); return bucket.upload(path, file).then(function(res) { if (res && res.error) throw res.error; uploaded.push({ path: path, name: file.name, size: file.size, type: file.type, uploadedAt: new Date().toISOString() }); }); }); })(files[i]);
  return chain.then(function() { return uploaded; });
}
function openAppealAttachmentByIndex(attachmentIndex) { var index = Number(document.getElementById('appealRecordIndex').value); var r = results[index]; var attachment = r && r.appeal && r.appeal.attachments ? r.appeal.attachments[attachmentIndex] : null; if (!attachment) { showToast('附件地址不可用', 'error'); return; } openAppealAttachment(attachment.path, attachment.name); }
function openAppealAttachment(path, name) { if (!path || !cloudApp || !cloudApp.storage) { showToast('附件地址不可用', 'error'); return; } cloudApp.storage.from('qc-appeals').createSignedUrl(path, 3600).then(function(res) { var url = res && (res.fullSignedURL || res.signedUrl || res.url); if (!url) throw new Error('未获取到附件访问地址'); window.open(url, '_blank'); }).catch(function(err) { showToast('附件打开失败：' + ((err && (err.message || err.details)) || '请稍后重试'), 'error'); }); }
function saveAppeal(index, action) {
  var r = results[index];
  if (!r) return;
  normalizeResultAppeal(r);
  if (action === 'submit' && r.appeal.status !== '无申诉') { showToast('该质检已提交过申诉，不能重复提交', 'error'); return; }
  if (action !== 'submit') {
    if (!requireAppealReviewer(r)) return;
    if (r.appeal.status !== '待审核') { showToast('只有「待审核」状态可以复核打分', 'error'); return; }
  }
  var reason = String((document.getElementById(action === 'submit' ? 'appealReason' : 'appealReviewReason') || {}).value || '').trim();
  if (!reason) { showToast(action === 'submit' ? '请填写申诉理由' : '请填写复核说明', 'error'); return; }
  var filesEl = document.getElementById(action === 'submit' ? 'appealFiles' : 'appealReviewFiles');
  var files = filesEl ? filesEl.files : [];
  var selectedModules = action === 'submit' ? getCheckedValues('appealModuleList', 'appealModules') : getCheckedValues('appealReviewModuleList', 'appealReviewModules');
  if (!selectedModules.length) { showToast('请至少选择一个模块', 'error'); return; }
  // 【2026-11-23 业务规则①】申诉被拒：不达标邮件不允许改成达标分数——提前拦截，不再等保存后弹窗报错。
  // 组长需把分数改回不达标，或改选「申诉通过」后重新打分（通过不限制分数，允许多项不达标/部分达标/全部达标）。
  if (action === 'reject') {
    var _rvBox = document.getElementById('appealReviewModuleList');
    var _rvInputs = _rvBox ? _rvBox.querySelectorAll('.appeal-score-input') : [];
    var _badDims = [];
    for (var _vi = 0; _vi < _rvInputs.length; _vi++) {
      var _dimV = _rvInputs[_vi].getAttribute('data-dim');
      var _valV = Number(_rvInputs[_vi].value); if (isNaN(_valV)) _valV = 0;
      var _gV = qcDimGradeForScore(_dimV, _valV);
      if (_gV === '达标' || _gV === '优秀') _badDims.push(_dimV + '（' + _valV + ' 分 / ' + _gV + '）');
    }
    if (_badDims.length) {
      showToast('申诉被拒时，分数应保持不达标：' + _badDims.join('、') + '。请把这些模块改回不达标分数，或选择「申诉通过」后重新打分', 'error');
      return;
    }
  }
  var scoreMap = action === 'submit' ? {} : qcAppealCollectScores();
  var beforeTotal = Number(r.totalScore);
  if (isNaN(beforeTotal)) beforeTotal = 0;
  var submitButton = document.getElementById(action === 'submit' ? 'appealSubmitButton' : (action === 'approve' ? 'appealApproveButton' : 'appealRejectButton'));
  if (submitButton) submitButton.disabled = true;
  uploadAppealFiles(index, files).then(function(newFiles) {
    if (action === 'submit') {
      r.appeal.status = '待审核'; r.appeal.reason = reason; r.appeal.submittedAt = new Date().toISOString();
      r.appeal.reviewReason = ''; r.appeal.reviewer = ''; r.appeal.reviewedAt = '';
      r.appeal.modules = selectedModules; r.appeal.moduleDecisions = {}; r.appeal.moduleReviewReasons = {}; r.appeal.moduleScores = {};
    } else {
      var rv = qcGetReviewer();
      r.appeal.reviewer = rv ? (rv.name + '（' + rv.group + '组长）') : '管理员';
      r.appeal.reviewedAt = new Date().toISOString();
      r.appeal.reviewReason = reason;
      r.appeal.modules = r.appeal.modules.length ? r.appeal.modules : selectedModules;
      r.appeal.moduleScores = r.appeal.moduleScores || {};
      for (var si = 0; si < selectedModules.length; si++) {
        var dim = selectedModules[si];
        var orig = Number(r.scores && r.scores[dim]);
        if (isNaN(orig)) orig = 0;
        var val = Number(scoreMap[dim]);
        if (isNaN(val)) val = orig;
        if (action === 'approve') {
          r.appeal.moduleScores[dim] = Math.round(val);
          // 【20261202h】同意即通过：不再用「分数是否变化」判定维度，避免组长复核填同分时误判被拒
          r.appeal.moduleDecisions[dim] = '通过';
        } else {
          r.appeal.moduleDecisions[dim] = '被拒';
        }
        r.appeal.moduleReviewReasons[dim] = reason;
      }
      updateAppealStatusFromModules(r);
      applyAppealApprovedGrade(r);
      // 【20261202h/i】同意申诉：清除 AI 判分结论 + 被改判维度旧理由
      if (action === 'approve') qcClearAiConclusionForAppeal(r, getAppealApprovedModules(r));
      // 以「重算后总分是否变化」作为申诉通过/被拒的最终依据
      // 【20261202f】同 qcDetailAppealDecide：按动作判定，避免二次审核误判；拒绝不改分。
      r.appeal.status = (action === 'approve') ? '申诉通过' : '申诉被拒';
      if (action === 'approve' && document.getElementById('appealAddToKnowledge') && document.getElementById('appealAddToKnowledge').checked && (r.appeal.status === '申诉通过' || r.appeal.status === '部分通过')) addAppealReferenceKnowledge(r);
    }
    r.appeal.attachments = (r.appeal.attachments || []).concat(newFiles);
    renderDetailTable();
    try { if (typeof qcSyncDashboard === 'function') qcSyncDashboard(); else renderDashboard(); } catch (e) { try { renderDashboard(); } catch (e2) {} }
    closeAppealModal();
    saveDataToUrl();
    // 追加式审计日志：这次申诉/审核动作独立写入云端，永不覆盖，供任何设备事后恢复
    try { qcAuditAppend(r, action); } catch (e) {}
    // 【20261202f】申诉/审核即时写云端（绕过 9 点批量闸门），让所有设备立刻看到一致状态
    return (typeof zcImmediateCloudSave === 'function' ? zcImmediateCloudSave() : cloudSaveState());
  }).then(function() {
    if (action === 'submit') { showToast('申诉已提交，状态为待审核', 'success'); return; }
    if (action === 'reject') { showToast('已按原分驳回申诉，总分保持不变', 'success'); return; }
    showToast('复核分数已生效：总分 ' + beforeTotal + ' → ' + r.totalScore + '（' + r.grade + '），看板已同步', 'success');
  }).catch(function(err) {
    showToast((err && err.message) || '申诉保存失败，请重试', 'error');
  }).finally(function() { if (submitButton) submitButton.disabled = false; });
}

// ============================================================
// 渲染：数据看板
// ============================================================

// ============================================================
// 看板环比引擎（2026-11-17）
// 口径只写在这里，界面上不出现任何说明文字：
//   · 自然周以周一为起点（周一 00:00 ~ 周日 24:00）
//   · 「本周」= 全部数据中最晚日期所在的自然周（数据驱动，不依赖系统时间）
//   · 「上周」= 紧邻的前一自然周；若该周无数据，回退到最近的更早有数据周
//     （回退是为了稀疏数据不至于整片空白，口径仍为「与上一有数据周相比」）
//   · 「历史均值」= 本周之前所有有数据周的该指标算术平均（每周等权）
//   · 比率类差值单位 pp，分值/计数类用原单位（分 / 条）
//   · 颜色按指标变好/变差：均分/达标率升=好，不达标率/不达标量/差距降=好，纯计数中性
// ============================================================
var WOW_CONTEXT = null;
var WOW_DIM_META = {};
function wowPad(n) { return String(n).padStart(2, '0'); }
function wowMonday(dateStr) {
  var s = String(dateStr == null ? '' : dateStr).trim();
  var m = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/.exec(s);
  if (!m) return '';
  var d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  if (isNaN(d.getTime())) return '';
  var wd = d.getDay();
  d.setDate(d.getDate() - (wd === 0 ? 6 : wd - 1));
  return d.getFullYear() + '-' + wowPad(d.getMonth() + 1) + '-' + wowPad(d.getDate());
}
function wowShiftMonday(key, deltaDays) {
  if (!key) return '';
  var p = key.split('-');
  var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]) + deltaDays);
  return d.getFullYear() + '-' + wowPad(d.getMonth() + 1) + '-' + wowPad(d.getDate());
}
function wowBuildContext(allRows) {
  WOW_DIM_META = {};
  var byWeek = {}, maxMonday = '';
  for (var i = 0; i < allRows.length; i++) {
    var k = wowMonday(allRows[i] && allRows[i].date);
    if (!k) continue;
    if (!byWeek[k]) byWeek[k] = [];
    byWeek[k].push(allRows[i]);
    if (k > maxMonday) maxMonday = k;
  }
  var keys = Object.keys(byWeek).sort();
  var prevKey = wowShiftMonday(maxMonday, -7);
  if (maxMonday && keys.indexOf(prevKey) < 0) {
    for (var j = keys.length - 1; j >= 0; j--) { if (keys[j] < maxMonday) { prevKey = keys[j]; break; } }
  }
  WOW_CONTEXT = {
    byWeek: byWeek, keys: keys, curKey: maxMonday, prevKey: prevKey,
    histKeys: keys.filter(function(k) { return k < maxMonday; })
  };
  return WOW_CONTEXT;
}
function wowDimMeta(dn) {
  if (WOW_DIM_META[dn]) return WOW_DIM_META[dn];
  var max = 0, pass = 0;
  for (var c = 0; c < STANDARDS.length; c++) {
    var cat = STANDARDS[c];
    for (var i = 0; i < cat.items.length; i++) {
      if (cat.items[i].name === dn) {
        max = cat.items[i].maxScore || 0;
        var levels = cat.items[i].levels || [];
        for (var j = 0; j < levels.length; j++) { if (levels[j].grade === '达标') { pass = levels[j].score || 0; break; } }
        break;
      }
    }
    if (max > 0) break;
  }
  WOW_DIM_META[dn] = { max: max, pass: pass };
  return WOW_DIM_META[dn];
}
function wowRawMetric(rows, metric) {
  if (!rows || !rows.length) return null;
  var i, r, n = rows.length;
  if (metric === 'total') { var t = 0; for (i = 0; i < n; i++) t += dashboardTotal(rows[i]); return t; }
  if (metric === 'valid') { var v = 0; for (i = 0; i < n; i++) v += dashboardValidTotal(rows[i]); return v; }
  if (metric === 'avg') { var s = 0, c = 0; for (i = 0; i < n; i++) { if (dashboardValidTotal(rows[i])) { s += dashboardScoreSum(rows[i]); c++; } } return c ? s / c : null; }
  if (metric === 'passRate') { var t2 = 0, p = 0; for (i = 0; i < n; i++) { t2 += dashboardTotal(rows[i]); p += dashboardPassCount(rows[i]); } return t2 ? p / t2 * 100 : null; }
  if (metric === 'failRate') { var t3 = 0, f = 0; for (i = 0; i < n; i++) { t3 += dashboardTotal(rows[i]); f += dashboardFailCount(rows[i]); } return t3 ? f / t3 * 100 : null; }
  if (metric.indexOf('grade:') === 0) { var g = metric.slice(6), cg = 0; for (i = 0; i < n; i++) if (rows[i].grade === g) cg++; return cg; }
  var dim = null;
  if (metric.indexOf('dimFailRate:') === 0) dim = metric.slice(12);
  else if (metric.indexOf('dimFailCount:') === 0) dim = metric.slice(14);
  else if (metric.indexOf('dimAvg:') === 0) dim = metric.slice(7);
  else if (metric.indexOf('dimGap:') === 0) dim = metric.slice(7);
  else if (metric.indexOf('dimPassRate:') === 0) dim = metric.slice(13);
  if (dim !== null) {
    var meta = wowDimMeta(dim), total = 0, fail = 0, sum = 0, scored = 0, passCnt = 0;
    for (i = 0; i < n; i++) {
      r = rows[i];
      total += dashboardTotal(r);
      var sc = r && r.scores ? r.scores[dim] : null;
      if (typeof sc === 'number' && sc >= 0) {
        scored++; sum += sc;
        if (r.details && r.details[dim] && r.details[dim].grade === '不达标') fail++;
        if (meta.pass && sc >= meta.pass) passCnt++;
      }
    }
    if (metric.indexOf('dimFailRate:') === 0) return total ? fail / total * 100 : null;
    if (metric.indexOf('dimFailCount:') === 0) return fail;
    if (metric.indexOf('dimAvg:') === 0) return scored ? sum / scored : null;
    if (metric.indexOf('dimGap:') === 0) return (meta.max && scored) ? meta.max - sum / scored : null;
    if (metric.indexOf('dimPassRate:') === 0) return scored ? passCnt / scored * 100 : null;
  }
  return null;
}
function wowMetricUnit(metric) {
  if (metric === 'passRate' || metric === 'failRate' || metric.indexOf('dimFailRate:') === 0 || metric.indexOf('dimPassRate:') === 0) return 'pp';
  if (metric === 'avg' || metric.indexOf('dimAvg:') === 0 || metric.indexOf('dimGap:') === 0) return '分';
  return '条';
}
function wowFmtDelta(cur, base, metric) {
  if (cur === null || base === null || !isFinite(cur) || !isFinite(base)) return { text: '—', good: null };
  var d = cur - base, unit = wowMetricUnit(metric), digits = unit === '条' ? 0 : 1;
  var text = (d > 0 ? '+' : d < 0 ? '−' : '') + Math.abs(d).toFixed(digits) + unit;
  var good = null;
  if (Math.abs(d) > 1e-9) {
    var higherBetter = (metric === 'avg' || metric === 'passRate' || metric.indexOf('dimAvg:') === 0 || metric.indexOf('dimPassRate:') === 0);
    var lowerBetter = (metric === 'failRate' || metric.indexOf('dimFailRate:') === 0 || metric.indexOf('dimFailCount:') === 0 || metric.indexOf('dimGap:') === 0);
    if (higherBetter) good = d > 0;
    else if (lowerBetter) good = d < 0;
  }
  return { text: text, good: good };
}
function wowCompare(rows, metric) {
  var ctx = WOW_CONTEXT;
  if (!ctx || !ctx.curKey) return null;
  function rowsOf(key) {
    var all = ctx.byWeek[key] || [];
    if (!rows || !rows.length) return all;
    return all.filter(function(r) { return rows.indexOf(r) >= 0; });
  }
  var cur = wowRawMetric(rowsOf(ctx.curKey), metric);
  var prev = ctx.prevKey ? wowRawMetric(rowsOf(ctx.prevKey), metric) : null;
  var histVals = [];
  for (var i = 0; i < ctx.histKeys.length; i++) {
    var v = wowRawMetric(rowsOf(ctx.histKeys[i]), metric);
    if (v !== null) histVals.push(v);
  }
  var hist = histVals.length ? histVals.reduce(function(a, b) { return a + b; }, 0) / histVals.length : null;
  return { cur: cur, prev: prev, hist: hist, wow: wowFmtDelta(cur, prev, metric), historical: wowFmtDelta(cur, hist, metric) };
}
function wowClass(r) { return r.good === null ? 'wow-flat' : (r.good ? 'wow-good' : 'wow-bad'); }
function wowTip(rows, metric) {
  var c = wowCompare(rows, metric);
  if (!c) return '';
  return '周度环比 ' + c.wow.text + ' ｜ 历史环比 ' + c.historical.text;
}
function wowKpiHtml(rows, metric) {
  var c = wowCompare(rows, metric);
  if (!c) return '';
  return '<div class="kpi-wow"><span class="' + wowClass(c.wow) + '" title="周度环比">周度 ' + c.wow.text + '</span>'
       + '<span class="' + wowClass(c.historical) + '" title="历史环比">历史 ' + c.historical.text + '</span></div>';
}
function wowApplyTitle(cell, tip) {
  if (!cell || !tip) return;
  var els = [cell], inner = cell.querySelectorAll('[title]');
  for (var i = 0; i < inner.length; i++) els.push(inner[i]);
  for (var j = 0; j < els.length; j++) {
    var old = els[j].getAttribute('title') || '';
    els[j].setAttribute('title', old ? old + '；' + tip : tip);
  }
}
function wowDecorateKPI(data) {
  var grid = document.getElementById('kpiGrid');
  if (!grid) return;
  var cards = grid.querySelectorAll('.kpi-card');
  var metrics = ['total', 'avg', 'passRate', 'failRate'];
  for (var i = 0; i < cards.length && i < metrics.length; i++) cards[i].insertAdjacentHTML('beforeend', wowKpiHtml(data, metrics[i]));
}
function wowDecorateGroupStats(data) {
  var wrap = document.getElementById('groupStatsWrap');
  if (!wrap) return;
  var table = wrap.querySelector('table');
  if (!table || !table.tBodies || !table.tBodies[0]) return;
  var rows = table.tBodies[0].rows, n = DIM_NAMES.length;
  for (var i = 0; i < rows.length; i++) {
    var cells = rows[i].cells;
    if (cells.length < 6 + 2 * n) continue;
    var gname = (cells[0].textContent || '').trim();
    var subset = gname === '汇总' ? data : data.filter(function(r) { return dashboardGroup(r) === gname; });
    wowApplyTitle(cells[1], wowTip(subset, 'total'));
    wowApplyTitle(cells[2], wowTip(subset, 'valid'));
    wowApplyTitle(cells[3], wowTip(subset, 'avg'));
    wowApplyTitle(cells[4], wowTip(subset, 'passRate'));
    wowApplyTitle(cells[5], wowTip(subset, 'failRate'));
    for (var d = 0; d < n; d++) {
      wowApplyTitle(cells[6 + d], wowTip(subset, 'dimFailRate:' + DIM_NAMES[d]));
      wowApplyTitle(cells[6 + n + d], wowTip(subset, 'dimFailCount:' + DIM_NAMES[d]));
    }
  }
}
function wowDecorateSummary(data, dimension) {
  var wrap = document.getElementById('summaryTableWrap');
  if (!wrap) return;
  var table = wrap.querySelector('table');
  if (!table || !table.tBodies || !table.tBodies[0]) return;
  var rows = table.tBodies[0].rows, n = DIM_NAMES.length;
  for (var i = 0; i < rows.length; i++) {
    var cells = rows[i].cells;
    // 汇总行第一列是 colspan=2，所以比普通行少一个单元格
    if (cells.length < 5 + 2 * n) continue;
    var isTotal = (cells[0].textContent || '').trim() === '汇总';
    var off = isTotal ? -1 : 0;
    var group = isTotal ? '' : (cells[0].textContent || '').trim();
    var label = isTotal ? '' : (cells[1].textContent || '').trim();
    var subset = isTotal ? data : data.filter(function(r) {
      return dashboardGroup(r) === group && (dimension === 'account' ? (r.account || '未填写账号') === label : (canonicalAgentName(r.agent) || '未填写客服') === label);
    });
    wowApplyTitle(cells[3 + off], wowTip(subset, 'total'));
    wowApplyTitle(cells[4 + off], wowTip(subset, 'avg'));
    for (var d = 0; d < n; d++) {
      wowApplyTitle(cells[5 + off + d], wowTip(subset, 'dimFailRate:' + DIM_NAMES[d]));
      wowApplyTitle(cells[5 + off + n + d], wowTip(subset, 'dimFailCount:' + DIM_NAMES[d]));
    }
  }
}
function wowChartLine(rows, metric) {
  var c = wowCompare(rows, metric);
  return c ? ('周度环比 ' + c.wow.text + ' ｜ 历史环比 ' + c.historical.text) : '';
}

function dashboardGroup(item) { return getGroupByAgent(item.agent); }
function dashboardTotal(item) { return (item.grade === '无法质检' || item.grade === QC_AI_PENDING_GRADE || item.aiPending) ? 0 : 1; } // 「无法质检」「待AI判分」不纳入统计
function dashboardValidTotal(item) { return item.totalScore >= 0 ? 1 : 0; }
function dashboardScoreSum(item) { return item.totalScore >= 0 ? Number(item.totalScore) || 0 : 0; }
function dashboardPassCount(item) { return (item.grade === '优秀' || item.grade === '达标' || item.grade === '参考案例') ? 1 : 0; } // 「无法质检」不再计为达标
function dashboardFailCount(item) { return item.grade === '不达标' ? 1 : 0; }
// ============ 总质检量 · 周度统计（2026-11-23 改造） ============
// 新口径（废弃旧「默认取上周」逻辑）：
//   1. 每导入一批质检数据 → 新增一条独立统计记录（只算本批）：
//      质检量、质检平均分、达标率（达标条数）、不达标率（不达标条数）自动计算；
//   2. 管理员可在「质检标准」页编辑每条记录的日期；多条记录日期相同 → 展示时自动合并聚合；
//   3. 列表整体按日期排序展示。
// 记录随主数据一起存云端（state main 的 weeklyStats 字段）与本地缓存，跨设备同步。
function qcRecordWeeklyStatBatch() {
  if (!QC_BATCH_META) return;
  var meta = QC_BATCH_META;
  QC_BATCH_META = null;
  if (typeof results === 'undefined' || !results) return;
  var rows = results.slice(meta.start || 0, (meta.start || 0) + (meta.count || 0));
  if (!rows.length) return;
  var n = 0, pass = 0, fail = 0, scoreSum = 0, valid = 0, maxDate = '';
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i] || {};
    if (r.aiPending || r.grade === QC_AI_PENDING_GRADE) continue;
    var d = String(r.date || '').trim();
    if (d > maxDate) maxDate = d;
    if (!isAssessedResult(r)) continue;
    n++;
    pass += dashboardPassCount(r);
    fail += dashboardFailCount(r);
    if (r.totalScore >= 0) { valid++; scoreSum += Number(r.totalScore) || 0; }
  }
  if (!n) return;
  // 默认日期 = 本批明细里最晚的日期；没有日期列时用上传当天（不再默认取上周）
  var defDate = maxDate ? String(maxDate).slice(0, 10) : qcTodayStr();
  QC_WEEKLY_STATS.push({
    id: 'ws-' + Date.now() + '-' + Math.floor(Math.random() * 10000),
    date: defDate,
    // 【20261123e·需求2】统计日期支持「开始日期 ~ 结束日期」区间；初值单日（dateTo === date）
    dateTo: defDate,
    count: n,
    avg: valid ? Math.round(scoreSum / valid * 10) / 10 : 0,
    pass: pass,
    fail: fail,
    gen: (typeof QC_GEN !== 'undefined') ? QC_GEN : '',
    batchId: meta.id || '',
    createdAt: new Date().toISOString()
  });
}
function qcRecordToolBatches() {
  // 任意来源的批次（页面直传 b-*、工具推送 tool-*）若还没有统计记录，都按批次补一条；
  // 这样页面重载 / 换了设备后统计记录不会丢，明细日期仍与批次一一对应。
  var batches = Object.create(null), known = Object.create(null), deleted = Object.create(null);
  for (var di = 0; di < QC_WS_DELETED.length; di++) deleted[QC_WS_DELETED[di]] = true;
  QC_WEEKLY_STATS.forEach(function(w) { if (w.batchId) known[w.batchId] = true; });
  results.forEach(function(r) {
    var k = r.batchId;
    if (typeof k !== 'string' || !k || known[k] || deleted[k]) return; // 【20261124e】已删批次不补录
    var b = batches[k] || (batches[k] = { id: 'ws-' + k, batchId: k, date: '', count: 0, pass: 0, fail: 0, avg: 0, valid: 0 });
    var d = String(r.date || '').slice(0, 10);
    if (d > b.date) b.date = d;
    if (!isAssessedResult(r)) return;
    b.count++; b.pass += dashboardPassCount(r); b.fail += dashboardFailCount(r);
    if (r.totalScore >= 0) { b.valid++; b.avg += Number(r.totalScore) || 0; }
  });
  Object.keys(batches).forEach(function(k) {
    var b = batches[k];
    if (!b.count) return;
    b.date = b.date || qcTodayStr();
    b.dateTo = b.dateTo || b.date;
    b.avg = b.valid ? Math.round(b.avg / b.valid * 10) / 10 : 0;
    delete b.valid;
    b.createdAt = new Date().toISOString();
    QC_WEEKLY_STATS.push(b);
  });
}
function qcApplyEditedBatchDates(rs, rd) {
  // 【20261123e·需求2】批次绑定「统计日期区间」：明细日期列直接读取该批次的起止日期
  var map = Object.create(null), n = 0;
  QC_WEEKLY_STATS.forEach(function(w) {
    if (!w.batchId) return;
    var from = /^\d{4}-\d{2}-\d{2}$/.test(String(w.date || '')) ? w.date : '';
    if (!from) return;
    var to = /^\d{4}-\d{2}-\d{2}$/.test(String(w.dateTo || '')) ? w.dateTo : from;
    if (to < from) to = from;
    map[w.batchId] = { from: from, to: to, edited: !!w.editedAt };
  });
  [rs, rd].forEach(function(rows) {
    (rows || []).forEach(function(r) {
      if (!r || !map[r.batchId]) return;
      var b = map[r.batchId];
      if (r.date !== b.from) { r.date = b.from; if (rows === rd) n++; }
      if (r.dateEnd !== b.to) r.dateEnd = b.to;
    });
  });
  return n;
}
// 明细/导出统一显示：同一天显示单日，跨天显示「起 ~ 止」
function qcDateRangeText(r) {
  var from = String((r && r.date) || '').slice(0, 10);
  var to = String((r && r.dateEnd) || '').slice(0, 10);
  if (!from) return '';
  if (!to || to === from) return from;
  return from + ' ~ ' + to;
}
function qcTodayStr() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
// 按 id 合并统计记录（云端/缓存并线）；日期被管理员改过的记录以 editedAt 新者为准
function qcMergeWeeklyStats(incoming) {
  if (!Array.isArray(incoming) || !incoming.length) return 0;
  var map = {}, i, added = 0;
  for (i = 0; i < QC_WEEKLY_STATS.length; i++) { var it = QC_WEEKLY_STATS[i]; if (it && it.id) map[it.id] = it; }
  for (i = 0; i < incoming.length; i++) {
    var w = incoming[i];
    if (!w || !w.id) continue;
    if (qcWsIsDeletedStat(w)) continue; // 【20261124e】已删除的统计记录绝不并线回来
    var cur = map[w.id];
    if (!cur) { QC_WEEKLY_STATS.push(w); map[w.id] = w; added++; }
    else if (String(w.editedAt || '') > String(cur.editedAt || '')) {
      for (var j = 0; j < QC_WEEKLY_STATS.length; j++) if (QC_WEEKLY_STATS[j].id === w.id) QC_WEEKLY_STATS[j] = w;
      map[w.id] = w;
    }
  }
  return added;
}
// 展示层聚合：同日期多条记录自动合并（量/达标/不达标累加，均分按量加权），返回按日期升序的数组
function qcWeeklyAggByDate() {
  var by = {};
  for (var i = 0; i < QC_WEEKLY_STATS.length; i++) {
    var w = QC_WEEKLY_STATS[i] || {};
    var d = String(w.date || '').slice(0, 10);
    if (!d) continue;
    var dTo = String(w.dateTo || '').slice(0, 10) || d;
    if (dTo < d) dTo = d;
    var key = d + '|' + dTo;
    if (!by[key]) by[key] = { key: key, date: d, dateTo: dTo, count: 0, pass: 0, fail: 0, avgSum: 0, avgW: 0, batches: 0 };
    var g = by[key];
    var c = Number(w.count) || 0;
    g.count += c;
    g.pass += Number(w.pass) || 0;
    g.fail += Number(w.fail) || 0;
    g.avgSum += (Number(w.avg) || 0) * c;
    g.avgW += c;
    g.batches++;
  }
  return Object.keys(by).sort().map(function(k) { return by[k]; });
}
function renderWeeklyKpi(data) {
  var card = document.getElementById('weeklyKpiCard'), wrap = document.getElementById('weeklyKpiWrap');
  if (!card || !wrap) return;
  if (!QC_WEEKLY_STATS.length) { card.style.display = 'none'; return; }
  var rows = qcWeeklyAggByDate();
  if (!rows.length) { card.style.display = 'none'; return; }
  var html = '';
  for (var i = 0; i < rows.length; i++) {
    var g = rows[i];
    var pr = g.count ? Math.round(g.pass / g.count * 1000) / 10 : 0;
    var fr = g.count ? Math.round(g.fail / g.count * 1000) / 10 : 0;
    var avg = g.avgW ? Math.round(g.avgSum / g.avgW * 10) / 10 : 0;
    html += '<div style="display:flex;align-items:center;gap:12px;padding:9px 0;border-bottom:1px solid #eef2f7;flex-wrap:wrap;">'
      + '<span style="font-weight:700;min-width:190px;color:#1e293b;">' + (g.dateTo && g.dateTo !== g.date ? (g.date.replace(/-/g, '/') + ' ~ ' + g.dateTo.replace(/-/g, '/')) : g.date.replace(/-/g, '/')) + '</span>'
      + '<span style="color:#334155;">质检量 <b style="font-size:15px;">' + g.count + '</b> 条</span>'
      + '<span style="color:#334155;">平均分 <b style="font-size:15px;">' + avg + '</b></span>'
      + '<span style="color:#16a34a;">达标率 ' + pr + '%（达标 ' + g.pass + ' 条）</span>'
      + '<span style="color:#dc2626;">不达标率 ' + fr + '%（不达标 ' + g.fail + ' 条）</span>'
      + (g.batches > 1 ? '<span style="color:#6b7280;font-size:12px;">（' + g.batches + ' 批次已合并）</span>' : '')
      + '</div>';
  }
  var adminTip = isAdminMode() ? '<br>管理员可在「质检标准」页编辑每条记录的日期，相同日期自动合并聚合。' : '';
  wrap.innerHTML = '<div class="card-header"><h3>总质检量 · 周度统计</h3><span style="font-size:12px;color:#6b7280;">按导入批次自动记录，每批一条独立统计；同日期自动合并聚合，按日期排序，共 ' + QC_WEEKLY_STATS.length + ' 条记录 / ' + rows.length + ' 个日期' + adminTip + '</span></div><div class="card-body" style="padding-top:6px;">' + html + '</div>';
  card.style.display = 'block';
}
// 管理员：质检标准页内编辑每条统计记录的日期
// 【20261123b】支持开始/结束时间范围筛选统计记录
var QC_WS_FILTER = { from: '', to: '' };
function qcWsApplyFilter() {
  var f = document.getElementById('wsFilterFrom'), t = document.getElementById('wsFilterTo');
  QC_WS_FILTER.from = f ? String(f.value || '').trim() : '';
  QC_WS_FILTER.to = t ? String(t.value || '').trim() : '';
  renderWeeklyStatsAdmin();
}
function qcWsClearFilter() {
  QC_WS_FILTER.from = ''; QC_WS_FILTER.to = '';
  renderWeeklyStatsAdmin();
}
function renderWeeklyStatsAdmin() {
  var wrap = document.getElementById('weeklyStatsAdminWrap');
  if (!wrap) return;
  if (!isAdminMode()) { wrap.innerHTML = ''; return; }
  if (!QC_WEEKLY_STATS.length) {
    wrap.innerHTML = '<div class="card" style="margin-bottom:14px;"><div class="card-header"><h3>总质检量 · 周度统计记录管理</h3></div><div class="card-body" style="color:var(--gray-500);font-size:13px;">暂无统计记录：每导入一批质检数据会自动生成一条独立记录（含质检量 / 平均分 / 达标率 / 不达标率）。导入后可在此修改每条记录的日期，相同日期的记录展示时自动合并聚合。</div></div>';
    return;
  }
  var sorted = QC_WEEKLY_STATS.slice().sort(function(a, b) { return String(a.date) < String(b.date) ? -1 : 1; });
  // 时间范围筛选（按统计日期）
  var fromD = String(QC_WS_FILTER.from || ''), toD = String(QC_WS_FILTER.to || '');
  var filteredWs = sorted;
  if (fromD || toD) {
    filteredWs = sorted.filter(function(w) {
      var d = String(w.date || '').slice(0, 10);
      if (fromD && d < fromD) return false;
      if (toD && d > toD) return false;
      return true;
    });
  }
  var filterBar = '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;padding:10px 14px;background:var(--gray-50);border:1px solid var(--gray-200);border-radius:8px;">'
    + '<span style="font-size:13px;font-weight:600;color:var(--gray-700);">时间范围筛选：</span>'
    + '<label style="font-size:12.5px;color:var(--gray-600);">开始时间</label><input type="date" id="wsFilterFrom" value="' + escHtml(fromD) + '" style="padding:4px 8px;border:1px solid var(--gray-300);border-radius:5px;font-size:13px;">'
    + '<label style="font-size:12.5px;color:var(--gray-600);">结束时间</label><input type="date" id="wsFilterTo" value="' + escHtml(toD) + '" style="padding:4px 8px;border:1px solid var(--gray-300);border-radius:5px;font-size:13px;">'
    + '<button class="btn btn-primary btn-sm" onclick="qcWsApplyFilter()">筛选</button>'
    + '<button class="btn btn-outline btn-sm" onclick="qcWsClearFilter()">清空</button>'
    + '<span style="font-size:12px;color:var(--gray-500);">' + (fromD || toD ? ('已筛选 ' + filteredWs.length + ' / 共 ' + sorted.length + ' 条记录') : ('共 ' + sorted.length + ' 条记录')) + '</span></div>';
  var h = '<div class="card" style="margin-bottom:14px;"><div class="card-header"><h3>总质检量 · 周度统计记录管理</h3><span style="font-size:12px;color:var(--gray-500);">管理员可编辑每条记录的统计日期区间及质检量 / 平均分 / 达标 / 不达标，也可删除记录（删除后所有设备同步消失、明细数据不受影响，且不会被自动补录回来）；区间相同的记录自动合并聚合</span></div><div class="card-body">' + filterBar + '<div class="table-wrap"><table class="summary-table"><thead><tr><th style="min-width:300px;">统计日期区间（可编辑）</th><th>质检量（可编辑）</th><th>平均分（可编辑）</th><th>达标（可编辑）</th><th>不达标（可编辑）</th><th>导入时间</th><th>操作</th></tr></thead><tbody>';
  if (!filteredWs.length) {
    h += '<tr><td colspan="7" style="padding:24px;text-align:center;color:var(--gray-400);">该时间范围内暂无统计记录</td></tr>';
  }
  for (var i = 0; i < filteredWs.length; i++) {
    var w = filteredWs[i];
    var fromId = 'wsDateFrom_' + i, toId = 'wsDateTo_' + i;
    var cntId = 'wsCount_' + i, avgId = 'wsAvg_' + i, passId = 'wsPass_' + i, failId = 'wsFail_' + i;
    var _from = String(w.date || '').slice(0, 10);
    var _to = String(w.dateTo || '').slice(0, 10) || _from;
    var _inp = 'padding:4px 6px;border:1px solid var(--gray-300);border-radius:5px;font-size:13px;width:74px;';
    h += '<tr>'
      + '<td style="white-space:nowrap;">'
      + '<input type="date" id="' + fromId + '" value="' + escHtml(_from) + '" style="padding:4px 6px;border:1px solid var(--gray-300);border-radius:5px;font-size:13px;">'
      + '<span style="margin:0 5px;color:var(--gray-500);">~</span>'
      + '<input type="date" id="' + toId + '" value="' + escHtml(_to) + '" style="padding:4px 6px;border:1px solid var(--gray-300);border-radius:5px;font-size:13px;">'
      + '</td>'
      + '<td><input type="number" min="0" step="1" id="' + cntId + '" value="' + (Number(w.count) || 0) + '" style="' + _inp + '"></td>'
      + '<td><input type="number" min="0" step="0.1" id="' + avgId + '" value="' + (Math.round((Number(w.avg) || 0) * 10) / 10) + '" style="' + _inp + '"></td>'
      + '<td><input type="number" min="0" step="1" id="' + passId + '" value="' + (Number(w.pass) || 0) + '" style="' + _inp + ';color:#16a34a;"></td>'
      + '<td><input type="number" min="0" step="1" id="' + failId + '" value="' + (Number(w.fail) || 0) + '" style="' + _inp + ';color:#dc2626;"></td>'
      + '<td style="color:var(--gray-500);font-size:12px;">' + escHtml(String(w.createdAt || '').replace('T', ' ').slice(0, 19)) + (w.editedAt ? '<br>改期 ' + escHtml(String(w.editedAt).replace('T', ' ').slice(0, 19)) : '') + '</td>'
      + '<td style="white-space:nowrap;">'
      + '<button class="btn btn-outline btn-sm" onclick="qcSaveWeeklyStatEdit(' + htmlAttrJsStr(w.id) + ',\'' + fromId + '\',\'' + toId + '\',\'' + cntId + '\',\'' + avgId + '\',\'' + passId + '\',\'' + failId + '\')">保存修改</button> '
      + '<button class="btn btn-outline btn-sm" style="color:#dc2626;border-color:#fca5a5;" onclick="qcDeleteWeeklyStat(' + htmlAttrJsStr(w.id) + ')">删除</button>'
      + '</td>'
      + '</tr>';
  }
  h += '</tbody></table></div></div></div>';
  wrap.innerHTML = h;
}
// 【20261123e·需求2】统计日期区间保存：开始 ~ 结束
function qcSaveWeeklyStatRange(id, fromInputId, toInputId) {
  if (!requireAdmin('修改统计日期')) return;
  var fromEl = document.getElementById(fromInputId);
  var toEl = document.getElementById(toInputId);
  if (!fromEl) return;
  var from = String(fromEl.value || '').trim();
  var to = toEl ? String(toEl.value || '').trim() : from;
  var okDate = /^\d{4}-\d{2}-\d{2}$/;
  if (!okDate.test(from)) { showToast('开始日期格式不正确，请选择有效日期', 'error'); return; }
  if (!to) to = from;
  if (!okDate.test(to)) { showToast('结束日期格式不正确，请选择有效日期', 'error'); return; }
  if (to < from) { showToast('结束日期不能早于开始日期', 'error'); return; }
  var stat = null;
  for (var i = 0; i < QC_WEEKLY_STATS.length; i++) {
    if (QC_WEEKLY_STATS[i].id === id) {
      QC_WEEKLY_STATS[i].date = from;
      QC_WEEKLY_STATS[i].dateTo = to;
      QC_WEEKLY_STATS[i].editedAt = new Date().toISOString();
      stat = QC_WEEKLY_STATS[i];
      break;
    }
  }
  if (!stat) return;
  var nSync = qcApplyEditedBatchDates(results, rawData);
  var syncNote = stat.batchId ? '；已同步本批次 ' + nSync + ' 条明细的日期' : '；旧批次无绑定标识，仅修改统计日期';
  renderDetailTable();
  renderDashboard();
  return cloudSaveState().then(function(saved) {
    if (!saved) { showToast('日期已在当前页面更新，但未确认云端保存' + syncNote, 'error'); return; }
    showToast('统计日期区间已保存（' + from + ' ~ ' + to + '）' + syncNote, 'success');
  }).catch(function() { showToast('日期已在当前页面更新，但云端保存失败，请恢复连接后重新保存', 'error'); });
}
// 兼容旧调用（单日 → 视为同一天的区间）
function qcSaveWeeklyStatDate(id, inputId) { return qcSaveWeeklyStatRange(id, inputId, inputId); }
// 【20261124e·需求2】保存整条统计记录的编辑：日期区间 + 质检量 / 平均分 / 达标 / 不达标（仅管理员）
function qcSaveWeeklyStatEdit(id, fromInputId, toInputId, cntId, avgId, passId, failId) {
  if (!requireAdmin('修改统计记录')) return;
  function el(x) { return document.getElementById(x); }
  var fromEl = el(fromInputId), toEl = el(toInputId), cntEl = el(cntId), avgEl = el(avgId), passEl = el(passId), failEl = el(failId);
  if (!fromEl || !cntEl || !avgEl || !passEl || !failEl) return;
  var from = String(fromEl.value || '').trim();
  var to = toEl ? String(toEl.value || '').trim() : from;
  var okDate = /^\d{4}-\d{2}-\d{2}$/;
  if (!okDate.test(from)) { showToast('开始日期格式不正确，请选择有效日期', 'error'); return; }
  if (!to) to = from;
  if (!okDate.test(to)) { showToast('结束日期格式不正确，请选择有效日期', 'error'); return; }
  if (to < from) { showToast('结束日期不能早于开始日期', 'error'); return; }
  var count = parseInt(cntEl.value, 10);
  if (isNaN(count) || count < 0) { showToast('质检量必须是不小于 0 的整数', 'error'); return; }
  var avg = parseFloat(avgEl.value);
  if (isNaN(avg) || avg < 0 || avg > 1000) { showToast('平均分格式不正确', 'error'); return; }
  avg = Math.round(avg * 10) / 10;
  var pass = parseInt(passEl.value, 10);
  var fail = parseInt(failEl.value, 10);
  if (isNaN(pass) || pass < 0) { showToast('达标数必须是不小于 0 的整数', 'error'); return; }
  if (isNaN(fail) || fail < 0) { showToast('不达标数必须是不小于 0 的整数', 'error'); return; }
  if (pass + fail > count) { showToast('达标（' + pass + '）+ 不达标（' + fail + '）不能超过质检量（' + count + '）', 'error'); return; }
  var stat = null;
  for (var i = 0; i < QC_WEEKLY_STATS.length; i++) {
    if (QC_WEEKLY_STATS[i].id === id) {
      QC_WEEKLY_STATS[i].date = from;
      QC_WEEKLY_STATS[i].dateTo = to;
      QC_WEEKLY_STATS[i].count = count;
      QC_WEEKLY_STATS[i].avg = avg;
      QC_WEEKLY_STATS[i].pass = pass;
      QC_WEEKLY_STATS[i].fail = fail;
      QC_WEEKLY_STATS[i].editedAt = new Date().toISOString();
      stat = QC_WEEKLY_STATS[i];
      break;
    }
  }
  if (!stat) return;
  var nSync = stat.batchId ? qcApplyEditedBatchDates(results, rawData) : 0;
  var syncNote = stat.batchId ? '；本批次 ' + nSync + ' 条明细日期已同步' : '';
  renderDetailTable();
  renderDashboard();
  return cloudSaveState().then(function(saved) {
    if (!saved) { showToast('修改已在当前页面生效，但未确认云端保存', 'error'); return; }
    showToast('统计记录已保存：' + from + ' ~ ' + to + '，量 ' + count + '，均分 ' + avg + '，达标 ' + pass + '，不达标 ' + fail + syncNote, 'success');
  }).catch(function() { showToast('修改已在当前页面生效，但云端保存失败，请恢复连接后重新保存', 'error'); });
}
// 【20261124e·需求1】删除一条统计记录（仅管理员）：写入墓碑防自动补录，明细数据不受影响
function qcDeleteWeeklyStat(id) {
  if (!requireAdmin('删除统计记录')) return;
  if (!window.confirm('确定删除这条统计记录吗？\n\n· 删除后所有设备都不再显示该记录（看板统计同步减少）\n· 质检明细数据不受影响\n· 该记录不会被自动补录回来，但无法在页面恢复')) return;
  var idx = -1, rec = null;
  for (var i = 0; i < QC_WEEKLY_STATS.length; i++) {
    if (QC_WEEKLY_STATS[i].id === id) { idx = i; rec = QC_WEEKLY_STATS[i]; break; }
  }
  if (idx === -1) return;
  // 墓碑：记住记录 id 与批次 id，防止 qcRecordToolBatches / 其他设备把记录带回来
  if (rec.id && QC_WS_DELETED.indexOf(rec.id) === -1) QC_WS_DELETED.push(rec.id);
  if (rec.batchId && QC_WS_DELETED.indexOf(rec.batchId) === -1) QC_WS_DELETED.push(rec.batchId);
  QC_WEEKLY_STATS.splice(idx, 1);
  renderDashboard();
  return cloudSaveState().then(function(saved) {
    if (!saved) { showToast('记录已在当前页面删除，但未确认云端保存（其他设备暂未同步）', 'error'); return; }
    showToast('统计记录已删除（质检量 ' + (Number(rec.count) || 0) + ' 条），云端已同步', 'success');
  }).catch(function() { showToast('记录已在当前页面删除，但云端保存失败，请恢复连接后重试', 'error'); });
}
function qcWeekRangeOf(dateStr) {
  var s = String(dateStr || '').trim();
  var d = new Date(s.replace(/-/g, '/'));
  if (isNaN(d.getTime())) {
    var m = /^(\d{4})[\/\-\.](\d{1,2})[\/\-\.](\d{1,2})/.exec(s);
    if (m) d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    if (!m || isNaN(d.getTime())) return null;
  }
  var day = d.getDay();
  var diff = (day === 0) ? 6 : day - 1;
  var mon = new Date(d.getFullYear(), d.getMonth(), d.getDate() - diff);
  var sun = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + 6);
  function f(x) { return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); }
  return { key: f(mon), start: f(mon), end: f(sun) };
}
// 上传批次归属周：上传动作发生时，固定记录「上传当时的上一周」（本周一往前推 7 天）的周一~周日
// 每条新上传明细都会写入 qcWeek=上周一日期；历史批次的 qcWeek 一旦写入不再改动
function qcUploadWeekRange(now) {
  now = now || new Date();
  var day = now.getDay();
  var diff = (day === 0) ? 6 : day - 1;
  var thisMonday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - diff);
  var lastMonday = new Date(thisMonday.getFullYear(), thisMonday.getMonth(), thisMonday.getDate() - 7);
  var lastSunday = new Date(lastMonday.getFullYear(), lastMonday.getMonth(), lastMonday.getDate() + 6);
  function f(x) { return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); }
  return { key: f(lastMonday), start: f(lastMonday), end: f(lastSunday) };
}
function renderDashboard() {
  // 【20261122f·数据源绑定守卫】结果集意外为空但明细有数据时，用最近一次有效结果渲染，看板绝不归零
  var _src = results;
  if ((!_src || _src.length === 0) && rawData.length > 0 && QC_LAST_GOOD_RESULTS.length > 0) {
    _src = QC_LAST_GOOD_RESULTS;
    try { setCloudStatus('看板数据自愈中（结果集异常已回滚）', 'var(--warning)'); } catch (e) {}
  }
  if (_src.length === 0) { document.getElementById('dashboardEmpty').style.display = 'block'; document.getElementById('dashboardContent').style.display = 'none'; return; }
  if (QC_LAST_GOOD_RESULTS.length !== _src.length) QC_LAST_GOOD_RESULTS = _src.slice();
  document.getElementById('dashboardEmpty').style.display = 'none';
  document.getElementById('dashboardContent').style.display = 'block';
  var fG = document.getElementById('dashFilterGroup').value;
  var fA = document.getElementById('dashFilterAccount').value;
  var fAg = document.getElementById('dashFilterAgent').value;
  var filtered = [];
  var skippedUnassessed = 0;
  for (var i = 0; i < _src.length; i++) {
    var r = _src[i];
    if (fG && dashboardGroup(r) !== fG) continue;
    if (fA && r.account !== fA) continue;
    if (fAg && canonicalAgentName(r.agent) !== fAg) continue;
    // 只有「是否考核 = 是」（客服会话参与占比 ≥ 50%）的单才计入看板统计
    if (!isAssessedResult(r)) { skippedUnassessed++; continue; }
    filtered.push(r);
  }
  var dashboardData = filtered;
  // 环比上下文用全部 results（含未参与考核的单）建立，避免筛选变化时基准周漂移
  wowBuildContext(_src);
  renderKPI(dashboardData, skippedUnassessed);
  wowDecorateKPI(dashboardData);
  var _dim = (document.getElementById('summaryDimension') || {}).value || 'agent';
  renderGroupStats(dashboardData);
  wowDecorateGroupStats(dashboardData);
  renderSummaryTable(dashboardData, _dim);
  wowDecorateSummary(dashboardData, _dim);
  try { renderEmotionStats(dashboardData); } catch (e) {}
  setTimeout(function() { renderCharts(dashboardData, _dim); }, 100);
}

// ============================================================
// 【20261123e·需求6】客户情绪回邮数据统计
// 口径：客户情绪列命中 QC_EMOTION_TAGS 任一标签（中英文关键词，含满意/平静等正向情绪）的回邮记录；
// 列：回邮订单号、顾客情绪、客服、数量、总分；点订单号打开与明细一致的详情弹窗。
// 数量 = 该客服名下的情绪命中条数（同客服同情绪累计），便于看谁的情绪类回邮最多。
// ============================================================
/* 20261130ai) 情绪标签扩展：在原有「愤怒 / 侵权 / 威胁」之外，按用户要求补
   着急、平静、开心、怀疑、失望、不信任、放弃、不满、满意，共 12 类。
   口径只写这里、界面不显示；统计板块直接遍历本数组，新增标签自动生效。
   英文词边界 \b 保留：原 /sue/i 命中 issue、/rage/i 命中 storage/average 的误判不再出现。
   中文采用搭配词（如「很满意」「表示满意」）而非单字，避免客服话术里的「尽快」「满意」误标。
   exclude 用于互斥：「不满意」只算不满，不再同时算满意。 */
var QC_EMOTION_TAGS = [
  { key: '愤怒', cls: 'e-angry', re: /(愤怒|生气|暴怒|恼火|\b(?:angry|furious|rage|upset)\b)/i },
  { key: '侵权', cls: 'e-violate', re: /(侵权|违规|侵权投诉|\b(?:infring(?:e|ement)|violation|ipcomplaint)\b)/i },
  { key: '威胁', cls: 'e-threat', re: /(威胁|恐吓|投诉你|起诉|\b(?:threat\w*|lawsuit\w*|su(?:e|es|ing|ed))\b)/i },
  { key: '着急', cls: 'e-anxious', re: /(着急|急切|催促|催一下|催单|\burgent\b|\basap\b|\bhurry\b)/i },
  { key: '平静', cls: 'e-calm', re: /(平静|平和|语气平稳|\bcalm\b|\bpeaceful\b)/i },
  { key: '开心', cls: 'e-happy', re: /(很开心|非常开心|感到高兴|十分愉快|\bhappy\b|\bglad\b|\bdelighted\b)/i,
    exclude: /(不愉快|祝您|祝.{0,8}愉快|度过愉快|生活愉快|很高兴为您|很高兴能|\bhappy\s+to\s+(?:help|assist|serve)\b|\bglad\s+to\s+(?:help|assist)\b)/i },
  { key: '怀疑', cls: 'e-doubt', re: /(怀疑|质疑|存疑|可疑|\bsuspicious\b|\bdoubt\w*\b|\bquestionable\b)/i },
  { key: '失望', cls: 'e-disappointed', re: /(失望|沮丧|\bdisappoint\w*\b|\bfrustrat\w*\b)/i },
  { key: '不信任', cls: 'e-distrust', re: /(不信任|不可信|无法信任|\bdistrust\w*\b|\buntrustworthy\b|\bnot\s+trustworthy\b)/i },
  { key: '放弃', cls: 'e-giveup', re: /(放弃|不想要了|算了|\bgive\s*up\b|\babandon\w*\b)/i },
  { key: '不满', cls: 'e-dissatisfied', re: /(不满|不满意|抱怨|投诉|\bunhappy\b|\bdissatisf\w*\b|\bunsatisf\w*\b|\bcomplain\w*\b)/i,
    exclude: /(?:若|如果|假如)您(?:对|对此).{0,12}不满意/ },
  { key: '满意', cls: 'e-satisfied', re: /(很满意|非常满意|表示满意|\bsatisfied\b|\bpleased\b)/i,
    exclude: /(不满意|不满足|\bunhappy\b|\bun\s*satisf\w*\b|\bdissatisf\w*\b|\bnot\s+satisfied\b|\bwere\s+you\s+satisfied\b|\bare\s+you\s+satisfied\b|您的满意|满意为止)/i }
];
function qcEmotionTagsOf(text) {
  var s = String(text || '');
  if (!s.trim()) return [];
  var out = [];
  for (var i = 0; i < QC_EMOTION_TAGS.length; i++) {
    var t = QC_EMOTION_TAGS[i];
    if (!t.re.test(s)) continue;
    if (t.exclude && t.exclude.test(s)) continue;
    out.push(t);
  }
  return out;
}
function renderEmotionStats(data) {
  var card = document.getElementById('emotionStatCard'), wrap = document.getElementById('emotionStatWrap');
  if (!card || !wrap) return;
  var rows = [];
  for (var i = 0; i < (data || []).length; i++) {
    var r = data[i];
    if (!r) continue;
    var emo = rcCustEmotion(r);
    var tags = qcEmotionTagsOf(emo);
    if (!tags.length) continue;
    rows.push({ r: r, emo: emo, tags: tags });
  }
  if (!rows.length) { card.style.display = 'none'; wrap.innerHTML = ''; return; }
  // 该客服的情绪命中累计数
  var byAgent = {}, byTag = {};
  for (var a = 0; a < rows.length; a++) {
    var an = canonicalAgentName(rows[a].r.agent) || '（未填写客服）';
    byAgent[an] = (byAgent[an] || 0) + 1;
    for (var t = 0; t < rows[a].tags.length; t++) { var tk = rows[a].tags[t].key; byTag[tk] = (byTag[tk] || 0) + 1; }
  }
  var sumTxt = QC_EMOTION_TAGS.map(function(x) { return x.key + ' ' + (byTag[x.key] || 0); }).join(' · ');
  var html = '<div style="padding:8px 12px;font-size:12px;color:var(--gray-600);border-bottom:1px solid var(--gray-100);">命中 ' + rows.length + ' 条回邮（' + sumTxt + '）</div>';
  html += '<table class="summary-table emotion-table"><thead><tr><th>回邮订单号</th><th>顾客情绪</th><th>客服</th><th>数量</th><th>总分</th></tr></thead><tbody>';
  for (var k = 0; k < rows.length; k++) {
    var rr = rows[k].r;
    var an2 = canonicalAgentName(rr.agent) || '（未填写客服）';
    var chips = rows[k].tags.map(function(x) { return '<span class="emotion-chip ' + x.cls + '">' + x.key + '</span>'; }).join(' ');
    var scoreHtml = rr.totalScore === -1 ? '<span class="score-badge score-na">-</span>'
      : '<span class="score-badge ' + (rr.grade === '优秀' ? 'score-excellent' : (rr.grade === '达标' ? 'score-pass' : 'score-fail')) + '">' + rr.totalScore + '</span>';
    html += '<tr>'
      + '<td class="text-left"><span class="cell-clickable" onclick="showDetail(' + rr._index + ')">' + escHtml(rr.order || '') + '</span></td>'
      + '<td class="text-left">' + chips + (rows[k].emo ? ' <span style="color:var(--gray-500);font-size:11.5px;">' + escHtml(String(rows[k].emo).slice(0, 24)) + '</span>' : '') + '</td>'
      + '<td>' + escHtml(an2) + '</td>'
      + '<td>' + (byAgent[an2] || 1) + '</td>'
      + '<td>' + scoreHtml + '</td></tr>';
  }
  html += '</tbody></table>';
  wrap.innerHTML = html;
  card.style.display = 'block';
}

function renderKPI(data, skippedUnassessed) {
  var total = 0, validTotal = 0, scoreSum = 0, pass = 0, fail = 0, naCount = 0;
  for (var i = 0; i < data.length; i++) { total += dashboardTotal(data[i]); validTotal += dashboardValidTotal(data[i]); scoreSum += dashboardScoreSum(data[i]); pass += dashboardPassCount(data[i]); fail += dashboardFailCount(data[i]); if (data[i].grade === '无法质检') naCount++; }
  var avg = validTotal > 0 ? (scoreSum / validTotal).toFixed(1) : 0;
  var pr = total > 0 ? ((pass / total) * 100).toFixed(1) : 0;
  var fr = total > 0 ? ((fail / total) * 100).toFixed(1) : 0;
  var kpiSub = '有效数据 ' + validTotal + ' 条';
  if (naCount > 0) kpiSub += ' · 无法质检 ' + naCount + ' 条已剔除';
  if (skippedUnassessed > 0) kpiSub += ' · 未参与考核 ' + skippedUnassessed + ' 条已剔除';
  document.getElementById('kpiGrid').innerHTML =
    '<div class="kpi-card"><div class="kpi-label">总质检量</div><div class="kpi-value">' + total + '</div><div class="kpi-sub">' + kpiSub + '</div></div>' +
    '<div class="kpi-card success"><div class="kpi-label">质检平均分</div><div class="kpi-value">' + avg + '</div><div class="kpi-sub">满分 100 分</div></div>' +
    '<div class="kpi-card success"><div class="kpi-label">达标率</div><div class="kpi-value">' + pr + '%</div><div class="kpi-sub">达标 ' + pass + ' 条</div></div>' +
    '<div class="kpi-card danger"><div class="kpi-label">不达标率</div><div class="kpi-value">' + fr + '%</div><div class="kpi-sub">不达标 ' + fail + ' 条</div></div>';
}

function renderGroupStats(data) {
  var groups = {};
  for (var i = 0; i < data.length; i++) {
    var r = data[i];
    var gn = dashboardGroup(r);
    if (!groups[gn]) {
      groups[gn] = { name: gn, total: 0, validTotal: 0, scoreSum: 0, passCount: 0, failCount: 0, naCount: 0, failDim: {}, failDimTotal: {} };
      for (var d = 0; d < DIM_NAMES.length; d++) { groups[gn].failDim[DIM_NAMES[d]] = 0; groups[gn].failDimTotal[DIM_NAMES[d]] = 0; }
    }
    groups[gn].total += dashboardTotal(r);
    groups[gn].validTotal += dashboardValidTotal(r);
    groups[gn].scoreSum += dashboardScoreSum(r);
    groups[gn].passCount += dashboardPassCount(r);
    groups[gn].failCount += dashboardFailCount(r);
    for (var d2 = 0; d2 < DIM_NAMES.length; d2++) {
      var dn = DIM_NAMES[d2];
      if (r.scores[dn] >= 0 && r.details[dn] && r.details[dn].grade === '不达标') groups[gn].failDim[dn]++;
      if (r.scores[dn] >= 0) groups[gn].failDimTotal[dn]++;
    }
  }
  var gl = [];
  for (var k in groups) if (groups.hasOwnProperty(k)) gl.push(groups[k]);
  gl.sort(function(a, b) { return a.name.localeCompare(b.name, 'zh-CN'); });

  var totalTotal = 0, totalValid = 0, totalScoreSum = 0, totalPass = 0, totalFail = 0;
  var totalFailDim = {};
  for (var d = 0; d < DIM_NAMES.length; d++) totalFailDim[DIM_NAMES[d]] = 0;
  for (var k2 in groups) if (groups.hasOwnProperty(k2)) {
    var g2 = groups[k2];
    totalTotal += g2.total;
    totalValid += g2.validTotal;
    totalScoreSum += g2.scoreSum;
    totalPass += g2.passCount;
    totalFail += g2.failCount;
    for (var d5 = 0; d5 < DIM_NAMES.length; d5++) totalFailDim[DIM_NAMES[d5]] += g2.failDim[DIM_NAMES[d5]];
  }

  var html = '<table class="summary-table"><thead><tr><th rowspan="2">组别</th><th rowspan="2">质检量</th><th rowspan="2">有效质检</th><th rowspan="2">平均分</th><th rowspan="2">达标率</th><th rowspan="2">不达标率</th><th colspan="' + DIM_NAMES.length + '">各维度不达标率</th><th colspan="' + DIM_NAMES.length + '">各维度不达标量</th></tr><tr>';
  for (var h = 0; h < DIM_NAMES.length; h++) html += '<th class="dim-sub-header">' + DIM_NAMES[h] + '</th>';
  for (var h2 = 0; h2 < DIM_NAMES.length; h2++) html += '<th class="dim-sub-header">' + DIM_NAMES[h2] + '</th>';
  html += '</tr></thead><tbody>';
  if (gl.length === 0) { html += '<tr><td colspan="' + (6 + 2 * DIM_NAMES.length) + '" style="padding:30px;text-align:center;color:var(--gray-400);">暂无数据</td></tr>'; }
  else {
    var summaryAvg = totalValid > 0 ? (totalScoreSum / totalValid).toFixed(1) : '-';
    var summaryPr = totalTotal > 0 ? ((totalPass / totalTotal) * 100).toFixed(1) + '%' : '-';
    var summaryFr = totalTotal > 0 ? ((totalFail / totalTotal) * 100).toFixed(1) + '%' : '-';
    var summaryPcls = totalTotal === 0 || (totalPass / totalTotal) >= 0.8 ? 'rate-good' : (totalPass / totalTotal >= 0.6 ? 'rate-warn' : 'rate-bad');
    var summaryFcls = totalFail === 0 ? 'rate-good' : (totalTotal > 0 && totalFail / totalTotal <= 0.2 ? 'rate-warn' : 'rate-bad');
    html += '<tr class="total-row"><td style="font-weight:600;">汇总</td><td>' + totalTotal + '</td><td>' + totalValid + '</td><td>' + summaryAvg + '</td><td class="' + summaryPcls + '">' + summaryPr + '</td><td class="' + summaryFcls + '">' + summaryFr + '</td>';
    for (var d6 = 0; d6 < DIM_NAMES.length; d6++) {
      var dn6 = DIM_NAMES[d6], fc6 = totalFailDim[dn6];
      var rate6 = totalTotal > 0 ? ((fc6 / totalTotal) * 100).toFixed(1) + '%' : '-';
      var cls6 = fc6 === 0 ? 'rate-good' : (totalTotal > 0 && fc6 / totalTotal <= 0.2 ? 'rate-warn' : 'rate-bad');
      html += '<td class="' + cls6 + '">' + rate6 + '</td>';
    }
    for (var d7 = 0; d7 < DIM_NAMES.length; d7++) {
      var dn7 = DIM_NAMES[d7], fc7 = totalFailDim[dn7];
      var cls7 = fc7 === 0 ? 'rate-good' : (totalTotal > 0 && fc7 / totalTotal <= 0.2 ? 'rate-warn' : 'rate-bad');
      var grpArg7 = htmlAttrJsStr(''), dnArg7 = htmlAttrJsStr(dn7);
      if (fc7 > 0) html += '<td class="' + cls7 + '"><span class="cell-clickable" title="点击查看该维度不达标明细" onclick="jumpToDetailByDim(' + grpArg7 + ',' + dnArg7 + ')">' + fc7 + '</span></td>';
      else html += '<td class="' + cls7 + '">' + fc7 + '</td>';
    }
    html += '</tr>';

    for (var g = 0; g < gl.length; g++) {
      var grp = gl[g];
      var avg = grp.validTotal > 0 ? (grp.scoreSum / grp.validTotal).toFixed(1) : '-';
      var pr = grp.total > 0 ? ((grp.passCount / grp.total) * 100).toFixed(1) + '%' : '-';
      var fr = grp.total > 0 ? ((grp.failCount / grp.total) * 100).toFixed(1) + '%' : '-';
      var pcls = grp.total === 0 || (grp.passCount / grp.total) >= 0.8 ? 'rate-good' : (grp.passCount / grp.total >= 0.6 ? 'rate-warn' : 'rate-bad');
      var fcls = grp.failCount === 0 ? 'rate-good' : (grp.total > 0 && grp.failCount / grp.total <= 0.2 ? 'rate-warn' : 'rate-bad');
      html += '<tr><td style="font-weight:600;">' + escHtml(grp.name) + '</td><td>' + grp.total + '</td><td>' + grp.validTotal + '</td><td>' + avg + '</td><td class="' + pcls + '">' + pr + '</td><td class="' + fcls + '">' + fr + '</td>';
      for (var d3 = 0; d3 < DIM_NAMES.length; d3++) {
        var dn3 = DIM_NAMES[d3], fc = grp.failDim[dn3];
        var rate3 = grp.total > 0 ? ((fc / grp.total) * 100).toFixed(1) + '%' : '-';
        var cls = fc === 0 ? 'rate-good' : (grp.total > 0 && fc / grp.total <= 0.2 ? 'rate-warn' : 'rate-bad');
        html += '<td class="' + cls + '">' + rate3 + '</td>';
      }
      for (var d4 = 0; d4 < DIM_NAMES.length; d4++) {
        var dn4 = DIM_NAMES[d4], fc2 = grp.failDim[dn4];
        var cls2 = fc2 === 0 ? 'rate-good' : (grp.total > 0 && fc2 / grp.total <= 0.2 ? 'rate-warn' : 'rate-bad');
        var grpArg = htmlAttrJsStr(grp.name), dnArg = htmlAttrJsStr(dn4);
        if (fc2 > 0) html += '<td class="' + cls2 + '"><span class="cell-clickable" title="点击查看该维度不达标明细" onclick="jumpToDetailByDim(' + grpArg + ',' + dnArg + ')">' + fc2 + '</span></td>';
        else html += '<td class="' + cls2 + '">' + fc2 + '</td>';
      }
      html += '</tr>';
    }
  }
  html += '</tbody></table>';
  document.getElementById('groupStatsWrap').innerHTML = html;
}

function compareDashboardGroups(a, b, direction) {
  var sa = String(a || ''), sb = String(b || '');
  var na = /^\s*(\d+)\s*组?\s*$/.exec(sa), nb = /^\s*(\d+)\s*组?\s*$/.exec(sb);
  var c;
  if (na && nb) c = Number(na[1]) - Number(nb[1]);
  else if (na && !nb) c = -1;
  else if (!na && nb) c = 1;
  else c = sa.localeCompare(sb, 'zh-CN');
  return direction === 'desc' ? -c : c;
}
function renderSummaryTableFromDashboard() { renderDashboard(); }
function sectionToJson(sec) {
  var goodArr = [];
  for (var gi = 0; gi < sec.good.length; gi++) {
    var gd = sec.good[gi];
    var gbest = '';
    if (gd.best) gbest = ',best:{label:' + htmlAttrJsStr(gd.best.label) + ',avg:' + (gd.best.avg >= 0 ? gd.best.avg : -1) + ',fail:' + gd.best.fail + '}';
    var gordArr = [];
    if (gd.orders) for (var go = 0; go < gd.orders.length; go++) gordArr.push(htmlAttrJsStr(gd.orders[go]));
    goodArr.push('{name:' + htmlAttrJsStr(gd.name) + ',why:' + htmlAttrJsStr(gd.why) + ',caseGood:' + htmlAttrJsStr(gd.caseGood) + (gordArr.length ? ',orders:[' + gordArr.join(',') + ']' : '') + gbest + '}');
  }
  var impArr = [];
  for (var ii = 0; ii < sec.improve.length; ii++) {
    var itm = sec.improve[ii];
    var focusArr = [];
    if (itm.focus) for (var fi = 0; fi < itm.focus.length; fi++) focusArr.push('{label:' + htmlAttrJsStr(itm.focus[fi].label) + ',count:' + itm.focus[fi].count + '}');
    var ordArr = [];
    if (itm.orders) for (var oi = 0; oi < itm.orders.length; oi++) ordArr.push(htmlAttrJsStr(itm.orders[oi]));
    impArr.push('{name:' + htmlAttrJsStr(itm.name) + ',count:' + itm.count + ',why:' + htmlAttrJsStr(itm.why) + ',problem:' + htmlAttrJsStr(itm.problem) + ',suggestion:' + htmlAttrJsStr(itm.suggestion) + ',optRewrite:' + htmlAttrJsStr(itm.optRewrite || '') + ',caseBad:' + htmlAttrJsStr(itm.caseBad) + (itm.caseBadBasis ? ',caseBadBasis:' + htmlAttrJsStr(itm.caseBadBasis) : '') + (ordArr.length ? ',orders:[' + ordArr.join(',') + ']' : '') + (focusArr.length ? ',focus:[' + focusArr.join(',') + ']' : '') + '}');
  }
  return '{group:' + htmlAttrJsStr(sec.group) + ',good:[' + goodArr.join(',') + '],improve:[' + impArr.join(',') + ']}';
}
function renderSummaryTable(data, dimension) {
  dimension = dimension === 'account' ? 'account' : 'agent';
  var groups = {};
  for (var i = 0; i < data.length; i++) {
    var r = data[i];
    var groupName = dashboardGroup(r);
    var dimensionValue = dimension === 'account' ? (r.account || '未填写账号') : (canonicalAgentName(r.agent) || '未填写客服');
    var key = dimensionValue + '||' + groupName;
    if (!groups[key]) {
      groups[key] = { label: dimensionValue, agent: dimension === 'agent' ? dimensionValue : '', account: dimension === 'account' ? dimensionValue : '', group: groupName, date: getCurrentDate(), total: 0, validTotal: 0, scoreSum: 0, passTotal: 0, failTotal: 0, failCount: {} };
      for (var d = 0; d < DIM_NAMES.length; d++) groups[key].failCount[DIM_NAMES[d]] = 0;
    }
    groups[key].total += dashboardTotal(r);
    groups[key].validTotal += dashboardValidTotal(r);
    groups[key].scoreSum += dashboardScoreSum(r);
    // 汇总栏达标数/不达标数：按质检明细每条的等级统计（随明细实时联动）
    groups[key].passTotal += dashboardPassCount(r);
    groups[key].failTotal += dashboardFailCount(r);
    for (var d2 = 0; d2 < DIM_NAMES.length; d2++) {
      var dn = DIM_NAMES[d2];
      if (r.scores[dn] >= 0 && r.details[dn] && r.details[dn].grade === '不达标') groups[key].failCount[dn]++;
    }
  }
  var gl = [];
  for (var k in groups) if (groups.hasOwnProperty(k)) gl.push(groups[k]);
  gl.sort(function(a, b) {
    var aAvg = a.validTotal > 0 ? a.scoreSum / a.validTotal : -1;
    var bAvg = b.validTotal > 0 ? b.scoreSum / b.validTotal : -1;
    if (aAvg !== bAvg) return dimension === 'agent' ? bAvg - aAvg : aAvg - bAvg;
    return a.label.localeCompare(b.label, 'zh-CN');
  });
  var dimensionLabel = dimension === 'account' ? '账号' : '客服';
  var html = '<table class="summary-table" style="table-layout:fixed;"><colgroup>' +
    '<col style="width:70px"><col style="width:96px"><col style="width:92px"><col style="width:64px"><col style="width:68px"><col style="width:56px"><col style="width:56px">' +
    '<col span="' + DIM_NAMES.length + '" style="width:52px"><col span="' + DIM_NAMES.length + '" style="width:52px">' +
    '<col style="width:110px"></colgroup><thead><tr>';
  html += '<th rowspan="2" class="group-header">组别</th><th rowspan="2" class="group-header">' + dimensionLabel + '</th><th rowspan="2" class="group-header">更新日期</th><th colspan="4" class="group-header">汇总</th><th colspan="' + DIM_NAMES.length + '">各维度不达标率</th><th colspan="' + DIM_NAMES.length + '">各维度不达标量</th><th rowspan="2" class="group-header">建议</th></tr><tr>';
  html += '<th class="sub-header">被质检量</th><th class="sub-header">质检平均分</th><th class="sub-header">达标数</th><th class="sub-header">不达标数</th>';
  for (var j = 0; j < DIM_NAMES.length; j++) html += '<th class="dim-sub-header">' + DIM_NAMES[j] + '</th>';
  for (var j2 = 0; j2 < DIM_NAMES.length; j2++) html += '<th class="dim-sub-header">' + DIM_NAMES[j2] + '</th>';
  html += '</tr></thead><tbody>';
  if (gl.length === 0) { html += '<tr><td colspan="18" style="padding:30px;text-align:center;color:var(--gray-400);">暂无数据</td></tr>'; }
  else {
    var gt = 0, gv = 0, gs = 0, gpt = 0, gft = 0, gf = {};
    for (var m = 0; m < DIM_NAMES.length; m++) gf[DIM_NAMES[m]] = 0;
    for (var g = 0; g < gl.length; g++) {
      var grp = gl[g];
      gt += grp.total; gv += grp.validTotal; gs += grp.scoreSum; gpt += grp.passTotal; gft += grp.failTotal;
      for (var n = 0; n < DIM_NAMES.length; n++) gf[DIM_NAMES[n]] += grp.failCount[DIM_NAMES[n]];
    }
    var ga = gv > 0 ? (gs / gv).toFixed(1) : '-';
    // 总计行置顶
    html += '<tr class="total-row"><td colspan="2" style="text-align:center;font-weight:600;">汇总</td><td>' + getCurrentDate() + '</td><td>' + gt + '</td><td>' + ga + '</td><td>' + gpt + '</td><td>' + gft + '</td>';
    for (var s = 0; s < DIM_NAMES.length; s++) { var fc0 = gf[DIM_NAMES[s]]; var cls0 = fc0 === 0 ? 'rate-good' : (gt > 0 && fc0 / gt <= 0.2 ? 'rate-warn' : 'rate-bad'); var rate0 = gt > 0 ? ((fc0 / gt) * 100).toFixed(1) + '%' : '-'; html += '<td class="' + cls0 + '">' + rate0 + '</td>'; }
    for (var s2 = 0; s2 < DIM_NAMES.length; s2++) { var fc1 = gf[DIM_NAMES[s2]]; var cls1 = fc1 === 0 ? 'rate-good' : (gt > 0 && fc1 / gt <= 0.2 ? 'rate-warn' : 'rate-bad'); var grpArgT = htmlAttrJsStr(''), dnArgT = htmlAttrJsStr(DIM_NAMES[s2]); if (fc1 > 0) html += '<td class="' + cls1 + '"><span class="cell-clickable" title="点击查看该维度不达标明细" onclick="jumpToDetailByDim(' + grpArgT + ',' + dnArgT + ')">' + fc1 + '</span></td>'; else html += '<td class="' + cls1 + '">' + fc1 + '</td>'; }
    // 汇总建议：按小组分组（数据统计保持聚合不变，仅建议按小组组织）
    var groupDimFail = {};
    for (var gi = 0; gi < gl.length; gi++) {
      var rowG = gl[gi];
      if (!groupDimFail[rowG.group]) { groupDimFail[rowG.group] = {}; for (var d = 0; d < DIM_NAMES.length; d++) groupDimFail[rowG.group][DIM_NAMES[d]] = 0; }
      for (var d = 0; d < DIM_NAMES.length; d++) groupDimFail[rowG.group][DIM_NAMES[d]] += rowG.failCount[DIM_NAMES[d]];
    }
    var groupNames = [];
    for (var kn in groupDimFail) if (groupDimFail.hasOwnProperty(kn)) groupNames.push(kn);
    groupNames.sort(function(a, b) { return compareDashboardGroups(a, b, 'asc'); });
    var sections = [];
    var focusLabel = dimension === 'agent' ? '重点关注客服' : '重点关注账号';
    var bestLabel = dimension === 'agent' ? '表现最好的客服' : '表现最好的账号';
    // 预计算每组每维度真实订单号：不达标订单 + 达标(标杆)订单（去重）；并缓存真实案例记录
    var failOrders = {};
    var goodOrders = {};
    var failRec = {};
    var passRec = {};
    var passRecAny = {};
    for (var fo = 0; fo < data.length; fo++) {
      var rfo = data[fo];
      if (!rfo.order) continue;
      var gfo = dashboardGroup(rfo);
      if (!failOrders[gfo]) failOrders[gfo] = {};
      if (!goodOrders[gfo]) goodOrders[gfo] = {};
      if (!failRec[gfo]) failRec[gfo] = {};
      if (!passRec[gfo]) passRec[gfo] = {};
      for (var fdn = 0; fdn < DIM_NAMES.length; fdn++) {
        var dnfo = DIM_NAMES[fdn];
        if (rfo.scores[dnfo] < 0 || !rfo.details[dnfo]) continue;
        if (rfo.details[dnfo].grade === '不达标') {
          if (!failOrders[gfo][dnfo]) failOrders[gfo][dnfo] = [];
          if (failOrders[gfo][dnfo].indexOf(rfo.order) < 0) failOrders[gfo][dnfo].push(rfo.order);
          if (!failRec[gfo][dnfo]) failRec[gfo][dnfo] = rfo;
        } else {
          if (!goodOrders[gfo][dnfo]) goodOrders[gfo][dnfo] = [];
          if (goodOrders[gfo][dnfo].indexOf(rfo.order) < 0) goodOrders[gfo][dnfo].push(rfo.order);
          if (!passRec[gfo][dnfo]) passRec[gfo][dnfo] = rfo;
          if (!passRecAny[dnfo]) passRecAny[dnfo] = rfo;
        }
      }
    }
    for (var gnI = 0; gnI < groupNames.length; gnI++) {
      var gname = groupNames[gnI];
      var improveItems = [];
      var goodItems = [];
      var dimAgg = [];
      for (var d = 0; d < DIM_NAMES.length; d++) dimAgg.push({ name: DIM_NAMES[d], cnt: groupDimFail[gname][DIM_NAMES[d]] });
      // 平台禁忌维度只要出现违规，一律视为需要改进（不进入“做得好”），并作为重点关注
      var goodCandidates = dimAgg.filter(function(x) { return !(x.name === '平台禁忌' && x.cnt > 0); });
      var zeroAgg = goodCandidates.filter(function(x) { return x.cnt === 0; });
      var goodAgg = zeroAgg.length ? zeroAgg : (function() { var minF = Math.min.apply(null, goodCandidates.map(function(x) { return x.cnt; })); return goodCandidates.filter(function(x) { return x.cnt === minF; }); })();
      var goodSet = {};
      for (var gk = 0; gk < goodAgg.length; gk++) goodSet[goodAgg[gk].name] = goodAgg[gk].cnt;
      for (var d2 = 0; d2 < DIM_NAMES.length; d2++) {
        var dnA = DIM_NAMES[d2], cntA = groupDimFail[gname][dnA];
        var advA = getDimensionAdviceModel(dnA);
        if (goodSet.hasOwnProperty(dnA)) {
          var itemG = { name: dnA, why: cntA === 0 ? '本维度零不达标，表现稳健' : ('本维度不达标最少（' + cntA + ' 次），组内相对最好'), caseGood: advA.caseGood };
          var pgRec = (passRec[gname] && passRec[gname][dnA]) ? passRec[gname][dnA] : passRecAny[dnA];
          // 标杆回邮优先抽取真实达标的优秀同事回邮（已过滤时间戳/元数据），抽不到则回退维度参考模板
          if (pgRec && pgRec.details && pgRec.details[dnA]) { var mgG = getDimensionReasonModel(dnA, pgRec.details[dnA], pgRec); if (mgG.evidence && !/无可用|未提取到|结合原文复核/.test(mgG.evidence)) itemG.caseGood = mgG.evidence; }
          var blist = [];
          for (var bi = 0; bi < gl.length; bi++) { if (gl[bi].group === gname) { var bavg = gl[bi].validTotal > 0 ? gl[bi].scoreSum / gl[bi].validTotal : -1; blist.push({ label: gl[bi].label, avg: bavg, fail: gl[bi].failCount[dnA] }); } }
          if (blist.length >= 2) { blist.sort(function(a, b) { if ((a.fail === 0) !== (b.fail === 0)) return a.fail === 0 ? -1 : 1; if (a.fail !== b.fail) return a.fail - b.fail; return b.avg - a.avg; }); itemG.best = blist[0]; }
          var goodOrd = (goodOrders[gname] && goodOrders[gname][dnA]) ? goodOrders[gname][dnA] : [];
          itemG.orders = goodOrd.slice(0, 3);
          goodItems.push(itemG);
        } else {
          var itemA = { name: dnA, count: cntA, why: '本维度不达标 ' + cntA + ' 次', problem: advA.problem, suggestion: advA.suggestion, caseBad: advA.caseBad, caseGood: advA.caseGood };
          var frRec = (failRec[gname] && failRec[gname][dnA]);
          itemA.optRewrite = getOptimizedRewrite(dnA, frRec);
          // 问题案例优先抽取真实不达标回邮（已过滤时间戳/元数据），判定依据一并带出；抽不到则回退维度参考模板
          if (frRec && frRec.details && frRec.details[dnA]) { var mfA = getDimensionReasonModel(dnA, frRec.details[dnA], frRec); if (mfA.evidence && !/无可用|未提取到|结合原文复核/.test(mfA.evidence)) itemA.caseBad = mfA.evidence; if (mfA.basis) itemA.caseBadBasis = mfA.basis; }
          var pgRec2 = (passRec[gname] && passRec[gname][dnA]) ? passRec[gname][dnA] : passRecAny[dnA];
          if (pgRec2 && pgRec2.details && pgRec2.details[dnA]) { var mgA = getDimensionReasonModel(dnA, pgRec2.details[dnA], pgRec2); if (mgA.evidence && !/无可用|未提取到|结合原文复核/.test(mgA.evidence)) itemA.caseGood = mgA.evidence; }
          var flist = [];
          for (var ri = 0; ri < gl.length; ri++) { if (gl[ri].group === gname && gl[ri].failCount[dnA] > 0) flist.push({ label: gl[ri].label, count: gl[ri].failCount[dnA] }); }
          flist.sort(function(a, b) { return b.count - a.count; });
          itemA.focus = flist.slice(0, 1);
          var ordList = (failOrders[gname] && failOrders[gname][dnA]) ? failOrders[gname][dnA] : [];
          itemA.orders = ordList.slice(0, 3);
          improveItems.push(itemA);
        }
      }
      improveItems.sort(function(a, b) { return b.count - a.count; });
      if (goodItems.length > 0 || improveItems.length > 0) sections.push({ group: gname, good: goodItems, improve: improveItems });
    }
    var totalSugHtml = '暂无突出问题';
    if (sections.length > 0) {
      var secJson = [];
      for (var si = 0; si < sections.length; si++) secJson.push(sectionToJson(sections[si]));
      totalSugHtml = '<span class="cell-clickable" title="点击展开查看各组改进建议与重点关注" onclick="showGroupedAdviceModal(' + htmlAttrJsStr('汇总 - 各组改进建议') + ',[' + secJson.join(',') + '],' + htmlAttrJsStr(focusLabel) + ',' + htmlAttrJsStr(bestLabel) + ')">查看建议（' + sections.length + '组）</span>';
    }
    html += '<td>' + totalSugHtml + '</td></tr>';
    for (var g2 = 0; g2 < gl.length; g2++) {
      var grp2 = gl[g2];
      var avg = grp2.validTotal > 0 ? (grp2.scoreSum / grp2.validTotal).toFixed(1) : '-';
      var sf = [];
      for (var n2 = 0; n2 < DIM_NAMES.length; n2++) if (grp2.failCount[DIM_NAMES[n2]] > 0) sf.push({ name: DIM_NAMES[n2], count: grp2.failCount[DIM_NAMES[n2]] });
      sf.sort(function(a, b) { return b.count - a.count; });
      // 具体客服/账号维度：参照汇总，按“做得好的维度 / 需要改进的维度”结构化展示，并使用该客服/账号的真实回邮案例
      var accImprove = [], accGood = [];
      var dimAggAcc = [];
      for (var dac = 0; dac < DIM_NAMES.length; dac++) dimAggAcc.push({ name: DIM_NAMES[dac], cnt: grp2.failCount[DIM_NAMES[dac]] });
      var zeroAcc = dimAggAcc.filter(function(x) { return x.cnt === 0; });
      var goodAccSet = {};
      if (zeroAcc.length) zeroAcc.forEach(function(x) { goodAccSet[x.name] = true; });
      else { var minAcc = Math.min.apply(null, dimAggAcc.map(function(x) { return x.cnt; })); dimAggAcc.filter(function(x) { return x.cnt === minAcc; }).forEach(function(x) { goodAccSet[x.name] = true; }); }
      for (var dIdx = 0; dIdx < DIM_NAMES.length; dIdx++) {
        var dnX = DIM_NAMES[dIdx], cntX = grp2.failCount[dnX];
        var advX = getDimensionAdviceModel(dnX);
        var recFail = null, recPass = null, goOrd = [], foOrd = [];
        for (var rrI = 0; rrI < data.length; rrI++) {
          var rr = data[rrI];
          if (dimension === 'account' ? rr.account !== grp2.label : rr.agent !== grp2.label) continue;
          if (rr.scores[dnX] < 0 || !rr.details[dnX]) continue;
          if (rr.details[dnX].grade === '不达标') { if (!recFail) recFail = rr; if (foOrd.length < 3) foOrd.push(rr.order); }
          else { if (!recPass) recPass = rr; if (goOrd.length < 3) goOrd.push(rr.order); }
        }
        if (goodAccSet[dnX]) {
          var giX = { name: dnX, why: cntX === 0 ? '本维度零不达标，表现稳健' : ('本维度不达标最少（' + cntX + ' 次），相对最好'), caseGood: advX.caseGood };
          if (recPass && recPass.details[dnX]) { var mgAX = getDimensionReasonModel(dnX, recPass.details[dnX], recPass); if (mgAX.evidence && !/无可用|未提取到|结合原文复核/.test(mgAX.evidence)) giX.caseGood = mgAX.evidence; }
          giX.best = { label: grp2.label, avg: grp2.validTotal > 0 ? grp2.scoreSum / grp2.validTotal : -1, fail: cntX };
          giX.orders = goOrd;
          accGood.push(giX);
        } else {
          var iiX = { name: dnX, count: cntX, why: '本维度不达标 ' + cntX + ' 次', problem: advX.problem, suggestion: advX.suggestion, caseBad: advX.caseBad, caseGood: advX.caseGood, optRewrite: getOptimizedRewrite(dnX, recFail) };
          if (recFail && recFail.details[dnX]) { var mfAX = getDimensionReasonModel(dnX, recFail.details[dnX], recFail); if (mfAX.evidence && !/无可用|未提取到|结合原文复核/.test(mfAX.evidence)) iiX.caseBad = mfAX.evidence; if (mfAX.basis) iiX.caseBadBasis = mfAX.basis; }
          if (recPass && recPass.details[dnX]) { var mgBX = getDimensionReasonModel(dnX, recPass.details[dnX], recPass); if (mgBX.evidence && !/无可用|未提取到|结合原文复核/.test(mgBX.evidence)) iiX.caseGood = mgBX.evidence; }
          iiX.focus = [{ label: grp2.label, count: cntX }];
          iiX.orders = foOrd;
          accImprove.push(iiX);
        }
      }
      var sectionAcc = { group: grp2.label + '（' + grp2.group + '）', good: accGood, improve: accImprove };
      var sugHtml = '暂无突出问题';
      if (accImprove.length > 0) sugHtml = '<span class="cell-clickable" title="点击展开查看该' + dimensionLabel + '的改进建议与重点关注" onclick="showGroupedAdviceModal(' + htmlAttrJsStr(grp2.label + ' - 改进建议') + ',[' + sectionToJson(sectionAcc) + '],' + htmlAttrJsStr(focusLabel) + ',' + htmlAttrJsStr(bestLabel) + ')">查看建议（' + accImprove.length + '项）</span>';
      html += '<tr><td>' + escHtml(grp2.group) + '</td><td>' + escHtml(grp2.label) + '</td><td>' + escHtml(grp2.date) + '</td><td>' + grp2.total + '</td><td>' + avg + '</td><td class="rate-good">' + grp2.passTotal + '</td><td class="rate-bad">' + grp2.failTotal + '</td>';
      for (var p = 0; p < DIM_NAMES.length; p++) { var fc = grp2.failCount[DIM_NAMES[p]]; var cls = fc === 0 ? 'rate-good' : (grp2.total > 0 && fc / grp2.total <= 0.2 ? 'rate-warn' : 'rate-bad'); var rate = grp2.total > 0 ? ((fc / grp2.total) * 100).toFixed(1) + '%' : '-'; html += '<td class="' + cls + '">' + rate + '</td>'; }
      for (var q = 0; q < DIM_NAMES.length; q++) { var fc2 = grp2.failCount[DIM_NAMES[q]]; var cls2 = fc2 === 0 ? 'rate-good' : (grp2.total > 0 && fc2 / grp2.total <= 0.2 ? 'rate-warn' : 'rate-bad'); var grpArg = htmlAttrJsStr(grp2.group), dnArg = htmlAttrJsStr(DIM_NAMES[q]); var agentArg = htmlAttrJsStr(dimension === 'agent' ? grp2.label : ''); var accountArg = htmlAttrJsStr(dimension === 'account' ? grp2.label : ''); if (fc2 > 0) html += '<td class="' + cls2 + '"><span class="cell-clickable" title="点击查看该维度不达标明细" onclick="jumpToDetailByDim(' + grpArg + ',' + dnArg + ',' + agentArg + ',' + accountArg + ')">' + fc2 + '</span></td>'; else html += '<td class="' + cls2 + '">' + fc2 + '</td>'; }
      html += '<td>' + sugHtml + '</td></tr>';
    }
  }
  html += '</tbody></table>';
  document.getElementById('summaryTableWrap').innerHTML = html;
}

function chartValueLabels() { return { display: true, anchor: 'end', align: 'top', color: '#374151', font: { size: 11, weight: '600' }, formatter: function(value, context) { return context.chart.config.type === 'doughnut' ? value : (context.dataset.label && context.dataset.label.indexOf('%') >= 0 ? value + '%' : value); } }; }
function setupChartScroll(canvasId, count, axis) {
  var canvas = document.getElementById(canvasId);
  if (!canvas || !canvas.parentNode) return;
  var inner = canvas.parentNode; // .chart-container
  if (axis === 'y') {
    var h = Math.max(count * 24 + 50, 190);
    inner.style.height = h + 'px';
    inner.style.width = '';
  } else {
    var w = Math.max(count * 30 + 70, inner.clientWidth || 320);
    inner.style.width = w + 'px';
    inner.style.height = '190px';
  }
}
function renderCharts(data, dimension) {
  dimension = dimension === 'account' ? 'account' : 'agent';
  for (var k in charts) if (charts[k]) { charts[k].destroy(); delete charts[k]; }
  if (!HAS_CHART) { var cs = document.querySelectorAll('.chart-container'); for (var c = 0; c < cs.length; c++) cs[c].innerHTML = '<div style="text-align:center;padding:40px;color:var(--gray-400);">图表库未加载，请刷新页面</div>'; return; }
  if (typeof ChartDataLabels !== 'undefined') Chart.register(ChartDataLabels);
  var validData = [];
  for (var v = 0; v < data.length; v++) if (data[v].totalScore >= 0) validData.push(data[v]);
  // 通用：根据 dimension 聚合被质检记录，键=客服/账号，值={total,sum}（用于均分）
  function aggregateByDimension(items) {
    var g = {};
    for (var i = 0; i < items.length; i++) {
      var r = items[i];
      var key = dimension === 'account' ? (r.account || '未填写账号') : (canonicalAgentName(r.agent) || '未填写客服');
      if (!g[key]) g[key] = { label: key, total: 0, sum: 0 };
      g[key].total += 1;
      g[key].sum += Number(r.totalScore) || 0;
    }
    return g;
  }
  var gAgg = aggregateByDimension(validData);
  var labelsAgg = Object.keys(gAgg);
  var avgsAgg = labelsAgg.map(function(k) { return gAgg[k].total > 0 ? Math.round(gAgg[k].sum / gAgg[k].total * 10) / 10 : 0; });
  // ① 客服绩效对比 - 全部展示、按均分排序、按排名配色：agent维度从高到低；account维度从低到高
  var paired = labelsAgg.map(function(name, i) { return { name: name, avg: avgsAgg[i] }; });
  paired.sort(function(a, b) { return dimension === 'account' ? (a.avg - b.avg) : (b.avg - a.avg); });
  // 账号维度下若账号>10，只展示"最好5 + 最差5"共10条，避免长滚动；客服维度仍全量展示
  var sdOrigTotal = paired.length;
  var sdIsAccountSliced = dimension === 'account' && paired.length > 10;
  if (sdIsAccountSliced) {
    var best5 = paired.slice(-5);
    var worst5 = paired.slice(0, 5);
    paired = best5.slice().reverse().concat(worst5);
  }
  var sdLabels = paired.map(function(p) { return p.name; });
  var sdValues = paired.map(function(p) { return p.avg; });
  setupChartScroll('chartDimScores', sdLabels.length, 'y');
  // 按排名配色：绿=表现最好前3名，橙=中间，红=表现最差后3名（无论从高到低还是从低到高，始终是"好=绿、差=红"）
  var sdTotal = sdLabels.length;
  var sdIsAcc = dimension === 'account';
  var sdColors = sdValues.map(function(v, idx) {
    if (sdTotal <= 0) return '#fb923c';
    if (sdIsAcc) {
      if (idx < 3) return '#f87171';
      if (idx >= sdTotal - 3) return '#4ade80';
      return '#fb923c';
    } else {
      if (idx < 3) return '#4ade80';
      if (idx >= sdTotal - 3) return '#f87171';
      return '#fb923c';
    }
  });
  // 在卡片标题下追加「总数 + 颜色图例」，方便看出还有多少人未显示
  var dsCanvas = document.getElementById('chartDimScores');
  if (dsCanvas && dsCanvas.parentNode && dsCanvas.parentNode.parentNode && dsCanvas.parentNode.parentNode.parentNode) {
    var card = dsCanvas.parentNode.parentNode.parentNode;
    var oldNote = card.querySelector('.ds-legend');
    if (oldNote) oldNote.parentNode.removeChild(oldNote);
    var note = document.createElement('div');
    note.className = 'ds-legend';
    note.style.cssText = 'font-size:11px;color:#6b7280;margin:2px 0 4px;display:flex;flex-wrap:wrap;gap:10px;align-items:center;';
    note.innerHTML =
      '<span>共 <b style="color:#374151;font-size:12px;">' + sdOrigTotal + '</b> 位' + (sdIsAcc ? '账号' : '客服') + (sdIsAccountSliced ? '（仅展示最好 5 + 最差 5）' : '') + '</span>' +
      '<span style="display:inline-flex;align-items:center;gap:4px;"><span style="width:12px;height:10px;background:#4ade80;border-radius:2px;display:inline-block;"></span>表现最好前3名</span>' +
      '<span style="display:inline-flex;align-items:center;gap:4px;"><span style="width:12px;height:10px;background:#fb923c;border-radius:2px;display:inline-block;"></span>中间</span>' +
      '<span style="display:inline-flex;align-items:center;gap:4px;"><span style="width:12px;height:10px;background:#f87171;border-radius:2px;display:inline-block;"></span>表现最差后3名</span>' +
      (sdTotal > 14 && !sdIsAccountSliced ? '<span style="color:#22d3ee;">（数据较多，可向下滑动查看）</span>' : '');
    var h4 = card.querySelector('h4');
    if (h4) h4.textContent = sdIsAcc ? '账号绩效对比' : '客服绩效对比';
    if (h4 && h4.nextSibling) card.insertBefore(note, h4.nextSibling);
    else card.insertBefore(note, card.firstChild);
  }
  charts.dimScores = new Chart(document.getElementById('chartDimScores'), {
    type: 'bar',
    data: { labels: sdLabels, datasets: [{ label: '质检均分', data: sdValues, backgroundColor: sdColors, borderRadius: 4 }] },
    options: {
      responsive: true, maintainAspectRatio: false,
      indexAxis: 'y',
      plugins: {
        legend: { display: false },
        datalabels: { display: true, anchor: 'end', align: 'right', color: '#374151', font: { size: 11, weight: '600' }, formatter: function(v) { return v; } },
        tooltip: { callbacks: { afterLabel: function(ctx) {
          var nm = ctx.label;
          var sub = data.filter(function(r) { return (dimension === 'account' ? (r.account || '未填写账号') : (canonicalAgentName(r.agent) || '未填写客服')) === nm; });
          return wowChartLine(sub, 'avg');
        } } }
      },
      scales: { x: { beginAtZero: true, max: 100 }, y: { ticks: { autoSkip: false } } }
    }
  });
  // ③ 各项等级占比 - 饼图：3档(优秀/达标/不达标)占比，「无法质检」已从统计中完全剔除，分片内显示数量+百分比，图例置底并贴近饼图
  var gc = { '优秀': 0, '达标': 0, '不达标': 0 };
  for (var i2 = 0; i2 < data.length; i2++) { if (gc[data[i2].grade] !== undefined) gc[data[i2].grade]++; }
  var frContainer = document.getElementById('chartFailRate');
  if (frContainer && frContainer.parentNode) {
    // 去掉旧的顶部比例提示行；并把容器高度收紧，让图例贴近饼图
    var oldNote = frContainer.parentNode.querySelector('.grade-ratio-note');
    if (oldNote) oldNote.parentNode.removeChild(oldNote);
    frContainer.parentNode.style.height = '195px';
  }
  charts.failRate = new Chart(document.getElementById('chartFailRate'), {
    type: 'pie',
    data: {
      labels: ['优秀', '达标', '不达标'],
      datasets: [{
        data: [gc['优秀'], gc['达标'], gc['不达标']],
        backgroundColor: ['#4ade80', '#22d3ee', '#f87171'],
        borderWidth: 2,
        borderColor: '#ffffff'
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      layout: { padding: { top: 0, bottom: 0 } },
      plugins: {
        legend: { position: 'bottom', labels: { font: { size: 12 }, padding: 4, boxWidth: 12, boxHeight: 10 } },
        datalabels: {
          color: '#ffffff',
          font: { size: 12, weight: '600' },
          formatter: function(value, ctx) {
            if (!value) return '';
            var total = ctx.chart.data.datasets[0].data.reduce(function(a, b) { return a + b; }, 0);
            if (!total) return '';
            var pct = Math.round(value / total * 100);
            // 占比太小(<8%)的扇区不内嵌标签，避免重叠，留给 legend/tooltip
            return pct >= 8 ? (value + ' (' + pct + '%)') : '';
          }
        },
        tooltip: { callbacks: { label: function(ctx) {
          var total = ctx.chart.data.datasets[0].data.reduce(function(a, b) { return a + b; }, 0);
          var pct = total ? Math.round(ctx.parsed / total * 100) : 0;
          var lines = [ctx.label + ': ' + ctx.parsed + ' 条 (' + pct + '%)'];
          var wl = wowChartLine(data, 'grade:' + ctx.label);
          if (wl) lines.push(wl);
          return lines;
        } } }
      }
    }
  });
  // ⑤ 各维度差距分支 - 柱状图：按 STANDARDS 各维度满分 - 实际平均分，按差距降序展示
  var dimStats = [];
  for (var di = 0; di < DIM_NAMES.length; di++) {
    var dn = DIM_NAMES[di];
    // 从 STANDARDS 查该维度的 maxScore（红线类 平台禁忌 max=0，下面会跳过）
    var max = 0;
    for (var ci = 0; ci < STANDARDS.length; ci++) {
      var cat = STANDARDS[ci];
      for (var ii2 = 0; ii2 < cat.items.length; ii2++) {
        if (cat.items[ii2].name === dn) { max = cat.items[ii2].maxScore || 0; break; }
      }
      if (max > 0) break;
    }
    // 平台禁忌（红线）满分=0，不参与"差距"统计；保留其它维度
    if (max <= 0) continue;
    // 实际平均分（score >= 0 视为有效计分）
    var sum = 0, cnt = 0;
    for (var ri = 0; ri < data.length; ri++) {
      var rec2 = data[ri];
      var s2 = rec2 && rec2.scores ? rec2.scores[dn] : null;
      if (typeof s2 === 'number' && s2 >= 0) { sum += s2; cnt++; }
    }
    var avg = cnt > 0 ? Math.round(sum / cnt * 10) / 10 : 0;
    var gap = Math.round((max - avg) * 10) / 10;
    dimStats.push({ name: dn, max: max, avg: avg, gap: gap });
  }
  dimStats.sort(function(a, b) { return b.gap - a.gap; });
  // X 轴使用维度全称（用户要求恢复全称，不再缩写）
  var dgLabels = dimStats.map(function(s) { return s.name; });
  var dgGaps = dimStats.map(function(s) { return s.gap; });
  // 颜色按 gap/max 比例：≥30%红、10-30%橙、<10%绿
  var dgColors = dimStats.map(function(s) {
    var ratio = s.max > 0 ? s.gap / s.max : 0;
    if (ratio >= 0.3) return '#f87171';
    if (ratio >= 0.1) return '#fb923c';
    return '#4ade80';
  });
  // y 轴留适度头顶白：suggestedMax 比最大差距多留约 1 分余量，柱子不贴顶、在画布内居中悬浮（白框里面居中）
  var dgMax = dgGaps.length ? Math.max.apply(null, dgGaps) : 1;
  // 在标题下加图例+样本量提示
  var dgCanvas = document.getElementById('chartDimGap');
  if (dgCanvas && dgCanvas.parentNode && dgCanvas.parentNode.parentNode && dgCanvas.parentNode.parentNode.parentNode) {
    var dgCard = dgCanvas.parentNode.parentNode.parentNode;
    var oldDg = dgCard.querySelector('.dg-legend');
    if (oldDg) oldDg.parentNode.removeChild(oldDg);
    var dgNote = document.createElement('div');
    dgNote.className = 'dg-legend';
    dgNote.style.cssText = 'font-size:11px;color:#6b7280;margin:2px 0 4px;display:flex;flex-wrap:wrap;gap:10px;align-items:center;';
    dgNote.innerHTML =
      '<span>基于 <b style="color:#374151;font-size:12px;">' + data.length + '</b> 条质检计算各维度平均分（-1 视作未计分）</span>' +
      '<span style="display:inline-flex;align-items:center;gap:4px;"><span style="width:12px;height:10px;background:#f87171;border-radius:2px;display:inline-block;"></span>差距≥30%</span>' +
      '<span style="display:inline-flex;align-items:center;gap:4px;"><span style="width:12px;height:10px;background:#fb923c;border-radius:2px;display:inline-block;"></span>差距10%-30%</span>' +
      '<span style="display:inline-flex;align-items:center;gap:4px;"><span style="width:12px;height:10px;background:#4ade80;border-radius:2px;display:inline-block;"></span>差距<10%</span>';
    var dgH4 = dgCard.querySelector('h4');
    if (dgH4 && dgH4.nextSibling) dgCard.insertBefore(dgNote, dgH4.nextSibling);
    else dgCard.insertBefore(dgNote, dgCard.firstChild);
  }
  charts.dimGap = new Chart(document.getElementById('chartDimGap'), {
    type: 'bar',
    data: {
      labels: dgLabels,
      datasets: [{
        label: '距满分差距',
        data: dgGaps,
        backgroundColor: dgColors,
        borderRadius: 4
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      layout: { padding: { top: 6, bottom: 0, left: 0, right: 0 } },
      plugins: {
        legend: { display: false },
        datalabels: { display: true, anchor: 'end', align: 'top', clamp: true, color: '#374151', font: { size: 11, weight: '600' }, formatter: function(v) { if (v === 0) return '✓达标'; return '+' + v; } },
        tooltip: { callbacks: { label: function(ctx) {
          var s = dimStats[ctx.dataIndex];
          var lines = ['平均 ' + s.avg + ' / 满分 ' + s.max + ' → 差距 ' + s.gap + ' 分'];
          var wl = wowChartLine(data, 'dimGap:' + s.name);
          if (wl) lines.push(wl);
          return lines;
        } } }
      },
      scales: { y: { beginAtZero: true, suggestedMax: dgMax + 1, ticks: { callback: function(v) { return v + '分'; }, padding: 2 } }, x: { ticks: { padding: 4, font: { size: 10 }, autoSkip: false, maxRotation: 35, minRotation: 0 } } }
    }
  });
  // ⑥ 占比目标达成 - 柱状图：各维度「达标率」= 达到达标线的记录占比(%)，按达标率升序（最该关注的维度排前）
  var taStats = [];
  for (var ti = 0; ti < DIM_NAMES.length; ti++) {
    var tn = DIM_NAMES[ti];
    var tmax = 0, tpass = 0;
    for (var tc = 0; tc < STANDARDS.length; tc++) {
      var tcat = STANDARDS[tc];
      for (var ti2 = 0; ti2 < tcat.items.length; ti2++) {
        if (tcat.items[ti2].name === tn) {
          tmax = tcat.items[ti2].maxScore || 0;
          var tlevels = tcat.items[ti2].levels || [];
          for (var tl = 0; tl < tlevels.length; tl++) { if (tlevels[tl].grade === '达标') { tpass = tlevels[tl].score || 0; break; } }
          break;
        }
      }
      if (tmax > 0) break;
    }
    if (tmax <= 0) continue; // 红线类(平台禁忌) max=0 跳过
    var tcnt = 0, tpassCnt = 0;
    for (var tr = 0; tr < data.length; tr++) {
      var trec = data[tr];
      var ts = trec && trec.scores ? trec.scores[tn] : null;
      if (typeof ts === 'number' && ts >= 0) { tcnt++; if (ts >= tpass) tpassCnt++; }
    }
    var rate = tcnt > 0 ? Math.round(tpassCnt / tcnt * 100) : 0;
    taStats.push({ name: tn, max: tmax, pass: tpass, cnt: tcnt, passCnt: tpassCnt, rate: rate });
  }
  taStats.sort(function(a, b) { return a.rate - b.rate; });
  var taLabels = taStats.map(function(s) { return s.name; });
  var taRates = taStats.map(function(s) { return s.rate; });
  var taColors = taStats.map(function(s) { return s.rate >= 90 ? '#4ade80' : (s.rate >= 70 ? '#fb923c' : '#f87171'); });
  var taCanvas = document.getElementById('chartTargetAchieve');
  if (taCanvas && taCanvas.parentNode && taCanvas.parentNode.parentNode && taCanvas.parentNode.parentNode.parentNode) {
    var taCard = taCanvas.parentNode.parentNode.parentNode;
    var oldTa = taCard.querySelector('.ta-legend');
    if (oldTa) oldTa.parentNode.removeChild(oldTa);
    var taNote = document.createElement('div');
    taNote.className = 'ta-legend';
    taNote.style.cssText = 'font-size:11px;color:#6b7280;margin:2px 0 4px;display:flex;flex-wrap:wrap;gap:10px;align-items:center;';
    taNote.innerHTML =
      '<span>基于 <b style="color:#374151;font-size:12px;">' + data.length + '</b> 条质检，各维度达到达标线的记录占比</span>' +
      '<span style="display:inline-flex;align-items:center;gap:4px;"><span style="width:12px;height:10px;background:#4ade80;border-radius:2px;display:inline-block;"></span>≥90%</span>' +
      '<span style="display:inline-flex;align-items:center;gap:4px;"><span style="width:12px;height:10px;background:#fb923c;border-radius:2px;display:inline-block;"></span>70%-90%</span>' +
      '<span style="display:inline-flex;align-items:center;gap:4px;"><span style="width:12px;height:10px;background:#f87171;border-radius:2px;display:inline-block;"></span><70%</span>';
    var taH4 = taCard.querySelector('h4');
    if (taH4 && taH4.nextSibling) taCard.insertBefore(taNote, taH4.nextSibling);
    else taCard.insertBefore(taNote, taCard.firstChild);
  }
  charts.targetAchieve = new Chart(document.getElementById('chartTargetAchieve'), {
    type: 'bar',
    data: {
      labels: taLabels,
      datasets: [{ label: '目标达成率', data: taRates, backgroundColor: taColors, borderRadius: 4 }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      layout: { padding: { top: 4, bottom: 0, left: 0, right: 0 } },
      plugins: {
        legend: { display: false },
        datalabels: { display: true, anchor: 'end', align: 'top', color: '#374151', font: { size: 11, weight: '600' }, formatter: function(v) { return v + '%'; } },
        tooltip: { callbacks: { label: function(ctx) {
          var s = taStats[ctx.dataIndex];
          var lines = ['达标 ' + s.passCnt + '/' + s.cnt + ' 条 → 达成率 ' + s.rate + '%（达标线 ' + s.pass + '/' + s.max + ' 分）'];
          var wl = wowChartLine(data, 'dimPassRate:' + s.name);
          if (wl) lines.push(wl);
          return lines;
        } } }
      },
      scales: { y: { beginAtZero: true, max: 100, ticks: { stepSize: 20, callback: function(v) { return v + '%'; }, padding: 2 } }, x: { ticks: { padding: 0 } } }
    }
  });
}

// ============================================================
// 质检知识库（案例 + 质检知识）
// ============================================================
var GENERIC_CN = {'客服':1,'订单':1,'邮件':1,'客户':1,'我们':1,'你们':1,'他们':1,'她们':1,'它们':1,'自己':1,'这个':1,'那个':1,'这些':1,'那些':1,'可以':1,'没有':1,'应该':1,'需要':1,'进行':1,'提供':1,'问题':1,'处理':1,'回复':1,'亚马':1,'马逊':1,'亚马逊':1,'您好':1,'谢谢':1,'请问':1,'亲爱':1,'已经':1,'如果':1,'及时':1,'帮助':1,'支持':1,'感谢':1,'确认':1,'收到':1,'为您':1,'稍后':1,'尽快':1,'请您':1,'麻烦':1,'抱歉':1,'理解':1,'情况':1,'希望':1,'建议':1,'注意':1,'确保':1,'务必':1,'一定':1,'信息':1,'相关':1,'以下':1,'如下':1,'由于':1,'因为':1,'所以':1,'但是':1,'并且':1,'以及':1,'或者':1,'通过':1,'对于':1,'根据':1,'按照':1,'针对':1,'关于':1,'不要':1,'不能':1,'不会':1,'不是':1,'就是':1,'还是':1,'这样':1,'那样':1,'什么':1,'怎么':1,'如何':1,'为什么':1,'一个':1,'一种':1,'一些':1,'多少':1,'非常':1,'比较':1,'可能':1,'大概':1,'一般':1,'主要':1,'重要':1,'具体':1,'其他':1,'另外':1,'然后':1,'首先':1,'其次':1,'最后':1,'例如':1,'比如':1,'包括':1,'是否':1,'能否':1,'此时':1,'对此':1,'上述':1,'时间':1,'时候':1,'这里':1,'那里':1,'哪儿':1,'哪里':1,'怎样':1,'这么':1,'那么':1,'几个':1,'每次':1,'每天':1,'每月':1,'每年':1,'这种':1,'那种':1};
var GENERIC_EN = {'the':1,'and':1,'that':1,'with':1,'this':1,'your':1,'our':1,'from':1,'have':1,'will':1,'order':1,'email':1,'amazon':1,'please':1,'thank':1,'sorry':1,'hello':1,'dear':1,'they':1,'their':1,'when':1,'what':1,'which':1,'about':1,'would':1,'could':1,'should':1,'there':1,'here':1,'each':1,'more':1,'some':1,'able':1,'need':1,'just':1,'know':1,'want':1,'soon':1,'also':1,'into':1,'than':1,'then':1,'them':1,'are':1,'was':1,'were':1,'been':1,'being':1,'you':1,'for':1,'but':1,'not':1,'all':1,'any':1,'can':1,'has':1,'had':1,'out':1,'use':1,'how':1,'who':1,'why':1,'yes':1,'day':1,'days':1,'hour':1,'hours':1,'min':1,'mins':1};
var CS_EQUIV = { '退款':['refund','refunded','reimburse'], '退货':['return','returned','returnable'], '换货':['exchange','replace'], '到帐':['received','credited'],'到账':['received','credited'], '等待':['wait','waiting'],'催促':['expedite','urgent'], '承诺':['promise','commit','guarantee'],'保证':['guarantee','ensure'], '时限':['deadline','timeframe'],'期限':['deadline','timeframe'], '跟进':['followup','followup'],'更新':['update'], '安抚':['apolog','empathy','concern'],'同理':['empathy','understand'], '投诉':['complaint','complain'],'不满':['unhappy','unsatisfied','frustrated','disappointed'], '情绪':['unhappy','angry','frustrated'],'生气':['angry','upset'], '升级':['escalat','supervisor','senior'],'转交':['escalat','transfer'], '补偿':['compensat','goodwill','gesture'],'赔偿':['compensat','refund'], '物流':['ship','shipping','delivery'],'发货':['ship','shipping','dispatch'], '丢件':['lost','missing'],'丢包':['lost','missing'],'遗失':['lost','missing'], '破损':['damaged','broken'],'损坏':['damaged','broken'], '延迟':['delay','delayed','late'],'延误':['delay','delayed'], '发票':['invoice'],'票据':['invoice','receipt'], '追踪':['tracking'],'物流单':['tracking'], '解决':['resolve','solution'],'方案':['solution','option'], '确认':['confirm','confirmation'],'核实':['verify','confirm'], '感谢':['thank','thanks'],'致谢':['thank','thanks'], '态度':['attitude','polite','professional'],'语气':['tone','polite'], '时效':['sla','timely','response'],'及时':['timely','prompt'], '时效内':['sla','timely'],'催促':['expedite'], '不达标':['fail','unqualified'],'达标':['qualified','meet'], '退款流程':['refund'],'退货流程':['return'],'退货政策':['return','policy'], '客户要求':['request','demand'],'诉求':['request','concern'], '主动':['proactive','initiative'],'被动':['passive'], '邮件':['email','message'],'回邮':['reply','email'],'回复':['reply','respond'], '订单':['order'],'账号':['account'],};
// ===================== 要求（判分依据）提取 =====================
// 领域词表：在「标题 + 内容 / 判断依据」中命中即视为一条明确要求，全部参与后续判分
var KB_TERM_DICT = ['退款','退货','退换','换货','补发','重发','补寄','寄回','退回','取消订单','取消','补偿','赔偿','折扣','优惠券','优惠','核实','确认','查询','安排','处理','跟进','催办','回访','更新','物流','发货','寄出','配送','签收','运输','维修','更换','解决','方案','步骤','流程','附件','说明','解释','提醒','建议','避免','风险','替代方案','替代','备选','主动','及时','时效','时限','期限','到账','到帐','退款时间','退款金额','订单号','平台单号','发票','收据','破损','损坏','丢件','丢失','遗失','延迟','延误','超时','未发货','情绪','不满','投诉','安抚','同理','道歉','歉意','致歉','理解','态度','语气','礼貌','称呼','个性化','响应','承诺','升级','转交','主管','上级','二次','再次','重复','等待','催促','催单','处理结果','处理进度','退款流程','退货流程','退货政策','退货地址','物流单号','追踪号','运单号','跟踪','查询链接','物流链接','包装','质量','产品','商品','配件','说明书','安装','使用','操作','指导','视频','截图','凭证','回邮','回复','答复','邮件','电话','沟通','确认收货','收到','抱歉','感谢','谢谢','辛苦','祝好','此致','敬礼','语言','语法','拼写','错别字','表达','格式','礼节','问候','签名','专业','诉求','诉求点','赔偿方案','处理时效','操作步骤'];
// 知识条目里的「元信息」词：属于记录说明，不是质检要求，不作为判分依据
var KB_META_TERMS = {'好案例':1,'不好案例':1,'案例':1,'质检':1,'原质检':1,'质检结果':1,'结果为':1,'经申诉':1,'申诉':1,'审核':1,'审核结论':1,'审核通过':1,'可推广':1,'推广':1,'做法':1,'复盘':1,'参考':1,'同类场景':1,'申诉理由':1,'有效处理':1,'处理方式':1,'沉淀':1,'不达标':1,'达标':1,'结论':1,'后续':1,'本次':1,'结合':1,'作为':1,'参照':1,'流程进行':1,'进行质检':1,'质检时':1,'需要参照':1,'这个流程':1};
var KB_REQ_MARKER = /必须|必需|务必|不得|禁止|避免|确保|保证|需要|应当|应该|应|须|不能|不可以|要求|建议|提醒|注意|主动|及时|第一时间|优先|至少|最多|不超过|超过/;
var KB_REQ_MARKER_EN = /must|shall|should|need to|required|avoid|ensure|make sure|be sure|recommend|suggest|within\s*\d+/i;

// ---- 适用维度（支持多选）----
var KB_DIM_OPTIONS = ['方案合理性', '流程&操作完整性', '服务技巧', '服务态度', '语言语法表达', '平台禁忌', '综合'];
function normalizeKnowledgeDimName(v) {
  var t = String(v == null ? '' : v).replace(/&amp;/g, '&').trim();
  if (!t) return '';
  for (var i = 0; i < KB_DIM_OPTIONS.length; i++) if (KB_DIM_OPTIONS[i] === t) return t;
  if (/^流程.*操作完整性$/.test(t) || t === '流程操作完整性') return '流程&操作完整性';
  if (/^语言/.test(t) && /表达$/.test(t)) return '语言语法表达';
  if (t === '全部' || t === '全部维度' || t === '所有维度' || t === '通用') return '综合';
  return t;
}
function parseKnowledgeDimensions(value) {
  var raw = String(value == null ? '' : value).split(/[\u3001,\uff0c;\uff1b\/|]+/);
  var seen = {}, out = [];
  for (var i = 0; i < raw.length; i++) { var d = normalizeKnowledgeDimName(raw[i]); if (!d || seen[d]) continue; seen[d] = 1; out.push(d); }
  if (!out.length) out.push('综合');
  return out;
}
function getKnowledgeDimensions(item) {
  if (item && item.dimensions && item.dimensions.length) return parseKnowledgeDimensions(item.dimensions.join('\u3001'));
  return parseKnowledgeDimensions(item ? item.dimension : '');
}
function knowledgeDimensionMatches(item, dim) {
  var dims = getKnowledgeDimensions(item);
  for (var i = 0; i < dims.length; i++) if (dims[i] === '综合' || dims[i] === dim) return true;
  return false;
}
function knowledgeDimensionsOverlap(a, b) {
  var da = getKnowledgeDimensions(a), db = getKnowledgeDimensions(b);
  for (var i = 0; i < da.length; i++) for (var j = 0; j < db.length; j++) if (da[i] === db[j]) return true;
  return (da.indexOf('综合') >= 0 && db.indexOf('综合') >= 0);
}
function getDimensionCheckboxes() {
  var box = document.getElementById('knowledgeDimensionBox');
  if (!box) return [];
  var all = box.querySelectorAll('input[type="checkbox"]'), out = [];
  for (var i = 0; i < all.length; i++) out.push(all[i]);
  return out;
}
function setKnowledgeDimensionUI(values) {
  var dims = parseKnowledgeDimensions(values);
  var onlyOverall = dims.length === 1 && dims[0] === '综合';
  var cbs = getDimensionCheckboxes();
  for (var i = 0; i < cbs.length; i++) {
    var v = normalizeKnowledgeDimName(cbs[i].value);
    cbs[i].checked = onlyOverall ? (v === '综合') : (v !== '综合' && dims.indexOf(v) >= 0);
  }
  var hidden = document.getElementById('knowledgeDimension');
  if (hidden) hidden.value = onlyOverall ? '综合' : dims.join('\u3001');
}
function getSelectedKnowledgeDimensions() {
  var cbs = getDimensionCheckboxes(), picked = [];
  for (var i = 0; i < cbs.length; i++) if (cbs[i].checked) picked.push(normalizeKnowledgeDimName(cbs[i].value));
  var dims = parseKnowledgeDimensions(picked.join('\u3001'));
  if (dims.length > 1 && dims.indexOf('综合') >= 0) dims = dims.filter(function(d) { return d !== '综合'; });
  return dims;
}
function onKnowledgeDimensionChange() {
  var hidden = document.getElementById('knowledgeDimension');
  if (hidden) hidden.value = getSelectedKnowledgeDimensions().join('\u3001');
  checkKnowledgeDuplicate();
  previewKnowledgeHits();
}

// 从「标题 + 内容 / 判断依据」中提取全部要求：
//   core = 明确要求（外语术语、时间/数量约束、引号原话、领域术语、同义词扩展），全部参与判分
//   aux  = 兜底参考词（标题分词与其余中文短语），仅在无核心要求命中时按 ≥2 项兜底
function kbExtractRequirements(item) {
  var title = String((item && item.title) || '');
  var content = String((item && item.content) || '');
  var text = title + '\n' + content;
  var seen = {}, core = [], aux = [];
  function norm(raw) {
    return String(raw == null ? '' : raw).replace(/[\s"'“”‘’【】\[\]（）()《》<>·、，,。；;：:!！?？\-—_/\\|]+/g, ' ').trim().toLowerCase();
  }
  // 具体性判定：越具体越算「核心要求」，泛词只作参考词兜底
  function classify(t) {
    if (/\d/.test(t) && /(小时|天|工作日|自然日|周|月|分钟|hour|day|week|month|minute)/.test(t)) return 'core';
    var cjk = (t.match(/[\u4e00-\u9fff]/g) || []).length;
    var latin = (t.match(/[a-z]/g) || []).length;
    if (cjk >= 3) return 'core';
    if (cjk === 0 && (latin >= 5 || /\s/.test(t))) return 'core';
    return 'aux';
  }
  function add(raw, force) {
    var t = norm(raw);
    if (t.length < 2) return;
    if (GENERIC_EN[t] || GENERIC_CN[t] || KB_META_TERMS[t]) return;
    if (seen[t]) return;
    seen[t] = 1;
    var bucket = force || classify(t);
    (bucket === 'core' ? core : aux).push(t);
  }
  // 1) 外语术语
  var en = text.match(/[A-Za-z][A-Za-z'\-]{2,}/g) || [];
  for (var a = 0; a < en.length; a++) add(en[a]);
  // 2) 时间 / 数量约束（明确要求）
  var du = text.match(/\d+\s*(?:个)?\s*(?:工作日|自然日|天|小时|分钟|周|月)|within\s*\d+\s*(?:hours?|days?|business\s+days?|minutes?)|in\s*\d+\s*(?:hours?|days?)/gi) || [];
  for (var b = 0; b < du.length; b++) add(du[b], 'core');
  // 3) 引号 / 书名号 / 括号内的原话（明确要求）
  var q = text.match(/[\u3010\u300c\u201c\u2018\u300e\uff08\[\u3014\u300a]([^\u3011\u300d\u201d\u2019\u300f\uff09\]\u3015\u300b]{2,30})[\u3011\u300d\u201d\u2019\u300f\uff09\]\u3015\u300b]/g) || [];
  for (var c = 0; c < q.length; c++) { var inner = q[c].replace(/^[\u3010\u300c\u201c\u2018\u300e\uff08\[\u3014\u300a]/, '').replace(/[\u3011\u300d\u201d\u2019\u300f\uff09\]\u3015\u300b]$/, ''); add(inner, 'core'); }
  // 4) 领域术语（全部，不截断）
  for (var d = 0; d < KB_TERM_DICT.length; d++) if (text.indexOf(KB_TERM_DICT[d]) >= 0) add(KB_TERM_DICT[d]);
  // 5) 同义词扩展（属于"相关词"，不算明确要求，只作参考词兜底）
  for (var ck in CS_EQUIV) { if (text.indexOf(ck) >= 0) { var eq = CS_EQUIV[ck]; for (var eqi = 0; eqi < eq.length; eqi++) add(eq[eqi], 'aux'); } }
  // 6) 标题分词（参考词）
  var titleTokens = title.split(/[\s,，。；;、.!！？?：:（）()\[\]{}<>|/\\]+/).filter(function(t) { return t.length >= 2; });
  for (var ti = 0; ti < titleTokens.length; ti++) add(titleTokens[ti]);
  // 7) 兜底参考词：其余中文短语
  var cnRuns = text.match(/[\u4e00-\u9fff]{2,}/g) || [];
  for (var h = 0; h < cnRuns.length; h++) { var r2 = cnRuns[h]; for (var m = 0; m + 1 < r2.length; m++) add(r2.substr(m, 2), 'aux'); }
  if (core.length > 300) core = core.slice(0, 300);
  if (aux.length > 300) aux = aux.slice(0, 300);
  return { keywords: core.concat(aux), core: core, aux: aux };
}
function deriveKeywords(item) { return kbExtractRequirements(item).keywords; }function ensureKnowledgeRequirements() {
  var changed = 0;
  for (var i = 0; i < KNOWLEDGE_BASE.length; i++) {
    var it = KNOWLEDGE_BASE[i];
    // 【20261125d】SOP 条目的关键词是判定清单里精心提取的违规短语，不能被标题分词重算覆盖
    // （否则「保证送达」会被换成「预期管理」而永远匹配不到，SOP 判分规则整体失效）。
    if (!it.sopDoc && !it.sopRule) {
      var req = kbExtractRequirements(it);
      if (!it.coreKeywords || !it.auxKeywords || JSON.stringify(it.keywords || []) !== JSON.stringify(req.keywords)) {
        it.keywords = req.keywords; it.coreKeywords = req.core; it.auxKeywords = req.aux; changed++;
      }
    }
    if (!it.dimensions || !it.dimensions.length) it.dimensions = parseKnowledgeDimensions(it.dimension);
    it.dimension = it.dimensions.join('\u3001');
  }
  return changed;
}
function knowledgeItemMatch(text, item) {
  var hay = String(text || '').toLowerCase();
  if (!hay || !item) return null;
  var negative = (item.type === 'case-bad' || item.kind === 'missed');
  var core = (item.coreKeywords && item.coreKeywords.length) ? item.coreKeywords : (item.keywords || []);
  var aux = item.auxKeywords || [];
  for (var i = 0; i < core.length; i++) if (core[i] && hay.indexOf(String(core[i]).toLowerCase()) >= 0) return { keyword: core[i], kind: 'core' };
  // 负向知识（不好案例 / 容易漏检）：必须有明确要求命中才判定，避免通用词误伤；
  // 仅当该知识本身提取不到明确要求时，才退化为参考词 ≥3 项的兜底。
  var need = negative ? (core.length === 0 ? 3 : 99) : 2;
  if (need > 90) return null;
  var hits = [];
  for (var j = 0; j < aux.length; j++) if (aux[j] && hay.indexOf(String(aux[j]).toLowerCase()) >= 0) { hits.push(aux[j]); if (hits.length >= need) return { keyword: hits.join(' + '), kind: 'aux' }; }
  return null;
}
function knowledgeTypeLabel(type) { return type === 'case-good' ? '好案例' : (type === 'case-bad' ? '不好案例' : '质检知识'); }
function knowledgeKindLabel(kind, summaryKind) { return kind === 'missed' ? '容易漏检' : (kind === 'reference-case' ? '申诉通过·' + (summaryKind === 'missed' ? '质检知识' : (summaryKind === 'can-do' ? '可推广' : '参考案例')) : '可以推广'); }
function knowledgeSearchText(item) { return [item.title, item.dimension, (item.keywords || []).join(' '), item.content, item.url || '', knowledgeTypeLabel(item.type), knowledgeKindLabel(item.kind, item.summaryKind), item.summaryKind].join(' ').toLowerCase(); }
function findKnowledgeById(id) { for (var i = 0; i < KNOWLEDGE_BASE.length; i++) if (KNOWLEDGE_BASE[i].id === id) return KNOWLEDGE_BASE[i]; return null; }
function getKnowledgeSearchQuery(type) { var id = type === 'case' ? 'caseSearch' : 'knowledgeSearch'; var el = document.getElementById(id); return el ? String(el.value || '').trim().toLowerCase() : ''; }
function highlightSearchText(value, query) {
  var text = escHtml(value || '');
  if (!query) return text;
  var words = query.split(/\s+/).filter(function(w) { return w.length > 0; }).sort(function(a, b) { return b.length - a.length; });
  for (var i = 0; i < words.length; i++) { var safe = words[i].replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); if (safe) text = text.replace(new RegExp('(' + safe + ')', 'ig'), '<mark style="background:#fef08a;color:#854d0e;padding:0 2px;border-radius:2px;">$1</mark>'); }
  return text;
}
function filterKnowledgeList(list, query) { if (!query) return list; var words = query.split(/\s+/).filter(function(w) { return w.length > 0; }); return list.filter(function(item) { var hay = knowledgeSearchText(item); for (var i = 0; i < words.length; i++) if (hay.indexOf(words[i]) < 0) return false; return true; }); }
// ============================================================
// 【20261125a·需求1】知识库：文件夹树 / 多选 / 拖拽 / 版本快照
// ============================================================
function qcKbFolderById(id) {
  for (var i = 0; i < KNOWLEDGE_FOLDERS.length; i++) if (KNOWLEDGE_FOLDERS[i].id === id) return KNOWLEDGE_FOLDERS[i];
  return null;
}
function qcKbFolderPath(id) {
  var out = [], guard = 0, f = qcKbFolderById(id);
  while (f && guard++ < 20) { out.unshift(f.name); f = qcKbFolderById(f.parentId); }
  return out.join(' / ');
}
function qcKbFolderDepth(id) {
  var d = 0, guard = 0, f = qcKbFolderById(id);
  while (f && guard++ < 20) { d++; f = qcKbFolderById(f.parentId); }
  return d;
}
function qcKbFolderDescendants(id, acc) {
  acc = acc || {};
  for (var i = 0; i < KNOWLEDGE_FOLDERS.length; i++) {
    var f = KNOWLEDGE_FOLDERS[i];
    if ((f.parentId || '') === id && !acc[f.id]) { acc[f.id] = true; qcKbFolderDescendants(f.id, acc); }
  }
  return acc;
}
function qcMergeKbFolders(arr) {
  if (!Array.isArray(arr) || !arr.length) return 0;
  var added = 0;
  for (var i = 0; i < arr.length; i++) {
    var f = arr[i];
    if (!f || !f.id || !f.name) continue;
    var cur = qcKbFolderById(f.id);
    if (!cur) { KNOWLEDGE_FOLDERS.push({ id: f.id, name: String(f.name), parentId: f.parentId || '', createdAt: f.createdAt || '', editedAt: f.editedAt || '' }); added++; }
    else if (String(f.editedAt || '') > String(cur.editedAt || '')) { cur.name = String(f.name); cur.parentId = f.parentId || ''; cur.editedAt = f.editedAt || ''; }
  }
  return added;
}
function qcMergeKbVersions(arr) {
  if (!Array.isArray(arr) || !arr.length) return 0;
  var seen = {}, added = 0;
  for (var i = 0; i < KB_VERSIONS.length; i++) { var v = KB_VERSIONS[i]; if (v) seen[(v.t || '') + '|' + (v.digest || '')] = true; }
  for (var j = 0; j < arr.length; j++) {
    var n = arr[j];
    if (!n || !n.t) continue;
    var key = (n.t || '') + '|' + (n.digest || '');
    if (seen[key]) continue;
    seen[key] = true; KB_VERSIONS.push(n); added++;
  }
  KB_VERSIONS.sort(function(a, b) { return String(a.t) < String(b.t) ? 1 : -1; });
  if (KB_VERSIONS.length > 60) KB_VERSIONS = KB_VERSIONS.slice(0, 60);
  return added;
}
// ---------- 【20261125b】知识库合并内核：墓碑 + 逐条时间戳并集 ----------
// 规则（顺序很重要）：
// ① 墓碑优先：进过删除名单的 id，任何来源都不得重新出现；
// ② 同 id 取 updatedAt/createdAt 更新的一条（时间相同保留本地，避免来回抖）；
// ③ 两边独有的条目一律保留（并集）——这样「新增但从没写进云端」的条目不会因一次旧数据覆盖而消失；
// ④ 输出按 createdAt + id 稳定排序，杜绝「知识跳来跳去」。
function qcKbStamp(k) { return String((k && (k.updatedAt || k.createdAt)) || ''); }
function qcKbLoadDeleted() {
  try {
    var raw = JSON.parse(localStorage.getItem(QC_KB_DELETED_KEY) || 'null');
    if (raw && typeof raw === 'object' && !Array.isArray(raw)) KB_DELETED = raw;
  } catch (e) {}
  return KB_DELETED;
}
function qcKbSaveDeleted() { try { localStorage.setItem(QC_KB_DELETED_KEY, JSON.stringify(KB_DELETED)); } catch (e) {} }
function qcKbMergeDeleted(arr) {
  if (!arr) return 0;
  var added = 0, i;
  if (Array.isArray(arr)) {
    for (i = 0; i < arr.length; i++) { var id = String(arr[i] || ''); if (id && !KB_DELETED[id]) { KB_DELETED[id] = '1970-01-01T00:00:00.000Z'; added++; } }
  } else if (typeof arr === 'object') {
    for (var k in arr) if (Object.prototype.hasOwnProperty.call(arr, k) && !KB_DELETED[k]) { KB_DELETED[k] = String(arr[k] || ''); added++; }
  }
  if (added) qcKbSaveDeleted();
  return added;
}
function qcKbMarkDeleted(id) { if (!id) return; KB_DELETED[String(id)] = new Date().toISOString(); qcKbSaveDeleted(); }
function qcKbClearDeleted(id) { if (id && KB_DELETED[String(id)]) { delete KB_DELETED[String(id)]; qcKbSaveDeleted(); } }
function qcKbIsDeleted(id) { return !!KB_DELETED[String(id || '')]; }
function qcKbLocalAuthoritative() {
  try { var a = JSON.parse(localStorage.getItem(QC_KB_AUTH_KEY) || 'null'); return Array.isArray(a) ? a : null; } catch (e) { return null; }
}
function qcKbMergeLists(base, incoming, deleted) {
  var del = deleted || KB_DELETED;
  var map = Object.create(null), order = [];
  function push(it) {
    if (!it || !it.id) return;
    var id = String(it.id);
    if (del[id]) return;
    if (!map[id]) { map[id] = it; order.push(id); return; }
    var a = qcKbStamp(map[id]), b = qcKbStamp(it);
    if (b > a) map[id] = it;                    // 只接受时间更新的那条
    else if (b === a && String(it.title || '') !== String(map[id].title || '')) map[id] = it;
  }
  (Array.isArray(base) ? base : []).forEach(push);
  (Array.isArray(incoming) ? incoming : []).forEach(push);
  var out = order.map(function(id) { return map[id]; });
  out.sort(function(x, y) {
    var a = String(x.createdAt || ''), b = String(y.createdAt || '');
    if (a !== b) return a < b ? -1 : 1;
    return String(x.id) < String(y.id) ? -1 : 1;
  });
  return out;
}
// 稳定排序（渲染前统一走一遍）
function qcKbStableSort(list) {
  return (list || []).slice().sort(function(x, y) {
    var fa = String(x.folderId || ''), fb = String(y.folderId || '');
    if (fa !== fb) return fa < fb ? -1 : 1;
    var a = String(x.createdAt || ''), b = String(y.createdAt || '');
    if (a !== b) return a < b ? -1 : 1;
    return String(x.id) < String(y.id) ? -1 : 1;
  });
}
function qcKbDigest() {
  var s = KNOWLEDGE_BASE.map(function(k) { return k.id + '#' + (k.title || '') + '#' + (k.updatedAt || k.createdAt || ''); }).join('|');
  var h = 5381;
  for (var i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return ('0000000' + h.toString(16)).slice(-8);
}
var QC_KB_SNAP_KEY = 'qc_kb_snapshots_v1';
function qcKbReadLocalSnaps() {
  try { var a = JSON.parse(localStorage.getItem(QC_KB_SNAP_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; }
}
// 记录一次知识库变更：云端只存元数据；本机另存完整快照（最多 8 份，便于回滚）
function qcKbSnapshot(action, changedTitles) {
  try {
    var t = new Date().toISOString();
    var digest = qcKbDigest();
    var entry = { t: t, action: String(action || ''), user: (typeof AUTH !== 'undefined' && AUTH && AUTH.name) || '未知', count: KNOWLEDGE_BASE.length, digest: digest, changed: (changedTitles || []).slice(0, 12) };
    KB_VERSIONS.unshift(entry);
    if (KB_VERSIONS.length > 60) KB_VERSIONS = KB_VERSIONS.slice(0, 60);
    var snaps = qcKbReadLocalSnaps();
    snaps.unshift({ t: t, digest: digest, action: entry.action, user: entry.user, items: JSON.parse(JSON.stringify(KNOWLEDGE_BASE)), folders: JSON.parse(JSON.stringify(KNOWLEDGE_FOLDERS)) });
    // 体积保护：单份超过 ~1.2MB 就不再存本地完整快照（只保留元数据）
    var kept = [], total = 0;
    for (var i = 0; i < snaps.length && kept.length < 8; i++) {
      var sz = 0; try { sz = JSON.stringify(snaps[i]).length; } catch (e) { sz = 0; }
      if (total + sz > 4 * 1024 * 1024) break;
      kept.push(snaps[i]); total += sz;
    }
    localStorage.setItem(QC_KB_SNAP_KEY, JSON.stringify(kept));
    return entry;
  } catch (e) { return null; }
}
// ---------- 【20261125b】知识库独立云端行：只写知识（几十 KB），不再为改一条知识整包重写 4MB 主数据 ----------
function qcKbPayload() {
  return {
    v: 1,
    savedAt: new Date().toISOString(),
    knowledgeBase: KNOWLEDGE_BASE,
    kbFolders: KNOWLEDGE_FOLDERS,
    kbVersions: KB_VERSIONS.slice(0, 60),
    kbDeleted: KB_DELETED
  };
}
// 把一份知识载荷并进内存（并集 + 墓碑 + 逐条时间戳），返回新增条数
function qcKbApplyPayload(obj, opts) {
  if (!obj || typeof obj !== 'object') return 0;
  qcKbMergeDeleted(obj.kbDeleted);
  try { qcMergeKbFolders(obj.kbFolders); } catch (e) {}
  try { qcMergeKbVersions(obj.kbVersions); } catch (e) {}
  var base = (opts && opts.useAuthoritative) ? (qcKbLocalAuthoritative() || []) : KNOWLEDGE_BASE;
  var before = {};
  for (var i = 0; i < KNOWLEDGE_BASE.length; i++) before[KNOWLEDGE_BASE[i].id] = true;
  var merged = qcKbMergeLists(base, obj.knowledgeBase || []);
  var added = 0;
  for (var j = 0; j < merged.length; j++) if (!before[merged[j].id]) added++;
  KNOWLEDGE_BASE = merged;
  try { if (typeof qcPersistKbLocal === 'function') qcPersistKbLocal(); } catch (e) {}
  return added;
}
function qcKbFetchCloudRow() {
  if (!cloudDb) return Promise.resolve(null);
  return cloudDb.from('qc_dashboard_state').select('state_json,updated_at').eq('state_key', QC_KB_ROW_KEY).limit(1).then(function(res) {
    if (res && res.error) throw res.error;
    var row = res && res.data && res.data.length ? res.data[0] : null;
    if (!row || !row.state_json) return null;
    var obj = null;
    try { obj = JSON.parse(row.state_json); } catch (e) { obj = null; }
    if (obj) obj.__updatedAt = row.updated_at || '';
    return obj;
  });
}
// 保存：先读云端小行并并集（保住其他设备的改动），再整体写回
function qcKbCloudSave(msg) {
  if (!cloudDb) { if (msg) showToast('云端未初始化，知识仅存在本机', 'error'); return Promise.resolve(false); }
  return qcKbFetchCloudRow().catch(function() { return null; }).then(function(row) {
    if (row) { try { qcKbApplyPayload(row, { useAuthoritative: false }); } catch (e) {} }
    var payload = { state_key: QC_KB_ROW_KEY, state_json: JSON.stringify(qcKbPayload()), updated_by: 'anonymous' };
    return cloudDb.from('qc_dashboard_state').upsert(payload, { onConflict: 'state_key' }).then(function(res) {
      if (res && res.error) throw res.error;
      try { if (typeof qcPersistKbLocal === 'function') qcPersistKbLocal(); } catch (e) {}
      renderKnowledgeBase();
      if (msg) showToast(msg, 'success');
      return true;
    });
  }).catch(function(err) {
    if (msg) showToast(msg + '（本机已生效，云端保存失败：' + ((err && (err.message || err.code)) || '网络异常') + '）', 'error');
    return false;
  });
}
// 启动时拉知识库小行（云端优先，与本机权威副本并集）
function qcKbCloudLoad() {
  return qcKbFetchCloudRow().then(function(row) {
    if (!row) return 0;
    var added = qcKbApplyPayload(row, { useAuthoritative: true });
    if (added > 0) { try { renderKnowledgeBase(); scheduleSensitiveWordsRefresh(); } catch (e) {} }
    return added;
  }).catch(function() { return 0; });
}
function qcKbSaveMeta(msg) {
  renderKnowledgeBase();
  try { if (typeof qcPersistKbLocal === 'function') qcPersistKbLocal(); } catch (e) {}
  return qcKbCloudSave(msg).then(function(ok) {
    // 文件夹 / 目录结构只影响展示：顺带并入主数据行（成本低，仅结构字段），判分不依赖它
    return ok;
  });
}
// ---------- 文件夹操作 ----------
function qcKbRefreshFolderParentOptions(selectedId, excludeId, targetId) {
  var sel = document.getElementById(targetId || 'kbFolderParent');
  if (!sel) return;
  var exclude = excludeId ? qcKbFolderDescendants(excludeId) : {};
  if (excludeId) exclude[excludeId] = true;
  var opts = ['<option value="">根目录（最外层）</option>'];
  var sorted = KNOWLEDGE_FOLDERS.slice().sort(function(a, b) { return qcKbFolderPath(a.id) < qcKbFolderPath(b.id) ? -1 : 1; });
  for (var i = 0; i < sorted.length; i++) {
    var f = sorted[i];
    if (exclude[f.id]) continue;
    var depth = Math.max(0, qcKbFolderDepth(f.id) - 1);
    opts.push('<option value="' + escHtml(f.id) + '"' + (f.id === selectedId ? ' selected' : '') + '>' + new Array(depth + 1).join('　') + escHtml(f.name) + '</option>');
  }
  sel.innerHTML = opts.join('');
}
function qcKbOpenFolderModal(id, presetParent) {
  if (!isAdminMode()) { showToast('文件夹管理需要管理员权限', 'error'); return; }
  var f = id ? qcKbFolderById(id) : null;
  document.getElementById('kbFolderEditId').value = f ? f.id : '';
  document.getElementById('kbFolderModalTitle').textContent = f ? '重命名 / 移动文件夹' : '新建文件夹';
  document.getElementById('kbFolderName').value = f ? f.name : '';
  qcKbRefreshFolderParentOptions(f ? (f.parentId || '') : (presetParent || ''), f ? f.id : '');
  document.getElementById('kbFolderModal').classList.add('show');
}
function qcKbCloseFolderModal() { var m = document.getElementById('kbFolderModal'); if (m) m.classList.remove('show'); }
function qcKbSaveFolder() {
  if (!isAdminMode()) { showToast('文件夹管理需要管理员权限', 'error'); return; }
  var id = document.getElementById('kbFolderEditId').value;
  var name = String(document.getElementById('kbFolderName').value || '').trim();
  var parentId = String(document.getElementById('kbFolderParent').value || '');
  if (!name) { showToast('请填写文件夹名称', 'error'); return; }
  if (name.length > 40) { showToast('文件夹名称不能超过 40 个字', 'error'); return; }
  var now = new Date().toISOString();
  if (id) {
    var f = qcKbFolderById(id);
    if (!f) return;
    if (parentId && (parentId === id || qcKbFolderDescendants(id)[parentId])) { showToast('不能把文件夹移动到它自己或它的子文件夹里', 'error'); return; }
    f.name = name; f.parentId = parentId; f.editedAt = now;
  } else {
    KNOWLEDGE_FOLDERS.push({ id: 'kbf-' + Date.now() + '-' + Math.floor(Math.random() * 10000), name: name, parentId: parentId, createdAt: now, editedAt: now });
  }
  qcKbCloseFolderModal();
  qcKbSaveMeta('文件夹已保存');
}
function qcKbDeleteFolder(id) {
  if (!isAdminMode()) { showToast('文件夹管理需要管理员权限', 'error'); return; }
  var f = qcKbFolderById(id);
  if (!f) return;
  var subs = qcKbFolderDescendants(id);
  var nItems = 0;
  for (var i = 0; i < KNOWLEDGE_BASE.length; i++) if (KNOWLEDGE_BASE[i].folderId === id) nItems++;
  if (!window.confirm('删除文件夹「' + f.name + '」？\n\n· 里面的知识会移动到上一级，不会删除\n· 子文件夹会一起上移' + (nItems ? '\n· 本文件夹直接包含 ' + nItems + ' 条知识' : ''))) return;
  for (var j = 0; j < KNOWLEDGE_BASE.length; j++) if (KNOWLEDGE_BASE[j].folderId === id) KNOWLEDGE_BASE[j].folderId = f.parentId || '';
  for (var k = 0; k < KNOWLEDGE_FOLDERS.length; k++) if (KNOWLEDGE_FOLDERS[k].parentId === id) { KNOWLEDGE_FOLDERS[k].parentId = f.parentId || ''; KNOWLEDGE_FOLDERS[k].editedAt = new Date().toISOString(); }
  KNOWLEDGE_FOLDERS = KNOWLEDGE_FOLDERS.filter(function(x) { return x.id !== id; });
  qcKbSaveMeta('文件夹已删除，内容已上移');
}
function qcKbMoveItemToFolder(itemId, folderId, silent) {
  if (!isAdminMode()) { showToast('移动知识需要管理员权限', 'error'); return; }
  var item = findKnowledgeById(itemId);
  if (!item) return;
  if (folderId && !qcKbFolderById(folderId)) folderId = '';
  item.folderId = folderId || '';
  item.updatedAt = new Date().toISOString();
  if (!silent) qcKbSaveMeta('已移动到「' + (qcKbFolderPath(folderId) || '未分类') + '」');
  else qcKbSaveMeta(null);
}
function qcKbMoveFolderTo(folderId, parentId, silent) {
  if (!isAdminMode()) { showToast('移动文件夹需要管理员权限', 'error'); return; }
  var f = qcKbFolderById(folderId);
  if (!f) return;
  if (parentId && (parentId === folderId || qcKbFolderDescendants(folderId)[parentId])) { showToast('不能把文件夹移动到它自己或它的子文件夹里', 'error'); return; }
  f.parentId = parentId || '';
  f.editedAt = new Date().toISOString();
  if (!silent) qcKbSaveMeta('文件夹已移动');
  else qcKbSaveMeta(null);
}
// ---------- 拖拽 ----------
function qcKbDragStart(e, type, id) {
  if (!isAdminMode()) return;
  var payload = { type: type, id: id };
  window._kbDrag = payload;
  try { e.dataTransfer.setData('text/plain', JSON.stringify(payload)); e.dataTransfer.effectAllowed = 'move'; } catch (x) {}
  var tr = e && e.currentTarget; if (tr) { try { tr.style.opacity = '0.5'; } catch (x2) {} }
}
function qcKbDragEnd(e) { var tr = e && e.currentTarget; if (tr) { try { tr.style.opacity = ''; } catch (x) {} } window._kbDrag = null; }
function qcKbAllowDrop(e) { if (!isAdminMode()) return; e.preventDefault(); try { e.dataTransfer.dropEffect = 'move'; } catch (x) {} }
function qcKbDropOnFolder(e, folderId) {
  if (!isAdminMode()) return;
  e.preventDefault(); e.stopPropagation();
  var d = window._kbDrag;
  try { var raw = e.dataTransfer.getData('text/plain'); if (raw) d = JSON.parse(raw); } catch (x) {}
  window._kbDrag = null;
  if (!d || !d.id) return;
  if (d.type === 'item') qcKbMoveItemToFolder(d.id, folderId, true);
  else if (d.type === 'folder') qcKbMoveFolderTo(d.id, folderId, true);
}
// ---------- 多选 / 批量 ----------
function qcKbCanPick() { return isAdminMode(); }
function qcKbTogglePick(id, on, ev) {
  if (ev) ev.stopPropagation();
  if (on) KB_SELECTED[id] = true; else delete KB_SELECTED[id];
  qcKbUpdateBatchBar();
}
function qcKbTogglePickAll(on) {
  var boxes = document.querySelectorAll('#knowledgeLibraryWrap input.kb-pick');
  for (var i = 0; i < boxes.length; i++) {
    boxes[i].checked = !!on;
    var id = boxes[i].getAttribute('data-kb-id');
    if (on) KB_SELECTED[id] = true; else delete KB_SELECTED[id];
  }
  qcKbUpdateBatchBar();
}
function qcKbSelectedIds() {
  var out = [];
  for (var k in KB_SELECTED) if (KB_SELECTED[k] && findKnowledgeById(k)) out.push(k);
  return out;
}
function qcKbClearPicks() { KB_SELECTED = Object.create(null); renderKnowledgeBase(); }
function qcKbUpdateBatchBar() {
  var bar = document.getElementById('kbBatchBar');
  if (!bar) return;
  var ids = qcKbSelectedIds();
  bar.style.display = ids.length ? 'flex' : 'none';
  var n = document.getElementById('kbBatchCount'); if (n) n.textContent = ids.length;
}
function qcKbOpenBatchMove() {
  if (!isAdminMode()) { showToast('批量移动需要管理员权限', 'error'); return; }
  var ids = qcKbSelectedIds();
  if (!ids.length) { showToast('请先勾选要移动的知识', 'error'); return; }
  qcKbRefreshFolderParentOptions('', '', 'kbBatchTarget');
  var hint = document.getElementById('kbBatchMoveHint');
  if (hint) hint.textContent = '将把选中的 ' + ids.length + ' 条知识移动到：';
  document.getElementById('kbBatchMoveModal').classList.add('show');
}
function qcKbCloseBatchMove() { var m = document.getElementById('kbBatchMoveModal'); if (m) m.classList.remove('show'); }
function qcKbConfirmBatchMove() {
  if (!isAdminMode()) { showToast('批量移动需要管理员权限', 'error'); return; }
  var target = String((document.getElementById('kbBatchTarget') || {}).value || '');
  var ids = qcKbSelectedIds();
  if (!ids.length) { qcKbCloseBatchMove(); return; }
  var now = new Date().toISOString();
  for (var i = 0; i < ids.length; i++) { var it = findKnowledgeById(ids[i]); if (it) { it.folderId = target; it.updatedAt = now; } }
  KB_SELECTED = Object.create(null);
  qcKbCloseBatchMove();
  qcKbSaveMeta('已移动 ' + ids.length + ' 条知识到「' + (qcKbFolderPath(target) || '未分类') + '」');
}
function qcKbBatchDelete() {
  if (!isAdminMode()) { showToast('批量删除需要管理员权限', 'error'); return; }
  var ids = qcKbSelectedIds();
  if (!ids.length) { showToast('请先勾选要删除的知识', 'error'); return; }
  if (!window.confirm('确认删除选中的 ' + ids.length + ' 条知识？\n\n删除后会立即按剩余知识重新质检全部明细。')) return;
  for (var i = 0; i < ids.length; i++) {
    var it = findKnowledgeById(ids[i]);
    if (it && it.fileCloudPath && cloudApp && cloudApp.storage) { try { cloudApp.storage.from('qc-appeals').delete(it.fileCloudPath).catch(function(){}); } catch (e) {} }
    qcKbMarkDeleted(ids[i]);   // 【20261125b】写墓碑，任何来源都不能再把它并回来
  }
  KNOWLEDGE_BASE = KNOWLEDGE_BASE.filter(function(k) { return ids.indexOf(k.id) < 0; });
  KB_SELECTED = Object.create(null);
  qcKbSnapshot('批量删除知识 ' + ids.length + ' 条', []);
  try { if (typeof qcPersistKbLocal === 'function') qcPersistKbLocal(); } catch (e) {}
  renderKnowledgeBase(); scheduleSensitiveWordsRefresh();
  qcKbCloudSave('已删除 ' + ids.length + ' 条知识并同步云端');
  if (rawData.length) { runQualityCheck(); showToast('已删除 ' + ids.length + ' 条知识，正在重新质检全部数据', 'info'); }
}
// ---------- 行 / 表格 ----------
function qcKbRowCells(item, query, editClass, opts) {
  opts = opts || {};
  var tone = item.type === 'case-good' ? 'var(--success)' : (item.type === 'case-bad' || item.kind === 'missed' ? 'var(--danger)' : 'var(--info)');
  var srcBadge = item.sourceType === 'file' ? '📄 ' : (item.sourceType === 'url' ? '🔗 ' : '');
  var srcActions = item.sourceType === 'file' ? '<button class="btn-link" onclick="openKnowledgeFileById(\'' + item.id + '\')">打开</button><button class="btn-link" onclick="downloadKnowledgeFileById(\'' + item.id + '\')">下载</button>' : (item.sourceType === 'url' ? '<button class="btn-link" onclick="openKnowledgeFileById(\'' + item.id + '\')">打开链接</button>' : '');
  var nReq = (item.coreKeywords || []).length + (item.auxKeywords || []).length;
  var row = '<tr id="knowledge-row-' + escHtml(item.id) + '" data-kb-id="' + escHtml(item.id) + '"'
    + (opts.pick ? ' draggable="true" ondragstart="qcKbDragStart(event,\'item\',\'' + item.id + '\')" ondragend="qcKbDragEnd(event)"' : '') + '>';
  if (opts.pick) row += '<td style="text-align:center;"><input type="checkbox" class="kb-pick" data-kb-id="' + escHtml(item.id) + '"' + (KB_SELECTED[item.id] ? ' checked' : '') + ' onclick="qcKbTogglePick(\'' + item.id + '\',this.checked,event)"></td>';
  row += '<td style="color:' + tone + ';font-weight:600;">' + escHtml(knowledgeTypeLabel(item.type))
    + '<br><span style="font-size:11px;font-weight:400;">' + escHtml(knowledgeKindLabel(item.kind, item.summaryKind))
    + '<br><span style="font-size:11px;color:#0369a1;font-weight:600;">范围：' + escHtml(knowledgeBizOf(item)) + '</span></span></td>'
    + '<td style="font-weight:600;">' + srcBadge + highlightSearchText(item.title, query)
    + (opts.showFolder ? '<div style="font-size:11px;color:#64748b;font-weight:400;margin-top:2px;">📁 ' + escHtml(qcKbFolderPath(item.folderId) || '未分类') + '</div>' : '')
    + '</td>'
    + '<td>' + highlightSearchText(getKnowledgeDimensions(item).join('\u3001'), query) + '</td>'
    + '<td style="font-size:12px;"><div style="max-height:150px;overflow:auto;line-height:1.55;">'
    + ((item.coreKeywords && item.coreKeywords.length) ? '<div><span style="color:#b45309;font-weight:600;">明确要求(' + item.coreKeywords.length + ')：</span>' + highlightSearchText(item.coreKeywords.join('、'), query) + '</div>' : '')
    + ((item.auxKeywords && item.auxKeywords.length) ? '<div style="margin-top:3px;color:var(--gray-500);"><span style="color:var(--gray-400);">参考词(' + item.auxKeywords.length + ')：</span>' + highlightSearchText(item.auxKeywords.join('、'), query) + '</div>' : '')
    + '</div><div style="margin-top:4px;color:var(--gray-400);font-size:11px;">共 ' + nReq + ' 项要求</div></td>'
    + '<td style="white-space:pre-wrap;line-height:1.6;">' + highlightSearchText(item.content, query) + '</td>'
    + '<td class="' + editClass + '"><button class="btn-link" onclick="openKnowledgeModal(\'' + item.type + '\',\'' + item.id + '\')">修改</button>' + srcActions + '<button class="btn-link danger" onclick="deleteKnowledgeItem(\'' + item.id + '\')">删除</button></td>'
    + '</tr>';
  return row;
}
function qcKbTable(list, query, editClass, opts) {
  opts = opts || {};
  if (!list.length) return '<div style="padding:30px;text-align:center;color:var(--gray-400);">' + (query ? '没有找到匹配知识' : '暂无内容，点击右上角按钮新增') + '</div>';
  var cols = opts.pick ? 7 : 6;
  var h = '<table class="standard-table"><thead><tr>'
    + (opts.pick ? '<th style="width:34px;"><input type="checkbox" title="全选当前列表" onclick="qcKbTogglePickAll(this.checked)"></th>' : '')
    + '<th style="width:90px;">类型</th><th style="width:170px;">标题</th><th style="width:150px;">适用维度（可多选）</th><th style="width:220px;">判分依据（自动提取的全部要求）</th><th>内容 / 判断依据</th><th style="width:120px;">操作</th></tr></thead><tbody>';
  for (var j = 0; j < list.length; j++) h += qcKbRowCells(list[j], query, editClass, opts);
  return h + '</tbody></table>';
}
// 文件夹树（知识页）：文件夹行可折叠/改名/移动/删除/拖拽嵌套；知识行可拖入文件夹
function qcKbTreeHtml(items) {
  var pick = qcKbCanPick();
  var editClass = 'admin-only';
  var h = '<div id="kbBatchBar" class="kb-batch-bar" style="display:' + (qcKbSelectedIds().length ? 'flex' : 'none') + ';">'
    + '<span>已选 <b id="kbBatchCount">' + qcKbSelectedIds().length + '</b> 条</span>'
    + '<button class="btn btn-primary btn-sm" onclick="qcKbOpenBatchMove()">移动到文件夹</button>'
    + '<button class="btn btn-danger btn-sm" onclick="qcKbBatchDelete()">批量删除</button>'
    + '<button class="btn btn-outline btn-sm" onclick="qcKbClearPicks()">取消选择</button>'
    + '<span style="font-size:12px;color:var(--gray-500);">提示：知识行可直接拖到文件夹上；文件夹也可拖进另一个文件夹做嵌套。</span></div>';
  h += '<table class="standard-table kb-tree-table"><thead><tr>'
    + (pick ? '<th style="width:34px;"></th>' : '')
    + '<th style="width:90px;">类型</th><th style="width:170px;">标题</th><th style="width:150px;">适用维度（可多选）</th><th style="width:220px;">判分依据（自动提取的全部要求）</th><th>内容 / 判断依据</th><th style="width:120px;">操作</th></tr></thead><tbody>';
  var emitted = {};
  function itemRows(fid) {
    var out = '';
    for (var i = 0; i < items.length; i++) if ((items[i].folderId || '') === fid) out += qcKbRowCells(items[i], '', editClass, { pick: pick });
    return out;
  }
  function folderRow(f) {
    var depth = Math.max(0, qcKbFolderDepth(f.id) - 1);
    var subs = KNOWLEDGE_FOLDERS.filter(function(x) { return (x.parentId || '') === f.id; });
    var nItems = 0;
    for (var i = 0; i < items.length; i++) if (items[i].folderId === f.id) nItems++;
    var open = KB_OPEN_FOLDERS[f.id] !== false;
    var caret = (subs.length || nItems) ? (open ? '▾' : '▸') : '·';
    var pad = 10 + depth * 18;
    var row = '<tr class="kb-folder-row" data-folder-id="' + escHtml(f.id) + '"'
      + (pick ? ' draggable="true" ondragstart="qcKbDragStart(event,\'folder\',\'' + f.id + '\')" ondragend="qcKbDragEnd(event)"' : '')
      + ' ondragover="qcKbAllowDrop(event)" ondrop="qcKbDropOnFolder(event,\'' + f.id + '\')">'
      + '<td colspan="' + (pick ? 7 : 6) + '" style="padding-left:' + pad + 'px;background:#f8fafc;">'
      + '<span class="kb-folder-line"><a href="#" class="kb-folder-caret" onclick="qcKbToggleFolder(\'' + f.id + '\');return false;">' + caret + '</a>'
      + ' <span class="kb-folder-name" ondblclick="qcKbOpenFolderModal(\'' + f.id + '\')">📁 ' + escHtml(f.name) + '</span>'
      + ' <span class="kb-folder-count">' + nItems + ' 条' + (subs.length ? ' · ' + subs.length + ' 个子文件夹' : '') + '</span>'
      + '<span class="admin-only" style="margin-left:10px;display:inline-flex;gap:6px;">'
      + '<button class="btn-link" onclick="qcKbOpenFolderModal(\'' + f.id + '\')">重命名/移动</button>'
      + '<button class="btn-link" onclick="qcKbOpenFolderModal(\'\',\'' + f.id + '\')">新建子文件夹</button>'
      + '<button class="btn-link danger" onclick="qcKbDeleteFolder(\'' + f.id + '\')">删除</button>'
      + '</span></span></td></tr>';
    if (open) {
      for (var s = 0; s < subs.length; s++) { if (!emitted[subs[s].id]) { emitted[subs[s].id] = true; row += folderRow(subs[s]); } }
      row += itemRows(f.id);
    }
    return row;
  }
  var roots = KNOWLEDGE_FOLDERS.filter(function(f) { return !f.parentId || !qcKbFolderById(f.parentId); });
  roots.sort(function(a, b) { return String(a.name) < String(b.name) ? -1 : 1; });
  for (var r = 0; r < roots.length; r++) { if (!emitted[roots[r].id]) { emitted[roots[r].id] = true; h += folderRow(roots[r]); } }
  // 未分类（根目录）：拖到这一行 = 移出文件夹
  var rootCount = 0;
  for (var k = 0; k < items.length; k++) if (!items[k].folderId || !qcKbFolderById(items[k].folderId)) rootCount++;
  h += '<tr class="kb-folder-row kb-root-row" ondragover="qcKbAllowDrop(event)" ondrop="qcKbDropOnFolder(event,\'\')">'
    + '<td colspan="' + (pick ? 7 : 6) + '" style="padding-left:10px;background:#f1f5f9;">'
    + '<span class="kb-folder-line"><a href="#" class="kb-folder-caret" onclick="qcKbToggleRoot();return false;">' + (KB_OPEN_FOLDERS.__root === false ? '▸' : '▾') + '</a>'
    + ' <span class="kb-folder-name">🗂 未分类（根目录）</span> <span class="kb-folder-count">' + rootCount + ' 条</span>'
    + '<span style="font-size:11.5px;color:var(--gray-400);margin-left:10px;">把知识或文件夹拖到这里可移出文件夹</span></span></td></tr>';
  if (KB_OPEN_FOLDERS.__root !== false) {
    for (var k2 = 0; k2 < items.length; k2++) if (!items[k2].folderId || !qcKbFolderById(items[k2].folderId)) h += qcKbRowCells(items[k2], '', editClass, { pick: pick });
  }
  if (!items.length && !KNOWLEDGE_FOLDERS.length) h += '<tr><td colspan="' + (pick ? 7 : 6) + '" style="padding:24px;text-align:center;color:var(--gray-400);">暂无知识：点右上角「新增质检知识」，或用「新建文件夹」先建目录。</td></tr>';
  return h + '</tbody></table>';
}
function qcKbToggleFolder(id) { KB_OPEN_FOLDERS[id] = (KB_OPEN_FOLDERS[id] === false); renderKnowledgeBase(); }
function qcKbToggleRoot() { KB_OPEN_FOLDERS.__root = (KB_OPEN_FOLDERS.__root === false); renderKnowledgeBase(); }
// 【20261125c】按用户要求移除「知识库版本记录」卡片与「恢复本机旧知识」按钮：删除即真实删除（写墓碑），
// 需要找回时重新导入对应文档即可；本机快照 qc_kb_snapshots_v1 仍会静默保留最近几份，作为运维兜底。
function renderKnowledgeBase() {
  var cases = [], knowledges = [];
  for (var i = 0; i < KNOWLEDGE_BASE.length; i++) { if (KNOWLEDGE_BASE[i].type === 'knowledge') knowledges.push(KNOWLEDGE_BASE[i]); else cases.push(KNOWLEDGE_BASE[i]); }
  var caseQuery = getKnowledgeSearchQuery('case'), knowledgeQuery = getKnowledgeSearchQuery('knowledge');
  cases = filterKnowledgeList(cases, caseQuery); knowledges = filterKnowledgeList(knowledges, knowledgeQuery);
  // 【20261125b】渲染前统一稳定排序：同一份数据每次打开顺序一致，不再「跳来跳去」
  cases = qcKbStableSort(cases); knowledges = qcKbStableSort(knowledges);
  function updateHint(id, query, count) { var el = document.getElementById(id); if (!el) return; if (!query) { el.style.display = 'none'; return; } el.style.display = 'block'; el.textContent = '已按标题、维度、关键词和内容模糊搜索，匹配 ' + count + ' 条'; }
  updateHint('caseSearchHint', caseQuery, cases.length); updateHint('knowledgeSearchHint', knowledgeQuery, knowledges.length);
  document.getElementById('caseLibraryWrap').innerHTML = qcKbTable(cases, caseQuery, 'case-edit-only', {});
  // 搜索时用扁平列表（带所属文件夹）；无搜索时展示文件夹树
  document.getElementById('knowledgeLibraryWrap').innerHTML = knowledgeQuery
    ? qcKbTable(knowledges, knowledgeQuery, 'admin-only', { pick: qcKbCanPick(), showFolder: true })
    : qcKbTreeHtml(knowledges);
  var badge = document.getElementById('knowledgeBadge'); if (badge) badge.textContent = KNOWLEDGE_BASE.length;
  qcKbUpdateBatchBar();
}
function knowledgeItemMatches(text, item) {
  return !!knowledgeItemMatch(text, item);
}
function previewKnowledgeHits() {
  var box = document.getElementById('knowledgeHitPreview'); if (!box) return;
  var title = (document.getElementById('knowledgeTitle').value || '').trim();
  var content = document.getElementById('knowledgeContent').value || '';
  if (!title && !content) { box.innerHTML = ''; return; }
  var dims = getSelectedKnowledgeDimensions();
  var req = kbExtractRequirements({ title: title, content: content });
  var draft = { id: document.getElementById('knowledgeEditId').value, type: document.getElementById('knowledgeEditType').value, kind: document.getElementById('knowledgeKind').value || 'can-do', title: title, dimension: dims.join('\u3001'), dimensions: dims, content: content, keywords: req.keywords, coreKeywords: req.core, auxKeywords: req.aux };
  var hits = 0;
  for (var i=0;i<rawData.length;i++) { var t = String(rawData[i].reply || '') + '\n' + String(rawData[i].customer || ''); if (knowledgeItemMatches(t, draft)) hits++; }
  var wk = req.core.length, ak = req.aux.length;
  var dimTxt = '适用维度：<b>' + escHtml(dims.join('\u3001')) + '</b>；';
  var reqTxt = '已提取 <b style="color:var(--primary)">' + (wk + ak) + '</b> 项要求（明确要求 ' + wk + ' 项 + 参考词 ' + ak + ' 项）；';
  if (rawData.length === 0) box.innerHTML = dimTxt + reqTxt + '当前未上传邮件数据，保存后不会自动重跑（请先上传数据再保存）。';
  else if (hits === 0) box.innerHTML = dimTxt + reqTxt + '预计命中 <b style="color:var(--danger)">0</b> / ' + rawData.length + ' 条邮件——这些要求在当前邮件中未出现，保存后不会改变质检分数。建议补充英文术语或粘贴实际 SOP 原文（例如 refund / return / follow up）。';
  else box.innerHTML = dimTxt + reqTxt + '预计命中 <b style="color:var(--primary)">' + hits + '</b> / ' + rawData.length + ' 条邮件，保存后这些邮件将按本知识重新判分。';
}
function openKnowledgeModal(type, id) { if (!qcRequireKnowledgeEdit(type)) return;
  if (!requireCloudAdmin()) return;
  var item = null;
  for (var i = 0; i < KNOWLEDGE_BASE.length; i++) if (KNOWLEDGE_BASE[i].id === id) item = KNOWLEDGE_BASE[i];
  document.getElementById('knowledgeEditId').value = item ? item.id : '';
  document.getElementById('knowledgeEditType').value = type;
  document.getElementById('knowledgeModalTitle').textContent = item ? '修改' + knowledgeTypeLabel(type) : '新增' + knowledgeTypeLabel(type);
  document.getElementById('knowledgeTitle').value = item ? item.title : '';
  document.getElementById('knowledgeKind').value = item ? (item.kind || 'can-do') : (type === 'case-bad' ? 'missed' : 'can-do');
  var _bizSel = document.getElementById('knowledgeBiz');
  if (_bizSel) _bizSel.value = qcNormBizScope(item ? item.biz : '邮件');
  setKnowledgeDimensionUI(item ? getKnowledgeDimensions(item) : ['综合']);
  document.getElementById('knowledgeContent').value = item ? item.content : '';
  var st = item ? (item.sourceType || 'text') : 'text';
  var sRadios = document.querySelectorAll('input[name="knowledgeSource"]'); for (var sri = 0; sri < sRadios.length; sri++) sRadios[sri].checked = (sRadios[sri].value === st);
  pendingKnowledgeFile = (item && item.sourceType === 'file') ? { path: item.fileCloudPath, name: item.fileName, size: item.fileSize, type: item.fileType } : null;
  document.getElementById('knowledgeUrl').value = (item && item.url) ? item.url : '';
  renderKnowledgeFileStatus(); onKnowledgeSourceChange();
  document.getElementById('knowledgeDuplicateHint').style.display = 'none';
  document.getElementById('knowledgeModal').classList.add('show');
  ['knowledgeTitle', 'knowledgeContent', 'knowledgeDimension', 'knowledgeKind', 'knowledgeBiz'].forEach(function(id) { var el = document.getElementById(id); if (!el) return; el.oninput = function(){ checkKnowledgeDuplicate(); previewKnowledgeHits(); }; el.onchange = function(){ checkKnowledgeDuplicate(); previewKnowledgeHits(); }; });
  previewKnowledgeHits();
}
function closeKnowledgeModal() { document.getElementById('knowledgeModal').classList.remove('show'); }
function normalizeKnowledgeText(value) { return String(value || '').toLowerCase().replace(/[\s,，。；;、.!！？?：:（）()\[\]{}]/g, ''); }
function knowledgeSimilarity(item, draft) {
  var titleA = normalizeKnowledgeText(item.title), titleB = normalizeKnowledgeText(draft.title);
  var contentA = normalizeKnowledgeText(item.content), contentB = normalizeKnowledgeText(draft.content);
  var keywordsA = (item.keywords || []).map(normalizeKnowledgeText).filter(function(s) { return !!s; });
  var keywordsB = (draft.keywords || []).map(normalizeKnowledgeText).filter(function(s) { return !!s; });
  var sharedKeywords = keywordsB.filter(function(k) { return k && (keywordsA.indexOf(k) >= 0 || titleA.indexOf(k) >= 0 || contentA.indexOf(k) >= 0); });
  var reasons = [];
  if (titleA && titleB && (titleA.indexOf(titleB) >= 0 || titleB.indexOf(titleA) >= 0)) reasons.push('标题高度重合');
  if (contentA && contentB && (contentA.indexOf(contentB) >= 0 || contentB.indexOf(contentA) >= 0)) reasons.push('内容高度重合');
  if (sharedKeywords.length >= 1 && knowledgeDimensionsOverlap(item, draft)) reasons.push('适用维度和关键词重合');
  return { score: reasons.length + (sharedKeywords.length >= 2 ? 1 : 0), reasons: reasons, sharedKeywords: sharedKeywords };
}
function findSimilarKnowledge(draft) { var found = []; for (var i = 0; i < KNOWLEDGE_BASE.length; i++) { if (KNOWLEDGE_BASE[i].id === draft.id) continue; var sim = knowledgeSimilarity(KNOWLEDGE_BASE[i], draft); if (sim.score >= 1) found.push({ item: KNOWLEDGE_BASE[i], similarity: sim }); } return found.sort(function(a, b) { return b.similarity.score - a.similarity.score; }).slice(0, 5); }
function showKnowledgeDuplicateHint(matches) { var box = document.getElementById('knowledgeDuplicateHint'); if (!box) return; if (!matches.length) { box.style.display = 'none'; box.innerHTML = ''; return; } var html = '<b>发现可能重合的知识：</b><br><span style="font-size:12px;">建议先查看已有内容，避免重复维护。</span>'; for (var i = 0; i < matches.length; i++) html += '<div style="margin-top:7px;padding-top:7px;border-top:1px solid #fed7aa;"><a href="#" onclick="jumpToKnowledge(\'' + matches[i].item.id + '\');return false;" style="color:var(--primary);font-weight:600;">' + escHtml(matches[i].item.title) + '</a>（' + escHtml(knowledgeTypeLabel(matches[i].item.type)) + '）<br><span style="font-size:12px;">' + escHtml(matches[i].similarity.reasons.join('、') || '关键词存在重合') + '</span></div>'; box.innerHTML = html; box.style.display = 'block'; }
function checkKnowledgeDuplicate() { var dims = getSelectedKnowledgeDimensions(); var req = kbExtractRequirements({ title: document.getElementById('knowledgeTitle').value, content: document.getElementById('knowledgeContent').value }); var draft = { id: document.getElementById('knowledgeEditId').value, type: document.getElementById('knowledgeEditType').value, title: document.getElementById('knowledgeTitle').value, dimension: dims.join('\u3001'), dimensions: dims, content: document.getElementById('knowledgeContent').value, keywords: req.keywords, coreKeywords: req.core, auxKeywords: req.aux }; showKnowledgeDuplicateHint(findSimilarKnowledge(draft)); }
function jumpToKnowledge(id) { closeKnowledgeModal(); var item = null; for (var i = 0; i < KNOWLEDGE_BASE.length; i++) if (KNOWLEDGE_BASE[i].id === id) item = KNOWLEDGE_BASE[i]; if (!item) return; var searchId = item.type === 'knowledge' ? 'knowledgeSearch' : 'caseSearch'; var search = document.getElementById(searchId); if (search) { search.value = item.title; } renderKnowledgeBase(); var row = document.getElementById('knowledge-row-' + id); if (row) { row.scrollIntoView({ behavior: 'smooth', block: 'center' }); row.classList.add('knowledge-highlight'); setTimeout(function() { row.classList.remove('knowledge-highlight'); }, 2200); } }
function saveKnowledgeItem() { if (!qcRequireKnowledgeEdit(document.getElementById('knowledgeEditType').value)) return;
  if (!requireCloudAdmin()) return;
  var id = document.getElementById('knowledgeEditId').value;
  var type = document.getElementById('knowledgeEditType').value;
  var sourceType = (document.querySelector('input[name="knowledgeSource"]:checked') || {}).value || 'text';
  var title = document.getElementById('knowledgeTitle').value.trim();
  var content = document.getElementById('knowledgeContent').value.trim();
  var dims = getSelectedKnowledgeDimensions();
  var item = { id: id || 'kb-' + type + '-' + Date.now(), type: type, kind: document.getElementById('knowledgeKind').value || 'can-do', biz: qcNormBizScope((document.getElementById('knowledgeBiz') || {}).value), title: title, dimension: dims.join('\u3001'), dimensions: dims, keywords: [], coreKeywords: [], auxKeywords: [], content: content, sourceType: sourceType };
  if (!title) { showToast('请填写标题', 'error'); return; }
  if (sourceType === 'file') {
    if (!pendingKnowledgeFile) { showToast('请先选择要上传的本地文档', 'error'); return; }
    item.fileCloudPath = pendingKnowledgeFile.path; item.fileName = pendingKnowledgeFile.name; item.fileSize = pendingKnowledgeFile.size; item.fileType = pendingKnowledgeFile.type;
    if (!content) item.content = '【详见附件文档：' + (item.fileName || '未命名文件') + '】';
  } else if (sourceType === 'url') {
    var url = document.getElementById('knowledgeUrl').value.trim();
    if (!url) { showToast('请填写网页链接', 'error'); return; }
    item.url = url; if (!content) item.content = '【详见网页：' + url + '】';
  } else {
    if (!content) { showToast('请填写内容 / 判断依据', 'error'); return; }
  }
  // 根据「内容 / 判断依据」（含附件名）提取全部要求，全部参与后续判分
  var req = kbExtractRequirements({ title: title, content: [item.content || '', item.fileName || ''].join('\n') });
  item.coreKeywords = req.core; item.auxKeywords = req.aux; item.keywords = req.keywords;
  item.dimension = dims.join('\u3001'); item.dimensions = dims;
  var similar = findSimilarKnowledge(item);
  if (similar.length && !window.confirm('发现 ' + similar.length + ' 条可能重合的知识，是否仍然保存？点击取消可返回查看相应知识。')) { showKnowledgeDuplicateHint(similar); return; }
  var oldItem = null; for (var oi = 0; oi < KNOWLEDGE_BASE.length; oi++) if (KNOWLEDGE_BASE[oi].id === id) oldItem = KNOWLEDGE_BASE[oi];
  // 【20261125a·需求1】编辑时保留所属文件夹；记录更新时间供版本追溯
  item.folderId = oldItem ? (oldItem.folderId || '') : '';
  item.createdAt = oldItem ? (oldItem.createdAt || new Date().toISOString()) : new Date().toISOString();
  item.updatedAt = new Date().toISOString();
  if (oldItem && oldItem.fileCloudPath && sourceType !== 'file') { try { if (cloudApp && cloudApp.storage) cloudApp.storage.from('qc-appeals').delete(oldItem.fileCloudPath).catch(function(){}); } catch (e) {} }
  var found = false;
  for (var i = 0; i < KNOWLEDGE_BASE.length; i++) if (KNOWLEDGE_BASE[i].id === id) { KNOWLEDGE_BASE[i] = item; found = true; break; }
  if (!found) KNOWLEDGE_BASE.push(item);
  // 【20261125a·需求4】版本快照：每次保存知识都记一条（含变更标题）
  qcKbSnapshot(oldItem ? '修改知识' : '新增知识', [title]);
  closeKnowledgeModal(); renderKnowledgeBase();
  try { if (typeof qcPersistKbLocal === 'function') qcPersistKbLocal(); } catch (e) {}
  scheduleSensitiveWordsRefresh();
  // 【20261125b】先把知识落进云端独立小行（否则只重跑质检、知识没同步，刷新就丢）
  qcKbCloudSave();
  if (rawData.length) { runQualityCheck(); showToast('知识已保存，提取 ' + item.coreKeywords.length + ' 项要求，正在重新质检全部数据', 'info'); }
  else { showToast('知识已保存，提取 ' + item.coreKeywords.length + ' 项要求', 'success'); }
}
function deleteKnowledgeItem(id) { var _it = null; for (var _k = 0; _k < KNOWLEDGE_BASE.length; _k++) if (KNOWLEDGE_BASE[_k].id === id) _it = KNOWLEDGE_BASE[_k]; if (!_it) return; if (!qcRequireKnowledgeEdit(_it.type)) return;
  if (!requireCloudAdmin()) return;
  var item = null; for (var i = 0; i < KNOWLEDGE_BASE.length; i++) if (KNOWLEDGE_BASE[i].id === id) item = KNOWLEDGE_BASE[i];
  if (!item || !confirm('确认删除“' + item.title + '”？删除后会重新质检全部已有数据。')) return;
  if (item.fileCloudPath && cloudApp && cloudApp.storage) { try { cloudApp.storage.from('qc-appeals').delete(item.fileCloudPath).catch(function(){}); } catch (e) {} }
  qcKbMarkDeleted(id);   // 【20261125b】写墓碑：删掉的不会被云端旧副本顶回来
  KNOWLEDGE_BASE = KNOWLEDGE_BASE.filter(function(k) { return k.id !== id; });
  qcKbSnapshot('删除知识', [item.title || '']);
  try { if (typeof qcPersistKbLocal === 'function') qcPersistKbLocal(); } catch (e) {}
  renderKnowledgeBase(); scheduleSensitiveWordsRefresh();
  qcKbCloudSave('知识已删除并同步云端');
  if (rawData.length) { runQualityCheck(); showToast('知识已删除，正在重新质检全部数据', 'info'); }
}
function exportKnowledgeBase() {
  var blob = new Blob([JSON.stringify({ version: '1.0', exportTime: new Date().toISOString(), knowledgeBase: KNOWLEDGE_BASE }, null, 2)], { type: 'application/json' });
  var url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = '质检知识库.json'; document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url); showToast('已导出质检知识库', 'success');
}

// 知识来源（文本 / 本地文档 / 网页链接）相关
var pendingKnowledgeFile = null;
function onKnowledgeSourceChange() {
  var v = (document.querySelector('input[name="knowledgeSource"]:checked') || {}).value || 'text';
  var fw = document.getElementById('knowledgeFileWrap'); if (fw) fw.style.display = (v === 'file') ? 'block' : 'none';
  var uw = document.getElementById('knowledgeUrlWrap'); if (uw) uw.style.display = (v === 'url') ? 'block' : 'none';
}
function uploadKnowledgeFile(file) {
  if (!cloudApp || !cloudApp.storage || typeof cloudApp.storage.from !== 'function') return Promise.reject(new Error('云端附件存储尚未初始化'));
  if (!file) return Promise.reject(new Error('未选择文件'));
  if (file.size > 20 * 1024 * 1024) return Promise.reject(new Error('单个文档不能超过 20MB'));
  // 【20261125a·需求1】支持 Markdown / 纯文本知识（截图里的 S01_xx.md 场景包）
  if (!/^image\/(png|jpeg|jpg|gif|webp)$/.test(file.type) && !/^text\//.test(file.type) && !/^application\/(pdf|msword|vnd\.openxmlformats-officedocument\.wordprocessingml\.document|vnd\.ms-excel|vnd\.openxmlformats-officedocument\.spreadsheetml\.sheet)$/.test(file.type) && file.type !== 'application/vnd.ms-excel' && file.type !== '') return Promise.reject(new Error('仅支持 PDF/Word/Excel/图片/TXT/Markdown'));
  var bucket = cloudApp.storage.from('qc-appeals');
  var safeName = String(file.name || 'file').replace(/[^a-zA-Z0-9._-]/g, '_');
  var path = 'knowledge/' + Date.now() + '-' + safeName;
  return bucket.upload(path, file).then(function(res) { if (res && res.error) throw res.error; return { path: path, name: file.name, size: file.size, type: file.type }; });
}
function onKnowledgeFileSelect(e) {
  var file = e && e.target && e.target.files && e.target.files[0];
  if (!file) return;
  showToast('正在上传文档…', 'info');
  uploadKnowledgeFile(file).then(function(meta) { pendingKnowledgeFile = meta; renderKnowledgeFileStatus(); showToast('文档已上传：' + meta.name, 'success'); }).catch(function(err) { showToast('上传失败：' + ((err && err.message) || err), 'error'); pendingKnowledgeFile = null; renderKnowledgeFileStatus(); });
}
function renderKnowledgeFileStatus() {
  var wrap = document.getElementById('knowledgeFileStatus'); if (!wrap) return;
  if (pendingKnowledgeFile) { wrap.style.display = 'flex'; var nm = document.getElementById('knowledgeFileName'); if (nm) nm.textContent = (pendingKnowledgeFile.name || '未命名') + '（' + (pendingKnowledgeFile.size ? Math.round(pendingKnowledgeFile.size / 1024) + ' KB' : '未知大小') + '）'; }
  else { wrap.style.display = 'none'; }
}
function clearKnowledgeFile() { pendingKnowledgeFile = null; var inp = document.getElementById('knowledgeFile'); if (inp) inp.value = ''; renderKnowledgeFileStatus(); }
function openKnowledgeFile(item) {
  if (!item) return;
  if (item.sourceType === 'url') { if (item.url) window.open(item.url, '_blank'); else showToast('链接不可用', 'error'); return; }
  if (item.sourceType !== 'file' || !item.fileCloudPath) { showToast('该知识没有可打开的文件', 'error'); return; }
  if (!cloudApp || !cloudApp.storage) { showToast('云端存储未初始化', 'error'); return; }
  cloudApp.storage.from('qc-appeals').createSignedUrl(item.fileCloudPath, 3600).then(function(res) { var url = res && (res.fullSignedURL || res.signedUrl || res.url); if (!url) throw new Error('未获取到访问地址'); window.open(url, '_blank'); }).catch(function(err) { showToast('打开失败：' + ((err && (err.message || err.details)) || '请稍后重试'), 'error'); });
}
function downloadKnowledgeFile(item) {
  if (!item) return;
  if (item.sourceType === 'url') { window.open(item.url, '_blank'); return; }
  if (item.sourceType !== 'file' || !item.fileCloudPath) { showToast('该知识没有可下载的文件', 'error'); return; }
  if (!cloudApp || !cloudApp.storage) { showToast('云端存储未初始化', 'error'); return; }
  cloudApp.storage.from('qc-appeals').createSignedUrl(item.fileCloudPath, 3600).then(function(res) { var url = res && (res.fullSignedURL || res.signedUrl || res.url); if (!url) throw new Error('未获取到下载地址'); var a = document.createElement('a'); a.href = url; a.download = item.fileName || 'file'; document.body.appendChild(a); a.click(); document.body.removeChild(a); }).catch(function(err) { showToast('下载失败：' + ((err && (err.message || err.details)) || '请稍后重试'), 'error'); });
}
function openKnowledgeFileById(id) { openKnowledgeFile(findKnowledgeById(id)); }
function downloadKnowledgeFileById(id) { downloadKnowledgeFile(findKnowledgeById(id)); }

// 【20261125a·需求1】批量导入知识文档：.md / .txt / .csv 直接读正文入库，PDF/Word/Excel/图片走附件；
// 一次可选多个文件，统一归入指定文件夹（对应截图：01_场景包 / S01_…S18_*.md）
function qcKbOpenImport() {
  if (!isAdminMode()) { showToast('批量导入需要管理员权限', 'error'); return; }
  qcKbRefreshFolderParentOptions('', '', 'kbImportFolder');
  var inp = document.getElementById('kbImportFiles'); if (inp) inp.value = '';
  var st = document.getElementById('kbImportStatus'); if (st) st.textContent = '';
  document.getElementById('kbImportModal').classList.add('show');
}
function qcKbCloseImport() { var m = document.getElementById('kbImportModal'); if (m) m.classList.remove('show'); }
function qcKbIsTextFile(file) { return /\.(md|markdown|txt|csv)$/i.test(String(file && file.name || '')) || /^text\//.test(String(file && file.type || '')); }
function qcKbReadFileText(file) {
  return new Promise(function(resolve, reject) {
    try {
      var r = new FileReader();
      r.onload = function() { resolve(String(r.result || '')); };
      r.onerror = function() { reject(new Error('读取失败')); };
      r.readAsText(file, 'utf-8');
    } catch (e) { reject(e); }
  });
}
function qcKbImportFiles() {
  if (!isAdminMode()) { showToast('批量导入需要管理员权限', 'error'); return; }
  var inp = document.getElementById('kbImportFiles');
  var files = (inp && inp.files) ? Array.prototype.slice.call(inp.files) : [];
  if (!files.length) { showToast('请选择要导入的文档', 'error'); return; }
  var folderId = String((document.getElementById('kbImportFolder') || {}).value || '');
  var status = document.getElementById('kbImportStatus');
  var titles = [], done = 0, failed = 0, now = new Date().toISOString();
  function pushItem(base, file) {
    var req = kbExtractRequirements({ title: base.title, content: [base.content || '', base.fileName || ''].join('\n') });
    base.coreKeywords = req.core; base.auxKeywords = req.aux; base.keywords = req.keywords;
    KNOWLEDGE_BASE.push(base);
    titles.push(base.title); done++;
  }
  function step(i) {
    if (i >= files.length) { finish(); return; }
    var file = files[i];
    if (status) status.textContent = '正在导入 ' + (i + 1) + ' / ' + files.length + '：' + file.name;
    var title = String(file.name || '').replace(/\.[^.]+$/, '').trim() || ('知识-' + (i + 1));
    var base = { id: 'kb-knowledge-' + Date.now() + '-' + Math.floor(Math.random() * 100000) + '-' + i, type: 'knowledge', kind: 'can-do', biz: '邮件', title: title, dimension: '综合', dimensions: ['综合'], keywords: [], coreKeywords: [], auxKeywords: [], folderId: folderId, createdAt: now, updatedAt: now };
    if (qcKbIsTextFile(file)) {
      qcKbReadFileText(file).then(function(text) {
        base.sourceType = 'text';
        base.content = text || '';
        pushItem(base, file);
        step(i + 1);
      }).catch(function() { failed++; step(i + 1); });
    } else {
      uploadKnowledgeFile(file).then(function(meta) {
        base.sourceType = 'file';
        base.fileCloudPath = meta.path; base.fileName = meta.name; base.fileSize = meta.size; base.fileType = meta.type;
        base.content = '【详见附件文档：' + (meta.name || '未命名文件') + '】';
        pushItem(base, file);
        step(i + 1);
      }).catch(function() { failed++; step(i + 1); });
    }
  }
  function finish() {
    qcKbCloseImport();
    if (!done) { showToast('导入失败：' + failed + ' 个文件无法读取', 'error'); return; }
    qcKbSnapshot('批量导入知识 ' + done + ' 条', titles);
    try { if (typeof qcPersistKbLocal === 'function') qcPersistKbLocal(); } catch (e) {}
    renderKnowledgeBase(); scheduleSensitiveWordsRefresh();
    var msg = '已导入 ' + done + ' 条知识到「' + (qcKbFolderPath(folderId) || '未分类') + '」' + (failed ? '，失败 ' + failed + ' 个' : '');
    qcKbCloudSave(msg);   // 【20261125b】导入即落云端小行
    if (rawData.length) { runQualityCheck(); showToast(msg + '，正在重新质检全部数据', 'info'); }
  }
  step(0);
}

// ============================================================
// 渲染：质检标准（可编辑）
// ============================================================
function renderStandard() {
  var canEdit = qcCan('standard.edit');
  var html = '';
  if (!canEdit) html += '<div class="std-ro-banner">👁 当前为<b>只读视图</b>：质检标准只有管理员可以修改，你可以查看全部分值、等级与核查明细。</div>';
  html += '<table class="standard-table"><thead><tr><th style="width:120px;">一级指标</th><th style="width:130px;">二级指标</th><th style="width:70px;">分值</th><th style="width:70px;">等级</th><th>核查明细</th><th style="width:200px;">举例说明</th></tr></thead><tbody>';
  for (var i = 0; i < STANDARDS.length; i++) {
    var cat = STANDARDS[i];
    var rs = 0;
    for (var j = 0; j < cat.items.length; j++) rs += cat.items[j].levels.length;
    for (var j2 = 0; j2 < cat.items.length; j2++) {
      var item = cat.items[j2];
      for (var k = 0; k < item.levels.length; k++) {
        var level = item.levels[k];
        html += '<tr>';
        if (j2 === 0 && k === 0) html += '<td class="category-cell" rowspan="' + rs + '">' + escHtml(cat.category) + '</td>';
        if (k === 0) html += '<td rowspan="' + item.levels.length + '" style="font-weight:600;">' + escHtml(item.name) + '</td>';
        if (item.isRedline) html += '<td style="text-align:center;color:var(--danger);font-weight:600;">整单0分</td>';
        else if (canEdit) html += '<td style="text-align:center;"><input type="number" value="' + level.score + '" data-cat="' + i + '" data-item="' + j2 + '" data-level="' + k + '" data-field="score" style="width:50px;"></td>';
        else html += '<td style="text-align:center;"><span class="std-ro-score">' + level.score + '</span></td>';
        var gc = level.grade === '优秀' ? 'grade-excellent' : (level.grade === '达标' ? 'grade-pass' : 'grade-fail');
        html += '<td style="text-align:center;"><span class="' + gc + '">' + level.grade + '</span></td>';
        if (canEdit) html += '<td><textarea data-cat="' + i + '" data-item="' + j2 + '" data-level="' + k + '" data-field="detail">' + escHtml(level.detail) + '</textarea></td>';
        else html += '<td><span class="std-ro-text">' + escHtml(level.detail) + '</span></td>';
        if (canEdit) html += '<td><textarea data-cat="' + i + '" data-item="' + j2 + '" data-level="' + k + '" data-field="example">' + escHtml(level.example) + '</textarea></td>';
        else html += '<td><span class="std-ro-text">' + escHtml(level.example || '—') + '</span></td>';
        html += '</tr>';
      }
    }
  }
  html += '</tbody></table>';
  document.getElementById('standardTableWrap').innerHTML = html;
  var gh = '<table class="standard-table"><thead><tr><th>等级</th><th>分数范围</th><th>说明</th></tr></thead><tbody>';
  for (var g = 0; g < GRADE_RULES.length; g++) {
    var rule = GRADE_RULES[g];
    var gc2 = rule.grade === '优秀' ? 'grade-excellent' : (rule.grade === '达标' ? 'grade-pass' : 'grade-fail');
    gh += '<tr><td style="text-align:center;"><span class="' + gc2 + '">' + rule.grade + '</span></td><td style="text-align:center;">';
    if (!canEdit) {
      if (rule.grade === '优秀') gh += '<b>' + rule.minScore + '</b> 分以上';
      else if (rule.grade === '达标') gh += '<b>' + rule.minScore + '</b> - <b>' + rule.maxScore + '</b> 分';
      else gh += '<b>' + rule.maxScore + '</b> 分以下';
    } else {
      if (rule.grade === '优秀') gh += '<input type="number" value="' + rule.minScore + '" data-grade="' + g + '" data-field="minScore" style="width:50px;"> 分以上';
      else if (rule.grade === '达标') gh += '<input type="number" value="' + rule.minScore + '" data-grade="' + g + '" data-field="minScore" style="width:50px;"> - <input type="number" value="' + rule.maxScore + '" data-grade="' + g + '" data-field="maxScore" style="width:50px;"> 分';
      else gh += '<input type="number" value="' + rule.maxScore + '" data-grade="' + g + '" data-field="maxScore" style="width:50px;"> 分以下';
    }
    gh += '</td><td>';
    if (canEdit) gh += '<input type="text" value="' + escHtml(rule.description) + '" data-grade="' + g + '" data-field="description" style="width:100%;">';
    else gh += '<span class="std-ro-text">' + escHtml(rule.description) + '</span>';
    gh += '</td></tr>';
  }
  gh += '<tr><td colspan="3" style="text-align:center;font-weight:600;background:var(--gray-50);">总分：100分</td></tr></tbody></table>';
  document.getElementById('gradeRulesWrap').innerHTML = gh;
  var notice = document.getElementById('stdNotice');
  if (notice) notice.innerHTML = canEdit
    ? '⚠️ 修改标准后请点击「保存标准」，保存后将应用于后续质检。如需对已质检数据重新质检，请重新上传数据。'
    : '👁 只读：质检标准与等级阈值只有管理员可以修改。';
}
// 「刷新数据」：管理员按当前质检标准重新质检全部明细（历史+新数据一并应用）—— 2026-11-19
function qcRefreshData() {
  if (!requireAdmin('刷新数据')) return;
  if (rawData.length === 0) { showToast('暂无质检数据，无需刷新', 'info'); return; }
  if (!confirm('确认按当前质检标准重新质检全部明细吗？\n历史数据与新上传数据都会应用最新标准（申诉记录保留）。\n共 ' + rawData.length + ' 条，约需几十秒。')) return;
  showToast('正在按当前标准重新质检全部明细...', 'info');
  setTimeout(runQualityCheck, 300);
}

function saveStandard() { if (!requireAdmin('保存质检标准')) return;
  if (!requireCloudAdmin()) return;
  var inputs = document.querySelectorAll('#standardTableWrap input, #standardTableWrap textarea, #gradeRulesWrap input');
  for (var i = 0; i < inputs.length; i++) {
    var inp = inputs[i];
    var cat = inp.getAttribute('data-cat'), item = inp.getAttribute('data-item'), level = inp.getAttribute('data-level');
    var field = inp.getAttribute('data-field'), grade = inp.getAttribute('data-grade'), val = inp.value;
    if (cat !== null) { cat = parseInt(cat); item = parseInt(item); level = parseInt(level); if (field === 'score') val = parseInt(val) || 0; STANDARDS[cat].items[item].levels[level][field] = val; }
    else if (grade !== null) { grade = parseInt(grade); if (field === 'minScore' || field === 'maxScore') val = parseInt(val) || 0; GRADE_RULES[grade][field] = val; }
  }
  // 保存标准后立即按新标准重跑全部明细（含累计上传的历史数据），保证明细直接应用最新标准
  var hasData = rawData.length > 0;
  cloudSaveState().then(function(){
    // 流程&操作完整性：回邮数据 × 登记列 的核查规则直接来自「核查明细」文本，保存后立即生效
    var _pr = getProcessRules();
    var _prMsg = (_pr.crossChecks.length
      ? '（流程&操作完整性：已识别 ' + _pr.crossChecks.length + ' 条「回邮数据 × 登记列」核查规则' + (_pr.followUp.enabled ? '，含遗漏跟进核查' : '') + '）'
      : '（注意：核查明细中未识别到「回邮数据 × 登记列」条款，该部分交叉校验已停用）');
    if (hasData) { showToast('质检标准已保存' + _prMsg + '，正在按新标准重新质检全部明细...', 'success'); setTimeout(runQualityCheck, 400); }
    else showToast('质检标准已保存到云端' + _prMsg + '！后续上传的数据将使用新标准质检', 'success');
  }).catch(function(){ showToast('质检标准本地已保存，但云端同步失败', 'error'); });
}

function resetStandard() { if (!requireAdmin('恢复默认标准')) return;
  if (!requireCloudAdmin()) return;
  STANDARDS = JSON.parse(JSON.stringify(DEFAULT_STANDARDS));
  GRADE_RULES = JSON.parse(JSON.stringify(DEFAULT_GRADE_RULES));
  renderStandard();
  if (rawData.length > 0) { showToast('已重置为默认标准，正在按默认标准重新质检全部明细...', 'info'); setTimeout(runQualityCheck, 400); }
  else { cloudSaveState(); showToast('已重置为默认标准', 'info'); }
}

// ============================================================
// 客服组织架构
// ============================================================
function renderOrg() {
  normalizeOrgData();
  var html = '';
  for (var i = 0; i < ORG_DATA.length; i++) {
    var grp = ORG_DATA[i];
    var opts = '<option value="">未设置组长</option>';
    for (var o = 0; o < grp.agents.length; o++) opts += '<option value="' + escHtml(grp.agents[o]) + '"' + (grp.leader === grp.agents[o] ? ' selected' : '') + '>' + escHtml(grp.agents[o]) + '</option>';
    html += '<div class="org-group-card"><div class="org-group-header"><div><span class="group-name">' + escHtml(grp.group) + '</span><span class="group-count">' + grp.agents.length + '人</span>' + (grp.leader ? '<span class="org-leader-badge">组长 · ' + escHtml(grp.leader) + '</span>' : '<span class="org-leader-badge org-leader-empty">未设组长</span>') + '</div><button class="btn-link danger admin-only" onclick="deleteGroup(' + i + ')">删除组别</button></div><div class="org-group-body">';
    html += '<div class="org-leader-row admin-only"><span class="org-leader-label">组长（拥有本组申诉复核权限）</span><select class="org-leader-select" onchange="setGroupLeader(' + i + ', this.value)">' + opts + '</select></div>';
    for (var j = 0; j < grp.agents.length; j++) {
      var isLeader = grp.leader === grp.agents[j];
      html += '<div class="org-agent-item' + (isLeader ? ' is-leader' : '') + '"><span class="agent-name" id="agent-name-' + i + '-' + j + '">' + escHtml(grp.agents[j]) + (isLeader ? ' <span class="org-leader-chip">组长</span>' : '') + '</span><div class="agent-actions admin-only"><button class="btn-link" onclick="editAgent(' + i + ',' + j + ')">修改</button><button class="btn-link danger" onclick="deleteAgent(' + i + ',' + j + ')">删除</button></div></div>';
    }
    html += '<div class="org-add-agent admin-only" onclick="addAgentInline(' + i + ')">+ 添加客服</div></div></div>';
  }
  document.getElementById('orgGrid').innerHTML = html;
  renderReviewerBar();
}
function setGroupLeader(groupIdx, name) { if (AUTH && !requireAdmin('设置组长')) return;
  var grp = ORG_DATA[groupIdx];
  if (!grp) return;
  if (!requireCloudAdmin()) { renderOrg(); return; }
  var val = String(name == null ? '' : name).trim();
  if (val && grp.agents.indexOf(val) < 0) val = '';
  if ((grp.leader || '') === val) return;
  grp.leader = val;
  saveOrg(); renderOrg(); cloudSaveState();
  showToast(val ? ('已设「' + grp.group + '」组长：' + val + '（可复核本组申诉）') : ('已取消「' + grp.group + '」组长'), 'success');
}
function toggleGroupLeader(groupIdx, agentIdx) {
  var grp = ORG_DATA[groupIdx];
  if (!grp || !grp.agents[agentIdx]) return;
  var name = grp.agents[agentIdx];
  setGroupLeader(groupIdx, grp.leader === name ? '' : name);
}

// ===== sync org structure from AMZ (2026-11-17) =====
var AMZ_SYNC_URL = 'https://ljpaugwnyoegaumshbnm.supabase.co';
var AMZ_SYNC_ANON = 'sb_publishable_zuV-Roc02QN2epZYwb0SJQ_qOB9felB';
function openAmzSyncModal() { if (AUTH && !requireAdmin('从 AMZ 同步')) return;
  if (!requireCloudAdmin()) return;
  try {
    // 【20261122c】优先读长期凭据(localStorage)，兼容旧会话凭据(sessionStorage)
    var c = JSON.parse(localStorage.getItem('qc_amz_cred') || sessionStorage.getItem('qc_amz_cred') || 'null');
    if (c && c.u) document.getElementById('amzSyncUser').value = c.u;
    if (c && c.p) document.getElementById('amzSyncPwd').value = c.p;
  } catch (e) {}
  document.getElementById('amzSyncMsg').textContent = '';
  document.getElementById('amzSyncModal').classList.add('show');
}
function closeAmzSyncModal() { document.getElementById('amzSyncModal').classList.remove('show'); }
function amzSyncRpc(fn, body, token) {
  var headers = { 'apikey': AMZ_SYNC_ANON, 'Authorization': 'Bearer ' + AMZ_SYNC_ANON, 'Content-Type': 'application/json' };
  // token 是 opaque 会话串，不能放进 Authorization（PostgREST 会报 Expected 3 parts in JWT）；只走 body 的 p_token
  return fetch(AMZ_SYNC_URL + '/rest/v1/rpc/' + fn, { method: 'POST', headers: headers, body: JSON.stringify(body || {}) })
    .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error((j && (j.message || j.detail)) || ('HTTP ' + r.status)); return j; }); });
}
// 【20261122c】token 会话内缓存：同一次打开页面只登录一次，避免反复登录导致"同步不稳定"
var QC_AMZ_TOKEN = null, QC_AMZ_TOKEN_USER = '';
function confirmSyncOrgFromAMZ() {
  if (!requireCloudAdmin()) return;
  var u = document.getElementById('amzSyncUser').value.trim();
  var pwd = document.getElementById('amzSyncPwd').value;
  var msg = document.getElementById('amzSyncMsg');
  var btn = document.getElementById('amzSyncBtn');
  if (!u || !pwd) { msg.textContent = '请填写 AMZ 用户名和密码'; return; }
  msg.textContent = '正在连接 AMZ…'; btn.disabled = true;
  var loginP = (QC_AMZ_TOKEN && QC_AMZ_TOKEN_USER === u)
    ? Promise.resolve({ ok: true, token: QC_AMZ_TOKEN })
    : amzSyncRpc('amz_login', { p_user: u, p_pwd: pwd }).then(function (login) {
        if (!login || !login.ok || !login.token) throw new Error('AMZ 登录失败，请检查用户名/口令');
        QC_AMZ_TOKEN = login.token; QC_AMZ_TOKEN_USER = u;
        return login;
      });
  loginP.then(function (login) {
    msg.textContent = '已登录，正在读取达标设置…';
    return amzSyncRpc('amz_pull', { p_token: login.token }, login.token);
  }).then(function (data) {
    var cfg = (data && data.config && data.config.stdCfg) || {};
    var catMap = cfg.csCatMap || {};
    var removed = cfg.csRemoved || [];
    var rmSet = {};
    for (var ri = 0; ri < removed.length; ri++) rmSet[String(removed[ri]).trim()] = 1;
    var groups = {};
    Object.keys(catMap).forEach(function (cs) {
      var name = String(cs == null ? '' : cs).trim();
      var cat = String(catMap[cs] == null ? '' : catMap[cs]).trim();
      if (!name || !cat || rmSet[name]) return;
      if (!groups[cat]) groups[cat] = [];
      if (groups[cat].indexOf(name) < 0) groups[cat].push(name);
    });
    var newOrg = Object.keys(groups).map(function (g) { return { group: g, agents: groups[g] }; });
    if (!newOrg.length) throw new Error('AMZ 的「客服 → 分类组」映射为空，未做改动');
    var agentN = newOrg.reduce(function (a, g) { return a + g.agents.length; }, 0);
    if (!confirm('从 AMZ 读取到 ' + newOrg.length + ' 个分类组 / ' + agentN + ' 名客服：\n' + newOrg.map(function (g) { return '  · ' + g.group + '（' + g.agents.length + '人）'; }).join('\n') + '\n\n确认覆盖当前组织架构？')) { msg.textContent = '已取消'; btn.disabled = false; return; }
    var _oldLeaders = {};
    for (var _oi = 0; _oi < ORG_DATA.length; _oi++) if (ORG_DATA[_oi] && ORG_DATA[_oi].leader) _oldLeaders[ORG_DATA[_oi].group] = ORG_DATA[_oi].leader;
    for (var _ni = 0; _ni < newOrg.length; _ni++) { var _ld = _oldLeaders[newOrg[_ni].group]; if (_ld && newOrg[_ni].agents.indexOf(_ld) >= 0) newOrg[_ni].leader = _ld; }
    ORG_DATA = newOrg;
    saveOrg(); renderOrg(); cloudSaveState();
    // 【20261122c】凭据长期保存，下次打开无需重新填写
    try { localStorage.setItem('qc_amz_cred', JSON.stringify({ u: u, p: pwd })); } catch (e) {}
    try { sessionStorage.setItem('qc_amz_cred', JSON.stringify({ u: u, p: pwd })); } catch (e) {}
    closeAmzSyncModal(); btn.disabled = false;
    showToast('已从 AMZ 同步组织架构：' + newOrg.length + ' 个分类组 / ' + agentN + ' 名客服', 'success');
  }).catch(function (err) {
    // 【20261122c】失败时保留凭据，明确提示可直接点「同步」重试；登录失效时清 token 强制重新登录
    QC_AMZ_TOKEN = null; QC_AMZ_TOKEN_USER = '';
    var em = (err && err.message) || String(err);
    msg.innerHTML = '同步失败：' + em + ' — 请检查网络/口令后直接点「同步」重试';
    btn.disabled = false;
  });
}

function showAddGroupModal() { if (AUTH && !requireAdmin('添加组别')) return;
  if (!requireCloudAdmin()) return;
  document.getElementById('newGroupName').value = '';
  document.getElementById('addGroupModal').classList.add('show');
  setTimeout(function() { document.getElementById('newGroupName').focus(); }, 100);
}
function closeAddGroupModal() { document.getElementById('addGroupModal').classList.remove('show'); }
function confirmAddGroup() { if (AUTH && !requireAdmin('添加组别')) return;
  if (!requireCloudAdmin()) return;
  var name = document.getElementById('newGroupName').value.trim();
  if (!name) { showToast('请输入组别名称', 'error'); return; }
  for (var i = 0; i < ORG_DATA.length; i++) if (ORG_DATA[i].group === name) { showToast('组别名称已存在', 'error'); return; }
  ORG_DATA.push({ group: name, agents: [] });
  saveOrg(); renderOrg(); cloudSaveState(); closeAddGroupModal();
  showToast('已添加组别：' + name, 'success');
}
function deleteGroup(index) { if (AUTH && !requireAdmin('删除组别')) return;
  if (!requireCloudAdmin()) return;
  var grp = ORG_DATA[index];
  if (!confirm('确认删除组别「' + grp.group + '」？该组下的 ' + grp.agents.length + ' 名客服将被移除。')) return;
  ORG_DATA.splice(index, 1); saveOrg(); renderOrg(); cloudSaveState();
  showToast('已删除组别：' + grp.group, 'success');
}
function editAgent(groupIdx, agentIdx) { if (AUTH && !requireAdmin('修改客服')) return;
  if (!requireCloudAdmin()) return;
  var span = document.getElementById('agent-name-' + groupIdx + '-' + agentIdx);
  if (!span) return;
  var oldName = ORG_DATA[groupIdx].agents[agentIdx];
  var parent = span.parentNode;
  var input = document.createElement('input');
  input.type = 'text'; input.value = oldName; input.style.width = '120px';
  parent.replaceChild(input, span);
  input.focus(); input.select();
  input.onblur = function() {
    var newName = input.value.trim();
    if (!newName) { var s = document.createElement('span'); s.className = 'agent-name'; s.id = 'agent-name-' + groupIdx + '-' + agentIdx; s.textContent = oldName; parent.replaceChild(s, input); return; }
    for (var i = 0; i < ORG_DATA.length; i++) for (var j = 0; j < ORG_DATA[i].agents.length; j++) {
      if (i === groupIdx && j === agentIdx) continue;
      if (ORG_DATA[i].agents[j] === newName) { showToast('客服名字已存在：' + newName, 'error'); var s2 = document.createElement('span'); s2.className = 'agent-name'; s2.id = 'agent-name-' + groupIdx + '-' + agentIdx; s2.textContent = oldName; parent.replaceChild(s2, input); return; }
    }
    if (ORG_DATA[groupIdx].leader === oldName) ORG_DATA[groupIdx].leader = newName;
    ORG_DATA[groupIdx].agents[agentIdx] = newName; saveOrg(); renderOrg(); cloudSaveState();
    showToast('已修改客服名字：' + oldName + ' → ' + newName, 'success');
  };
  input.onkeydown = function(e) {
    if (e.key === 'Enter') input.blur();
    if (e.key === 'Escape') { var s3 = document.createElement('span'); s3.className = 'agent-name'; s3.id = 'agent-name-' + groupIdx + '-' + agentIdx; s3.textContent = oldName; parent.replaceChild(s3, input); }
  };
}
function deleteAgent(groupIdx, agentIdx) { if (AUTH && !requireAdmin('删除客服')) return;
  if (!requireCloudAdmin()) return;
  var name = ORG_DATA[groupIdx].agents[agentIdx];
  if (!confirm('确认删除客服「' + name + '」？')) return;
  if (ORG_DATA[groupIdx].leader === name) ORG_DATA[groupIdx].leader = '';
  ORG_DATA[groupIdx].agents.splice(agentIdx, 1); saveOrg(); renderOrg(); cloudSaveState();
  showToast('已删除客服：' + name, 'success');
}
function addAgentInline(groupIdx) { if (AUTH && !requireAdmin('添加客服')) return;
  if (!requireCloudAdmin()) return;
  var name = prompt('请输入客服名字：');
  if (!name || !name.trim()) return;
  name = name.trim();
  for (var i = 0; i < ORG_DATA.length; i++) for (var j = 0; j < ORG_DATA[i].agents.length; j++) if (ORG_DATA[i].agents[j] === name) { showToast('客服名字已存在：' + name, 'error'); return; }
  ORG_DATA[groupIdx].agents.push(name); saveOrg(); renderOrg(); cloudSaveState();
  showToast('已添加客服：' + name + ' 到 ' + ORG_DATA[groupIdx].group, 'success');
}
function handleOrgFileSelect(event) {
  if (!requireCloudAdmin()) { event.target.value = ''; return; }
  var file = event.target.files[0];
  if (!file) return;
  event.target.value = '';
  var name = file.name.toLowerCase();
  if (name.indexOf('.csv') >= 0) {
    readCSVMultiEncoding(file, function(text) { try { importOrgFromData(parseCSV(text)); } catch(err) { showToast('CSV解析失败: ' + err.message, 'error'); } });
  } else if (name.indexOf('.xlsx') >= 0 || name.indexOf('.xls') >= 0) {
    if (!HAS_XLSX) { showToast('Excel库未加载', 'error'); return; }
    var reader = new FileReader();
    reader.onload = function(e) { try { var wb = XLSX.read(e.target.result, { type: 'array' }); var ws = wb.Sheets[wb.SheetNames[0]]; importOrgFromData(XLSX.utils.sheet_to_json(ws, { header: 1, raw: false, defval: '' })); } catch(err) { showToast('Excel解析失败: ' + err.message, 'error'); } };
    reader.readAsArrayBuffer(file);
  }
}
function importOrgFromData(data) {
  if (!data || data.length < 2) { showToast('数据为空', 'error'); return; }
  var headers = data[0].map(function(h) { return String(h || '').trim(); });
  var gc = -1, ac = -1, lc = -1;
  for (var i = 0; i < headers.length; i++) { if (headers[i] === '组别' || headers[i].toLowerCase() === 'group') gc = i; if (headers[i] === '客服' || headers[i].toLowerCase() === 'agent') ac = i; if (headers[i] === '组长' || headers[i].toLowerCase() === 'leader') lc = i; }
  if (gc < 0 || ac < 0) { showToast('未找到"组别"和"客服"列。检测到的列：' + headers.join(', '), 'error'); return; }
  var newOrg = [], cur = '';
  for (var r = 1; r < data.length; r++) {
    var row = data[r];
    var g = String(row[gc] || '').trim(), a = String(row[ac] || '').trim();
    if (g) cur = g;
    if (!cur || !a) continue;
    var found = false;
    for (var j = 0; j < newOrg.length; j++) {
      if (newOrg[j].group === cur) { var dup = false; for (var k = 0; k < newOrg[j].agents.length; k++) if (newOrg[j].agents[k] === a) { dup = true; break; } if (!dup) newOrg[j].agents.push(a); found = true; break; }
    }
    if (!found) newOrg.push({ group: cur, agents: [a] });
  }
  if (newOrg.length === 0) { showToast('未解析到有效数据', 'error'); return; }
  if (lc >= 0) { var _lm = {}; for (var r2 = 1; r2 < data.length; r2++) { var _g2 = String((data[r2] || [])[gc] || '').trim(), _l2 = String((data[r2] || [])[lc] || '').trim(); if (_g2 && _l2) _lm[_g2] = _l2; } for (var n2 = 0; n2 < newOrg.length; n2++) { var _ld2 = _lm[newOrg[n2].group]; if (_ld2 && newOrg[n2].agents.indexOf(_ld2) >= 0) newOrg[n2].leader = _ld2; } }
  ORG_DATA = newOrg; saveOrg(); renderOrg(); cloudSaveState();
  showToast('已导入 ' + newOrg.length + ' 个组别', 'success');
}
function exportOrg() {
  var rows = [['组别', '客服', '组长（拥有申诉复核权限）']];
  for (var i = 0; i < ORG_DATA.length; i++) for (var j = 0; j < ORG_DATA[i].agents.length; j++) rows.push([j === 0 ? ORG_DATA[i].group : '', ORG_DATA[i].agents[j], j === 0 ? (ORG_DATA[i].leader || '') : '']);
  exportExcel(rows, '客服组织架构');
}

// ============================================================
// 清空数据
// ============================================================
function clearAllData() { if (!requireAdmin('清空数据')) return;
  if (!requireCloudAdmin()) return;
  if (results.length === 0) { showToast('无数据可清空', 'info'); return; }
  if (!confirm('确认清空所有质检数据？此操作不可撤销。\n清空后看板回到全新空库状态：旧数据、旧打分、旧的删除记录一并清除，重新导入同一批数据将得到完全一致的结果。')) return;
  // 2026-11-21：清空 = 干净重置。原先会把全部单号写入「永久删除墓碑」，导致重新导入同一批时
  // 被当成「已删单号复活」而异步解除/残留过滤 —— 这是「删除重导入后条数忽多忽少、结果不稳定」的根因之一。
  // 现在清空时一并重置墓碑，让「清空→重导入」成为幂等操作。
  try { qcResetRegistry('手动清空全部数据'); } catch (e) {}
  rawData = []; results = [];
  QC_LAST_GOOD_RESULTS = [];
  clearDataFromUrl();
  cloudClearState();
  document.getElementById('detailEmpty').style.display = 'block';
  document.getElementById('detailContent').style.display = 'none';
  document.getElementById('dataInfo').style.display = 'none';
  document.getElementById('detailBadge').textContent = '0';
  document.getElementById('dashboardEmpty').style.display = 'block';
  document.getElementById('dashboardContent').style.display = 'none';
  showToast('已清空所有数据', 'success');
}

// ============================================================
// 导出功能
// ============================================================
function exportDetail(type) {
  if (results.length === 0) { showToast('无数据可导出', 'error'); return; }
  var headers = ['序号', '类型', '组别', '日期', '账号', 'ODR', '客服', '平台单号', '订单金额'].concat(DIM_NAMES).concat(['是否需要检查流程操作', '退货', 'AZ', '中差评', '客户情绪', '是否有退款登记', '是否有问题反馈', '是否有补件', '总分', '等级', '问题说明', '申诉状态', '申诉理由', '审核理由', '附件数量', '附件名称', '去信数', '占比', '是否考核']);
  var rows = [headers];
  for (var i = 0; i < results.length; i++) {
    var r = results[i];
    var row = [i + 1, rcBizType(r), getGroupByAgent(r.agent), r.date, r.account, qcFmtOdr(rcOdr(r)), canonicalAgentName(r.agent), r.order, rcOrderAmount(r)];
    for (var d = 0; d < DIM_NAMES.length; d++) { var s = r.scores[DIM_NAMES[d]]; row.push(s === -1 ? '-' : s); }
    var appeal = normalizeAppeal(r.appeal);
    row.push(r.processCheck || '', rcReturnInfo(r), rcAzInfo(r), rcNegReview(r), rcCustEmotion(r), r.refundReg || '', r.issueFeedback || '', r.replenishment || '');
    row.push(r.totalScore === -1 ? '-' : r.totalScore, r.grade, (r.issues || []).join('；'), appeal.status, appeal.reason, appeal.reviewReason, appeal.attachments.length, appeal.attachments.map(function(a) { return a.name || ''; }).join('；'));
    var _eos = orderSendStat(r);
    row.push(_eos.count, _eos.pct, sessionParticipation(r).assessed ? '是' : '否');
    rows.push(row);
  }
  if (type === 'csv') exportCSV(rows, '质检明细'); else exportExcel(rows, '质检明细');
}

function exportDashboard(type) {
  if (results.length === 0) { showToast('无数据可导出', 'error'); return; }
  var fG = document.getElementById('dashFilterGroup').value;
  var fA = document.getElementById('dashFilterAccount').value;
  var fAg = document.getElementById('dashFilterAgent').value;
  var filtered = [];
  for (var i = 0; i < results.length; i++) { var r = results[i]; if (fG && getGroupByAgent(r.agent) !== fG) continue; if (fA && r.account !== fA) continue; if (fAg && canonicalAgentName(r.agent) !== fAg) continue; if (!isAssessedResult(r)) continue; filtered.push(r); }
  var exportDimension = (document.getElementById('summaryDimension') || {}).value || 'agent';
  var h1 = ['组别', exportDimension === 'account' ? '账号' : '客服', '更新日期', '汇总', '', '', '', '不达标量', '', '', '', '', '', '不达标率', '', '', '', '', '', '', '建议'];
  var h2 = ['', '', '', '被质检量', '质检平均分', '达标数', '不达标数'].concat(DIM_NAMES).concat(DIM_NAMES).concat(['']);
  var rows = [h1, h2];
  var groups = {};
  for (var i2 = 0; i2 < filtered.length; i2++) {
    var r2 = filtered[i2];
    var exportGroup = getGroupByAgent(r2.agent);
    var exportLabel = exportDimension === 'account' ? (r2.account || '未填写账号') : (canonicalAgentName(r2.agent) || '未填写客服');
    var key = exportLabel + '||' + exportGroup;
    if (!groups[key]) { groups[key] = { label: exportLabel, agent: r2.agent, account: r2.account, group: exportGroup, total: 0, validTotal: 0, scoreSum: 0, passTotal: 0, failTotal: 0, failCount: {} }; for (var d = 0; d < DIM_NAMES.length; d++) groups[key].failCount[DIM_NAMES[d]] = 0; }
    groups[key].total++;
    if (r2.totalScore >= 0) { groups[key].validTotal++; groups[key].scoreSum += r2.totalScore; }
    groups[key].passTotal += dashboardPassCount(r2);
    groups[key].failTotal += dashboardFailCount(r2);
    for (var d2 = 0; d2 < DIM_NAMES.length; d2++) { var dn = DIM_NAMES[d2]; if (r2.details[dn] && r2.details[dn].grade === '不达标') groups[key].failCount[dn]++; }
  }
  var gl = [];
  for (var k in groups) if (groups.hasOwnProperty(k)) gl.push(groups[k]);
  gl.sort(function(a, b) {
    var aAvg = a.validTotal > 0 ? a.scoreSum / a.validTotal : -1;
    var bAvg = b.validTotal > 0 ? b.scoreSum / b.validTotal : -1;
    if (aAvg !== bAvg) return exportDimension === 'agent' ? bAvg - aAvg : aAvg - bAvg;
    return a.label.localeCompare(b.label, 'zh-CN');
  });
  for (var g = 0; g < gl.length; g++) {
    var grp = gl[g];
    var avg = grp.validTotal > 0 ? (grp.scoreSum / grp.validTotal).toFixed(1) : '-';
    var row = [grp.group, grp.label, getCurrentDate(), grp.total, avg, grp.passTotal, grp.failTotal];
    for (var i3 = 0; i3 < DIM_NAMES.length; i3++) row.push(grp.failCount[DIM_NAMES[i3]]);
    for (var j = 0; j < DIM_NAMES.length; j++) row.push(grp.total > 0 ? ((grp.failCount[DIM_NAMES[j]] / grp.total) * 100).toFixed(0) + '%' : '-');
    var sf = [];
    for (var k2 = 0; k2 < DIM_NAMES.length; k2++) if (grp.failCount[DIM_NAMES[k2]] > 0) sf.push({ name: DIM_NAMES[k2], count: grp.failCount[DIM_NAMES[k2]] });
    sf.sort(function(a, b) { return b.count - a.count; });
    var sug = sf.length > 0 ? '建议加强' + sf.slice(0, 3).map(function(f) { return f.name; }).join('、') + '方面的改进' : '暂无突出问题';
    row.push(sug);
    rows.push(row);
  }
  if (type === 'csv') exportCSV(rows, '质检汇总报表'); else exportExcel(rows, '质检汇总报表');
}

function exportStandard() {
  var rows = [['一级指标', '二级指标', '分值', '等级', '核查明细', '举例说明', '备注']];
  rows.push(['亚飞客服质检标准-V1.0', '', '', '', '', '', '']);
  for (var i = 0; i < STANDARDS.length; i++) { var cat = STANDARDS[i]; for (var j = 0; j < cat.items.length; j++) { var item = cat.items[j]; for (var k = 0; k < item.levels.length; k++) { var level = item.levels[k]; rows.push([k === 0 && j === 0 ? cat.category : '', k === 0 ? item.name : '', item.isRedline ? '整单0分' : level.score, level.grade, level.detail, level.example, '']); } } }
  rows.push(['']);
  rows.push(['总分', '100分', '', '', '', '', '']);
  for (var g = 0; g < GRADE_RULES.length; g++) { var rule = GRADE_RULES[g]; rows.push([rule.grade, rule.grade === '优秀' ? rule.minScore + '分以上' : (rule.grade === '达标' ? rule.minScore + '-' + rule.maxScore + '分' : rule.maxScore + '分以下'), '', '', rule.description, '', '']); }
  exportExcel(rows, '质检标准');
}

function exportCSV(rows, filename) {
  var csv = '\uFEFF';
  for (var i = 0; i < rows.length; i++) {
    var line = rows[i].map(function(cell) { var s = String(cell || ''); s = s.replace(/"/g, '""'); if (s.indexOf(',') >= 0 || s.indexOf('\n') >= 0 || s.indexOf('"') >= 0) s = '"' + s + '"'; return s; }).join(',');
    csv += line + '\n';
  }
  var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  var link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename + '_' + getCurrentDate() + '.csv';
  link.click();
  showToast('CSV已导出: ' + filename, 'success');
}

function exportExcel(rows, filename) {
  if (!HAS_XLSX) { exportCSV(rows, filename); return; }
  var ws = XLSX.utils.aoa_to_sheet(rows);
  var wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
  XLSX.writeFile(wb, filename + '_' + getCurrentDate() + '.xlsx');
  showToast('Excel已导出: ' + filename, 'success');
}

// ============================================================
// 模板下载
// ============================================================
function downloadTemplate() {
  var headers = ['账号', '客服', '平台单号', '回邮数据', '是否需要检查流程操作', '是否有退款登记', '是否有问题反馈', '是否有补件'];
  var sample = [
    ['POPMALL-UK-FBM', '张三', '205-5133562-0211514', 'Dear customer, thank you for contacting us. We have processed a full refund for your order. The refund will be credited to your account within 72 hours. Please check later. Best regards!', '否', '是', '是', '否'],
    ['POPMALL-US-FBM', '李四', '112-3456789-0123456', 'Dear customer, we sincerely apologize for the delay. We have arranged a replacement for you and it will be shipped within 2 business days. We will update you with the tracking number once available. Best regards!', '是', '否', '否', '是']
  ];
  exportExcel([headers].concat(sample), '邮件质检模板');
}

// ============================================================
// 示例数据
// ============================================================
function loadSampleData() { if (!requireAdmin('加载示例数据')) return;
  rawData = [
    { account: 'POPMALL-UK-FBM', agent: '林文玉', order: '205-5133562-0211514', date: '2026-07-01', reply: '无联客记录' },
    { account: 'POPMALL-UK-FBM', agent: '林文玉', order: '202-8107026-2608322', date: '2026-07-02', reply: 'oaulwebber 2026-06-08(拉取时间:2026-06-08,已回复)Cannot wait until June 20th林文玉2026-06-09[发送成功]Dear customer, we hope you can understand that we are a self-shipping seller based in China, and international shipping typically takes 15-18 days. Currently, your package has already been dispatched, and we are unable to intercept it. Could you please wait for the package to arrive and keep it? We would be happy to offer you a 15% refund after you receive the package. Looking forward to your reply. Best regards!收起' },
    { account: 'POPMALL-UK-FBM', agent: '林文玉', order: '026-6072362-3804318', date: '2026-07-03', reply: 'Jane 2026-07-26(拉取时间:2026-07-26,已回复)This so called package does not exist, there are no tracking details for it and I have been waiting for 6 six weeks.林文玉2026-07-26[发送成功]Dear Customer, we sincerely regret the logistical issue with your order. We have confirmed that your package was lost in transit. We have arranged a full refund for you. Normally, it will be returned to your payment account within 72 hours. We have also initiated a formal inquiry with the logistics provider to prevent these incidents from happening again. We apologize for the inconvenience caused and appreciate your understanding. Best regards!收起' },
    { account: 'POPMALL-US-FBM', agent: '钟桂芳', order: '112-3456789-0123456', date: '2026-07-05', reply: 'John 2026-07-04(拉取时间:2026-07-04,已回复)I never received my order and want a refund now!钟桂芳2026-07-05[发送成功]Dear Customer, we are very sorry for the delay. We have processed a full refund for your order. Please check your Amazon account in 72 hours. If you have any questions, please contact us. Best regards!收起' },
    { account: 'POPMALL-US-FBM', agent: '钟桂芳', order: '112-9876543-6543210', date: '2026-07-06', reply: 'Mike 2026-07-05(拉取时间:2026-07-05,已回复)The product arrived damaged. I want a replacement.钟桂芳2026-07-06[发送成功]ok收起' },
    { account: 'POPMALL-DE-FBM', agent: '尹玉婷', order: '301-1234567-1234567', date: '2026-07-07', reply: 'Hans 2026-07-06(拉取时间:2026-07-06,已回复)Ich habe meine Bestellung noch nicht erhalten.尹玉婷2026-07-07[发送成功]Dear customer, sorry for the delay. We will check with the logistics company and update you within 48 hours. Please wait patiently. Best regards!收起' },
    { account: 'POPMALL-DE-FBM', agent: '尹玉婷', order: '301-7654321-7654321', date: '2026-07-08', reply: 'Greta 2026-07-07(拉取时间:2026-07-07,已回复)Mein Produkt ist kaputt. Ich möchte eine Rückerstattung.尹玉婷2026-07-08[发送成功]Dear Greta, we sincerely apologize for the damaged product. We have processed a full refund for you. The refund will be credited to your account within 72 hours. We have also reported this issue to our quality team to prevent it from happening again. Is there anything else we can help you with? Please do not hesitate to contact us. Kind regards!收起' },
    { account: 'POPMALL-UK-FBM', agent: '林文玉', order: '205-9999999-9999999', date: '2026-07-09', reply: 'Tom 2026-07-08(拉取时间:2026-07-08,已回复)Can you send me the tracking number?林文玉2026-07-09[发送成功]Dear customer, please provide your order number so we can check for you. Also please send us your email address: we will contact you via paypal.收起' },
    { account: 'POPMALL-US-FBM', agent: '钟桂芳', order: '112-5555555-5555555', date: '2026-07-10', reply: 'Sarah 2026-07-09(拉取时间:2026-07-09,已回复)I want to return the product for a refund. It does not match the description.钟桂芳2026-07-10[发送成功]Dear Sarah, thank you for contacting us. We understand your concern about the product not matching the description. We apologize for any inconvenience this may have caused. We would like to offer you two options: 1) A full refund if you return the product, or 2) A 30% discount and you can keep the item. Please let us know which option you prefer. We are committed to resolving this issue to your satisfaction. Best regards!收起' },
    { account: 'POPMALL-DE-FBM', agent: '尹玉婷', order: '301-3333333-3333333', date: '2026-07-11', reply: 'Klaus 2026-07-10(拉取时间:2026-07-10,已回复)Wo ist meine Bestellung?尹玉婷2026-07-11[发送成功]Dear customer, sorry. We will check. Please wait.收起' },
    { account: 'POPMALL-UK-FBM', agent: '戴海燕', order: '205-7777777-7777777', date: '2026-07-12', reply: 'Emma 2026-07-11(拉取时间:2026-07-11,已回复)The item I received is wrong, I ordered a blue one but got a red one.戴海燕2026-07-12[发送成功]Dear Emma, thank you for letting us know about the color mix-up. We sincerely apologize for this error. We have immediately arranged a replacement with the correct blue item, which will be shipped within 2 business days. You do not need to return the red one. We will send you the tracking number once it is available. We have also checked our warehouse process to prevent similar errors. Thank you for your patience and understanding. Best regards!收起' },
    { account: 'POPMALL-US-FBM', agent: '蔡佳欣', order: '112-4444444-4444444', date: '2026-07-13', reply: 'David 2026-07-12(拉取时间:2026-07-12,已回复)Refund me now or I will file an A-to-Z claim!蔡佳欣2026-07-13[发送成功]Dear customer, we understand your frustration. We have already processed a full refund for your order. Please check your original payment method within 72 hours. We apologize for the inconvenience. If you need any further assistance, please feel free to contact us. Best regards!收起' }
  ];
  showToast('已加载 ' + rawData.length + ' 条示例数据，开始质检...', 'success');
  setTimeout(runQualityCheck, 300);
}

// ============================================================
// 工具函数
// ============================================================
function getCurrentDate() {
  var d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function escHtml(s) {
  if (s === null || s === undefined) return '';
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function showToast(msg, type) {
  var toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.className = 'toast ' + (type || 'info') + ' show';
  setTimeout(function() { toast.classList.remove('show'); }, 3000);
}
function showProgress(text, detail) {
  document.getElementById('progressText').textContent = text || '处理中...';
  document.getElementById('progressDetail').textContent = detail || '';
  document.getElementById('progressBarFill').style.width = '0%';
  document.getElementById('progressOverlay').classList.add('show');
}
function updateProgress(pct, text, detail) {
  document.getElementById('progressBarFill').style.width = pct + '%';
  if (text) document.getElementById('progressText').textContent = text;
  if (detail) document.getElementById('progressDetail').textContent = detail;
}
function hideProgress() { document.getElementById('progressOverlay').classList.remove('show'); }

// ============================================================
// 数据导出/导入
// ============================================================
// ============================================================
// 【R37】每日自动备份：IndexedDB 保留最近 7 天完整快照
// ------------------------------------------------------------
// 背景：云端停用期间数据只在浏览器里，误删/写坏无法恢复；且免费版后端普遍没有自动备份。
// 做法：每天首次打开自动存一份完整快照（含回邮原文）到 IndexedDB，保留 7 天，
//       与 localStorage 缓存（单份、最新）互补——缓存防丢，快照防写坏。
//       IndexedDB 配额远大于 localStorage，不占用 5MB 缓存空间。
// ============================================================
var QC_SNAP_DB = 'qc_snapshot_db';
var QC_SNAP_STORE = 'daily';
var QC_SNAP_KEEP = 7;
var QC_SNAP_LAST_KEY = 'qc_snap_last_day_v1';

function qcSnapOpenDb() {
  return new Promise(function (resolve, reject) {
    if (!window.indexedDB) { reject(new Error('当前浏览器不支持 IndexedDB')); return; }
    var req;
    try { req = indexedDB.open(QC_SNAP_DB, 1); } catch (e) { reject(e); return; }
    req.onupgradeneeded = function (e) {
      var db = e.target.result;
      if (!db.objectStoreNames.contains(QC_SNAP_STORE)) db.createObjectStore(QC_SNAP_STORE, { keyPath: 'day' });
    };
    req.onsuccess = function (e) { resolve(e.target.result); };
    req.onerror = function (e) { reject((e.target && e.target.error) || new Error('打开备份库失败')); };
  });
}

function qcSnapToday() {
  var d = new Date();
  return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
}

// 打包当前内存数据（results 去回邮，与云端格式一致，避免体积翻倍）
function qcSnapBuildJson() {
  try {
    var slim = results.map(function (r) {
      var c = {};
      for (var k in r) { if (k !== 'reply' && k !== 'aiRaw') c[k] = r[k]; }
      return c;
    });
    return JSON.stringify({
      schemaVersion: '3.2',
      qcLogicVersion: QC_LOGIC_VERSION,
      rawData: rawData.map(function(d){ var c={}; for(var kk in d){ if(kk!=='reply') c[kk]=d[kk]; } return c; }),
      results: slim,
      orgData: ORG_DATA,
      standards: STANDARDS,
      gradeRules: GRADE_RULES,
      knowledgeBase: KNOWLEDGE_BASE,
      snapAt: Date.now()
    });
  } catch (e) { return ''; }
}

// 存当天快照；force=false 时同一天只存一次
function qcSnapSave(force) {
  var day = qcSnapToday();
  if (!force) {
    try { if (localStorage.getItem(QC_SNAP_LAST_KEY) === day) return Promise.resolve('skipped'); } catch (e) {}
  }
  if ((!results || !results.length) && (!rawData || !rawData.length)) return Promise.resolve('empty');
  var json = qcSnapBuildJson();
  if (!json) return Promise.resolve('empty');
  // 20261202perf：快照压缩同样走 Worker；13MB 同步压缩会让整个页面冻结约 5 秒
  var encPromise = (typeof LZString === 'undefined')
    ? Promise.resolve({ enc: json, plain: true })
    : qcCompressAsync(json, 'base64').then(function (e) { return { enc: e, plain: false }; })
      .catch(function () { return { enc: json, plain: true }; });
  return encPromise.then(function (p) {
  var enc = p.enc, plain = p.plain;
  return qcSnapOpenDb().then(function (db) {
    return new Promise(function (resolve, reject) {
      var tx = db.transaction(QC_SNAP_STORE, 'readwrite');
      tx.objectStore(QC_SNAP_STORE).put({
        day: day, at: Date.now(), count: (results || []).length,
        size: enc.length, plain: plain, enc: enc
      });
      tx.oncomplete = function () { try { db.close(); } catch (e) {} resolve(day); };
      tx.onerror = function (e) { try { db.close(); } catch (e2) {} reject((e.target && e.target.error) || new Error('写入失败')); };
    });
  }).then(function (d) {
    try { localStorage.setItem(QC_SNAP_LAST_KEY, d); } catch (e) {}
    try { qcSnapPrune(); } catch (e) {}
    return d;
  }).catch(function (e) { try { console.warn('[QC] 备份快照失败：' + ((e && e.message) || e)); } catch (e2) {} return 'fail'; });
  });
}

function qcSnapList() {
  return qcSnapOpenDb().then(function (db) {
    return new Promise(function (resolve, reject) {
      var out = [];
      var tx = db.transaction(QC_SNAP_STORE, 'readonly');
      var req = tx.objectStore(QC_SNAP_STORE).openCursor();
      req.onsuccess = function (e) {
        var c = e.target.result;
        if (c) {
          out.push({ day: c.value.day, at: c.value.at, count: c.value.count, size: c.value.size });
          c.continue();
        } else {
          try { db.close(); } catch (e2) {}
          out.sort(function (a, b) { return String(b.day).localeCompare(String(a.day)); });
          resolve(out);
        }
      };
      req.onerror = function () { try { db.close(); } catch (e3) {} reject(new Error('读取备份列表失败')); };
    });
  }).catch(function () { return []; });
}

function qcSnapPrune() {
  return qcSnapList().then(function (list) {
    if (!list || list.length <= QC_SNAP_KEEP) return 0;
    var drop = list.slice(QC_SNAP_KEEP);
    return qcSnapOpenDb().then(function (db) {
      return new Promise(function (resolve) {
        var tx = db.transaction(QC_SNAP_STORE, 'readwrite');
        var st = tx.objectStore(QC_SNAP_STORE);
        drop.forEach(function (x) { try { st.delete(x.day); } catch (e) {} });
        tx.oncomplete = function () { try { db.close(); } catch (e) {} resolve(drop.length); };
        tx.onerror = function () { try { db.close(); } catch (e) {} resolve(0); };
      });
    });
  }).catch(function () { return 0; });
}

function qcSnapGet(day) {
  return qcSnapOpenDb().then(function (db) {
    return new Promise(function (resolve, reject) {
      var tx = db.transaction(QC_SNAP_STORE, 'readonly');
      var req = tx.objectStore(QC_SNAP_STORE).get(day);
      req.onsuccess = function (e) { try { db.close(); } catch (e2) {} resolve(e.target.result || null); };
      req.onerror = function () { try { db.close(); } catch (e3) {} reject(new Error('读取快照失败')); };
    });
  });
}

function qcSnapDecode(rec) {
  if (!rec || !rec.enc) return null;
  var json = rec.enc;
  if (!rec.plain) {
    try { json = LZString.decompressFromBase64(rec.enc); } catch (e) { json = ''; }
  }
  if (!json) return null;
  try { return JSON.parse(json); } catch (e) { return null; }
}

// 从快照恢复：先导出当前数据保底，再覆盖内存并尝试写云端
function qcSnapRestore(day) {
  if (typeof requireAdmin === 'function' && !requireAdmin('从备份恢复')) return;
  var ok = false;
  try { ok = window.confirm('要把 ' + day + ' 的备份恢复到当前吗？\n\n· 恢复前会先自动导出一份当前数据做保底\n· 恢复后页面数据会被替换成那天的状态'); } catch (e) { ok = false; }
  if (!ok) return;
  qcSnapGet(day).then(function (rec) {
    var data = qcSnapDecode(rec);
    if (!data || !data.results || !data.rawData) throw new Error('该备份无法解析或已损坏');
    try { if (typeof exportAllData === 'function') exportAllData(); } catch (e) {}
    try { importAllData(data, 'local'); } catch (e) { throw new Error('导入失败：' + ((e && e.message) || e)); }
    try { renderDetailTable(); } catch (e) {}
    try { if (typeof qcSyncDashboard === 'function') qcSyncDashboard(); else renderDashboard(); } catch (e) {}
    try { qcSaveCacheFromPayload(cloudStatePayload()); } catch (e) {}
    try { cloudSaveState().catch(function () {}); } catch (e) {}
    try { qcSnapRender(); } catch (e) {}
    showToast('已恢复到 ' + day + ' 的备份（' + (data.results || []).length + ' 条）', 'success');
  }).catch(function (e) {
    showToast('恢复失败：' + ((e && e.message) || e), 'error');
  });
}

function qcSnapFmtSize(n) {
  if (!n) return '-';
  return (n > 1048576) ? (n / 1048576).toFixed(2) + ' MB' : Math.round(n / 1024) + ' KB';
}

function qcSnapRender() {
  var box = document.getElementById('snapBody');
  if (!box) return;
  box.innerHTML = '<div style="font-size:12px;color:var(--gray-600);line-height:1.8;margin-bottom:12px;">每天首次打开会自动存一份完整快照（含回邮原文），保留最近 ' + QC_SNAP_KEEP + ' 天。快照存在本机浏览器，用于误删或数据写坏时回滚；要防电脑故障，请另外定期点「导出数据」存文件。</div>';
  qcSnapList().then(function (list) {
    if (!list.length) {
      box.innerHTML += '<div style="padding:16px;text-align:center;color:var(--gray-500);font-size:13px;border:1px dashed var(--gray-300);border-radius:6px;">还没有任何快照，点下方「立即备份当前数据」创建第一份</div>';
      return;
    }
    var html = '<div style="display:flex;flex-direction:column;gap:8px;">';
    list.forEach(function (x) {
      html += '<div style="display:flex;align-items:center;gap:10px;padding:9px 12px;border:1px solid var(--gray-200);border-radius:6px;font-size:13px;">'
        + '<span style="font-weight:600;min-width:96px;">' + escHtml(x.day) + '</span>'
        + '<span style="color:var(--gray-600);">' + x.count + ' 条</span>'
        + '<span style="color:var(--gray-500);font-size:12px;">' + qcSnapFmtSize(x.size) + '</span>'
        + '<span style="flex:1;"></span>'
        + '<button class="btn btn-outline btn-sm" onclick="qcSnapRestore(\'' + x.day + '\')">恢复</button>'
        + '</div>';
    });
    html += '</div>';
    box.innerHTML += html;
  });
}

function qcSnapOpenPanel() {
  var m = document.getElementById('snapModal');
  if (m) m.classList.add('active');
  try { qcSnapRender(); } catch (e) {}
}

function qcSnapClose() {
  var m = document.getElementById('snapModal');
  if (m) m.classList.remove('active');
}

function qcSnapSaveNow() {
  var b = document.getElementById('snapSaveBtn');
  if (b) { b.disabled = true; b.textContent = '正在备份…'; }
  qcSnapSave(true).then(function (r) {
    if (b) { b.disabled = false; b.textContent = '立即备份当前数据'; }
    if (r === 'empty') showToast('当前没有数据可备份', 'error');
    else if (r === 'fail') showToast('备份失败，请检查浏览器存储空间', 'error');
    else { showToast('已备份 ' + (results || []).length + ' 条数据（本机快照）', 'success'); try { qcSnapRender(); } catch (e) {} }
  });
}

// 启动时自动执行：每天一次；延迟等首屏数据加载完
function qcSnapAutoDaily() {
  try {
    setTimeout(function () {
      qcSnapSave(false).then(function (r) {
        if (r && r !== 'skipped' && r !== 'empty' && r !== 'fail') {
          try { console.log('[QC] 今日快照已保存：' + r); } catch (e) {}
        }
      });
    }, 6000);
  } catch (e) {}
}
function exportAllData() {
  if (rawData.length === 0 && results.length === 0) {
    showToast('暂无数据可导出', 'error');
    return;
  }
  var exportObj = {
    version: '3.0',
    exportTime: new Date().toISOString(),
    rawData: rawData,
    results: results,
    orgData: ORG_DATA,
    standards: STANDARDS,
    gradeRules: GRADE_RULES,
    knowledgeBase: KNOWLEDGE_BASE
  };
  var jsonStr = JSON.stringify(exportObj);
  var blob = new Blob([jsonStr], { type: 'application/json' });
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  var d = new Date();
  var fname = '质检数据_' + d.getFullYear() + (d.getMonth()+1<10?'0':'') + (d.getMonth()+1) + (d.getDate()<10?'0':'') + d.getDate() + '.json';
  a.href = url;
  a.download = fname;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('已导出 ' + results.length + ' 条质检数据', 'success');
}

// 【需求4·配置保护】知识库本地权威副本：只写不改判分，网络失败时用它兜底，绝不回退内置旧版。
function qcPersistKbLocal() {
  try { if (Array.isArray(KNOWLEDGE_BASE) && KNOWLEDGE_BASE.length) localStorage.setItem('qc_kb_authoritative_v1', JSON.stringify(KNOWLEDGE_BASE)); } catch (e) {}
}
function importAllData(data, source) {
  // 【需求4】source='cloud' 表示云端权威数据；其余（本地缓存/URL快照/兜底）一律视为 local。
  // 只有云端权威数据才允许更新知识库并写入权威副本，避免旧缓存把知识库带回旧版本。
  var __fromCloud = (source === 'cloud');
  if (!data || !data.results || !data.rawData) {
    showToast('网址中的数据格式不正确', 'error');
    return;
  }
  // 永久删除墓碑：任何来源（云端 / 本地缓存 / URL 快照 / 审计恢复）的已删记录都不进入 UI
  try { data = qcFilterDeletedData(data); } catch (e) {}
  // 任意端字段归一：把中英文/别名字段的「订单金额」「FBM订单缺陷率」统一收敛并双向补齐，
  // 保证网页上传、后端工具、云端直写、审计恢复进来的数据都能在明细表 / 导出 / 详情显示。
  try { qcNormalizeAmountOdrFields(data); } catch (e) {}
  // 数据不变量自愈：无论数据来自云端/本地缓存/URL快照/工具推送，先按稳定键把 results 与 rawData
  // 重建为严格一一对应，再进入 UI。这是「反复删除重导入结果稳定」的关键：错位数据在这里被归位。
  try { qcRealignData(data); } catch (e) {}
  rawData = data.rawData;
  results = data.results.map(function(r, i) {
    r._index = i; if (r._part && r._part.v !== QC_PART_VER) delete r._part;
    // 回邮按稳定键从已对齐的 rawData 取（qcRealignData 已保证同索引同源），不再信任外部索引
    var _src = data.rawData[i];
    if (_src && typeof _src.reply === 'string') { r.reply = _src.reply; }
    // 【R20】AI 主判分：云端旧规则分在未定型前一律显示「待AI判分」，绝不残留规则分。
    // 例外：已有申诉终裁(appealAdjusted) / 参考案例保留原判（人工终裁优先于 AI）。
    // 【R23 需求1】非考核单（是否考核=否）不参与 AI 判分，保留原结果，不标「待AI判分」。
    if (typeof qcAiPrimaryEnabled === 'function' && qcAiPrimaryEnabled()
        && (typeof isAssessedResult !== 'function' || isAssessedResult(r))
        && !r.aiFinalized && !r.appealAdjusted && !isReferenceCaseResult(r) && r.grade !== '无法质检') {
      var _pd = qcAiPendingResult(r);
      // 保留身份/统计相关字段与申诉对象，仅清空分数
      _pd.account = r.account; _pd.agent = r.agent; _pd.order = r.order; _pd.date = r.date; _pd.reply = r.reply;
      _pd._index = i; _pd.bizType = r.bizType; _pd.socType = r.socType; _pd.qcWeek = r.qcWeek;
      _pd.batchId = r.batchId; _pd.processCheck = r.processCheck; _pd.refundReg = r.refundReg;
      _pd.issueFeedback = r.issueFeedback; _pd.replenishment = r.replenishment; _pd.orderAmount = r.orderAmount;
      _pd.fbmDefectRate = r.fbmDefectRate; _pd.appeal = r.appeal; _pd.recordKey = r.recordKey;
      _pd.returnInfo = r.returnInfo; _pd.azInfo = r.azInfo; _pd.negReview = r.negReview; _pd.custEmotion = r.custEmotion;
      _pd.claimStatus = r.claimStatus; _pd.odrImpact = r.odrImpact; _pd.claimDate = r.claimDate;
      _pd.buyerIssue = r.buyerIssue; _pd.buyerNote = r.buyerNote; _pd.reviewTime = r.reviewTime;
      _pd.reviewContent = r.reviewContent; _pd.reviewRating = r.reviewRating; _pd.appealContent = r.appealContent;
      r = _pd;
    }
    return normalizeResultAppeal(r);
  });
  // 【需求4·配置保护】orgData 必须是非空数组才覆盖，空数组/空对象一律忽略，防止组织架构被清空。
  if (Array.isArray(data.orgData) && data.orgData.length) { ORG_DATA = data.orgData; normalizeOrgData(); saveOrg(); }
  try { if (typeof qcEnsureOrgAccounts === 'function') qcEnsureOrgAccounts(true); } catch (e) {}
  // 2026-11-21：配置字段只接受「非空数组」覆盖。反复清空/写回时这些字段可能被写成 []，
  // 若照单全收会把内置质检标准/等级规则/知识库清空 → determineGrade 遍历空规则恒返回「不达标」，
  // 这就是「重导入后大量单据错误不达标、每次结果不同」的根因之一。空数组一律忽略，保留当前有效配置。
  if (data.standards && data.standards.length) { STANDARDS = data.standards; }
  if (data.gradeRules && data.gradeRules.length) { GRADE_RULES = data.gradeRules; }
  // 【2026-11-23 周度统计】随主数据并线：按 id 合并统计记录，改过日期的以 editedAt 新者为准
  // 【20261124e】先并线删除墓碑（weeklyDeleted），再合并统计记录
  try { qcWsMergeDeleted(data.weeklyDeleted); qcMergeWeeklyStats(data.weeklyStats); qcApplyEditedBatchDates(results, rawData); } catch (e) {}
  try { qcMergeKbFolders(data.kbFolders); qcMergeKbVersions(data.kbVersions); } catch (e) {}
  // 【20261125b·知识库并集合并】旧逻辑用「最大时间戳 + 条数」判断谁新，删除没有时间戳 → 删掉的被云端旧副本顶回来；
  // 条数多的一方还会把「刚新增、还没写进云端」的条目冲掉。现在改为：墓碑 + 逐条时间戳并集，只增不丢。
  if (data.knowledgeBase && data.knowledgeBase.length) {
    try {
      qcKbMergeDeleted(data.kbDeleted);
      var __baseKb = qcKbLocalAuthoritative();
      if (!__baseKb) __baseKb = __fromCloud ? [] : KNOWLEDGE_BASE;
      var __mergedKb = qcKbMergeLists(__baseKb, data.knowledgeBase);
      // 本机权威副本/当轮会话里更新的条目必须保留（例如刚新增的敏感词、AZ SOP）
      if (Array.isArray(KNOWLEDGE_BASE) && KNOWLEDGE_BASE.length) __mergedKb = qcKbMergeLists(__mergedKb, KNOWLEDGE_BASE);
      var __beforeIds = {}, __i0;
      for (__i0 = 0; __i0 < KNOWLEDGE_BASE.length; __i0++) __beforeIds[KNOWLEDGE_BASE[__i0].id] = true;
      var __localOnly = 0;
      for (__i0 = 0; __i0 < __mergedKb.length; __i0++) if (!__beforeIds[__mergedKb[__i0].id]) __localOnly++;
      KNOWLEDGE_BASE = __mergedKb;
      try { if (typeof qcPersistKbLocal === 'function') qcPersistKbLocal(); } catch (e) {}
      // 云端缺了本机独有的知识 → 立刻补写云端，避免下次又被旧副本覆盖
      var __cloudIds = {}, __ci;
      for (__ci = 0; __ci < data.knowledgeBase.length; __ci++) if (data.knowledgeBase[__ci]) __cloudIds[data.knowledgeBase[__ci].id] = true;
      var __needPush = __localOnly > 0;
      for (__ci = 0; __ci < KNOWLEDGE_BASE.length && !__needPush; __ci++) if (!__cloudIds[KNOWLEDGE_BASE[__ci].id]) __needPush = true;
      if (__needPush) setTimeout(function() { try { qcKbCloudSave(); } catch (e) {} }, 800);
    } catch (e) {}
  } else if (!__fromCloud) {
    try {
      var _kbLocal = localStorage.getItem(QC_KB_AUTH_KEY);
      if (_kbLocal) { var _kbObj = JSON.parse(_kbLocal); if (Array.isArray(_kbObj) && _kbObj.length) KNOWLEDGE_BASE = qcKbMergeLists(_kbObj, KNOWLEDGE_BASE); }
    } catch (e) {}
  }
  var kbBackfilled = ensureKnowledgeRequirements();
  scheduleSensitiveWordsRefresh();
  document.getElementById('detailEmpty').style.display = 'none';
  document.getElementById('detailContent').style.display = 'block';
  document.getElementById('dashboardEmpty').style.display = 'none';
  document.getElementById('dashboardContent').style.display = 'block';
  document.getElementById('dataInfo').style.display = 'block';
  document.getElementById('dataCount').textContent = qcAssessedCount();
  document.getElementById('detailBadge').textContent = results.length;
  populateFilters();
  renderDetailTable();
  renderDashboard();
  renderOrg();
  // 「质检逻辑」板块的数字与当前明细 / 标准 / 知识库联动：重跑完成后同步刷新（若已渲染过）
  if (document.getElementById('qcLogicScoreTableWrap')) renderQcLogic();
  renderStandard();
  try { qcAiProviderInit(); } catch (e) {}
  try { qcOfflineBanner(); } catch (e) {}
  renderKnowledgeBase();
  if (kbBackfilled > 0 && rawData.length > 0) { showToast('已为 ' + kbBackfilled + ' 条知识自动补全判分依据，正在重跑质检', 'info'); runQualityCheck(); return; }
  // 质检引擎/质检标准升级迁移：云端明细由旧版判分逻辑或旧标准生成时，自动重跑全部质检（申诉记录保留），
  // 使「质检标准」里保存的修改在「质检明细」中直接生效
  var _fpNow = standardsFingerprint();
  var _fpCloud = data.standardsFingerprint || '';
  var _staleReason = (data.qcLogicVersion !== QC_LOGIC_VERSION) ? '质检判分逻辑已升级' : (_fpCloud !== _fpNow ? '质检标准已更新' : '');
  // 2026-11-21g 兜底（修复条数跳变的根因）：只要 results 没有覆盖全部 rawData，就必须补算。
  // 旧版只判 results.length===0，覆盖不到「第二批 qc-tool 追加后 rawData=1002/results=194」这种中间态：
  // 此时 qcRealignData 因存在 pending 键保留原样 → results 停在 194，条数显示为 194，
  // 而刷新又被本地缓存（1002 条完整版）覆盖回 1002 → 这就是「1002↔190 来回跳」的直接原因。
  // 现在按「稳定键集合差集」判断：rawData 中存在任何一个没有质检结果的键，都立即补算。
  var _missingKeys = 0;
  try {
    var _haveKeys = {};
    for (var _hi = 0; _hi < results.length; _hi++) { var _hk = getStableRecordKey(results[_hi] || {}); if (_hk) _haveKeys[_hk] = true; }
    for (var _rj = 0; _rj < rawData.length; _rj++) { var _rk = getStableRecordKey(rawData[_rj] || {}); if (_rk && !_haveKeys[_rk]) _missingKeys++; }
  } catch (e) { _missingKeys = (rawData.length > results.length) ? (rawData.length - results.length) : 0; }
  var _resultsMissing = (rawData.length > 0 && (results.length === 0 || _missingKeys > 0));
  if (_resultsMissing) _staleReason = '质检结果未覆盖全部数据，正在补齐';
  if (rawData.length > 0 && _staleReason && !window._qcLogicMigrating) {
    window._qcLogicMigrating = true;
    // 2026-11-21g：仅「结果缺失」而版本/指纹都没变时，开启保旧模式——
    // 已有质检结果的记录（含分数/申诉）按稳定键原样保留，只给缺失的键补算，避免已有 194 条被重新打分。
    // 若是逻辑/标准升级导致全量重算，则不加保旧标志，全部按最新标准重算。
    var _onlyMissing = _resultsMissing && (data.qcLogicVersion === QC_LOGIC_VERSION) && (_fpCloud === _fpNow);
    if (_onlyMissing && results.length > 0) {
      QC_APPEND_PRESERVE = true;
      QC_APPEND_OLD_COUNT = rawData.length;
    }
    showToast(_staleReason + (_onlyMissing ? '（保留已有结果，只补缺失部分）...' : '，正在按最新标准重新质检全部明细...'), 'info');
    setTimeout(runQualityCheck, 400);
  }
  // 数据整体替换后必须立即重算申诉角标：否则"云端已连接·数据为最新"短路分支不刷新 UI 时，
  // 顶栏三色角标会停留在旧数据的数字（例如一直显示"待审核 1"）。放在函数末尾确保任何加载来源
  // （云端首次同步 / 本地缓存 / URL 快照）注入新数据后角标都与 results 保持一致。
  try { if (typeof qcRefreshAppealBadges === 'function') qcRefreshAppealBadges(); } catch (e) {}
}

// ============================================================
// 自动网址数据保存（数据压缩编码到URL）
// ============================================================
function clearDataFromUrl() {
  try {
    window.history.replaceState(null, '', window.location.origin + window.location.pathname);
    var status = document.getElementById('urlDataStatus');
    if (status) status.style.display = 'none';
  } catch(e) {}
}

// 【20261202j】URL 快照压缩从主线程挪到 Worker：实测 12.9MB 序列化+LZ压缩要 5.7 秒，
// 每次申诉/审核/导入后同步跑会卡住界面。改为异步——操作立即返回，压缩完成后再 replaceState。
// 云端 main 表才是主存储，URL 里的 #d= 只是分享快照；失败/超长都不影响数据正确性。
var QC_URL_SAVE_SEQ = 0;
function saveDataToUrl() {
  if (!HAS_LZ || results.length === 0) return;
  var mySeq = ++QC_URL_SAVE_SEQ;
  // 用微任务让出主线程：先让本轮点击/渲染完成，再开始序列化
  Promise.resolve().then(function () {
    if (mySeq !== QC_URL_SAVE_SEQ) return; // 已有更新的快照请求，跳过旧的
    var json;
    try {
      var data = {
        v: '3',
        t: new Date().toISOString(),
        rawData: rawData,
        results: results,
        orgData: ORG_DATA,
        standards: STANDARDS,
        gradeRules: GRADE_RULES,
        knowledgeBase: KNOWLEDGE_BASE
      };
      json = JSON.stringify(data);
    } catch (e) { return; }
    if (mySeq !== QC_URL_SAVE_SEQ) return;
    var doCompress = (typeof qcCompressAsync === 'function')
      ? qcCompressAsync(json, 'uri')
      : Promise.resolve(LZString.compressToEncodedURIComponent(json));
    return doCompress.then(function (compressed) {
      if (mySeq !== QC_URL_SAVE_SEQ) return; // 只让最后一次快照落地
      // 【20261202j】不再限制 URL 长度：实测 replaceState 塞 2.4MB 字符串本身 0ms，
      // 真正耗时的是压缩（已移入 Worker）。保留完整快照，分享链接行为与旧版一致。
      try {
        var newUrl = window.location.origin + window.location.pathname + '#d=' + compressed;
        window.history.replaceState(null, '', newUrl);
        var status = document.getElementById('urlDataStatus');
        if (status) status.style.display = 'block';
      } catch (e) {}
    });
  }).catch(function () {});
}

function loadFromUrlHash() {
  var hash = window.location.hash;
  if (!hash || hash.indexOf('#d=') !== 0) return;
  if (!HAS_LZ) {
    showToast('数据压缩库未加载，请刷新页面重试', 'error');
    return;
  }
  try {
    var compressed = hash.substring(3);
    var jsonStr = LZString.decompressFromEncodedURIComponent(compressed);
    if (!jsonStr) {
      showToast('网址中的数据已损坏', 'error');
      return;
    }
    var data = JSON.parse(jsonStr);
    if (data && data.results && data.rawData) {
      importAllData(data, 'local');
      var status = document.getElementById('urlDataStatus');
      if (status) { status.style.display = 'block'; status.textContent = '数据已从网址加载'; }
      showToast('已自动加载网址中的 ' + data.results.length + ' 条质检数据', 'success');
    } else {
      showToast('网址中的数据格式不正确', 'error');
    }
  } catch(err) {
    showToast('加载网址数据失败：' + err.message, 'error');
  }
}

// ============================================================
// 初始化
// ============================================================
document.addEventListener('DOMContentLoaded', function() {
  // 【20261122c·修复看板归零】先用本地缓存秒开渲染，看板立刻有真实数据（不再是 0）；
  // 随后单例拉云端：hash 相同不重绘（无跳动），不同才更新为最新。二者共用一次 main 下载。
  try { qcCleanupLegacyStorage(); } catch (e) {} // 【20261122e】清理旧版遗留键，释放 localStorage 空间
  try { qcKbLoadDeleted(); } catch (e) {}       // 【20261125b】先恢复删除墓碑，避免旧副本把删掉的知识带回来
  try { qcLoadCacheFast(); } catch (e) {}
  try { setTimeout(function(){ qcFetchLatestAndRefresh(false); }, 60); } catch (e) {}
  // 【20261125b】知识库独立小行：与主数据解耦，知识改动不再依赖 4MB 整包写入
  try { setTimeout(function(){ qcKbCloudLoad(); }, 1200); } catch (e) {}
  try { qcAuthBoot(); } catch (e) { console.warn('auth boot failed', e); }
  try { qcSnapAutoDaily(); } catch (e) {}
  document.getElementById('detailModal').addEventListener('click', function(e) { if (e.target === this) closeModal(); });
  document.getElementById('recordModal').addEventListener('click', function(e) { if (e.target === this) closeRecordModal(); });
  document.getElementById('uploadModal').addEventListener('click', function(e) { if (e.target === this) closeUploadModal(); });
  document.getElementById('addGroupModal').addEventListener('click', function(e) { if (e.target === this) closeAddGroupModal(); });
  document.getElementById('knowledgeModal').addEventListener('click', function(e) { if (e.target === this) closeKnowledgeModal(); });
  renderStandard();
  renderKnowledgeBase();
  renderOrg();
  initAdminMode();
  // 网址#d=快照降级为"云端兜底"：仅当云端在4秒内没连上时才加载，避免旧快照覆盖云端最新数据
  try { setTimeout(function(){ try { if (!QC_BOOTSTRAP_SYNCED) loadFromUrlHash(); } catch (e) {} }, 4000); } catch (e) {}
  if (window.CloudBaseSDK) initCloudBase();
});


// ===== 回邮数据气泡排版 v3（20261118）：按发送者名界限分段、完整保留正文 =====
function qcFmtTime(s) { return String(s || '').replace(/^(\d{4}-\d{2}-\d{2})\s*(\d{2}:\d{2}:\d{2})$/, '$1 $2'); }
var QC_RC_SENDER_EXTRA = ['robot', '机器人', '自动回复'];
// 只清理界面工具条噪声，正文一律保留（含换行）
function qcRcStripNoise(s) {
  var t = String(s == null ? '' : s).replace(/\r\n?/g, '\n');
  t = t.replace(/(?:中英|英中|中文|英文|中|英)?(?:复制|收起)/g, ' ');
  t = t.replace(/(?:标签归类设置跟进标签|跟进标签请选择标签归类|客诉标签请选择模板|上传附件发送发票草稿)/g, ' ');
  t = t.replace(/(?:标签归类|跟进标签|客诉标签|请选择模板|请选择|发送发票|上传附件|草稿|设置)/g, ' ');
  t = t.replace(/[ \t\u00a0]+/g, ' ');
  t = t.replace(/\n{3,}/g, '\n\n');
  var prev;
  do {
    prev = t;
    t = t.replace(/\s*(?:[中英]|复制|收起|设置|请选择(?:模板)?|草稿)\s*$/, function (m0) {
      if (/^[中英]$/.test(m0)) return m0;
      return '';
    });
  } while (t !== prev);
  // 工具条去掉后残留的分隔符（如“共配。 /”）
  t = t.replace(/(?<=[\u3400-\u9fff。！？，、；：.!?])[\s\u00a0]*[\/|]+[\s\u00a0]*$/, '');
  return t.replace(/^[\s\u00a0]+/, '').replace(/[ \t\u00a0]+$/, '');
}
function qcRcLooksLikeName(s) {
  if (!s) return false;
  if (/[。！？，、；：.!?,;:()（）【】\[\]"'“”‘’]/.test(s)) return false;
  if (/[\u3400-\u9fff]/.test(s)) return s.length <= 8;
  return s.length <= 30;
}
// 去掉名字前的邮件落款/客套词（Best regards / Mit freundlichen Grüßen / 此致 等）
function qcRcTrimSignoff(s) {
  var t = String(s || '').replace(/^[\s,.:;!\-—]+/, '');
  var re = /^(?:best|kind|warm|many|very|thanks|thank\s+you|regards|sincerely|cheers|greetings|mit\s+freundlichen\s+gr(?:\u00fc|u)(?:\u00df|ss)en|freundliche\s+gr(?:\u00fc|u)(?:\u00df|ss)e|viele\s+gr(?:\u00fc|u)(?:\u00df|ss)e|beste\s+gr(?:\u00fc|u)(?:\u00df|ss)e|liebe\s+gr(?:\u00fc|u)(?:\u00df|ss)e|cordialement|bien\s+[\u00e0a]\s+vous|saludos|atentamente|un\s+saludo|groeten|met\s+vriendelijke\s+groet|med\s+venlig\s+hilsen|pozdrawiam|saluti|obrigado|atenciosamente|\u6b64\u81f4|\u656c\u793c|\u795d\u597d|\u8c22\u8c22|\u611f\u8c22)[\s,.:;!\-—]*/i;
  for (var i = 0; i < 4 && re.test(t); i++) t = t.replace(re, '');
  return t.replace(/^[\s,.:;!\-—]+/, '').trim();
}
// 从“时间戳之前的一段文本”里截出发送者名（名字一定是这段的后缀）
function qcRcNameOf(src, from, to, names) {
  var end = to;
  while (end > from && /[\s\u00a0]/.test(src.charAt(end - 1))) end--;
  var seg = src.slice(from, end);
  if (!seg) return { name: '', start: end };
  var cut = 0, re = /(?:收起|复制|中英|英中|设置|请选择模板|请选择|标签归类|跟进标签|客诉标签|草稿)/g, m;
  while ((m = re.exec(seg)) !== null) cut = m.index + m[0].length;
  var lastP = -1;
  for (var i = cut; i < seg.length; i++) {
    if (/[。！？，、；：.!?,;:]/.test(seg.charAt(i))) lastP = i;
  }
  var cand = seg.slice(Math.max(cut, lastP + 1)).replace(/^[\s\u00a0:：\-—/]+/, '');
  if (!cand) return { name: '', start: end };
  // 名字后面常挂一个未读数字（如“刘琳1”“陈静2”），匹配名字时忽略它
  var candNoDigit = cand.replace(/\d+$/, '');
  var digitLen = cand.length - candNoDigit.length;
  // 已知发送者名（客服/robot/客户）作为界限，取最长后缀匹配
  var best = '';
  for (var k = 0; k < names.length; k++) {
    var nm = String(names[k] == null ? '' : names[k]).trim();
    if (!nm || nm.length > 30 || candNoDigit.length < nm.length) continue;
    if (candNoDigit.slice(candNoDigit.length - nm.length).toLowerCase() === nm.toLowerCase() && nm.length > best.length) best = nm;
  }
  if (best) return { name: best, start: end - best.length - digitLen };
  // 尾部拉丁词串（Laura Montagner / JavierMuñiz / robot）；容忍前面粘着一个工具条残留汉字
  var lm = candNoDigit.match(/[\p{L}\p{M}][\p{L}\p{M}.'\u00b7\-]*(?:\s+[\p{L}\p{M}][\p{L}\p{M}.'\u00b7\-]*){0,4}$/u);
  if (lm && lm[0]) {
    var latin = qcRcTrimSignoff(lm[0].replace(/^[\u3400-\u9fff]+/, '').trim());
    if (latin && latin.length <= 30 && !/[\u3400-\u9fff]/.test(latin)) return { name: latin, start: end - latin.length - digitLen };
  }
  // 纯中文名（≤8 字，允许尾部未读数字；去掉"谢谢/此致"等落款前缀）
  var cm = candNoDigit.match(/[\u3400-\u9fff]{2,8}$/);
  if (cm) {
    var cn = qcRcTrimSignoff(cm[0]);
    if (cn.length >= 2) return { name: cn, start: end - cn.length - digitLen };
  }
  // 兜底：认不出名字就不猜，整段留给正文（正文一个字都不丢）
  return { name: '', start: end };
}
function parseReplyChat(text, names) {
  var src = String(text == null ? '' : text).replace(/\r/g, '');
  names = (names || []).filter(Boolean);
  if (!src || src === '无联客记录') return [];
  var re = /(\d{4}-\d{2}-\d{2})\s*(\d{2}:\d{2}:\d{2})\s*([(（][^)）]*拉取时间[^)）]*[)）]|\[(?:发送成功|发送失败|已撤回)\])/g;
  var marks = [], mm;
  while ((mm = re.exec(src)) !== null) {
    var tail = mm[3], isCust = tail.indexOf('拉取时间') >= 0;
    var sm = tail.match(/(未回复|已回复|发送成功|发送失败|已撤回)/);
    var pm = tail.match(/拉取时间[:：]\s*(\d{4}-\d{2}-\d{2})\s*(\d{2}:\d{2}:\d{2})/);
    marks.push({
      timeStart: mm.index, markEnd: mm.index + mm[0].length,
      role: isCust ? 'customer' : 'agent',
      status: sm ? sm[1] : '',
      pullTime: pm ? pm[1] + ' ' + pm[2] : '',
      time: mm[1] + ' ' + mm[2]
    });
  }
  if (!marks.length) return [];
  var out = [];
  for (var i = 0; i < marks.length; i++) {
    var mk = marks[i];
    var from = i > 0 ? marks[i - 1].markEnd : 0;
    var ni = qcRcNameOf(src, from, mk.timeStart, names);
    var nextStart = (i + 1 < marks.length) ? qcRcNameOf(src, mk.markEnd, marks[i + 1].timeStart, names).start : src.length;
    if (nextStart < mk.markEnd) nextStart = mk.markEnd;
    var body = qcRcStripNoise(src.slice(mk.markEnd, nextStart));
    var name = String(ni.name || '').trim();
    if (!name && !body) continue;
    out.push({ role: mk.role, name: name, sendTime: mk.time, pullTime: mk.pullTime, status: mk.status, body: body });
  }
  var ded = [];
  for (var j = 0; j < out.length; j++) {
    var p = ded[ded.length - 1];
    if (p && p.role === out[j].role && p.sendTime === out[j].sendTime && p.body === out[j].body && p.status === out[j].status) continue;
    ded.push(out[j]);
  }
  return ded;
}
// 两遍解析：第一遍收集客户名，第二遍用完整名库做界限
function parseReplyChatFull(text, agentNames) {
  var names = (agentNames || []).concat(QC_RC_SENDER_EXTRA);
  var arr = parseReplyChat(text, names);
  var extra = [];
  for (var i = 0; i < arr.length; i++) {
    var n = arr[i].name;
    if (n && n.length <= 30 && qcRcLooksLikeName(n) && names.indexOf(n) < 0 && extra.indexOf(n) < 0) extra.push(n);
  }
  if (extra.length) arr = parseReplyChat(text, names.concat(extra));
  return arr;
}
function qcEsc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
// 一条消息正文：外文段与中文段分行，保留原有换行
function qcRcBodyHtml(body) {
  var lines = String(body || '').replace(/\r/g, '').split('\n');
  var html = '';
  for (var i = 0; i < lines.length; i++) {
    var ln = lines[i].replace(/^[ \t\u00a0]+|[ \t\u00a0]+$/g, '');
    if (!ln) continue;
    var m = ln.match(/[\u3400-\u9fff]/);
    if (!m || m.index === 0) { html += '<div class="rc-line rc-cn">' + qcEsc(ln) + '</div>'; continue; }
    var fo = ln.slice(0, m.index).trim(), cn = ln.slice(m.index).trim();
    if (fo) html += '<div class="rc-line">' + qcEsc(fo) + '</div>';
    if (cn) html += '<div class="rc-line rc-cn">' + qcEsc(cn) + '</div>';
  }
  return html;
}
function rcBubbleHtml(x, focus) {  var isCust = x.role === 'customer';
  var name = x.name || (isCust ? '客户' : '客服');
  var isBot = /^(robot|bot|机器人|自动回复|智能回复)$/i.test(String(name || '').trim());
  // 【R30】只高亮定位到的那一封：不达标/平台禁忌=红，优秀=黄
  var hl = '';
  if (focus && focus.body) {
    var _roleOk = !focus.role || (focus.role === '客户来信' ? isCust : !isCust);
    if (_roleOk && qcReplyMsgMatch(x.body, focus.body)) hl = focus.kind === 'good' ? ' rc-hl-good' : ' rc-hl-bad';
  }
  var hlTag = hl ? '<span class="rc-hl-tag ' + (focus.kind === 'good' ? 'rc-hl-tag-good' : 'rc-hl-tag-bad') + '">' + (focus.kind === 'good' ? '🟡 优秀依据邮件' : '🔴 问题邮件') + '</span>' : '';
  var statusHtml = '';
  if (x.status === '未回复') statusHtml = '<span class="rc-status rc-unreplied">未回复</span>';
  else if (x.status === '已回复') statusHtml = '<span class="rc-status rc-replied">已回复</span>';
  else if (x.status) statusHtml = '<span class="rc-status rc-sent">[' + qcEsc(x.status) + ']</span>';
  var metaTail = x.pullTime
    ? '（拉取时间：' + qcEsc(x.pullTime) + (statusHtml ? '，' + statusHtml : '') + '）'
    : (statusHtml ? ' ' + statusHtml : '');
  return '<div class="rc-msg ' + (isCust ? 'rc-cust' : 'rc-agent') + (isBot ? ' rc-bot' : '') + hl + '">'
    + '<div class="rc-meta"><span class="rc-name">' + qcEsc(name) + '</span>' + hlTag + (isBot ? '<span style="margin-left:6px;font-size:11px;color:#0f766e;background:#f0fdfa;border:1px solid #99f6e4;border-radius:4px;padding:1px 5px;">机器人自动回复 · 参与质检</span>' : '') + ' <span class="rc-time">' + qcEsc(x.sendTime) + '</span>' + metaTail + '</div>'
    + '<div class="rc-bubble">' + qcRcBodyHtml(x.body) + '</div></div>';
}
// 【20261127】robot 消息：正常展示并正常参与质检；旧版“不参与质检”规则已取消。
function qcRcIsRobotMsg(x) {
  return !!(x && x.role !== 'customer' && /^(robot|bot|机器人|自动回复|智能回复)$/i.test(String(x.name || '').trim()));
}
function renderReplyChatHtml(text, boxId, agentNames, focus) {
  boxId = boxId || 'replyChat';
  var arr = parseReplyChatFull(text, agentNames);
  if (!arr.length) return '<div class="detail-msg-box">' + qcEsc(text || '') + '</div>';
  // 【20261127】机器人邮件正常展示并标注「参与质检」；判定层已纳入。
  var bar = '';
  if (focus) {
    bar = '<div class="rc-focus-bar ' + (focus.kind === 'good' ? 'rc-focus-good' : 'rc-focus-bad') + '">'
      + (focus.kind === 'good' ? '🟡 重点优秀依据邮件（判定已综合整个回邮过程）：' : '🔴 重点问题邮件（判定已综合整个回邮过程）：')
      + qcEsc(focus.refText || '')
      + (focus.sentence ? '　「' + qcEsc(String(focus.sentence).substring(0, 120)) + '」' : '') + '</div>';
  }
  return '<div class="rc-wrap" id="' + boxId + '">' + bar + '<div class="rc-all">' + arr.map(function(x) { return rcBubbleHtml(x, focus); }).join('') + '</div></div>';
}

function rcToggle(id) { var el = document.getElementById(id); if (!el) return; el.style.display = (el.style.display === 'none' || !el.style.display) ? 'block' : 'none'; }

// ============================================================
// 账号登录 · 人员权限（2026-11-18）
//   账号名 = 客服组织架构里的中文姓名；初始密码 123，首次登录强制改密
//   角色：管理员 admin / 组长 leader（组织架构里被设为组长的人自动获得）/ 客服 member
//   说明：本页是纯静态站，登录校验在前端完成，用于「分权展示 + 防误操作」；
//         密码按需求明文保存，只有管理员能在「人员管理」里查看与重置。
// ============================================================
var USERS = [];
var AUTH = null;
var USERS_KEY = 'qc_users_v1';
var SESSION_KEY = 'qc_session_v1';
var INIT_PWD = '123';
var SESSION_DAYS = 7;
var PWD_FORCED = false;
var QC_PERMS = {
  admin: ['user.manage', 'standard.edit', 'logic.view', 'knowledge.edit', 'case.edit', 'org.edit', 'data.upload', 'appeal.review'],
  leader: ['case.edit', 'appeal.review'],
  member: []
};

function qcTrim(v) { return String(v == null ? '' : v).trim(); }
function qcLeaderGroup(name) {
  var n = qcTrim(name);
  if (!n) return '';
  normalizeOrgData();
  for (var i = 0; i < ORG_DATA.length; i++) {
    if (ORG_DATA[i] && ORG_DATA[i].leader === n) return ORG_DATA[i].group;
  }
  return '';
}
function qcAgentGroup(name) {
  var n = qcTrim(name);
  var map = getAgentGroupMap();
  return map[n] || '';
}
function qcRoleOfUser(u) {
  if (!u) return '';
  if (u.role === 'admin') return 'admin';
  return qcLeaderGroup(u.name) ? 'leader' : 'member';
}
function qcRoleLabel(u) {
  var r = qcRoleOfUser(u);
  if (r === 'admin') return '管理员';
  var g = qcLeaderGroup(u.name);
  if (g) return '组长（' + g + '）';
  return '客服';
}
// 【R31】重判标识分级展示：
//   full  —— 管理员 / 组长：完整看到「🆕本次」「🆕重判」、判分批次、重判前→本次分数对比；
//   badge —— 客服：只看到「已重判」这一事实标记，看不到重判前的等级/分数（避免前后分数对比外泄）；
//   none  —— 未登录：保持原样全展示（兼容旧模式/公共看板）。
function qcRebatchLevel() {
  try {
    if (typeof AUTH === 'undefined' || !AUTH) return 'none';
    if (AUTH.role === 'admin' || AUTH.role === 'leader') return 'full';
    return 'badge';
  } catch (e) { return 'none'; }
}
function qcCanSeeRebatch() { return qcRebatchLevel() !== 'badge'; }
// 【R31】明细表等级列的重判角标：
//   full/none → 「🆕本次」/「🆕重判」，title 带「重判前→本次」完整对比；
//   badge     → 只有「已重判」，不带任何旧等级/旧分数（客服只看到最新结果）。
function qcRebatchBadgeHtml(r) {
  if (!r || !r.aiFinalized) return '';
  var lv = qcRebatchLevel();
  if (lv === 'badge') {
    if (!r.aiPrev) return '';
    return '<span class="ai-batch-tag" style="display:inline-block;margin-left:4px;padding:1px 5px;border-radius:4px;background:#f1f5f9;color:#475569;font-size:10px;white-space:nowrap;" title="该单已被重新判定，此处显示的是最新结果">已重判</span>';
  }
  if (!qcAiIsRecentBatch(r.aiBatch)) return '';
  return '<span class="ai-batch-tag" style="display:inline-block;margin-left:4px;padding:1px 5px;border-radius:4px;background:#fee2e2;color:#b91c1c;font-size:10px;white-space:nowrap;" title="' + escHtml(qcAiPrevSummary(r)) + '">' + (r.aiPrev ? '🆕重判' : '🆕本次') + '</span>';
}
function qcCan(perm) {
  if (!AUTH) return false;
  var list = QC_PERMS[AUTH.role] || [];
  return list.indexOf(perm) >= 0;
}
// 质检案例库：组长 + 管理员可编辑；质检知识：仅管理员
function qcRequireCaseEdit(label) {
  if (qcCan('case.edit')) return true;
  showToast('「' + (label || '质检案例库') + '」只有组长和管理员可以修改，当前账号只能查看', 'error');
  return false;
}
function qcRequireKnowledgeEdit(type) {
  if (type === 'knowledge') {
    if (qcCan('knowledge.edit')) return true;
    showToast('「质检知识」只有管理员可以修改，当前账号只能查看', 'error');
    return false;
  }
  return qcRequireCaseEdit('质检案例库');
}
// 这一单能不能复核（不弹提示，供界面用）
function qcCanReviewResult(result) {
  var grp = getAgentGroupMap()[result && result.agent] || '';
  if (AUTH) {
    if (AUTH.role === 'admin') return true;
    if (AUTH.role !== 'leader') return false;
    var mine = AUTH.group || qcLeaderGroup(AUTH.name) || '';
    if (!mine) return false;
    if (!grp) return false;   // 不在组织架构里的客服：只有管理员可复核
    return mine === grp;
  }
  var rv = qcGetReviewer();
  if (!rv) return false;
  return !!grp && rv.group === grp;
}

// ---------- 用户表 ----------
function qcNormalizeUsers(list) {
  var out = [], seen = {};
  list = Array.isArray(list) ? list : [];
  for (var i = 0; i < list.length; i++) {
    var u = list[i] || {};
    var name = qcTrim(u.name);
    if (!name || seen[name]) continue;
    seen[name] = 1;
    out.push({
      name: name,
      role: u.role === 'admin' ? 'admin' : 'member',
      pwd: String(u.pwd == null ? INIT_PWD : u.pwd),
      mustChangePwd: u.mustChangePwd === undefined ? false : !!u.mustChangePwd,
      pwdTs: Number(u.pwdTs) || 0,   // 密码最后变更时间戳：改密/重置时写入，用于跨设备合并取最新
      createdAt: u.createdAt || '',
      updatedAt: u.updatedAt || ''
    });
  }
  return out;
}
function qcDefaultUserList() {
  var list = [{ name: '管理员', role: 'admin', pwd: INIT_PWD, mustChangePwd: true, createdAt: new Date().toISOString() }];
  var seen = { '管理员': 1 };
  normalizeOrgData();
  for (var i = 0; i < ORG_DATA.length; i++) {
    var agents = ORG_DATA[i].agents || [];
    for (var j = 0; j < agents.length; j++) {
      var n = qcTrim(agents[j]);
      if (!n || seen[n]) continue;
      seen[n] = 1;
      list.push({ name: n, role: 'member', pwd: INIT_PWD, mustChangePwd: true, createdAt: new Date().toISOString() });
    }
  }
  return list;
}
// 组织架构里出现的姓名（含组长、带编号的姓名）都视为可登录人员
function qcOrgNameSet() {
  var set = {};
  try { normalizeOrgData(); } catch (e) {}
  for (var i = 0; i < ORG_DATA.length; i++) {
    var g = ORG_DATA[i]; if (!g) continue;
    var ld = qcTrim(g.leader); if (ld) set[ld] = 1;
    var ag = g.agents || [];
    for (var j = 0; j < ag.length; j++) { var n = qcTrim(ag[j]); if (n) set[n] = 1; }
  }
  return set;
}
// 只补齐缺失账号（初始密码 123），绝不覆盖已有账号的密码/角色；返回新增姓名
function qcEnsureOrgAccounts(save) {
  var set = qcOrgNameSet(), added = [], n;
  for (n in set) if (Object.prototype.hasOwnProperty.call(set, n) && !qcFindUser(n)) {
    USERS.push({ name: n, role: 'member', pwd: INIT_PWD, mustChangePwd: true, createdAt: new Date().toISOString() });
    added.push(n);
  }
  if (added.length) {
    USERS = qcNormalizeUsers(USERS);
    qcCacheUsers();
    if (save) qcSaveUsers();
  }
  qcUpdateLoginCount();
  return added;
}
function qcUpdateLoginCount() {
  var el = document.getElementById('loginUserCount');
  if (el) el.textContent = '共 ' + USERS.length + ' 个账号';
}
function qcCacheUsers() { try { localStorage.setItem(USERS_KEY, JSON.stringify(USERS)); } catch (e) {} }
function qcReadCachedUsers() {
  try { var s = localStorage.getItem(USERS_KEY); if (s) { var a = JSON.parse(s); if (Array.isArray(a) && a.length) return a; } } catch (e) {}
  return null;
}
function qcFindUser(name) {
  var n = qcTrim(name);
  if (!n) return null;
  for (var i = 0; i < USERS.length; i++) if (USERS[i].name === n) return USERS[i];
  return null;
}
function qcUserIndex(name) {
  var n = qcTrim(name);
  for (var i = 0; i < USERS.length; i++) if (USERS[i].name === n) return i;
  return -1;
}
function qcAdminCount() {
  var c = 0;
  for (var i = 0; i < USERS.length; i++) if (USERS[i].role === 'admin') c++;
  return c;
}
// 人员表合并（2026-11-19 改密闭环加固）：
// 账号集合以 base 为准；对同名账号，密码状态(pwd / mustChangePwd / pwdTs / updatedAt)取 pwdTs 较新的一方。
// 目的：任何一台设备的"旧快照"都不能把别人已经改好的密码回退成初始密码 123 + 未改密状态。
// load 方向：base=云端名单、other=本地（本地刚改的密码 pwdTs 更新 → 保留）；
// save 方向：base=本地名单、other=云端（云端已有更新的密码 → 不被本地旧快照覆盖）。
function qcMergeUsersPwd(base, other) {
  base = qcNormalizeUsers(base || []);
  other = qcNormalizeUsers(other || []);
  var map = {}, i, k;
  for (i = 0; i < other.length; i++) map[other[i].name] = other[i];
  var out = [];
  for (i = 0; i < base.length; i++) {
    var u = base[i], o = map[u.name];
    var takeOther = false;
    if (o) {
      var oTs = Number(o.pwdTs) || 0, uTs = Number(u.pwdTs) || 0;
      if (oTs > uTs) takeOther = true;
      else if (oTs === uTs) {
        // 兼容旧版改密记录（无 pwdTs 字段=0）：已改密方优先于初始态方，
        // 避免本地旧快照把云端已改好的密码覆盖回 123 + 未改密
        var oChanged = !o.mustChangePwd && String(o.pwd) !== INIT_PWD;
        var uChanged = !u.mustChangePwd && String(u.pwd) !== INIT_PWD;
        if (oChanged && !uChanged) takeOther = true;
      }
    }
    if (takeOther) {
      var m = {}; for (k in u) if (u.hasOwnProperty(k)) m[k] = u[k];
      m.pwd = o.pwd; m.mustChangePwd = o.mustChangePwd; m.pwdTs = o.pwdTs;
      if (o.updatedAt) m.updatedAt = o.updatedAt;
      out.push(m);
    } else out.push(u);
  }
  return out;
}
// 只读云端 qc_users 名单（不触发任何保存 / 同步，避免与 qcCloudLoadUsers 递归）
function qcPullCloudUsersRaw() {
  if (!cloudDb) return Promise.resolve(null);
  try {
    return cloudDb.from('qc_dashboard_state').select('state_json').eq('state_key', 'qc_users').limit(1)
      .then(function (res) {
        if (res && res.error) return null;
        var row = res && res.data && res.data.length ? res.data[0] : null;
        if (!row || !row.state_json) return null;
        var d = null; try { d = JSON.parse(row.state_json); } catch (e) {}
        return (d && Array.isArray(d.users)) ? d.users : null;
      }).catch(function () { return null; });
  } catch (e) { return Promise.resolve(null); }
}
function qcSaveUsers() {
  qcCacheUsers();
  if (!cloudDb) return Promise.resolve(false);
  // 写云端前先拉最新名单合并：本地旧快照不能覆盖云端已被改过的密码
  return qcPullCloudUsersRaw().then(function (cloudUsers) {
    if (cloudUsers && cloudUsers.length) { USERS = qcMergeUsersPwd(USERS, cloudUsers); qcCacheUsers(); }
    var payload = { state_key: 'qc_users', state_json: JSON.stringify({ version: 1, users: USERS, updatedAt: new Date().toISOString() }), updated_by: 'anonymous' };
    return cloudDb.from('qc_dashboard_state').upsert(payload, { onConflict: 'state_key' }).then(function (res) {
      if (res.error) throw res.error;
      return true;
    });
  }).catch(function (err) {
    showToast('人员数据云端同步失败：' + ((err && (err.message || err.details)) || '请稍后重试'), 'error');
    return false;
  });
}
function qcCloudLoadUsers() {
  if (!cloudDb) return Promise.resolve(false);
  var sel = cloudDb.from('qc_dashboard_state').select('state_key,state_json,updated_at').eq('state_key', 'qc_users').limit(1);
  return sel.then(function (res) {
    if (res.error) throw res.error;
    var row = res.data && res.data.length ? res.data[0] : null;
    if (row && row.state_json) {
      var d = null;
      try { d = JSON.parse(row.state_json); } catch (e) {}
      if (d && Array.isArray(d.users) && d.users.length) {
        // 合并而非覆盖：本地若刚改过密码(pwdTs 更新)，保留本地新密码，防止云端旧快照回退
        var cloudNorm = qcNormalizeUsers(d.users), beforeMerge = qcNormalizeUsers(USERS);
        USERS = qcMergeUsersPwd(cloudNorm, beforeMerge);
        qcCacheUsers();
        qcOnUsersSynced();
        // 自愈回写：若本地存在比云端更新的密码（改密时云端写入失败），把它补写回云端
        var cm = {}, k;
        for (k = 0; k < cloudNorm.length; k++) cm[cloudNorm[k].name] = cloudNorm[k];
        var needPush = false;
        for (k = 0; k < USERS.length; k++) {
          var lu = USERS[k], cu = cm[lu.name];
          if (cu && ((Number(lu.pwdTs) || 0) > (Number(cu.pwdTs) || 0))) { needPush = true; break; }
          if (cu && (Number(lu.pwdTs) || 0) === (Number(cu.pwdTs) || 0)
              && !lu.mustChangePwd && String(lu.pwd) !== INIT_PWD
              && (cu.mustChangePwd || String(cu.pwd) === INIT_PWD)) { needPush = true; break; }
        }
        if (needPush) qcSaveUsers();
        return true;
      }
    }
    // 云端还没有人员表：把本机默认名单写上去（只在列表非空时）
    if (USERS.length) qcSaveUsers();
    qcOnUsersSynced();
    return false;
  }).catch(function () { qcOnUsersSynced(); return false; });
}
function qcOnUsersSynced() {
  var added = qcEnsureOrgAccounts(true);
  var el = document.getElementById('loginSync');
  if (el) el.textContent = '账号已同步（共 ' + USERS.length + ' 人）' + (added.length ? ' · 按组织架构新增 ' + added.length + ' 人' : '');
  if (AUTH) { qcApplyAuth(); renderUsersPage(); }
}

// ---------- 登录态 ----------
function qcSessionWrite(a) { try { localStorage.setItem(SESSION_KEY, JSON.stringify(a)); } catch (e) {} }
function qcSessionRead() {
  var s = null;
  try { s = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); } catch (e) { s = null; }
  if (!s || !s.name) return null;
  if (!s.ts || (Date.now() - s.ts) > SESSION_DAYS * 864e5) { try { localStorage.removeItem(SESSION_KEY); } catch (e) {} return null; }
  // 刷新免登录：直接信任会话里保存的身份信息（登录时已写入 name/role/group）。
  // 不再强制要求账号表能找到该用户——多人协作下账号表可能被别处覆盖导致本地暂时查不到，
  // 若据此判定会话失效就会出现「一刷新就要重新登录」。账号表稍后会从云端同步并补齐。
  var u = qcFindUser(s.name);
  var role = s.role, group = s.group, mustChange = !!s.mustChangePwd;
  if (u) {
    // 账号表在时，用最新角色/组别刷新（管理员改权限能生效），不可用则沿用会话里的值
    try { role = qcRoleOfUser(u) || role; } catch (e) {}
    try { group = qcLeaderGroup(u.name) || group; } catch (e) {}
    mustChange = !!u.mustChangePwd;
  }
  return { name: s.name, role: role || 'member', group: group || '', ts: s.ts, mustChangePwd: mustChange };
}
function qcAuthBoot() {
  var cached = qcReadCachedUsers();
  USERS = qcNormalizeUsers(cached && cached.length ? cached : qcDefaultUserList());
  qcEnsureOrgAccounts(false);
  qcCacheUsers();
  var s = qcSessionRead();
  if (s) {
    AUTH = s;
    qcApplyAuth();
    qcHideLogin();
    setTimeout(function () { qcReRenderAuthed(); }, 60);
  } else {
    qcShowLogin();
  }
  var sync = document.getElementById('loginSync');
  if (sync && !AUTH) {
    sync.textContent = '正在同步账号…';
    setTimeout(function () {
      var el = document.getElementById('loginSync');
      if (el && el.textContent === '正在同步账号…') el.textContent = '离线：正在使用本机账号缓存';
    }, 6000);
  }
  // 云端 main（含真实组织架构）加载完成后，按最终名单再补齐一次并写回云端
  setTimeout(function () {
    try {
      var added = qcEnsureOrgAccounts(true);
      if (added.length && AUTH) { try { renderUsersPage(); } catch (e) {} }
    } catch (e) {}
  }, 3200);
}
function qcShowLogin() {
  var el = document.getElementById('loginShell');
  if (!el) return;
  el.classList.add('show');
  document.body.classList.add('qc-locked');
  setTimeout(function () { var n = document.getElementById('loginName'); if (n) n.focus(); }, 120);
}
function qcHideLogin() {
  var el = document.getElementById('loginShell');
  if (el) el.classList.remove('show');
  document.body.classList.remove('qc-locked');
}
function qcLoginSubmit() {
  var nameEl = document.getElementById('loginName');
  var pwdEl = document.getElementById('loginPwd');
  var err = document.getElementById('loginError');
  var name = qcTrim(nameEl && nameEl.value);
  var pwd = String((pwdEl && pwdEl.value) || '');
  if (err) err.textContent = '';
  if (!name) { if (err) err.textContent = '请输入姓名'; if (nameEl) nameEl.focus(); return; }
  if (!pwd) { if (err) err.textContent = '请输入密码'; if (pwdEl) pwdEl.focus(); return; }
  var u = qcFindUser(name);
  if (!u) {
    // 组织架构里的人（含组长、带编号姓名）即使账号表还没同步，也可用初始密码登录
    var orgSet = qcOrgNameSet();
    if (Object.prototype.hasOwnProperty.call(orgSet, name)) {
      USERS.push({ name: name, role: 'member', pwd: INIT_PWD, mustChangePwd: true, createdAt: new Date().toISOString() });
      USERS = qcNormalizeUsers(USERS);
      qcCacheUsers();
      qcSaveUsers();
      qcUpdateLoginCount();
      u = qcFindUser(name);
    }
  }
  if (!u) {
    if (err) err.textContent = '没有找到账号「' + name + '」：账号名就是你在客服组织架构里的中文姓名，请联系管理员开通';
    return;
  }
  if (String(u.pwd) !== pwd) {
    if (err) err.textContent = '密码不正确，请重新输入';
    if (pwdEl) { pwdEl.value = ''; pwdEl.focus(); }
    return;
  }
  qcStartSession(u);
}
function qcStartSession(u) {
  AUTH = { name: u.name, role: qcRoleOfUser(u), group: qcLeaderGroup(u.name) || '', ts: Date.now(), mustChangePwd: !!u.mustChangePwd };
  qcSessionWrite(AUTH);
  qcApplyAuth();
  qcHideLogin();
  qcReRenderAuthed();
  showToast('欢迎，' + u.name + '（' + qcRoleLabel(u) + '）', 'success');
  if (u.mustChangePwd) {
    setTimeout(function () {
      var uu = qcFindUser(u.name);
      if (uu && uu.mustChangePwd) qcOpenPwdModal(true);
    }, 300);
  }
}
function qcLogout() {
  try { localStorage.removeItem(SESSION_KEY); } catch (e) {}
  AUTH = null;
  location.reload();
}
function qcApplyAuth() {
  var b = document.body;
  if (!b) return;
  var role = AUTH ? AUTH.role : '';
  b.classList.toggle('admin-mode', role === 'admin');
  b.classList.toggle('leader-mode', role === 'leader');
  b.classList.toggle('member-mode', role === 'member');
  b.classList.toggle('qc-authed', !!AUTH);
  if (role === 'admin') { try { qcLogicUnlock(); } catch (e) {} } else { try { qcLogicLock(); } catch (e) {} }
  var pwdBtn = document.getElementById('pwdBtn');
  var outBtn = document.getElementById('logoutBtn');
  var aqBtn = document.getElementById('adminQuickLoginBtn');
  if (pwdBtn) pwdBtn.style.display = AUTH ? '' : 'none';
  if (outBtn) outBtn.style.display = AUTH ? '' : 'none';
  if (aqBtn) aqBtn.style.display = AUTH ? '' : 'none';
  qcUpdateUserChip();
  try { updateAdminBadge(); } catch (e) {}
}
function qcUpdateUserChip() {
  var el = document.getElementById('userChip');
  if (!el) return;
  if (!AUTH) { el.style.display = 'none'; el.innerHTML = ''; return; }
  var u = qcFindUser(AUTH.name) || { name: AUTH.name, role: AUTH.role === 'admin' ? 'admin' : 'member' };
  var roleTxt = qcRoleLabel(u);
  if (roleTxt === AUTH.name) roleTxt = '';
  el.style.display = '';
  el.innerHTML = '<span class="uc-name">' + escHtml(AUTH.name) + '</span>' + (roleTxt ? '<span class="uc-role">' + escHtml(roleTxt) + '</span>' : '');
}
// 刷新后停留在当前页签：恢复登录前所在页面（无权限页签自动回退到质检明细）
function qcRestoreTab() {
  var name = null;
  try { name = sessionStorage.getItem('qc_active_tab'); } catch (e) {}
  if (!name) return;
  var tab = document.getElementById('tab-' + name);
  if (!tab) return;
  if (name === 'users' && !qcCan('user.manage')) return;
  if (name === 'qclogic' && !qcCan('logic.view')) return;
  try { switchTabByName(name); } catch (e) {}
}
function qcReRenderAuthed() {
  try { renderStandard(); } catch (e) {}
  try { renderKnowledgeBase(); } catch (e) {}
  try { renderOrg(); } catch (e) {}
  try { renderUsersPage(); } catch (e) {}
  var usersTab = document.getElementById('tab-users');
  if (usersTab && usersTab.classList.contains('active') && !qcCan('user.manage')) switchTabByName('detail');
  var logicTab = document.getElementById('tab-qclogic');
  if (logicTab && logicTab.classList.contains('active') && !qcCan('logic.view')) switchTabByName('detail');
  qcRestoreTab();
}
// ---------- 管理员快捷登录入口（2026-11-18）：从「修改密码」左侧一键切到管理员 ----------
function qcAdminQuickLogin() {
  var m = document.getElementById('adminLoginModal');
  if (m) m.classList.add('show');
  var e = document.getElementById('adminLoginError'); if (e) e.textContent = '';
  var p = document.getElementById('adminLoginPwd'); if (p) { p.value = ''; setTimeout(function(){ p.focus(); }, 120); }
}
function qcCloseAdminLogin() {
  var m = document.getElementById('adminLoginModal'); if (m) m.classList.remove('show');
}
function qcAdminLoginSubmit() {
  var p = document.getElementById('adminLoginPwd');
  var e = document.getElementById('adminLoginError');
  var pwd = String((p && p.value) || '');
  if (!pwd) { if (e) e.textContent = '请输入管理员密码'; return; }
  // 管理员入口专用密码（2026-11-18 起）：yafex2026，与账号表普通密码解耦
  if (pwd !== 'yafex2026') { if (e) e.textContent = '管理员密码不正确'; return; }
  // 取一个管理员账号作为会话身份；没有则用内置管理员名
  var admins = [];
  for (var i = 0; i < (typeof USERS !== 'undefined' && USERS ? USERS.length : 0); i++) {
    var u0 = USERS[i];
    if (u0 && (u0.role === 'admin' || qcRoleOfUser(u0) === 'admin')) admins.push(u0);
  }
  var hit = admins.length ? admins[0] : { name: '管理员', role: 'admin' };
  qcCloseAdminLogin();
  // 以管理员身份建立会话，并跳过强制改密（管理员入口登录后立即拥有全部权限）
  if (typeof AUTH === 'undefined') { /* noop */ }
  AUTH = { name: hit.name, role: 'admin', group: '', ts: Date.now(), mustChangePwd: false };
  qcSessionWrite(AUTH);
  qcApplyAuth();
  qcHideLogin();
  qcReRenderAuthed();
  showToast('管理员已登录：' + hit.name + '，全部权限已开启', 'success');
  try { qcRefreshAppealBadges(); } catch (ex) {}
}

// 兼容旧入口：右上角不再提供密钥登录
function adminLogin() { showToast('请使用本人的姓名 + 密码登录', 'info'); if (!AUTH) qcShowLogin(); }
function adminLogout() { qcLogout(); }
function qcDevLogin(name) {
  var u = qcFindUser(name) || { name: name, role: 'admin', pwd: INIT_PWD, mustChangePwd: false };
  AUTH = { name: u.name, role: qcRoleOfUser(u), group: qcLeaderGroup(u.name) || '', ts: Date.now(), mustChangePwd: false };
  qcSessionWrite(AUTH); qcApplyAuth(); qcHideLogin(); qcReRenderAuthed();
  return AUTH.role;
}

// ---------- 改密码 ----------
function qcOpenPwdModal(forced) {
  PWD_FORCED = !!forced;
  var t = document.getElementById('pwdModalTitle');
  var hint = document.getElementById('pwdForceHint');
  var cancel = document.getElementById('pwdCancelBtn');
  var closeBtn = document.getElementById('pwdModalClose');
  if (t) t.textContent = forced ? '首次登录 · 修改初始密码' : '修改密码';
  if (hint) hint.style.display = forced ? 'block' : 'none';
  if (cancel) cancel.style.display = forced ? 'none' : '';
  if (closeBtn) closeBtn.style.display = forced ? 'none' : '';
  ['pwdOld', 'pwdNew', 'pwdNew2'].forEach(function (id) { var e = document.getElementById(id); if (e) e.value = ''; });
  var err = document.getElementById('pwdError');
  if (err) err.textContent = '';
  document.getElementById('pwdModal').classList.add('show');
  setTimeout(function () { var o = document.getElementById('pwdOld'); if (o) o.focus(); }, 100);
}
function qcClosePwdModal() {
  if (PWD_FORCED) { showToast('首次登录必须修改初始密码', 'error'); return; }
  document.getElementById('pwdModal').classList.remove('show');
}
function qcSubmitPwd() {
  if (!AUTH) return;
  var u = qcFindUser(AUTH.name);
  if (!u) { showToast('账号不存在，请重新登录', 'error'); return; }
  var oldPwd = String((document.getElementById('pwdOld') || {}).value || '');
  var n1 = String((document.getElementById('pwdNew') || {}).value || '');
  var n2 = String((document.getElementById('pwdNew2') || {}).value || '');
  var err = document.getElementById('pwdError');
  function fail(msg) { if (err) err.textContent = msg; }
  if (String(u.pwd) !== oldPwd) { fail('原密码不正确'); return; }
  if (n1.length < 4) { fail('新密码至少 4 位'); return; }
  if (n1.length > 24) { fail('新密码最多 24 位'); return; }
  if (n1 === String(u.pwd)) { fail('新密码不能和原密码相同'); return; }
  if (n1 !== n2) { fail('两次输入的新密码不一致'); return; }
  u.pwd = n1;
  u.mustChangePwd = false;
  u.pwdTs = Date.now();
  u.updatedAt = new Date().toISOString();
  AUTH.mustChangePwd = false;
  qcSessionWrite(AUTH);
  qcSaveUsers();
  PWD_FORCED = false;
  document.getElementById('pwdModal').classList.remove('show');
  renderUsersPage();
  showToast('密码已修改，请牢记新密码', 'success');
}

// ---------- 人员管理 ----------
function qcSetUser(name, patch) {
  var i = qcUserIndex(name);
  if (i < 0) return false;
  for (var k in patch) if (patch.hasOwnProperty(k)) USERS[i][k] = patch[k];
  USERS[i].updatedAt = new Date().toISOString();
  // 涉及密码/改密状态的变更（如管理员重置密码）打时间戳，保证跨设备合并时取最新
  if (patch.hasOwnProperty('pwd') || patch.hasOwnProperty('mustChangePwd')) USERS[i].pwdTs = Date.now();
  return true;
}
function qcAfterUsersChanged(msg) {
  qcSaveUsers();
  renderUsersPage();
  if (AUTH) {
    var u = qcFindUser(AUTH.name);
    AUTH.role = u ? qcRoleOfUser(u) : 'member';
    AUTH.group = qcLeaderGroup(AUTH.name) || '';
    qcSessionWrite(AUTH);
    qcApplyAuth();
    if (!qcCan('user.manage')) {
      showToast('你的管理员权限已被移除', 'info');
      switchTabByName('detail');
    }
  }
  if (msg) showToast(msg, 'success');
}
function qcRoleBadge(u) {
  var role = qcRoleOfUser(u);
  var cls = role === 'admin' ? 'ur-admin' : (role === 'leader' ? 'ur-leader' : 'ur-member');
  return '<span class="user-role ' + cls + '">' + escHtml(qcRoleLabel(u)) + '</span>';
}
function renderUsersPage() {
  var wrap = document.getElementById('usersTableWrap');
  if (!wrap) return;
  if (!AUTH) { wrap.innerHTML = '<div style="padding:24px;text-align:center;color:var(--gray-400);">请先登录</div>'; return; }
  if (!qcCan('user.manage')) {
    wrap.innerHTML = '<div style="padding:30px;text-align:center;color:var(--gray-500);font-size:13px;">🔒 人员管理仅管理员可见</div>';
    return;
  }
  var q = qcTrim((document.getElementById('userSearch') || {}).value).toLowerCase();
  var list = [];
  for (var i = 0; i < USERS.length; i++) {
    if (q && USERS[i].name.toLowerCase().indexOf(q) < 0) continue;
    list.push(USERS[i]);
  }
  var html = '<table class="standard-table user-table"><thead><tr>'
    + '<th style="width:150px;">姓名（登录账号）</th><th style="width:110px;">角色</th><th style="width:80px;">归属组</th>'
    + '<th style="width:180px;">密码</th><th style="width:110px;">状态</th><th>操作</th></tr></thead><tbody>';
  if (!list.length) {
    html += '<tr><td colspan="6" style="text-align:center;padding:26px;color:var(--gray-400);">没有匹配的人员</td></tr>';
  }
  for (var j = 0; j < list.length; j++) {
    var u = list[j];
    var nm = escHtml(u.name).replace(/'/g, '&#39;');
    var shown = !!(window.__qcPwdShown && window.__qcPwdShown[u.name]);
    var grp = qcLeaderGroup(u.name) || qcAgentGroup(u.name) || '—';
    var inOrg = !!qcAgentGroup(u.name) || !!qcLeaderGroup(u.name);
    var status = u.mustChangePwd ? '<span class="user-flag">未改初始密码</span>'
      : ((inOrg || qcRoleOfUser(u) === 'admin') ? '<span class="user-flag ok">正常</span>' : '<span class="user-flag off">不在组织架构</span>');
    html += '<tr>'
      + '<td style="font-weight:600;">' + escHtml(u.name) + (AUTH && AUTH.name === u.name ? ' <span style="font-size:11px;color:var(--primary);font-weight:600;">（我）</span>' : '') + '</td>'
      + '<td>' + qcRoleBadge(u) + '</td>'
      + '<td style="color:var(--gray-600);">' + escHtml(grp) + '</td>'
      + '<td><span class="pwd-val">' + (shown ? escHtml(u.pwd) : '••••••') + '</span><button class="btn-link" onclick="qcTogglePwd(\'' + nm + '\')">' + (shown ? '隐藏' : '显示') + '</button><button class="btn-link" onclick="qcResetPwd(\'' + nm + '\')">重置</button></td>'
      + '<td>' + status + '</td>'
      + '<td class="ops">'
      + '<button class="btn-link" onclick="qcEditUser(\'' + nm + '\')">编辑</button>'
      + '<button class="btn-link" onclick="qcToggleAdmin(\'' + nm + '\')">' + (u.role === 'admin' ? '取消管理员' : '设为管理员') + '</button>'
      + '<button class="btn-link danger" onclick="qcDeleteUser(\'' + nm + '\')">删除</button>'
      + '</td></tr>';
  }
  html += '</tbody></table>';
  html += '<div style="margin-top:10px;font-size:12px;color:var(--gray-500);">共 ' + USERS.length + ' 个账号 · 管理员 ' + qcAdminCount() + ' 人 · 组长按组织架构自动识别</div>';
  wrap.innerHTML = html;
  renderPermMatrix();
}
function renderPermMatrix() {
  var box = document.getElementById('permMatrixWrap');
  if (!box) return;
  var rows = [
    ['人员管理（账号 / 密码 / 角色）', 'yes', 'no', 'no'],
    ['质检标准（修改分值、等级）', 'yes', 'ro', 'ro'],
    ['质检逻辑（判分说明书）', 'yes', 'no', 'no'],
    ['质检知识（新增 / 修改 / 删除）', 'yes', 'ro', 'ro'],
    ['质检案例库（好案例 / 不好案例）', 'yes', 'yes', 'no'],
    ['客服组织架构（组别 / 组长 / 客服）', 'yes', 'no', 'no'],
    ['上传质检数据', 'yes', 'no', 'no'],
    ['申诉复核（逐项重新打分）', 'yes', '本组', 'no']
  ];
  var html = '<table class="perm-matrix"><thead><tr><th style="width:300px;">功能</th><th style="width:120px;">管理员</th><th style="width:150px;">组长</th><th>客服</th></tr></thead><tbody>';
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    html += '<tr><td>' + escHtml(r[0]) + '</td>'
      + '<td class="' + (r[1] === 'yes' ? 'yes' : '') + '">' + (r[1] === 'yes' ? '✔ 可编辑' : '—') + '</td>'
      + '<td class="' + (r[2] === 'yes' ? 'yes' : (r[2] === 'ro' ? 'ro' : 'no')) + '">' + (r[2] === 'yes' ? '✔ 可编辑' : (r[2] === 'ro' ? '👁 只读' : (r[2] === '本组' ? '✔ 仅本组' : '—'))) + '</td>'
      + '<td class="' + (r[3] === 'yes' ? 'yes' : (r[3] === 'ro' ? 'ro' : 'no')) + '">' + (r[3] === 'yes' ? '✔ 可编辑' : (r[3] === 'ro' ? '👁 只读' : '—')) + '</td></tr>';
  }
  html += '</tbody></table>';
  html += '<div class="perm-tip">组长身份不在这里设置：在「客服组织架构」里把某人设为组长后，该账号登录即获得本组申诉复核权；组长的上级管理员可复核全部组。<br>账号名必须与组织架构中的中文姓名完全一致，才能自动匹配组别与组长权限。</div>';
  box.innerHTML = html;
}
function qcTogglePwd(name) {
  if (!window.__qcPwdShown) window.__qcPwdShown = {};
  window.__qcPwdShown[name] = !window.__qcPwdShown[name];
  renderUsersPage();
}
function qcResetPwd(name) {
  if (!qcCan('user.manage')) return;
  if (!confirm('把「' + name + '」的密码重置为初始密码 123？该用户下次登录需重新设置密码。')) return;
  qcSetUser(name, { pwd: INIT_PWD, mustChangePwd: true });
  qcAfterUsersChanged('已重置「' + name + '」的密码为 123');
}
function qcToggleAdmin(name) {
  if (!qcCan('user.manage')) return;
  var u = qcFindUser(name);
  if (!u) return;
  if (u.role === 'admin') {
    if (qcAdminCount() <= 1) { showToast('至少要保留 1 个管理员账号', 'error'); return; }
    if (AUTH && AUTH.name === name && !confirm('取消自己的管理员权限后将立即失去人员管理等权限，确认？')) return;
    qcSetUser(name, { role: 'member' });
    qcAfterUsersChanged('已取消「' + name + '」的管理员权限');
  } else {
    qcSetUser(name, { role: 'admin' });
    qcAfterUsersChanged('已把「' + name + '」设为管理员');
  }
}
function qcDeleteUser(name) {
  if (!qcCan('user.manage')) return;
  var u = qcFindUser(name);
  if (!u) return;
  if (AUTH && AUTH.name === name) { showToast('不能删除当前登录的账号', 'error'); return; }
  if (u.role === 'admin' && qcAdminCount() <= 1) { showToast('至少要保留 1 个管理员账号', 'error'); return; }
  if (!confirm('确认删除账号「' + name + '」？删除后该姓名将无法登录（组织架构不受影响）。')) return;
  USERS = USERS.filter(function (x) { return x.name !== name; });
  qcAfterUsersChanged('已删除账号：' + name);
}
function qcEditUser(name) {
  if (!qcCan('user.manage')) return;
  var u = qcFindUser(name);
  if (!u) return;
  var newName = prompt('修改姓名（同时是登录账号）：', u.name);
  if (newName === null) return;
  newName = qcTrim(newName);
  if (!newName) { showToast('姓名不能为空', 'error'); return; }
  if (newName === u.name) return;
  if (qcFindUser(newName)) { showToast('已存在同名账号：' + newName, 'error'); return; }
  var wasSelf = AUTH && AUTH.name === u.name;
  USERS[qcUserIndex(u.name)].name = newName;
  if (wasSelf) { AUTH.name = newName; qcSessionWrite(AUTH); }
  qcAfterUsersChanged('已改名为：' + newName);
}
function qcSyncUsersFromOrg() {
  if (!qcCan('user.manage')) return;
  normalizeOrgData();
  var added = [];
  for (var i = 0; i < ORG_DATA.length; i++) {
    var agents = ORG_DATA[i].agents || [];
    for (var j = 0; j < agents.length; j++) {
      var n = qcTrim(agents[j]);
      if (!n) continue;
      if (!qcFindUser(n)) {
        USERS.push({ name: n, role: 'member', pwd: INIT_PWD, mustChangePwd: true, createdAt: new Date().toISOString() });
        added.push(n);
      }
    }
  }
  USERS = qcNormalizeUsers(USERS);
  qcAfterUsersChanged(added.length ? ('已从组织架构新增 ' + added.length + ' 个账号：' + added.join('、')) : '组织架构里的姓名都已经有账号了');
}
function qcOpenUserModal() {
  if (!qcCan('user.manage')) return;
  document.getElementById('userModalTitle').textContent = '新增人员';
  document.getElementById('userName').value = '';
  document.getElementById('userRole').value = 'member';
  document.getElementById('userPwd').value = INIT_PWD;
  var err = document.getElementById('userError');
  if (err) err.textContent = '';
  document.getElementById('userModal').classList.add('show');
  setTimeout(function () { var n = document.getElementById('userName'); if (n) n.focus(); }, 100);
}
function qcCloseUserModal() { document.getElementById('userModal').classList.remove('show'); }
function qcSubmitUser() {
  if (!qcCan('user.manage')) return;
  var name = qcTrim(document.getElementById('userName').value);
  var role = document.getElementById('userRole').value === 'admin' ? 'admin' : 'member';
  var pwd = String(document.getElementById('userPwd').value || INIT_PWD);
  var err = document.getElementById('userError');
  if (!name) { if (err) err.textContent = '请填写姓名'; return; }
  if (qcFindUser(name)) { if (err) err.textContent = '已存在同名账号：' + name; return; }
  if (pwd.length < 4) { if (err) err.textContent = '初始密码至少 4 位'; return; }
  USERS.push({ name: name, role: role, pwd: pwd, mustChangePwd: true, createdAt: new Date().toISOString() });
  USERS = qcNormalizeUsers(USERS);
  qcCloseUserModal();
  qcAfterUsersChanged('已新增账号：' + name + '（初始密码 ' + pwd + '）');
}

// ============================================================
// 申诉状态三色角标 + 申诉消息中心（2026-11-18）
//   待审核 = 红 / 申诉通过（含部分通过）= 绿 / 申诉被拒 = 黄
//   统计范围按登录账号 + 客服组织架构：
//     管理员 = 全部；组长 = 本组组员；客服 = 本人（result.agent）
//   红 = 实时待处理数（状态驱动，审核后自动减少）
//   绿/黄 = 结果通知未读数，点开对应分类即视为查看 → 标记已读 → 数字消失
//   已读按「用户」存云端 qc_appeal_reads 单独一行（绝不写 main）+ localStorage 即时缓存
// ============================================================
var APPEAL_READS = {};                       // { 用户名: { readKey: 1 } }
var APPEAL_READS_LOCAL = 'qc_appeal_reads_v1';
var APPEAL_READS_ROW = 'qc_appeal_reads';
var APPEAL_BADGE_TAB = 'pending';
var APPEAL_SYNC_AT = 0;
var APPEAL_SYNC_BUSY = false;
var APPEAL_READS_CLOUD_LOADED = false;
var APPEAL_BUCKETS = [
  { key: 'pending',  label: '待审核',   emoji: '🔴', cls: 't-pending' },
  { key: 'passed',   label: '申诉通过', emoji: '🟢', cls: 't-passed' },
  { key: 'rejected', label: '申诉被拒', emoji: '🟡', cls: 't-rejected' }
];

function qcAppealMine() { return (typeof AUTH !== 'undefined' && AUTH) ? AUTH.name : ''; }
function qcAppealStableKey(r) {
  try { return getStableRecordKey(r); }
  catch (e) { return [r.account || '', r.agent || '', r.order || ''].join('||'); }
}
function qcAppealBucket(status) {
  if (status === '待审核') return 'pending';
  if (status === '申诉通过' || status === '部分通过') return 'passed';
  if (status === '申诉被拒') return 'rejected';
  return '';
}
function qcAppealReadKey(r, bucket) {
  var stamp = (r.appeal && (r.appeal.reviewedAt || r.appeal.submittedAt)) || '';
  return qcAppealStableKey(r) + '||' + bucket + '||' + stamp;
}
function qcAppealStatus(r) {
  try { return getAppealStatus(r); }
  catch (e) { return (r.appeal && r.appeal.status) || '无申诉'; }
}
// 这条记录是否落在当前登录人的可见范围
function qcAppealInScope(r) {
  if (typeof AUTH === 'undefined' || !AUTH || !r) return false;
  var me = AUTH.name;
  if (AUTH.role === 'admin') return true;
  if (AUTH.role === 'leader') {
    var mine = AUTH.group || (typeof qcLeaderGroup === 'function' ? qcLeaderGroup(me) : '') || '';
    var grp = '';
    try { grp = getGroupByAgent(r.agent) || ''; } catch (e) {}
    return !!mine && grp === mine;
  }
  // 同人归一：登录名「尹玉婷1」也要看到署名/明细写「尹玉婷」的单（反之亦然）
  return canonicalAgentName(String(r.agent || '').trim()) === canonicalAgentName(String(me || '').trim());
}
function qcAppealIsRead(r, bucket) {
  var me = qcAppealMine();
  if (!me) return true;
  var m = APPEAL_READS[me] || {};
  return !!m[qcAppealReadKey(r, bucket)];
}
// 三个角标的数字
function qcAppealCounts() {
  var c = { pending: 0, passed: 0, rejected: 0 };
  if (typeof AUTH === 'undefined' || !AUTH || typeof results === 'undefined' || !results) return c;
  for (var i = 0; i < results.length; i++) {
    var r = results[i];
    if (!r || !qcAppealInScope(r)) continue;
    var b = qcAppealBucket(qcAppealStatus(r));
    if (!b) continue;
    if (b === 'pending') { c.pending++; continue; }   // 实时待办，不受已读影响
    if (!qcAppealIsRead(r, b)) c[b]++;                 // 结果类：只数未读
  }
  return c;
}
function qcAppealScopeLabel() {
  if (typeof AUTH === 'undefined' || !AUTH) return '';
  if (AUTH.role === 'admin') return '全部申诉';
  if (AUTH.role === 'leader') return '本组（' + (AUTH.group || '') + '）';
  return '我的申诉';
}
// 刷新顶栏三色角标
function qcRefreshAppealBadges() {
  var bar = document.getElementById('appealBadgeBar');
  if (!bar) return;
  if (typeof AUTH === 'undefined' || !AUTH) { bar.style.display = 'none'; return; }
  bar.style.display = 'inline-flex';
  var c = qcAppealCounts();
  var defs = [
    ['pending', 'abNumPending', 'abPending'],
    ['passed', 'abNumPassed', 'abPassed'],
    ['rejected', 'abNumRejected', 'abRejected']
  ];
  for (var i = 0; i < defs.length; i++) {
    var b = defs[i][0];
    var num = document.getElementById(defs[i][1]);
    var chip = document.getElementById(defs[i][2]);
    if (num) num.textContent = c[b];
    if (chip) { if (c[b] > 0) chip.classList.add('has-count'); else chip.classList.remove('has-count'); }
  }
  var scope = document.getElementById('appealBadgeScope');
  if (scope) scope.textContent = qcAppealScopeLabel();
  var scope2 = document.getElementById('appealInboxScope');
  if (scope2) scope2.textContent = '统计范围：' + qcAppealScopeLabel();
}

// ---------- 已读持久化 ----------
function qcAppealMergeReads(o) {
  if (!o || typeof o !== 'object') return;
  for (var u in o) if (Object.prototype.hasOwnProperty.call(o, u)) {
    if (!APPEAL_READS[u]) APPEAL_READS[u] = {};
    var m = o[u] || {}, k;
    for (k in m) if (Object.prototype.hasOwnProperty.call(m, k)) APPEAL_READS[u][k] = 1;
  }
}
function qcAppealLoadLocal() {
  try { var s = localStorage.getItem(APPEAL_READS_LOCAL); if (s) qcAppealMergeReads(JSON.parse(s)); } catch (e) {}
}
function qcAppealCacheLocal() {
  try { localStorage.setItem(APPEAL_READS_LOCAL, JSON.stringify(APPEAL_READS)); } catch (e) {}
}
function qcCloudLoadAppealReads() {
  qcAppealLoadLocal();
  if (typeof cloudDb === 'undefined' || !cloudDb) { try { qcRefreshAppealBadges(); } catch (e) {} return Promise.resolve(false); }
  return cloudDb.from('qc_dashboard_state').select('state_key,state_json').eq('state_key', APPEAL_READS_ROW).limit(1)
    .then(function (res) {
      var row = res && res.data && res.data.length ? res.data[0] : null;
      if (row && row.state_json) {
        try { var d = JSON.parse(row.state_json); if (d && d.reads) qcAppealMergeReads(d.reads); } catch (e) {}
      }
      qcAppealCacheLocal();
      APPEAL_READS_CLOUD_LOADED = true;
      try { qcRefreshAppealBadges(); } catch (e) {}
      return true;
    }).catch(function () { try { qcRefreshAppealBadges(); } catch (e) {} return false; });
}
function qcSaveAppealReads() {
  qcAppealCacheLocal();
  if (typeof cloudDb === 'undefined' || !cloudDb) return Promise.resolve(false);
  var payload = {
    state_key: APPEAL_READS_ROW,
    state_json: JSON.stringify({ version: 1, reads: APPEAL_READS, updatedAt: new Date().toISOString() }),
    updated_by: 'anonymous'
  };
  return cloudDb.from('qc_dashboard_state').upsert(payload, { onConflict: 'state_key' })
    .then(function (res) { if (res && res.error) throw res.error; return true; })
    .catch(function () { return false; });
}
function qcAppealMarkRead(list, bucket) {
  var me = qcAppealMine();
  if (!me) return false;
  if (!APPEAL_READS[me]) APPEAL_READS[me] = {};
  var m = APPEAL_READS[me], changed = false;
  for (var i = 0; i < list.length; i++) {
    var k = qcAppealReadKey(list[i], bucket);
    if (!m[k]) { m[k] = 1; changed = true; }
  }
  if (changed) qcAppealFlushReads();
  return changed;
}
// 写回前先读云端、把别人的已读记录并进来，避免多人同时标记时互相覆盖（只增不减）
function qcAppealFlushReads() {
  if (typeof cloudDb === 'undefined' || !cloudDb) return qcSaveAppealReads();
  return cloudDb.from('qc_dashboard_state').select('state_json').eq('state_key', APPEAL_READS_ROW).limit(1)
    .then(function (res) {
      var row = res && res.data && res.data.length ? res.data[0] : null;
      if (row && row.state_json) {
        try { var d = JSON.parse(row.state_json); if (d && d.reads) qcAppealMergeReads(d.reads); } catch (e) {}
      }
      APPEAL_READS_CLOUD_LOADED = true;
      return qcSaveAppealReads();
    }).catch(function () { return qcSaveAppealReads(); });
}

// ---------- 申诉消息中心 ----------
function qcAppealList(bucket) {
  var out = [];
  if (typeof results === 'undefined' || !results) return out;
  for (var i = 0; i < results.length; i++) {
    var r = results[i];
    if (!r || !qcAppealInScope(r)) continue;
    if (qcAppealBucket(qcAppealStatus(r)) === bucket) out.push(r);
  }
  return out;
}
function qcOpenAppealInbox(bucket) {
  if (typeof AUTH === 'undefined' || !AUTH) { try { showToast('请先登录查看申诉消息', 'error'); } catch (e) {} return; }
  APPEAL_BADGE_TAB = bucket || 'pending';
  var box = document.getElementById('appealInboxModal');
  if (box) box.classList.add('show');
  // 打开结果类分类 = 已查看：标记已读，彩色数字清除
  if (bucket === 'passed' || bucket === 'rejected') qcAppealMarkRead(qcAppealList(bucket), bucket);
  qcRenderAppealInbox();
  qcRefreshAppealBadges();
  qcAppealDailyTick();   // 打开消息中心：仅在「今天 9 点后还没同步过」时才真正拉取，其余情况零流量
}
function qcCloseAppealInbox() {
  var box = document.getElementById('appealInboxModal');
  if (box) box.classList.remove('show');
}
function qcSwitchAppealTab(bucket) {
  APPEAL_BADGE_TAB = bucket;
  if (bucket === 'passed' || bucket === 'rejected') qcAppealMarkRead(qcAppealList(bucket), bucket);
  qcRenderAppealInbox();
  qcRefreshAppealBadges();
}
function qcRenderAppealInbox() {
  var tabsBox = document.getElementById('appealInboxTabs');
  var listBox = document.getElementById('appealInboxList');
  if (!tabsBox || !listBox) return;
  var c = qcAppealCounts(), th = '';
  for (var t = 0; t < APPEAL_BUCKETS.length; t++) {
    var d = APPEAL_BUCKETS[t];
    var n = d.key === 'pending' ? qcAppealList('pending').length : c[d.key];
    th += '<div class="ai-tab ' + d.cls + (APPEAL_BADGE_TAB === d.key ? ' active' : '') + '" onclick="qcSwitchAppealTab(\'' + d.key + '\')">'
        + d.emoji + ' ' + d.label + ' <span class="ai-tab-num">' + n + '</span></div>';
  }
  tabsBox.innerHTML = th;
  var scope2 = document.getElementById('appealInboxScope');
  if (scope2) scope2.textContent = '统计范围：' + qcAppealScopeLabel();

  var list = qcAppealList(APPEAL_BADGE_TAB);
  var curLabel = '';
  for (var q = 0; q < APPEAL_BUCKETS.length; q++) if (APPEAL_BUCKETS[q].key === APPEAL_BADGE_TAB) curLabel = APPEAL_BUCKETS[q].label;
  if (!list.length) {
    listBox.innerHTML = '<div class="ai-empty"><span class="ai-empty-icon">📭</span>暂无「' + curLabel + '」的申诉记录</div>';
    return;
  }
  var h = '';
  for (var i = 0; i < list.length; i++) {
    var r = list[i], a = r.appeal || {};
    var idx = (r._index !== undefined && r._index !== null) ? r._index : results.indexOf(r);
    var grp = '';
    try { grp = getGroupByAgent(r.agent); } catch (e) {}
    var unread = (APPEAL_BADGE_TAB !== 'pending' && !qcAppealIsRead(r, APPEAL_BADGE_TAB));
    h += '<div class="ai-item">'
      + '<div class="ai-main">'
      +   '<div class="ai-line1"><span class="ai-name">' + escHtml(r.agent || '-') + '</span>'
      +     '<span class="ai-meta">' + escHtml(grp || '未分组') + '</span>'
      +     appealStatusBadge(qcAppealStatus(r))
      +     ((Number(a.withdrawCount) || 0) >= 1 ? '<span class="ai-meta" style="color:#b45309;font-weight:600;">已撤回</span>' : '')
      +     (unread ? '<span class="ai-unread-dot" title="未读"></span>' : '')
      +   '</div>'
      +   '<div class="ai-line1"><span class="ai-order">平台单号 ' + escHtml(r.order || '-') + '</span>'
      +     '<span class="ai-meta">账号 ' + escHtml(r.account || '-') + '</span>'
      +     '<span class="ai-meta">总分 ' + (r.totalScore === undefined || r.totalScore === null ? '-' : r.totalScore) + '</span></div>'
      +   (a.reason ? '<div class="ai-reason"><b>申诉理由：</b>' + escHtml(a.reason) + '</div>' : '')
      +   (a.reviewReason ? '<div class="ai-reason"><b>复核说明：</b>' + escHtml(a.reviewReason) + '</div>' : '')
      +   (a.reviewer ? '<div class="ai-reason"><b>复核人：</b>' + escHtml(a.reviewer) + (a.reviewedAt ? ' · ' + escHtml(String(a.reviewedAt).replace('T', ' ').slice(0, 19)) : '') + '</div>' : '')
      + '</div>'
      + '<div class="ai-ops">'
      + (qcAppealProcessed(a) && (Number(a.withdrawCount) || 0) < 1 && qcCanWithdrawAppeal(r)
          ? '<button class="btn btn-outline btn-sm" style="color:#b45309;border-color:#f59e0b;" title="撤回后单据退回待审核，每条申诉仅 1 次撤回机会" onclick="qcWithdrawAppeal(' + idx + ')">撤回</button>' : '')
      + '<button class="btn btn-outline btn-sm" onclick="qcInboxGoDetail(' + idx + ')">查看详情</button></div>'
      + '</div>';
  }
  listBox.innerHTML = h;
}
function qcInboxGoDetail(idx) {
  qcCloseAppealInbox();
  try { switchTabByName('detail'); } catch (e) {}
  setTimeout(function () {
    try { showDetail(idx); qcDetailAppealToggle(idx); }
    catch (e) { try { openAppealModal(idx); } catch (e2) {} }
  }, 60);
}

// ---------- 撤回（2026-11-23）----------
// 业务规则：每条已处理申诉（申诉通过 / 部分通过 / 申诉被拒）拥有 1 次撤回机会；
// 撤回后单据流转回【待审核】，分数/等级/明细完整还原为审核前状态；
// 撤回操作仅组长（本组）与管理员可用，普通质检人员不可见不可操作；
// 撤回次数消耗完毕后不再显示撤回按钮。
function qcAppealProcessed(a) { return a && (a.status === '申诉通过' || a.status === '部分通过' || a.status === '申诉被拒'); }
function qcCanWithdrawAppeal(r) {
  if (typeof AUTH === 'undefined' || !AUTH || !r) return false;
  if (AUTH.role === 'admin') return true;
  if (AUTH.role !== 'leader') return false;
  var grp = '';
  try { grp = getGroupByAgent(r.agent) || ''; } catch (e) {}
  var mine = AUTH.group || (typeof qcLeaderGroup === 'function' ? qcLeaderGroup(AUTH.name) : '') || '';
  return !!grp && !!mine && grp === mine;
}
function qcWithdrawAppeal(idx) {
  var r = results[idx];
  if (!r) { showToast('未找到该质检记录', 'error'); return; }
  normalizeResultAppeal(r);
  var a = r.appeal;
  if (!qcAppealProcessed(a)) { showToast('只有已处理（通过/被拒）的申诉可以撤回', 'error'); return; }
  if ((Number(a.withdrawCount) || 0) >= 1) { showToast('该申诉的撤回机会已用完（每条申诉仅 1 次）', 'error'); return; }
  if (!qcCanWithdrawAppeal(r)) { showToast('撤回只有组长（本组）和管理员可以操作', 'error'); return; }
  if (!confirm('确认撤回这条申诉的审核结果吗？\n\n撤回后：审核结论清除，单据退回【待审核】，分数/等级还原为审核前的原始结果。\n每条申诉只有 1 次撤回机会，撤回后不可再次撤回。')) return;
  // 还原评分：优先用完整快照（分数/明细/等级/总分）
  if (r.appealAdjusted && r.originalScores) {
    r.scores = JSON.parse(JSON.stringify(r.originalScores));
    if (r.originalDetails) r.details = JSON.parse(JSON.stringify(r.originalDetails));
    if (r.originalTotalScore !== undefined) r.totalScore = r.originalTotalScore;
    if (r.originalGrade !== undefined) r.grade = r.originalGrade;
  }
  r.appealAdjusted = false;
  r.appealApprovedModules = [];
  // 审核痕迹清空，退回待审核；撤回历史留档
  a.withdrawHistory = (a.withdrawHistory || []).concat([{ status: a.status, reviewer: a.reviewer || '', reviewedAt: a.reviewedAt || '', withdrawnAt: new Date().toISOString(), withdrawnBy: (typeof qcAppealMine === 'function' ? qcAppealMine() : '') }]);
  a.status = '待审核';
  a.reviewer = ''; a.reviewReason = ''; a.reviewedAt = '';
  a.moduleDecisions = {}; a.moduleScores = {}; a.moduleReviewReasons = {};
  a.withdrawCount = (Number(a.withdrawCount) || 0) + 1;
  a.withdrawnAt = new Date().toISOString();
  try { renderDetailTable(); } catch (e0) {}
  try { if (typeof qcSyncDashboard === 'function') qcSyncDashboard(); else renderDashboard(); } catch (e1) {}
  try { qcRefreshAppealBadges(); } catch (e2) {}
  var box = document.getElementById('appealInboxModal');
  if (box && box.classList.contains('show')) { APPEAL_BADGE_TAB = 'pending'; try { qcRenderAppealInbox(); } catch (e3) {} }
  showToast('已撤回：该申诉退回【待审核】，分数已还原为审核前结果', 'success');
  try { qcAuditAppend(r, 'withdraw'); } catch (e4) {}
  cloudSaveState().catch(function () {});
}

// ---------- 跨设备：申诉数据「每天 9 点后同步一次」 ----------
// 业务规则（2026-11-24 需求1）：
//   · 申诉数据（待审核 / 申诉通过 / 申诉失败）不做实时刷新，一天只在 09:00 之后同步一次；
//   · 当天已同步过就不再重复下载（不论成功与否都只尝试一次），
//   · 若云端 updated_at 未变化（当天没有新增申诉）→ 连整包都不下载，次日也等于"无需刷新"。
// 这样把申诉相关的出口流量从「每 20 秒 2.6MB」压到「每天 1 次探针 +（有变化才）1 次整包」。
var QC_APPEAL_SYNC_PROMISE = null;
var QC_APPEAL_DAY_KEY = 'qc_appeal_sync_day_v1';
var QC_APPEAL_LAST_RESULT = '';        // 'ok' | 'fail'
var QC_APPEAL_MAX_TRIES = 3;           // 同一天最多尝试 3 次（失败也不无限重试，避免把云端流量打穿）
var QC_APPEAL_RETRY_GAP = 10 * 60 * 1000;
function qcAppealTodayStr() {
  var d = new Date();
  return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
}
// 当天同步状态：{ date, tries, at, ok }（兼容旧的纯日期字符串）
function qcAppealDayState() {
  try {
    var raw = localStorage.getItem(QC_APPEAL_DAY_KEY);
    if (!raw) return { date: '', tries: 0, at: 0, ok: false };
    if (raw.charAt(0) === '{') {
      var o = JSON.parse(raw) || {};
      return { date: String(o.date || ''), tries: parseInt(o.tries, 10) || 0, at: parseInt(o.at, 10) || 0, ok: !!o.ok };
    }
    return { date: String(raw), tries: 1, at: 0, ok: true };
  } catch (e) { return { date: '', tries: 0, at: 0, ok: false }; }
}
function qcAppealDaySave(st) {
  try { localStorage.setItem(QC_APPEAL_DAY_KEY, JSON.stringify(st)); } catch (e) {}
}
// 是否到了「今天的同步窗口」：09:00 之后，且今天还没成功同步过
function qcAppealDailyDue() {
  try {
    if (new Date().getHours() < 9) return false;
    var st = qcAppealDayState();
    if (st.date !== qcAppealTodayStr()) return true;        // 新的一天：今天第一次
    if (st.ok) return false;                                 // 今天已成功：当天不再同步
    if (st.tries >= QC_APPEAL_MAX_TRIES) return false;       // 今天已尝试满 3 次：不再重试
    return (Date.now() - st.at) >= QC_APPEAL_RETRY_GAP;      // 失败后间隔 10 分钟再试一次
  } catch (e) { return false; }
}
// 每天只跑一次：同步申诉 + 审计日志（两者都是申诉相关数据）
var QC_APPEAL_DAILY_BUSY = false;
function qcAppealDailyTick(force) {
  if (!force && !qcAppealDailyDue()) return Promise.resolve(false);
  if (QC_APPEAL_DAILY_BUSY) return Promise.resolve(false);
  QC_APPEAL_DAILY_BUSY = true;
  var today = qcAppealTodayStr();
  QC_APPEAL_LAST_RESULT = '';
  function finish() {
    // 无论成功失败都要记一次「今天试过了」，否则每分钟重试会把出口流量再次打爆
    var st = qcAppealDayState();
    if (st.date !== today) st = { date: today, tries: 0, at: 0, ok: false };
    st.tries = (st.tries || 0) + 1;
    st.at = Date.now();
    if (QC_APPEAL_LAST_RESULT === 'ok') st.ok = true;
    qcAppealDaySave(st);
    QC_APPEAL_DAILY_BUSY = false;
    // 同步后按新数据重算角标（本地计算，零流量）
    try { qcRefreshAppealBadges(); } catch (e) {}
    return QC_APPEAL_LAST_RESULT === 'ok';
  }
  return Promise.resolve(qcSyncAppealsFromCloud(true)).then(function () {
    // 审计日志：能 await 就等它，等不到（同步短路）立即收尾
    var p2 = null;
    try { p2 = qcAuditRestoreFromCloud(); } catch (e) {}
    if (p2 && typeof p2.then === 'function') {
      return Promise.resolve(p2).then(finish, finish);
    }
    return finish();
  }).catch(finish);
}
// 标记「今天已经拿到最新申诉」：强制同步后调用，避免 9 点闸门再下载一次
function qcAppealMarkSyncedToday() {
  var st = qcAppealDayState();
  var today = qcAppealTodayStr();
  if (st.date !== today) st = { date: today, tries: 0, at: 0, ok: false };
  st.ok = true; st.at = Date.now(); if (!st.tries) st.tries = 1;
  qcAppealDaySave(st);
}
function qcSyncAppealsFromCloud(force) {
  if (typeof cloudDb === 'undefined' || !cloudDb) { QC_APPEAL_LAST_RESULT = 'fail'; return Promise.resolve(false); }
  var now = Date.now();
  if (!force && (APPEAL_SYNC_BUSY || now - APPEAL_SYNC_AT < 9000)) return Promise.resolve(false);
  APPEAL_SYNC_AT = now;
  APPEAL_SYNC_BUSY = true;
  // 【20261123g·出口流量根因修复】此前这里每 9 秒把整包 main（约 2.6MB）完整下载一遍，
  // 只为比对申诉状态 —— 单台电脑每天 8 小时就产生约 8GB 出口流量，
  // Supabase 免费版 5GB/月 几分钟到一两天就会被吃穿（这是本次云端被停用的真正主因）。
  // 现在先查几十字节的 updated_at 探针：云端主数据没变就直接返回，不再下载整包。
  var known = QC_LAST_SEEN_UPD;
  if (!known) { try { known = localStorage.getItem(QC_MAIN_UPD_KEY); } catch (e) { known = null; } }
  QC_APPEAL_SYNC_PROMISE = qcProbeMainUpd(true).catch(function() { return 'UNKNOWN'; }).then(function(upd) {
    if (upd && upd !== 'EMPTY' && upd !== 'UNKNOWN' && known && upd === known) {
      APPEAL_SYNC_BUSY = false;
      QC_APPEAL_LAST_RESULT = 'ok';
      return false;   // 云端未变化：零下载（当天没有新增申诉 → 次日无需刷新）
    }
    return cloudDb.from('qc_dashboard_state').select('state_json').eq('state_key', 'main').limit(1)
      .then(function (res) {
        var row = res && res.data && res.data.length ? res.data[0] : null;
        if (!row || !row.state_json) { APPEAL_SYNC_BUSY = false; QC_APPEAL_LAST_RESULT = 'ok'; return false; }
        var d = qcDecodeStateJson(row.state_json);
        if (!d || !d.results || typeof results === 'undefined' || !results) { APPEAL_SYNC_BUSY = false; QC_APPEAL_LAST_RESULT = 'ok'; return false; }
        var map = {}, i;
        for (i = 0; i < d.results.length; i++) map[qcAppealStableKey(d.results[i])] = d.results[i];
        var changed = false;
        for (i = 0; i < results.length; i++) {
          var r = results[i], cr = map[qcAppealStableKey(r)];
          if (!cr) continue;
          // 用统一的时间戳比较合并他人申诉/审核结果（含评分/等级/明细），
          // 不再只比对状态文字——同状态的复核改分、更新的审核时间也能同步过来
          try { if (qcMergeAppealInto(r, cr)) { changed = true; } } catch (e) {
            var os = qcAppealStatus(r), ns = (cr.appeal && cr.appeal.status) || '无申诉';
            if (os !== ns) { r.appeal = cr.appeal; changed = true; }
          }
        }
        if (changed) {
          try { renderDetailTable(); } catch (e) {}
          try { if (typeof qcSyncDashboard === 'function') qcSyncDashboard(); else renderDashboard(); } catch (e) {}
          try { qcRefreshAppealBadges(); } catch (e) {}
        }
        var box = document.getElementById('appealInboxModal');
        if (box && box.classList.contains('show')) qcRenderAppealInbox();
        APPEAL_SYNC_BUSY = false;
        QC_APPEAL_LAST_RESULT = 'ok';
        return changed;
      });
  }).catch(function () { APPEAL_SYNC_BUSY = false; QC_APPEAL_LAST_RESULT = 'fail'; return false; });
  return QC_APPEAL_SYNC_PROMISE;
}

// ---------- 登录 / 会话恢复 / 权限切换后立即按新身份重算角标 ----------
(function () {
  function wrap(name) {
    try {
      var orig = window[name];
      if (typeof orig !== 'function') return;
      window[name] = function () {
        var ret = orig.apply(this, arguments);
        try { qcRefreshAppealBadges(); } catch (e) {}
        // 【20261124·需求1】登录/切身份后刷新「强制同步」按钮的剩余次数（含跨设备合并）
        try { qcForceLimitRefresh(); } catch (e) {}
        return ret;
      };
    } catch (e) {}
  }
  wrap('qcApplyAuth');      // 登录态应用 / 会话恢复 / 权限变化
  wrap('qcStartSession');   // 登录成功
  wrap('qcAfterUsersChanged'); // 人员/角色变更
})();

// ---------- 启动兜底：本地已读 + 云端已读 + 每天一次申诉同步 ----------
(function () {
  function boot() {
    qcAppealLoadLocal();
    try { qcRefreshAppealBadges(); } catch (e) {}
    try { qcRefreshForceSyncBtn(); } catch (e) {}
    setTimeout(function () { try { qcCloudLoadAppealReads(); } catch (e) {} }, 1600);
    // 【20261124·需求1】申诉数据（待审核 / 申诉通过 / 申诉被拒）不再实时同步：
    // 每天 09:00 之后只同步一次；当天已同步过就不再重复；云端无变化则零下载。
    // 这样既满足「当天的申诉次日早上 9 点统一刷新」，又把申诉流量压到每天最多 1 次。
    setTimeout(function () {
      try {
        if (typeof AUTH !== 'undefined' && AUTH && cloudDb) qcAppealDailyTick();
      } catch (e) {}
    }, 3200);
    // 每分钟只做本地时间判断（不产生任何网络请求），到点才真正同步一次
    setInterval(function () {
      try { if (document.hidden) return; } catch (e) {}
      try { qcRefreshAppealBadges(); } catch (e) {}     // 纯本地计算，零流量
      try { if (typeof AUTH !== 'undefined' && AUTH && cloudDb) qcAppealDailyTick(); } catch (e) {}
    }, 60000);
    // 【20261122f】看板归零看门狗（正常时零开销）：明细有数据但结果集意外清空 → 自动回滚最近有效结果并重绘
    setInterval(function () {
      try {
        if (window._qcRebuilding) return;
        if (typeof rawData === 'undefined' || typeof results === 'undefined' || typeof QC_LAST_GOOD_RESULTS === 'undefined') return;
        if (rawData.length > 0 && results.length === 0 && QC_LAST_GOOD_RESULTS.length > 0) {
          results = QC_LAST_GOOD_RESULTS.slice();
          try { renderDetailTable(); renderDashboard(); } catch (e2) {}
          try { showToast('检测到质检结果异常，已自动恢复', 'info'); } catch (e3) {}
        }
      } catch (e) {}
    }, 5000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/* 20261203am) 质检明细搜索栏「刷新」按钮：手动刷新，重绘当前明细 + 增量同步申诉/审核。
   【修复根因】此前走 qcFetchLatestAndRefresh(false) 的时间戳探针，其中有一道
   `if (hc && cu && upd === cu) return false;` 的跳过判定：本机 QC_MAIN_UPD_KEY 一旦
   被任何写操作写成云端当时的 updated_at，即使云端后来又有别人的新申诉/撤回，也可能误判
   为「已是最新」而跳过，导致手动点刷新看不到别人最新状态。
   【省流量方案】不下载 1.8MB 整包。改为拉云端追加式审计小表 qc_appeal_audit（gzip 约 60KB，
   仅为整包的 3%），复用 qcAuditRestoreFromCloud 把变化的申诉/审核/撤回按时间戳合并进本地，
   并自动重绘表格/看板/角标。force=true 绕过 8 秒节流和时间戳跳过，点一次就核对一次。
   不消耗顶部「强制同步」每日 3 次配额，也不调用 qcRefreshData（管理员按标准重跑质检）。
   任何用户可用；不改判分口径、不动筛选条件、不碰任何写回路径。 */
function qcRefreshDetailView() {
  try { showToast('正在刷新质检明细…', 'info'); } catch (e) {}
  try { renderDetailTable(); } catch (e) {}
  try { if (typeof qcSyncDashboard === 'function') qcSyncDashboard(); else renderDashboard(); } catch (e) {}
  try { qcRefreshAppealBadges(); } catch (e) {}
  try {
    // force=true：只拉审计小表（~60KB）合并别人最新申诉/撤回，绝不下载 1.8MB 整包。
    // 合并完成后由 qcAuditRestoreFromCloud 内部自动重绘表格/看板/角标。
    if (typeof qcAuditRestoreFromCloud === 'function') qcAuditRestoreFromCloud(true);
  } catch (e) {}
  setTimeout(function () { try { showToast('质检明细已刷新', 'success'); } catch (e) {} }, 300);
}
