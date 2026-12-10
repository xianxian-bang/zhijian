/* ============================================================
 * Supabase 连接配置（全新账号 · 2026-11-27）
 * Project URL 用根地址，不要带 /rest/v1/
 * publishable key 是公开密钥（新版 sb_publishable_ 格式），安全性由 RLS 策略保证
 * ============================================================ */
window.SUPABASE_URL = 'https://qmbindivbsgpphxwsdca.supabase.co';
window.SUPABASE_ANON_KEY = 'sb_publishable_YXFTpPneT4-eK7Cjf4Y66w_vHqasFWh';
/* 20261210b: 知识库摘要覆盖脚本（app.js 加载后再注入） */
window.addEventListener('load', function () {
  var s = document.createElement('script');
  s.src = 'kb20261210b.js?v=20261210b';
  document.head.appendChild(s);
});
