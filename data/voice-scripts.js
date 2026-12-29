/* =========================================================
   小苗学堂 · 母题讲解语音脚本（P2：双角色 + 情绪 + 音效）
   结构化：lessonId -> [ stepIndex -> [ line, ... ] ]
   每行：{ who?, style, text, sfx? }
   who  : teacher(老师) | doudou(豆豆，小学生小伙伴)  —— 缺省 teacher
   style: normal | cheerful | questioning | emphasis | gentle | playful
   sfx  : ding | whoosh | clap | laugh（可选，前端 WebAudio 合成 / 后期加音效）
   同一份数据同时供：
     - 浏览器动画页（Web Speech 兜底 / 字幕 / 音效）
     - tools/tts/generate-audio.mjs（按角色音色生成 SSML 并合成 mp3）
   ========================================================= */
(function (root) {
  // 角色表：name 显示名、voice 云端音色、pitch/rate 网页朗读兜底韵律、color/bg 字幕徽标配色
  const ROLES = {
    teacher: {
      id: 'teacher', name: '老师', emoji: '👩‍🏫',
      voice: 'zh-CN-XiaoxiaoNeural', pitch: 1.0, rate: 1.0,
      color: '#2563eb', bg: '#e8f0ff',
    },
    doudou: {
      id: 'doudou', name: '豆豆', emoji: '🧒',
      voice: 'zh-CN-YunxiaNeural', pitch: 1.35, rate: 1.06,
      color: '#b45309', bg: '#fff4e0',
    },
  };

  const VOICE_LINES = {
    chicken: [
      [ { who: 'teacher', style: 'normal', text: '来，先看题。' },
        { who: 'teacher', style: 'cheerful', text: '鸡呀兔呀，一共 8 个头，26 条腿！' },
        { who: 'doudou', style: 'questioning', text: '是不是有点晕？别急，我们画图搞定它！' } ],
      [ { who: 'teacher', style: 'normal', text: '第一步，假设全是鸡。' },
        { who: 'teacher', style: 'cheerful', text: '每只鸡 2 条腿，8 只就是 16 条腿。' },
        { who: 'doudou', style: 'playful', text: '数一数，是不是很简单？' } ],
      [ { who: 'doudou', style: 'questioning', text: '等等，题目说 26 条腿！' },
        { who: 'doudou', style: 'questioning', text: '比 16 多出 10 条，这 10 条腿哪儿来的呀？' },
        { who: 'teacher', style: 'playful', text: '秘密就藏在兔子身上！' } ],
      [ { who: 'teacher', style: 'cheerful', text: '因为兔子比鸡多 2 条腿呗！' },
        { who: 'teacher', style: 'emphasis', text: '把一只鸡升级成兔，就多 2 条腿，16 变 18。' },
        { who: 'doudou', style: 'playful', text: '叮，一只兔子诞生啦！', sfx: 'ding' } ],
      [ { who: 'teacher', style: 'normal', text: '还差 10 条腿，每次加 2，10 除以 2 等于 5。' },
        { who: 'teacher', style: 'cheerful', text: '所以有 5 只兔子，剩下的 8 减 5 就是 3 只鸡。' },
        { who: 'doudou', style: 'playful', text: '搞定一大半！' } ],
      [ { who: 'teacher', style: 'normal', text: '最后验算一下：' },
        { who: 'teacher', style: 'cheerful', text: '5 只兔 20 条腿，3 只鸡 6 条腿，加起来正好 26！' },
        { who: 'doudou', style: 'playful', text: '完美，兔 5 只，鸡 3 只，收工！', sfx: 'clap' } ],
    ],
    meet: [
      [ { who: 'doudou', style: 'cheerful', text: '上车啦！' },
        { who: 'teacher', style: 'normal', text: '甲车在 A 地，乙车在 B 地，相隔 300 千米。' },
        { who: 'teacher', style: 'questioning', text: '两车同时出发，相向而行，看谁先碰上谁？' } ],
      [ { who: 'teacher', style: 'normal', text: '第一小时，甲走 60，乙走 40，' },
        { who: 'doudou', style: 'cheerful', text: '加起来一共接近 100 千米，还剩 200。' } ],
      [ { who: 'teacher', style: 'normal', text: '第二小时，又接近 100，一共 200，' },
        { who: 'doudou', style: 'cheerful', text: '哎呀，只剩 100 啦！' } ],
      [ { who: 'doudou', style: 'cheerful', text: '第三小时，砰！相遇啦！', sfx: 'ding' },
        { who: 'teacher', style: 'normal', text: '其实每过一小时，就接近 100 千米。' } ],
      [ { who: 'teacher', style: 'emphasis', text: '所以关键就是速度和：60 加 40 等于 100。' },
        { who: 'doudou', style: 'cheerful', text: '300 除以 100，等于 3 小时。相遇问题，拿下！', sfx: 'clap' } ],
    ],
    sumdiff: [
      [ { who: 'teacher', style: 'normal', text: '来看两条线段。' },
        { who: 'teacher', style: 'normal', text: '长的是大数，短的是小数，' },
        { who: 'teacher', style: 'cheerful', text: '多出来的那一小段，就是差 20！' } ],
      [ { who: 'teacher', style: 'emphasis', text: '记住喽，两数的和是 100，也就是大数加小数等于 100。' } ],
      [ { who: 'teacher', style: 'playful', text: '聪明做法：把大数多出来的 20 砍掉，' },
        { who: 'doudou', style: 'cheerful', text: '100 减 20 等于 80，正好是两个小数！' } ],
      [ { who: 'teacher', style: 'normal', text: '80 除以 2，小数就是 40。' },
        { who: 'doudou', style: 'questioning', text: '是不是豁然开朗？' } ],
      [ { who: 'teacher', style: 'normal', text: '大数就是 40 加 20 等于 60。' },
        { who: 'doudou', style: 'cheerful', text: '验证一下：40 加 60 是 100，60 减 40 是 20，全对，漂亮！', sfx: 'clap' } ],
    ],
    equation: [
      [ { who: 'teacher', style: 'cheerful', text: '把方程想成一架天平！' },
        { who: 'teacher', style: 'normal', text: '左边 3 个 x 加 2，右边 11，正好平衡。' },
        { who: 'doudou', style: 'playful', text: '我们要让 x 单独站出来！' } ],
      [ { who: 'doudou', style: 'cheerful', text: '两边同时减 2！' },
        { who: 'teacher', style: 'normal', text: '左边拿走 2，右边 11 变 9，' },
        { who: 'teacher', style: 'emphasis', text: '天平不歪，方程还是相等，得到 3x 等于 9。' } ],
      [ { who: 'doudou', style: 'cheerful', text: '两边同时除以 3！' },
        { who: 'teacher', style: 'normal', text: '3 个 x 分成 3 份，9 也分 3 份，' },
        { who: 'doudou', style: 'playful', text: 'x 就露出真面目啦！' } ],
      [ { who: 'teacher', style: 'cheerful', text: '答案是 x 等于 3。', sfx: 'ding' },
        { who: 'teacher', style: 'normal', text: '验算一下：3 乘 3 加 2，正好 11！' },
        { who: 'doudou', style: 'playful', text: '天平不骗人，稳！', sfx: 'clap' } ],
    ],
    sequence: [
      [ { who: 'doudou', style: 'cheerful', text: '来搭楼梯！' },
        { who: 'teacher', style: 'normal', text: '1 层、2 层、3 层，一直到 6 层。' },
        { who: 'teacher', style: 'normal', text: '每一列的格子数，就是 1 到 6。' } ],
      [ { who: 'teacher', style: 'cheerful', text: '再复制一份，咻，倒过来盖上去！', sfx: 'whoosh' },
        { who: 'doudou', style: 'playful', text: '楼梯瞬间补成一个长方形。' } ],
      [ { who: 'teacher', style: 'normal', text: '看，宽 6 格、高 7 格，' },
        { who: 'teacher', style: 'emphasis', text: '6 乘 7 等于 42 个格子，也就是两摞楼梯的和。' } ],
      [ { who: 'teacher', style: 'normal', text: '所以 1 加到 6，就是 42 除以 2，等于 21。' },
        { who: 'teacher', style: 'emphasis', text: '一般地，1 加到 n，就是 n 乘 n 加 1 再除以 2。' },
        { who: 'doudou', style: 'playful', text: '数列求和，就这么直观！', sfx: 'clap' } ],
    ],

    youxu: [
      [ { who: 'teacher', style: 'cheerful', text: '看，三张数字卡片：1、2、3！' },
        { who: 'teacher', style: 'normal', text: '每次取两张组成两位数，数字不能重复。' },
        { who: 'doudou', style: 'questioning', text: '能组成多少个呀？怎么数才不会漏掉？' },
        { who: 'teacher', style: 'emphasis', text: '法宝就是两个字：有序！先固定十位，再按顺序走个位。' } ],
      [ { who: 'teacher', style: 'normal', text: '十位固定是 1。' },
        { who: 'teacher', style: 'cheerful', text: '个位按顺序换成 2，就是 12；换成 3，就是 13。' },
        { who: 'doudou', style: 'playful', text: '两个啦！' } ],
      [ { who: 'teacher', style: 'normal', text: '十位固定是 2。' },
        { who: 'teacher', style: 'cheerful', text: '个位按顺序换成 1 得 21，换成 3 得 23。' },
        { who: 'doudou', style: 'playful', text: '又两个，一共四个！' } ],
      [ { who: 'teacher', style: 'normal', text: '十位固定是 3。' },
        { who: 'teacher', style: 'cheerful', text: '个位换成 1 得 31，换成 2 得 32。' } ],
      [ { who: 'teacher', style: 'emphasis', text: '每个十位都有 2 种个位，3 个十位就是 3 乘 2 等于 6 个。' },
        { who: 'doudou', style: 'normal', text: '12、13、21、23、31、32，没有重复，也没有漏掉！' } ],
      [ { who: 'teacher', style: 'emphasis', text: '所以一共能组成 6 个两位数。' },
        { who: 'teacher', style: 'cheerful', text: '记住口诀：固定十位，按序换个位，有序就不重不漏！' } ],
    ],

    zhuanhua: [
      [ { who: 'doudou', style: 'questioning', text: '7.2 除以 0.24？除数是小数，没学过呀！' },
        { who: 'teacher', style: 'cheerful', text: '别急，用上转化：把它变成学过的旧题。' } ],
      [ { who: 'teacher', style: 'normal', text: '回忆商不变的性质：被除数和除数同时乘 100，商不变。' },
        { who: 'teacher', style: 'emphasis', text: '7.2 乘 100 是 720，0.24 乘 100 是 24，题目变成 720 除以 24。' } ],
      [ { who: 'teacher', style: 'cheerful', text: '现在它是学过的整数除法啦！' },
        { who: 'teacher', style: 'normal', text: '想乘法算除法：24 乘 3 等于 72，所以 720 除以 24 等于 30。' },
        { who: 'doudou', style: 'playful', text: '新题变旧题，好神奇！' } ],
      [ { who: 'teacher', style: 'normal', text: '验算一下：30 乘 0.24 等于 7.2，和原来的被除数一样，答案正确。' } ],
      [ { who: 'teacher', style: 'emphasis', text: '转化，就是遇到新题先问三句：它像哪道学过的题？' },
        { who: 'teacher', style: 'normal', text: '用什么性质变过去？变完以后商相等吗？' },
        { who: 'doudou', style: 'cheerful', text: '转化三问，记牢啦！', sfx: 'ding' } ],
    ],

    nixiang: [
      [ { who: 'teacher', style: 'normal', text: '一个数加 6，再乘 3，结果是 27。原来的数是多少？' },
        { who: 'teacher', style: 'cheerful', text: '画一条流程线：原来的数，加 6，乘 3，变成 27。' } ],
      [ { who: 'teacher', style: 'emphasis', text: '倒着想：最后是乘 3 得到 27，倒回去就除以 3。' },
        { who: 'teacher', style: 'normal', text: '27 除以 3 等于 9。' } ],
      [ { who: 'teacher', style: 'normal', text: '再倒一步：前面是加 6 得到 9，倒回去就减 6。' },
        { who: 'doudou', style: 'cheerful', text: '9 减 6 等于 3，原来这个数是 3！' } ],
      [ { who: 'teacher', style: 'emphasis', text: '所以原来的数是 3。倒推要一步一步来，先逆最后一步，再逆前一步。' } ],
      [ { who: 'teacher', style: 'normal', text: '别忘了验算，顺回去看看：3 加 6 等于 9，9 乘 3 等于 27，完全正确！' } ],
      [ { who: 'teacher', style: 'cheerful', text: '口诀：倒着想，逆着做，回代验一验。' },
        { who: 'doudou', style: 'playful', text: '逆向思维，真好用！', sfx: 'clap' } ],
    ],

    daibiao: [
      [ { who: 'teacher', style: 'normal', text: '看两个等量关系：1 个火龙果等于 2 个苹果，1 个苹果等于 3 个桃。' },
        { who: 'doudou', style: 'questioning', text: '那 1 个火龙果等于几个桃呢？' } ],
      [ { who: 'teacher', style: 'cheerful', text: '用换一换！1 个火龙果换成 2 个苹果，每个苹果再换成 3 个桃。' },
        { who: 'teacher', style: 'emphasis', text: '换的时候要整体换：两个苹果，就是两组桃。' } ],
      [ { who: 'teacher', style: 'normal', text: '2 组，每组 3 个桃，2 乘 3 等于 6。' },
        { who: 'doudou', style: 'cheerful', text: '6 个桃！' } ],
      [ { who: 'teacher', style: 'normal', text: '检查一下：6 个桃等于 2 个苹果，2 个苹果又等于 1 个火龙果。' } ],
      [ { who: 'teacher', style: 'emphasis', text: '等量代换的秘诀：相等的量就可以整体换。一个换几个，几个就换几组。' },
        { who: 'doudou', style: 'playful', text: '换一换，答案就出来啦！', sfx: 'ding' } ],
    ],

    duiying: [
      [ { who: 'teacher', style: 'normal', text: '一条线段上有 A、B、C、D、E 五个点。' },
        { who: 'doudou', style: 'questioning', text: '一共能数出多少条线段呀？' },
        { who: 'teacher', style: 'cheerful', text: '按左端点来分类，从左往右一个一个数，不重不漏。' } ],
      [ { who: 'teacher', style: 'normal', text: '以 A 为左端点：AB、AC、AD、AE，一共 4 条。' } ],
      [ { who: 'teacher', style: 'normal', text: '以 B 为左端点：BC、BD、BE，一共 3 条。' } ],
      [ { who: 'teacher', style: 'normal', text: '以 C 开头：CD、CE，2 条；以 D 开头：DE，1 条；E 后面没有点了。' } ],
      [ { who: 'teacher', style: 'emphasis', text: '加起来：4 加 3 加 2 加 1，等于 10，一共 10 条线段。' } ],
      [ { who: 'teacher', style: 'cheerful', text: '换个眼光：每条线段对应唯一的一对端点，每对端点也只画一条线段，这就是一一对应。' },
        { who: 'doudou', style: 'playful', text: '把“数线段”变成“数点对”，好聪明！', sfx: 'clap' } ],
    ],

    zuihuai: [
      [ { who: 'teacher', style: 'normal', text: '盒子里有 5 个红球、5 个白球。至少摸出几个球，才能保证摸到 2 个红球？' },
        { who: 'teacher', style: 'emphasis', text: '关键词：“至少”和“保证”。保证就是运气最差也必须成立。' } ],
      [ { who: 'doudou', style: 'questioning', text: '运气最差会怎样？' },
        { who: 'teacher', style: 'normal', text: '手气特别差，先摸出来的全是白球，把 5 个白球全摸完了，一个红球还没有。' } ],
      [ { who: 'teacher', style: 'normal', text: '这时手里 5 个全是白球，不够 2 个红球。' },
        { who: 'teacher', style: 'emphasis', text: '那就再摸！白球已经摸完，接下来摸到的全是红球，再摸 2 个就够啦。' } ],
      [ { who: 'teacher', style: 'normal', text: '验证一下：摸 6 个，最坏是 5 白 1 红，不够；摸 7 个，最坏是 5 白 2 红，一定满足。' } ],
      [ { who: 'teacher', style: 'cheerful', text: '所以至少摸 7 个。口诀：想最坏，算倒霉，再加要求的数量。' },
        { who: 'doudou', style: 'playful', text: '5 个白球加 2 个红球，等于 7！', sfx: 'ding' } ],
    ],

    kongjian: [
      [ { who: 'teacher', style: 'normal', text: '大正方体表面涂红，横竖各切两刀，切成 3 乘 3 乘 3，一共 27 个小方块。' },
        { who: 'teacher', style: 'cheerful', text: '把它分成上、中、下三层摊开，在脑海里数一数。' } ],
      [ { who: 'teacher', style: 'normal', text: '三面涂色的，一定在顶点上，也就是 8 个角：上层 4 个，下层 4 个，一共 8 个。' } ],
      [ { who: 'teacher', style: 'normal', text: '两面涂色的，藏在每条棱的中间。每条棱 1 个，12 条棱，就是 12 个。' } ],
      [ { who: 'teacher', style: 'normal', text: '一面涂色的，在每个面的正中间。上、下中心加中层四个边中点，一共 6 个。' },
        { who: 'doudou', style: 'questioning', text: '那一个面都没涂色的呢？' } ],
      [ { who: 'teacher', style: 'cheerful', text: '藏在最里面，被层层包住，就是最中心的那一块，只有 1 个！' } ],
      [ { who: 'teacher', style: 'emphasis', text: '检查：8 加 12 加 6 加 1，正好等于 27。' },
        { who: 'teacher', style: 'cheerful', text: '口诀：角 8、棱 12、面 6、心 1，切开、分层、找位置！' } ],
    ],

    weshen: [
      [ { who: 'teacher', style: 'cheerful', text: '今天学韦神五步法：慢读定锚、翻译建模、寻桥化归、试错构造、验证升华。' },
        { who: 'doudou', style: 'questioning', text: '题目是 1 加到 100？这么多数怎么加呀？' } ],
      [ { who: 'teacher', style: 'normal', text: '第一步，慢读定锚。读慢一点：已知 1 到 100 的所有整数，求它们的和。' },
        { who: 'teacher', style: 'emphasis', text: '圈出关键词：“所有整数”和“和”。' } ],
      [ { who: 'teacher', style: 'cheerful', text: '第二步，翻译建模。一头一尾配成一对：1 和 100，2 和 99，3 和 98。' },
        { who: 'doudou', style: 'playful', text: '每一对加起来都是 101！' } ],
      [ { who: 'teacher', style: 'emphasis', text: '第三步，寻桥化归：100 个数两两配对，就是 50 对，每对 101。' },
        { who: 'teacher', style: 'normal', text: '第四步，试错构造：先试小的，1 加到 10 等于 55，和配对算法一样，方法靠谱！' } ],
      [ { who: 'teacher', style: 'emphasis', text: '第五步，验证升华：101 乘 50 等于 5050。' },
        { who: 'teacher', style: 'normal', text: '再用平均数检查：50.5 乘 100 也是 5050，两种方法互相验证，答案正确。' } ],
      [ { who: 'teacher', style: 'cheerful', text: '韦神五步法：读得慢、想得清、写得简、必检验。' },
        { who: 'doudou', style: 'playful', text: '下次做难题，我也一步一步来！', sfx: 'clap' } ],
    ],

    'suan-add': [
      [ { who: 'teacher', style: 'normal', text: '第一题：298 加 357。' },
        { who: 'doudou', style: 'cheerful', text: '298 离 300 只差 2，凑成整百就好算啦！' } ],
      [ { who: 'teacher', style: 'normal', text: '把 298 看成 300，多加的 2 最后减回来。' },
        { who: 'teacher', style: 'emphasis', text: '300 加 357 等于 657，657 减 2 等于 655。多加要减！' } ],
      [ { who: 'teacher', style: 'normal', text: '第二题：83、78、82、79、81 相加。这些数都接近 80，选 80 当基准数。' },
        { who: 'teacher', style: 'cheerful', text: '5 个 80 是 400。再看每个数比 80 多几或少几。' } ],
      [ { who: 'doudou', style: 'normal', text: '加 3、减 2、加 2、减 1、加 1……' },
        { who: 'teacher', style: 'emphasis', text: '偏差加起来正好是加 3，400 加 3 等于 403。' } ],
      [ { who: 'teacher', style: 'cheerful', text: '口诀：多加要减，多减要加；几个数接近同一个数，就找基准算偏差！' } ],
    ],

    'suan-sub': [
      [ { who: 'teacher', style: 'normal', text: '第一题：234 减 98。98 离 100 只差 2，先减 100 试试。' } ],
      [ { who: 'doudou', style: 'questioning', text: '减 100 不就多减了 2 吗？' },
        { who: 'teacher', style: 'cheerful', text: '对！多减了 2，就要加回来。234 减 100 等于 134，加 2 等于 136。' } ],
      [ { who: 'teacher', style: 'normal', text: '第二题：200 减 137 再减 63。' },
        { who: 'teacher', style: 'emphasis', text: '先看 137 加 63，正好凑成 200！' } ],
      [ { who: 'teacher', style: 'normal', text: '连续减两个数，等于减它们的和：200 减 200 等于 0。' } ],
      [ { who: 'teacher', style: 'cheerful', text: '口诀：多加要减，多减要加；连续减，合起来一起减！' } ],
    ],

    'suan-mul': [
      [ { who: 'teacher', style: 'normal', text: '第一题：99 乘 36。99 离 100 只差 1，看成 100 减 1。' } ],
      [ { who: 'teacher', style: 'emphasis', text: '100 乘 36 等于 3600，再减掉 1 个 36，等于 3564。' } ],
      [ { who: 'doudou', style: 'cheerful', text: '第二题 25 乘 7 乘 4，看到 25 就要找谁呀？' },
        { who: 'teacher', style: 'playful', text: '找 4！25 乘 4 等于 100，它们是好朋友。' } ],
      [ { who: 'teacher', style: 'normal', text: '交换位置：25 乘 4 等于 100，100 再乘 7 等于 700。' } ],
      [ { who: 'teacher', style: 'normal', text: '变式：125 乘 32 乘 25。把 32 拆成 8 乘 4。' },
        { who: 'teacher', style: 'cheerful', text: '125 乘 8 是 1000，4 乘 25 是 100，结果十万！' } ],
      [ { who: 'teacher', style: 'emphasis', text: '口诀：见 25 找 4，见 125 找 8；99 看成 100 减 1！' } ],
    ],

    'suan-div': [
      [ { who: 'teacher', style: 'normal', text: '第一题：3200 除以 25。看到 25，想到 25 乘 4 等于 100。' },
        { who: 'doudou', style: 'questioning', text: '25 有什么好朋友呀？' } ],
      [ { who: 'teacher', style: 'cheerful', text: '好朋友是 4！除以 25，可以变成乘 4 再除以 100。' },
        { who: 'teacher', style: 'emphasis', text: '3200 乘 4 是 12800，再除以 100 等于 128。' } ],
      [ { who: 'teacher', style: 'normal', text: '第二题：720 除以 24。把 24 拆成 8 乘 3，连除更简单。' } ],
      [ { who: 'teacher', style: 'normal', text: '720 除以 8 等于 90，90 除以 3 等于 30。也可以想乘法：24 乘 30 等于 720。' } ],
      [ { who: 'teacher', style: 'cheerful', text: '口诀：除以 25，先乘 4 再除以 100；除数拆开连除；想乘算除！' } ],
    ],

    'suan-frac': [
      [ { who: 'teacher', style: 'normal', text: '第一题：二分之一加四分之一，加八分之一，加十六分之一。' },
        { who: 'doudou', style: 'questioning', text: '分母都不一样，怎么加呀？' },
        { who: 'teacher', style: 'cheerful', text: '看这条 16 格的长条，补上缺的那一格，就凑成一整条 1。' } ],
      [ { who: 'teacher', style: 'emphasis', text: '借 1 法：整条是 1，缺的是十六分之一，所以和等于 1 减十六分之一，等于十六分之十五。' } ],
      [ { who: 'teacher', style: 'normal', text: '第二题：1 乘 2 分之一，加 2 乘 3 分之一，一直加到 9 乘 10 分之一。' },
        { who: 'doudou', style: 'questioning', text: '这么多分数，要一个一个加吗？' } ],
      [ { who: 'teacher', style: 'cheerful', text: '不用！裂项：1 乘 2 分之一等于 1 减二分之一，2 乘 3 分之一等于二分之一减三分之一。' },
        { who: 'teacher', style: 'emphasis', text: '拆开后中间全抵消，剩下 1 减十分之一，等于十分之九。' } ],
      [ { who: 'teacher', style: 'cheerful', text: '口诀：借 1 看整条；裂项消中间，首尾留下来！' },
        { who: 'doudou', style: 'playful', text: '分数巧算，一点都不怕啦！', sfx: 'clap' } ],
    ],

  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { VOICE_LINES, ROLES };
  } else {
    root.VOICE_LINES = VOICE_LINES;
    root.ROLES = ROLES;
  }
})(typeof window !== 'undefined' ? window : globalThis);
