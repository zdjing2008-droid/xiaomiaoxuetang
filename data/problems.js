/* =========================================================
   小苗学堂 · 题库（K-12 结构化数据）
   字段：
   id, stage(小学/初中/高中), subject, grade(1-12), type(choice/fill/judge)
   stem 题干；options 选项(choice)；answer 正确答案(choice为索引; fill为字符串; judge为true/false)
   explain 解析；difficulty 1-3；tag 知识点标签
   ========================================================= */

const PROBLEMS = [
  /* ===================== 小学 · 语文 ===================== */
  { id: 'c1', stage: '小学', subject: '语文', grade: 1, type: 'choice', difficulty: 1, tag: '量词',
    stem: '“一（　）马”，括号里应填的量词是？', options: ['条', '匹', '只', '头'], answer: 1,
    explain: '“马”的常用量词是“匹”，如“一匹马”。' },
  { id: 'c2', stage: '小学', subject: '语文', grade: 1, type: 'choice', difficulty: 1, tag: '反义词',
    stem: '“高”的反义词是？', options: ['大', '低', '长', '上'], answer: 1, explain: '“高”与“低”是一对反义词。' },
  { id: 'c3', stage: '小学', subject: '语文', grade: 2, type: 'choice', difficulty: 2, tag: '古诗',
    stem: '《静夜思》的作者是唐代诗人？', options: ['杜甫', '李白', '白居易', '王维'], answer: 1, explain: '《静夜思》是李白的作品。' },
  { id: 'c4', stage: '小学', subject: '语文', grade: 2, type: 'choice', difficulty: 2, tag: '汉字结构',
    stem: '“春”字的部首是？', options: ['日', '木', '一', '口'], answer: 0, explain: '“春”是上下结构，部首是“日”。' },
  { id: 'c5', stage: '小学', subject: '语文', grade: 3, type: 'choice', difficulty: 2, tag: '成语',
    stem: '形容“做事非常有把握”的成语是？', options: ['三心二意', '胸有成竹', '半途而废', '手忙脚乱'], answer: 1, explain: '“胸有成竹”比喻做事前已有成熟的考虑和把握。' },
  { id: 'c6', stage: '小学', subject: '语文', grade: 3, type: 'fill', difficulty: 2, tag: '近义词',
    stem: '写出“美丽”的近义词（填一个词语）。', answer: '漂亮', explain: '“美丽”和“漂亮”意思相近。' },
  { id: 'c7', stage: '小学', subject: '语文', grade: 4, type: 'choice', difficulty: 2, tag: '标点',
    stem: '下列句子中，标点使用正确的一项是？', options: ['你今天怎么没来？', '你今天怎么没来。', '你今天怎么没来！', '你今天怎么没来，'], answer: 0, explain: '这是疑问句，句末应用问号“？”。' },
  { id: 'c8', stage: '小学', subject: '语文', grade: 5, type: 'choice', difficulty: 3, tag: '修辞',
    stem: '“太阳像一个大火球挂在天空。”运用的修辞手法是？', options: ['拟人', '比喻', '排比', '夸张'], answer: 1, explain: '把太阳比作大火球，用“像”连接，是比喻。' },

  /* ===================== 小学 · 数学 ===================== */
  { id: 'm1', stage: '小学', subject: '数学', grade: 1, type: 'choice', difficulty: 1, tag: '20以内加法',
    stem: '5 + 7 = ？', options: ['10', '11', '12', '13'], answer: 2, explain: '5 + 7 = 12。可以想：5 + 5 = 10，再加 2 得 12。' },
  { id: 'm2', stage: '小学', subject: '数学', grade: 1, type: 'choice', difficulty: 1, tag: '减法应用',
    stem: '小明有 8 个苹果，吃了 3 个，还剩几个？', options: ['4', '5', '6', '11'], answer: 1, explain: '8 - 3 = 5（个）。' },
  { id: 'm3', stage: '小学', subject: '数学', grade: 2, type: 'choice', difficulty: 1, tag: '图形',
    stem: '一个长方形有几条边？', options: ['3 条', '4 条', '5 条', '6 条'], answer: 1, explain: '长方形有 4 条边，对边相等。' },
  { id: 'm4', stage: '小学', subject: '数学', grade: 2, type: 'fill', difficulty: 2, tag: '乘法',
    stem: '6 × 8 = ？（直接填数字）', answer: '48', explain: '六八四十八，6 × 8 = 48。' },
  { id: 'm5', stage: '小学', subject: '数学', grade: 3, type: 'choice', difficulty: 2, tag: '除法',
    stem: '24 ÷ 6 = ？', options: ['3', '4', '5', '6'], answer: 1, explain: '因为 4 × 6 = 24，所以 24 ÷ 6 = 4。' },
  { id: 'm6', stage: '小学', subject: '数学', grade: 3, type: 'choice', difficulty: 2, tag: '周长',
    stem: '一个正方形的边长是 3 厘米，它的周长是多少？', options: ['6 厘米', '9 厘米', '12 厘米', '3 厘米'], answer: 2, explain: '正方形周长 = 边长 × 4 = 3 × 4 = 12（厘米）。' },
  { id: 'm7', stage: '小学', subject: '数学', grade: 4, type: 'choice', difficulty: 2, tag: '单位换算',
    stem: '1 千米 = ？米', options: ['10', '100', '1000', '10000'], answer: 2, explain: '1 千米 = 1000 米。' },
  { id: 'm8', stage: '小学', subject: '数学', grade: 4, type: 'choice', difficulty: 3, tag: '应用题',
    stem: '鸡兔同笼，共有 8 个头、26 条腿，兔有几只？', options: ['3 只', '4 只', '5 只', '6 只'], answer: 2, explain: '假设全是鸡：8×2=16，少 26-16=10；每只兔多 2 条腿，10÷2=5（只兔）。见“母题动画”。' },
  { id: 'm9', stage: '小学', subject: '数学', grade: 5, type: 'fill', difficulty: 2, tag: '分数',
    stem: '3/4 + 1/4 = ？（结果填最简形式，如“1”）', answer: '1', explain: '分母相同，分子相加：3+1=4，4/4 = 1。' },
  { id: 'm10', stage: '小学', subject: '数学', grade: 5, type: 'choice', difficulty: 3, tag: '相遇问题',
    stem: '两地相距 300 千米，甲车每小时 60 千米、乙车每小时 40 千米，同时相向而行，几小时相遇？', options: ['2 小时', '3 小时', '4 小时', '5 小时'], answer: 1, explain: '速度和 = 60+40 = 100，300 ÷ 100 = 3（小时）。见“母题动画”。' },
  { id: 'm11', stage: '小学', subject: '数学', grade: 6, type: 'choice', difficulty: 2, tag: '圆',
    stem: '一个圆的半径是 2 厘米，它的直径是多少？', options: ['1 厘米', '2 厘米', '4 厘米', '6.28 厘米'], answer: 2, explain: '直径 = 半径 × 2 = 2 × 2 = 4（厘米）。' },
  { id: 'm12', stage: '小学', subject: '数学', grade: 6, type: 'choice', difficulty: 3, tag: '和差问题',
    stem: '两个数的和是 100，差是 20，较小的数是？', options: ['40', '50', '60', '80'], answer: 0, explain: '小数 = (和 - 差) ÷ 2 = (100-20)÷2 = 40。见“母题动画”。' },

  /* ===================== 小学 · 英语 ===================== */
  { id: 'e1', stage: '小学', subject: '英语', grade: 3, type: 'choice', difficulty: 1, tag: '单词',
    stem: '“apple”的中文意思是？', options: ['香蕉', '苹果', '橘子', '葡萄'], answer: 1, explain: 'apple = 苹果。' },
  { id: 'e2', stage: '小学', subject: '英语', grade: 3, type: 'choice', difficulty: 1, tag: '字母',
    stem: '英文字母中，B 后面的字母是？', options: ['A', 'C', 'D', 'E'], answer: 1, explain: '字母顺序：A、B、C、D……，B 后面是 C。' },
  { id: 'e3', stage: '小学', subject: '英语', grade: 4, type: 'choice', difficulty: 2, tag: '名词复数',
    stem: '“cat”的复数形式是？', options: ['cat', 'cats', 'cates', 'caties'], answer: 1, explain: '一般名词加 -s 变复数：cat → cats。' },
  { id: 'e4', stage: '小学', subject: '英语', grade: 4, type: 'choice', difficulty: 2, tag: '颜色',
    stem: '“红色”的英文是？', options: ['blue', 'green', 'red', 'yellow'], answer: 2, explain: 'red = 红色；blue 蓝色，green 绿色，yellow 黄色。' },
  { id: 'e5', stage: '小学', subject: '英语', grade: 5, type: 'choice', difficulty: 2, tag: '日常用语',
    stem: '“How are you?” 的合适回答是？', options: ["I'm fine, thank you.", "I'm nine.", 'It is red.', 'My name is Tom.'], answer: 0, explain: 'How are you? 问状态，答 I\'m fine, thank you. 最合适。' },
  { id: 'e6', stage: '小学', subject: '英语', grade: 6, type: 'fill', difficulty: 2, tag: '动词过去式',
    stem: '写出 “go” 的过去式。', answer: 'went', explain: 'go 是不规则动词，过去式是 went。' },

  /* ===================== 小学 · 科学 ===================== */
  { id: 's1', stage: '小学', subject: '科学', grade: 3, type: 'choice', difficulty: 1, tag: '植物',
    stem: '植物进行光合作用的主要器官是？', options: ['根', '茎', '叶', '花'], answer: 2, explain: '叶片含有叶绿体，是光合作用的主要器官。' },
  { id: 's2', stage: '小学', subject: '科学', grade: 3, type: 'choice', difficulty: 1, tag: '水的沸腾',
    stem: '在标准大气压下，水沸腾时的温度是？', options: ['50℃', '80℃', '100℃', '120℃'], answer: 2, explain: '标准大气压下水的沸点是 100℃。' },
  { id: 's3', stage: '小学', subject: '科学', grade: 4, type: 'choice', difficulty: 1, tag: '天体',
    stem: '地球围绕什么天体公转？', options: ['月球', '太阳', '火星', '北极星'], answer: 1, explain: '地球绕太阳公转，同时绕地轴自转。' },
  { id: 's4', stage: '小学', subject: '科学', grade: 4, type: 'choice', difficulty: 2, tag: '光',
    stem: '雨后彩虹的形成主要与什么有关？', options: ['光的反射', '光的色散', '声音传播', '空气流动'], answer: 1, explain: '阳光经过空气中的小水滴发生折射与色散，形成彩虹。' },
  { id: 's5', stage: '小学', subject: '科学', grade: 5, type: 'choice', difficulty: 2, tag: '磁',
    stem: '两块磁铁的哪两个磁极靠近会互相排斥？', options: ['N 极与 S 极', 'N 极与 N 极', '任意两极', '无法判断'], answer: 1, explain: '同名磁极相互排斥，异名磁极相互吸引。' },
  { id: 'd1', stage: '小学', subject: '科学', grade: 2, type: 'choice', difficulty: 1, tag: '生活常识',
    stem: '过马路时，我们应该？', options: ['闯红灯快跑', '走斑马线、看红绿灯', '边走边看手机', '在马路上追逐'], answer: 1, explain: '过马路要走斑马线，遵守红绿灯，注意安全。' },

  /* ===================== 初中 · 数学 ===================== */
  { id: 'jm1', stage: '初中', subject: '数学', grade: 7, type: 'choice', difficulty: 1, tag: '有理数',
    stem: '计算：(−3) + 5 = ？', options: ['−8', '−2', '2', '8'], answer: 2, explain: '异号相加取绝对值大的符号：5 − 3 = 2。' },
  { id: 'jm2', stage: '初中', subject: '数学', grade: 7, type: 'fill', difficulty: 2, tag: '一元一次方程',
    stem: '解方程 2x − 3 = 7，x = ？', answer: '5', explain: '移项：2x = 10，两边除以 2 得 x = 5。' },
  { id: 'jm3', stage: '初中', subject: '数学', grade: 8, type: 'choice', difficulty: 2, tag: '勾股定理',
    stem: '直角三角形两条直角边为 3 和 4，斜边长为？', options: ['5', '6', '7', '25'], answer: 0, explain: 'a²+b²=c²：3²+4²=9+16=25，c=5。见“母题动画”。' },
  { id: 'jm4', stage: '初中', subject: '数学', grade: 8, type: 'choice', difficulty: 2, tag: '一次函数',
    stem: '一次函数 y = 2x + 1，当 x = 2 时，y = ？', options: ['3', '4', '5', '6'], answer: 2, explain: '代入：y = 2×2 + 1 = 5。' },
  { id: 'jm5', stage: '初中', subject: '数学', grade: 9, type: 'choice', difficulty: 2, tag: '二次根式',
    stem: '√16 = ？', options: ['2', '4', '8', '256'], answer: 1, explain: '因为 4² = 16，所以 √16 = 4。' },
  { id: 'jm6', stage: '初中', subject: '数学', grade: 9, type: 'choice', difficulty: 2, tag: '概率',
    stem: '掷一枚均匀的骰子，朝上的点数为偶数的概率是？', options: ['1/6', '1/3', '1/2', '2/3'], answer: 2, explain: '偶数有 2、4、6 共 3 种，概率 = 3/6 = 1/2。' },

  /* ===================== 初中 · 语文 ===================== */
  { id: 'jc1', stage: '初中', subject: '语文', grade: 9, type: 'choice', difficulty: 2, tag: '文学常识',
    stem: '“先天下之忧而忧，后天下之乐而乐”出自《岳阳楼记》，作者是？', options: ['欧阳修', '范仲淹', '苏轼', '王安石'], answer: 1, explain: '出自北宋范仲淹的《岳阳楼记》。' },
  { id: 'jc2', stage: '初中', subject: '语文', grade: 7, type: 'choice', difficulty: 2, tag: '成语',
    stem: '形容“发愤读书、刻苦学习”的成语是？', options: ['悬梁刺股', '守株待兔', '画蛇添足', '杯弓蛇影'], answer: 0, explain: '“悬梁刺股”形容刻苦学习。' },
  { id: 'jc3', stage: '初中', subject: '语文', grade: 8, type: 'choice', difficulty: 3, tag: '文言实词',
    stem: '“渔人甚异之”中“异”的意思是？', options: ['奇怪（认为……奇怪）', '不同', '分开', '变异'], answer: 0, explain: '“异”作意动用法：以……为异，即“认为……很奇怪”。' },

  /* ===================== 初中 · 英语 ===================== */
  { id: 'je1', stage: '初中', subject: '英语', grade: 8, type: 'fill', difficulty: 2, tag: '一般过去时',
    stem: '用所给词的适当形式填空：He ___ (go) to school yesterday.', answer: 'went', explain: 'yesterday 表过去，go 的过去式为 went。' },
  { id: 'je2', stage: '初中', subject: '英语', grade: 8, type: 'choice', difficulty: 2, tag: '比较级',
    stem: '“tall”的比较级是？', options: ['tall', 'taller', 'tallest', 'more tall'], answer: 1, explain: '单音节形容词加 -er：tall → taller。' },
  { id: 'je3', stage: '初中', subject: '英语', grade: 9, type: 'choice', difficulty: 2, tag: '词汇',
    stem: '“环境”的英文是？', options: ['envelope', 'environment', 'equipment', 'experience'], answer: 1, explain: 'environment = 环境。' },

  /* ===================== 初中 · 物理 ===================== */
  { id: 'jp1', stage: '初中', subject: '物理', grade: 8, type: 'choice', difficulty: 1, tag: '速度',
    stem: '一辆汽车 2 小时行驶 120 千米，它的平均速度是？', options: ['40 km/h', '60 km/h', '120 km/h', '240 km/h'], answer: 1, explain: 'v = s/t = 120 ÷ 2 = 60 km/h。' },
  { id: 'jp2', stage: '初中', subject: '物理', grade: 8, type: 'choice', difficulty: 2, tag: '密度',
    stem: '水的密度约为？', options: ['1.0×10³ kg/m³', '1.0 kg/m³', '0.8×10³ kg/m³', '1.0×10⁻³ kg/m³'], answer: 0, explain: '水的密度约为 1.0×10³ kg/m³（即 1 g/cm³）。' },
  { id: 'jp3', stage: '初中', subject: '物理', grade: 9, type: 'choice', difficulty: 2, tag: '欧姆定律',
    stem: '某导体两端电压为 6 V，电阻为 3 Ω，通过它的电流是？', options: ['0.5 A', '2 A', '3 A', '18 A'], answer: 1, explain: 'I = U/R = 6 ÷ 3 = 2 A。' },

  /* ===================== 初中 · 化学 ===================== */
  { id: 'jh1', stage: '初中', subject: '化学', grade: 9, type: 'choice', difficulty: 1, tag: '元素符号',
    stem: '氧元素的元素符号是？', options: ['H', 'O', 'C', 'N'], answer: 1, explain: '氧 = O；H 氢，C 碳，N 氮。' },
  { id: 'jh2', stage: '初中', subject: '化学', grade: 9, type: 'choice', difficulty: 1, tag: '化学式',
    stem: '水的化学式是？', options: ['H₂O', 'CO₂', 'O₂', 'H₂O₂'], answer: 0, explain: '水由氢、氧组成，化学式为 H₂O。' },
  { id: 'jh3', stage: '初中', subject: '化学', grade: 9, type: 'choice', difficulty: 2, tag: '空气',
    stem: '空气中氧气约占总体积的？', options: ['21%', '50%', '78%', '0.94%'], answer: 0, explain: '空气中氮气约 78%、氧气约 21%。' },

  /* ===================== 初中 · 生物 ===================== */
  { id: 'jb1', stage: '初中', subject: '生物', grade: 7, type: 'choice', difficulty: 1, tag: '细胞',
    stem: '与动物细胞相比，植物细胞特有的结构是？', options: ['细胞膜', '细胞壁', '细胞核', '细胞质'], answer: 1, explain: '植物细胞特有细胞壁、液泡、叶绿体（绿色部分）。' },
  { id: 'jb2', stage: '初中', subject: '生物', grade: 7, type: 'choice', difficulty: 2, tag: '光合作用',
    stem: '光合作用主要在叶绿体中进行，它制造的产物是？', options: ['二氧化碳和水', '有机物和氧气', '有机物和二氧化碳', '氧气和水'], answer: 1, explain: '植物利用光能把二氧化碳和水合成有机物，并释放氧气。' },

  /* ===================== 初中 · 历史 ===================== */
  { id: 'jf1', stage: '初中', subject: '历史', grade: 7, type: 'choice', difficulty: 1, tag: '朝代',
    stem: '中国历史上第一个统一的中央集权封建王朝是？', options: ['夏朝', '商朝', '秦朝', '汉朝'], answer: 2, explain: '公元前 221 年秦始皇统一六国，建立秦朝。' },
  { id: 'jf2', stage: '初中', subject: '历史', grade: 8, type: 'choice', difficulty: 1, tag: '现代史',
    stem: '中华人民共和国成立的时间是？', options: ['1945年10月1日', '1949年10月1日', '1949年7月1日', '1921年7月1日'], answer: 1, explain: '1949 年 10 月 1 日，中华人民共和国成立。' },

  /* ===================== 初中 · 地理 ===================== */
  { id: 'jg1', stage: '初中', subject: '地理', grade: 7, type: 'choice', difficulty: 1, tag: '经纬度',
    stem: '本初子午线是几度经线？', options: ['0°', '90°', '180°', '20°W'], answer: 0, explain: '本初子午线即 0° 经线，是东西经的分界线。' },
  { id: 'jg2', stage: '初中', subject: '地理', grade: 8, type: 'choice', difficulty: 2, tag: '气候',
    stem: '我国季风气候显著，大部分地区降水主要集中在？', options: ['春季', '夏季', '秋季', '冬季'], answer: 1, explain: '受夏季风影响，我国降水主要集中在夏季。' },

  /* ===================== 初中 · 道德与法治 ===================== */
  { id: 'jz1', stage: '初中', subject: '道德与法治', grade: 9, type: 'choice', difficulty: 1, tag: '法律',
    stem: '我国的根本大法是？', options: ['刑法', '民法典', '宪法', '未成年人保护法'], answer: 2, explain: '宪法是国家的根本大法，具有最高法律效力。' },

  /* ===================== 高中 · 数学 ===================== */
  { id: 'gm1', stage: '高中', subject: '数学', grade: 10, type: 'choice', difficulty: 1, tag: '函数',
    stem: '已知 f(x) = x²，则 f(3) = ？', options: ['6', '9', '3', '27'], answer: 1, explain: 'f(3) = 3² = 9。' },
  { id: 'gm2', stage: '高中', subject: '数学', grade: 10, type: 'choice', difficulty: 2, tag: '三角函数',
    stem: 'sin 30° = ？', options: ['1/2', '√2/2', '√3/2', '1'], answer: 0, explain: '特殊角：sin30° = 1/2。' },
  { id: 'gm3', stage: '高中', subject: '数学', grade: 10, type: 'choice', difficulty: 2, tag: '数列',
    stem: '等差数列 2, 5, 8, … 的第 10 项是？', options: ['26', '29', '32', '35'], answer: 1, explain: 'a₁=2，d=3，a₁₀ = 2 + 9×3 = 29。见“母题动画”。' },
  { id: 'gm4', stage: '高中', subject: '数学', grade: 11, type: 'choice', difficulty: 2, tag: '导数',
    stem: '(x²)′ = ？', options: ['x', '2x', 'x²', '2'], answer: 1, explain: '幂函数求导：(xⁿ)′ = n·xⁿ⁻¹，故 (x²)′ = 2x。' },
  { id: 'gm5', stage: '高中', subject: '数学', grade: 10, type: 'choice', difficulty: 2, tag: '对数',
    stem: 'log₂ 8 = ？', options: ['2', '3', '4', '8'], answer: 1, explain: '因为 2³ = 8，所以 log₂8 = 3。' },
  { id: 'gm6', stage: '高中', subject: '数学', grade: 10, type: 'choice', difficulty: 2, tag: '平面向量',
    stem: '已知向量 a = (1, 2)，b = (3, 4)，则 a·b = ？', options: ['7', '10', '11', '14'], answer: 2, explain: '数量积 a·b = 1×3 + 2×4 = 3 + 8 = 11。' },

  /* ===================== 高中 · 语文 ===================== */
  { id: 'gc1', stage: '高中', subject: '语文', grade: 11, type: 'choice', difficulty: 2, tag: '名句默写',
    stem: '“落霞与孤鹜齐飞，秋水共长天一色”出自？', options: ['《滕王阁序》', '《岳阳楼记》', '《赤壁赋》', '《兰亭集序》'], answer: 0, explain: '出自唐代王勃的《滕王阁序》。' },
  { id: 'gc2', stage: '高中', subject: '语文', grade: 10, type: 'choice', difficulty: 2, tag: '文言文',
    stem: '“师者，所以传道受业解惑也”出自？', options: ['《师说》', '《劝学》', '《论语》', '《孟子》'], answer: 0, explain: '出自唐代韩愈的《师说》。' },

  /* ===================== 高中 · 英语 ===================== */
  { id: 'ge1', stage: '高中', subject: '英语', grade: 10, type: 'choice', difficulty: 2, tag: '定语从句',
    stem: 'The book ___ I bought yesterday is very interesting. （关系代词）', options: ['who', 'which', 'what', 'whose'], answer: 1, explain: '先行词是物（book），从句缺宾语，用 which 或 that。' },
  { id: 'ge2', stage: '高中', subject: '英语', grade: 11, type: 'fill', difficulty: 2, tag: '虚拟语气',
    stem: 'If I ___ (be) you, I would accept the offer. 用 be 的适当形式填空。', answer: 'were', explain: '与现在事实相反的虚拟条件句，be 动词用 were。' },

  /* ===================== 高中 · 物理 ===================== */
  { id: 'gp1', stage: '高中', subject: '物理', grade: 10, type: 'choice', difficulty: 1, tag: '牛顿定律',
    stem: '一切物体不受外力作用时，总保持静止或匀速直线运动状态，这是？', options: ['牛顿第一定律', '牛顿第二定律', '牛顿第三定律', '万有引力定律'], answer: 0, explain: '即惯性定律，是牛顿第一定律。' },
  { id: 'gp2', stage: '高中', subject: '物理', grade: 10, type: 'choice', difficulty: 1, tag: '运动学',
    stem: '匀速直线运动中，速度 v 与路程 s、时间 t 的关系是？', options: ['v = s·t', 'v = s / t', 'v = t / s', 'v = s + t'], answer: 1, explain: '速度定义式 v = s / t。' },
  { id: 'gp3', stage: '高中', subject: '物理', grade: 11, type: 'choice', difficulty: 2, tag: '机械能',
    stem: '质量为 m、速度为 v 的物体，其动能为？', options: ['mv', '½mv', '½mv²', 'mv²'], answer: 2, explain: '动能 Ek = ½mv²。' },

  /* ===================== 高中 · 化学 ===================== */
  { id: 'gh1', stage: '高中', subject: '化学', grade: 10, type: 'choice', difficulty: 2, tag: '物质的量',
    stem: '1 mol 任何物质所含的粒子数约为？', options: ['6.02×10²³', '3.01×10²³', '1×10²³', '6.02×10²²'], answer: 0, explain: '阿伏加德罗常数 NA ≈ 6.02×10²³ /mol。' },
  { id: 'gh2', stage: '高中', subject: '化学', grade: 10, type: 'choice', difficulty: 2, tag: '氧化还原',
    stem: '氧化还原反应的本质是？', options: ['电子转移', '化合价不变', '生成沉淀', '放出热量'], answer: 0, explain: '氧化还原反应的本质是电子转移（表现为化合价升降）。' },
  { id: 'gh3', stage: '高中', subject: '化学', grade: 10, type: 'choice', difficulty: 2, tag: '元素周期律',
    stem: '同一周期从左到右，主族元素的原子半径总体？', options: ['增大', '减小', '不变', '先增后减'], answer: 1, explain: '同周期从左到右核电荷数增大，原子半径总体减小。' },

  /* ===================== 高中 · 生物 ===================== */
  { id: 'gb1', stage: '高中', subject: '生物', grade: 10, type: 'choice', difficulty: 1, tag: '遗传物质',
    stem: 'DNA 双螺旋结构模型由谁提出？', options: ['孟德尔', '沃森和克里克', '达尔文', '摩尔根'], answer: 1, explain: '1953 年沃森和克里克提出 DNA 双螺旋结构模型。' },
  { id: 'gb2', stage: '高中', subject: '生物', grade: 10, type: 'choice', difficulty: 1, tag: '细胞呼吸',
    stem: '真核细胞有氧呼吸的主要场所是？', options: ['细胞质基质', '线粒体', '核糖体', '高尔基体'], answer: 1, explain: '有氧呼吸第二、三阶段在线粒体进行，是主要场所。' },

  /* ===================== 高中 · 历史 ===================== */
  { id: 'gf1', stage: '高中', subject: '历史', grade: 10, type: 'choice', difficulty: 1, tag: '近代史',
    stem: '中国共产党成立于哪一年？', options: ['1919年', '1921年', '1927年', '1949年'], answer: 1, explain: '1921 年 7 月，中国共产党第一次全国代表大会召开，宣告建党。' },
  { id: 'gf2', stage: '高中', subject: '历史', grade: 11, type: 'choice', difficulty: 2, tag: '世界史',
    stem: '文艺复兴的核心思想是？', options: ['人文主义', '理性主义', '禁欲主义', '君权神授'], answer: 0, explain: '文艺复兴以人文主义为核心，强调人的价值与现世幸福。' },

  /* ===================== 高中 · 地理 ===================== */
  { id: 'gg1', stage: '高中', subject: '地理', grade: 10, type: 'choice', difficulty: 1, tag: '地球运动',
    stem: '地球自转的方向是？', options: ['自东向西', '自西向东', '自南向北', '自北向南'], answer: 1, explain: '地球自西向东自转（从北极上空看为逆时针）。' },
  { id: 'gg2', stage: '高中', subject: '地理', grade: 10, type: 'choice', difficulty: 2, tag: '大气',
    stem: '对流层气温随海拔升高总体？', options: ['升高', '降低', '不变', '先升后降'], answer: 1, explain: '对流层气温随高度升高而降低，约每上升 100 米降 0.6℃。' },

  /* ===================== 高中 · 思想政治 ===================== */
  { id: 'gz1', stage: '高中', subject: '思想政治', grade: 10, type: 'choice', difficulty: 1, tag: '政治制度',
    stem: '我国的根本政治制度是？', options: ['人民代表大会制度', '多党合作制度', '民族区域自治制度', '基层群众自治制度'], answer: 0, explain: '人民代表大会制度是我国的根本政治制度。' },
  { id: 'gz2', stage: '高中', subject: '思想政治', grade: 11, type: 'choice', difficulty: 2, tag: '经济生活',
    stem: '价值规律要求商品交换以（　）为基础，实行等价交换。', options: ['使用价值', '价值', '供求关系', '个别劳动时间'], answer: 1, explain: '价值规律要求商品交换以价值量为基础，实行等价交换。' },
];
