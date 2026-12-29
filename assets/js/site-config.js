/* =========================================================
   小苗学堂 · 站点配置（上线前请只改这里）
   - 所有需要你填写的链接 / 统计 ID 都集中在本文件
   - 当前变现路线：免费样张在站内直接看，付费走第三方平台（闲鱼）→ 只需填 buyTrialUrl
   - buyTrialUrl 留空时，页面会自动降级为“先看免费样张”的安全形态
   ========================================================= */
window.MIAO_CONFIG = {
  // 9.9 元体验包购买链接（闲鱼商品链接 / 微信小店 / 面包多 等第三方平台）
  // 例：'https://h5.m.taobao.com/awp/core/detail.htm?id=xxxx'（闲鱼）或 'https://m.tb.cn/xxxx'
  buyTrialUrl: 'https://www.goofish.com/item?id=1110249327036',
  // 体验包正式价（仅用于展示，页面文案默认 9.9）
  trialPrice: '9.9',
  trialOriginPrice: '29.9',
  // 以下两项为可选：仅在你想额外展示微信/二维码时填写；当前“站内样张 + 第三方平台”路线留空即可
  wechatId: '',
  qrImage: '',
  // 免费样张名称（用于文案展示）
  freePackName: '《数学思维·打印讲义》样张（可打印）'
};

/* 统计配置：留空则只用本地调试队列（window.__miaoEvents），不向任何服务器发送数据 */
window.MIAO_ANALYTICS = {
  baiduHmId: '',   // 百度统计 hm.js 的站点 ID，如 'a1b2c3d4...'（在 hm.js? 后）
  ga4Id: '',       // 可选：G-XXXXXXX
  endpoint: ''     // 可选：自建收集接口（POST JSON），留空不上报
};
