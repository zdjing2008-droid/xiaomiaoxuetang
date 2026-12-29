/* =========================================================
   小苗学堂 · 站点配置（上线前请只改这里）
   - 所有需要你填写的链接 / 微信号 / 统计 ID 都集中在本文件
   - 未填写时，页面会自动降级为“引导加微信”的安全形态
   ========================================================= */
window.MIAO_CONFIG = {
  // 9.9 元体验包购买链接（小报童 / 闲鱼 / 微信小店 / 面包多 等第三方平台）
  // 例：'https://xiaobot.net/p/xxx' 或 'https://m.tb.cn/xxxx'
  buyTrialUrl: '',
  // 体验包正式价（仅用于展示，页面文案默认 9.9）
  trialPrice: '9.9',
  trialOriginPrice: '29.9',
  // 你的微信号（用于“复制微信号”按钮）
  wechatId: '',
  // 微信二维码图片地址（建议放 assets/img/lead-qr.png，留空则显示占位图）
  qrImage: '',
  // 免费领讲义需要收集的最小信息：仅“称呼（可选）”即可，不采集儿童个人信息
  freePackName: '《数学思维·打印讲义》样张（PDF）'
};

/* 统计配置：留空则只用本地调试队列（window.__miaoEvents），不向任何服务器发送数据 */
window.MIAO_ANALYTICS = {
  baiduHmId: '',   // 百度统计 hm.js 的站点 ID，如 'a1b2c3d4...'（在 hm.js? 后）
  ga4Id: '',       // 可选：G-XXXXXXX
  endpoint: ''     // 可选：自建收集接口（POST JSON），留空不上报
};
