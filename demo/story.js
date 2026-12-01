/* 栖灵概念演示 · 剧本
   每页是一串步骤，引擎（engine.js）按顺序演出。
   步骤类型：
     sheet  整屏（章节卡、结尾）      scene  换景（光线、时钟、站位）
     narr   旁白                      poke   提示观众去戳某个角色
     say    说话（可带便条 note）     dream  梦话
     card   卡片（事实卡、日记、旅行簿、牌桌、留影……）
     notes  对照便条（两张并排）      pipe   幕后流水线的一格
     reply  回复（观众替「你」选择）  fx     角色状态（安静、小灯……）
     zhupi  提前显示朱批              goto   跳到某页
   文本里的 {by:'p3', v:[…]} 表示按第 3 页的回复选择取值。 */

const CAST = { qingli: '青璃', mianmian: '绵绵', zhifou: '知否', plush: '青璃（毛绒）' };

const CHAPTERS = [
  { name: '一 正在验证', pages: [1, 2, 3, 4, 5, 6, 7] },
  { name: '二 完整规划', pages: [8, 9, 10] },
  { name: '三 未来方向', pages: [11, 12, 13] },
];

const HOME = { qingli: 'left', mianmian: 'right', zhifou: 'hidden' };

const PAGES = [
  /* ── 封面 ── */
  { no: 0, light: 'cover', mode: 'cover', clock: '', cast: { qingli: 'cvl', mianmian: 'cvr', zhifou: 'hidden' },
    steps: [{ t: 'narr', text: '这是一个人，和两只栖灵的一天。' }] },

  /* ── 第 1 页 ── */
  { no: 1, light: 'morning', clock: '8:29', cast: { qingli: 'off', mianmian: 'right', zhifou: 'hidden' },
    zhupi: '两只栖灵各有性情，彼此认识，会拌嘴、互起外号；被戳的反应由性情决定。',
    steps: [
      { t: 'sheet', kind: 'chapter', n: '第一章', title: '正在验证', sub: '接上两个现成的器：B 站和备忘录。' },
      { t: 'narr', text: '你打开电脑。' },
      { t: 'say', who: 'qingli', face: 'happy', move: 'peek', text: '早——！今天也是摸鱼的好天气！' },
      { t: 'say', who: 'mianmian', face: 'neutral', text: '晨报马上就到，你别闹。' },
      { t: 'poke', who: 'qingli', text: '戳戳青璃试试。' },
      { t: 'say', who: 'qingli', face: 'dizzy', motion: 'shake', text: '哇——别戳头！会变笨的！',
        note: { fields: [['事件', '被戳'], ['心情', '不错']], options: ['撒娇抱怨', '假装生气', '戳回去'], pick: 0 } },
      { t: 'say', who: 'mianmian', face: 'squint', text: '放心，大笨鱼不会更笨了。',
        note: { fields: [['事件', '接话'], ['情境', '对方犯傻']], label: '称呼',
                options: ['青璃', '大青鱼（日常）', '大笨鱼（打趣）'], pick: 2 } },
      { t: 'say', who: 'qingli', face: 'surprised', motion: 'jump', text: '黑心棉——！你站哪边的！' },
      { t: 'say', who: 'qingli', face: 'surprised', act: '转向你', text: '你评评理！' },
      { t: 'reply', options: [
        { label: '我站青璃这边。', then: [
          { t: 'say', who: 'qingli', face: 'love', text: '听到没！黑心棉！' },
          { t: 'say', who: 'mianmian', face: 'squint', text: '……晨报照样要看。' }] },
        { label: '我站绵绵这边。', then: [
          { t: 'say', who: 'qingli', face: 'surprised', motion: 'jump', text: '叛徒！你也是黑心棉！' },
          { t: 'say', who: 'mianmian', face: 'neutral', text: '明智。' }] },
        { label: '你们俩别吵了。', then: [
          { t: 'say', who: 'qingli', face: 'squint', text: '是她先说我笨的……' },
          { t: 'say', who: 'mianmian', face: 'neutral', text: '嗯，不吵了。', act: '又小声补了一句' },
          { t: 'say', who: 'mianmian', face: 'squint', text: '大笨鱼。' }] },
      ] },
    ] },

  /* ── 第 2 页 ── */
  { no: 2, light: 'morning', clock: '8:29',
    zhupi: '绵绵的工作来自真实接入的备忘录管家，只读。事实放卡片，情绪放台词，数字只出现在卡片上。',
    steps: [
      { t: 'scene', clock: '8:30' },
      { t: 'say', who: 'mianmian', face: 'neutral', text: '晨报到了。先说要紧的。',
        note: { fields: [['事件', '晨报'], ['情境', '主人刚开机']], options: ['全部念一遍', '只提最急一件', '先问候再说'], pick: 1,
                after: [['规则', '数字只上卡片']] } },
      { t: 'card', title: '今日晨报', rows: [['周会准备', '今天 14:00，笔记只有标题'], ['妈妈的生日', '还有 5 天'], ['读书笔记', '3 天没更新']],
        src: '来源：备忘录（只读），每天 08:30 自动汇总' },
      { t: 'say', who: 'mianmian', face: 'neutral', text: '下午的周会，你的笔记只有一个标题。我不说第二遍。' },
      { t: 'reply', options: [
        { label: '知道了，午饭前写完。', then: [{ t: 'say', who: 'mianmian', face: 'neutral', text: '嗯，我记下了。' }] },
        { label: '能不能晚点再说……', then: [{ t: 'say', who: 'mianmian', face: 'squint', text: '……那午饭后再说一遍。破例。' }] },
      ] },
      { t: 'say', who: 'qingli', face: 'happy', text: '妈妈生日！我们去 B 站找礼物灵感吧！' },
      { t: 'say', who: 'mianmian', face: 'squint', text: '大笨鱼，先开会。' },
      { t: 'say', who: 'qingli', face: 'squint', text: '……好嘛。' },
    ] },

  /* ── 第 3 页 ── */
  { no: 3, light: 'noon', clock: '12:30',
    zhupi: '青璃旁听的是真实接入的 dsh-bili-scroll。什么时候打扰你由导演决定，所以她憋到午休才开口；她分享的发现也和你今天的事有关。',
    steps: [
      { t: 'fx', add: { qingli: 'phone' } },
      { t: 'narr', text: '青璃憋了一上午，等你午休才跳出来。' },
      { t: 'say', who: 'qingli', face: 'surprised', motion: 'jump', text: '找到了找到了！你快看！',
        note: { fields: [['事件', '旁听 B 站，发现和「妈妈生日」相关的视频'], ['情境', '上午主人在工作，先压着；现在午休']],
                options: ['跳起来分享', '留到晚上', '只提一句'], pick: 0 } },
      { t: 'card', kind: 'video', title: 'B 站视频', video: '手作｜给妈妈织一盏会发光的毛线花灯', meta: '小满手作　12.3 万播放',
        src: '来源：dsh-bili-scroll（青璃今天刷了 47 个视频）' },
      { t: 'say', who: 'qingli', face: 'love', text: '毛线花灯！妈妈一定喜欢！我记在小本子上了！' },
      { t: 'reply', options: [
        { label: '好看！就做这个。', then: [{ t: 'say', who: 'qingli', face: 'love', text: '耶！那我去找毛线颜色！' }] },
        { label: '有点难吧，我手笨。', then: [
          { t: 'say', who: 'qingli', face: 'happy', text: '没事！我陪你一起笨！',
            note: { fields: [['事件', '主人有点泄气']], options: ['安慰', '鼓励', '陪着一起'], pick: 2 } },
          { t: 'say', who: 'mianmian', face: 'squint', text: '这句倒是真的。' }] },
        { label: '先吃饭。', then: [{ t: 'say', who: 'qingli', face: 'sleep', text: '好吧……那吃完再说！' }] },
      ] },
      { t: 'say', who: 'mianmian', face: 'neutral', text: '来得及。周会之后再看。' },
      { t: 'say', who: 'qingli', face: 'happy', text: '说好了哦！' },
    ] },

  /* ── 第 4 页 ── */
  { no: 4, light: 'afternoon', clock: '13:50',
    zhupi: '同一件事，性情不同，导演给的候选和选择就不同。性格模板决定她怎么表达，不决定她在不在乎。',
    steps: [
      { t: 'narr', text: '周会前，你写完了周会笔记。' },
      { t: 'card', title: '备忘录更新', rows: [['周会准备', '刚刚更新，新增 6 条要点']], src: '来源：备忘录（只读）' },
      { t: 'say', who: 'qingli', face: 'happy', motion: 'jump', text: '写完啦！！你超厉害！奖励你看一个视频！' },
      { t: 'say', who: 'mianmian', face: 'neutral', text: '嗯。' },
      { t: 'notes', pair: [
        { who: 'qingli', fields: [['事件', '主人写完周会笔记'], ['心情', '好'], ['性情', '外放']],
          options: ['欢呼', '夸奖', '撒娇要奖励'], pick: [0, 2] },
        { who: 'mianmian', fields: [['事件', '同左'], ['心情', '满意'], ['性情', '克制']],
          options: ['当面夸', '只点头', '点头后小声夸一句'], pick: 2 } ] },
      { t: 'say', who: 'mianmian', face: 'squint', act: '小声', text: '……标题起得不错。' },
      { t: 'say', who: 'qingli', face: 'surprised', motion: 'jump', text: '黑心棉夸人了！！' },
      { t: 'reply', options: [
        { label: '谢谢绵绵。', then: [{ t: 'say', who: 'mianmian', face: 'neutral', text: '……去开会吧。' }] },
        { label: '那我能看视频吗？', then: [
          { t: 'say', who: 'mianmian', face: 'squint', text: '开完会。' },
          { t: 'say', who: 'qingli', face: 'happy', text: '我先帮你占好位置！' }] },
      ] },
    ] },

  /* ── 第 5 页 ── */
  { no: 5, light: 'dusk', clock: '18:30',
    zhupi: '她记得你说过的话，也会对自己的糗事装忘。记错、装忘只限她自己的小事，关于你的事实永远如实。日记是她们共同的回忆，也是聊天的素材。',
    steps: [
      { t: 'narr', text: '下班了。' },
      { t: 'say', who: 'qingli', face: 'happy', text: '周会开完啦！说好的，看视频！' },
      { t: 'say', who: 'qingli', face: 'love',
        text: { by: 'p3', v: ['你中午说就做这个！我把毛线颜色都挑好了！', '你中午说自己手笨，我不信！我找了个最简单的版本！', '你中午说先吃饭，饭吃了，会也开了，该看了吧！'] },
        note: { fields: [['事件', '想起中午主人说的话'], ['来自', '今天的记忆']], options: ['直接提', '不提'], pick: 0 } },
      { t: 'say', who: 'mianmian', face: 'neutral', text: '记性这么好，怎么不记得自己的外号是怎么来的。' },
      { t: 'say', who: 'qingli', face: 'surprised', motion: 'jump', text: '我、我不记得了！',
        note: { fields: [['事件', '被提起自己的糗事'], ['性情', '要面子']], options: ['承认', '装忘', '转移话题'], pick: 1 } },
      { t: 'card', kind: 'diary', owner: '绵绵的日记', sub: '成长账本',
        lines: ['11月14日　新外号「大笨鱼」', '来历：青璃把「周会」听成「粥会」，', '问了一下午要喝什么粥。'] },
      { t: 'say', who: 'qingli', face: 'squint', text: '那是……那是我故意的！' },
      { t: 'reply', options: [
        { label: '我记得，是粥会。', then: [
          { t: 'say', who: 'qingli', face: 'dizzy', motion: 'shake', text: '连你也——！' },
          { t: 'say', who: 'mianmian', face: 'squint', text: '记性比大笨鱼好。' }] },
        { label: '我不记得了。', then: [
          { t: 'say', who: 'qingli', face: 'love', text: '看吧！没人记得！' },
          { t: 'say', who: 'mianmian', face: 'neutral', text: '在我日记里记着。' }] },
      ] },
    ] },

  /* ── 第 6 页 ── */
  { no: 6, light: 'night', clock: '22:40',
    zhupi: '嘴毒的绵绵在你累的时候变温柔，但温柔的样子是她自己的：不说漂亮话，只替你把事情收好。转变是一条平滑的曲线，从她改口叫大名开始。',
    steps: [
      { t: 'narr', text: '你还在改周会笔记。' },
      { t: 'say', who: 'qingli', face: 'happy', text: '还不睡！要不要看会儿花灯视频提提神？' },
      { t: 'reply', options: [{ label: '今天好累……', then: [] }, { label: '（不说话）', then: [] }] },
      { t: 'say', who: 'mianmian', face: 'neutral', text: '青璃，今天先别闹。', autoNote: true,
        note: { fields: [['依据', { by: 'p6', v: ['主人明说累了', '主人没回应；深夜；还在改同一篇笔记'] }],
                         ['称呼', '从外号切回大名']],
                curve: true, options: ['劝睡', '陪着', '替主人收尾'], pick: [0, 2] } },
      { t: 'say', who: 'qingli', face: 'surprised', text: '……你叫我青璃？' },
      { t: 'say', who: 'qingli', face: 'sleep', move: 'edge', act: '安静地坐到屏幕边', text: '那我陪你坐一会儿。' },
      { t: 'say', who: 'mianmian', face: 'neutral', text: '笔记够用了。剩下的明早<span class="fact">八点半</span>我提醒你。去睡吧。' },
      { t: 'card', kind: 'diaries' },
      { t: 'dream', who: 'qingli', text: '花灯……漂在一大锅粥里……大家都来开粥会……',
        note: { fields: [['素材', '今天的花灯视频，反复提到的周会和「粥会」'], ['幻想', '漂在粥里']], after: [['醒来', '编造的部分会散掉']] } },
    ] },

  /* ── 第 7 页：幕后 ── */
  { no: 7, light: 'backstage', clock: '22:40', cast: { qingli: 'hidden', mianmian: 'hidden', zhifou: 'hidden' },
    zhupi: '做什么、怎么称呼、哪些事实必须准确，由本地导演决定；云端只负责把话说好；最后由本地把关。事实可以一直不出本地。第一版导演用规则实现，目标是本地小模型。',
    steps: [
      { t: 'scene', ghost: '回到第 6 页那一刻，绵绵说：「青璃，今天先别闹。」这句话是怎么来的？' },
      { t: 'pipe', i: 0, h: '发生了什么', where: '本地',
        body: ['深夜', { by: 'p6', v: ['主人说累了', '主人没回应'] }, '还在改同一篇笔记', '青璃刚邀请看视频'] },
      { t: 'pipe', i: 1, h: '本地导演', where: '本地',
        body: ['读取：绵绵的人格档案（克制、嘴毒）', '挑出的记忆：早上催过周会笔记；今晚的关切曲线',
               '便条：关切高；称呼用大名；候选：劝睡、陪着、替主人收尾', '事实栏：<span class="ph">提醒时间</span> = 08:30'] },
      { t: 'pipe', i: 2, h: '云端演员', where: '云端', cloud: true,
        body: ['选了：替主人收尾，加上劝睡', '<span class="q">「青璃，今天先别闹。」</span>',
               '<span class="q">「笔记够用了。剩下的明早 <span class="ph">提醒时间</span> 我提醒你。去睡吧。」</span>',
               '<span class="small">云端只看到便条，看不到你的笔记内容和提醒时间</span>'] },
      { t: 'pipe', i: 3, h: '本地核对', where: '本地',
        body: ['<span class="ok">✓</span>选的是候选之一', '<span class="ok">✓</span>称呼是大名',
               '<span class="ok">✓</span>占位符已填：<span class="ph">提醒时间</span> 换成「八点半」', '<span class="ok">✓</span>没有越界内容', '上屏。'] },
      { t: 'narr', text: '本地决意，云上成言。' },
    ] },

  /* ── 第 8 页 ── */
  { no: 8, light: 'morning', clock: '8:00',
    zhupi: '梦里编的事，她可能会短暂当真，被纠正就放下，过一会儿也会自己散掉。只有真实发生过的事，才能经由梦以碎片的形式回到记忆里。',
    steps: [
      { t: 'sheet', kind: 'chapter', n: '第二章', title: '完整规划', sub: '记忆、梦、游戏和做客。' },
      { t: 'say', who: 'qingli', face: 'love', text: '早！昨天你是不是请大家喝粥了？还有花灯漂在里面！',
        note: { fields: [['状态', '刚醒，迷糊程度高'], ['请喝粥', '来自梦，是编造的']], options: ['肯定地说', '试探着问'], pick: 1 } },
      { t: 'reply', options: [
        { label: '那是你做的梦吧。', then: [{ t: 'say', who: 'qingli', face: 'surprised', motion: 'jump', text: '诶？！那、那一定是梦里的你请的！' }] },
        { label: '对啊，好喝吗？', then: [
          { t: 'say', who: 'qingli', face: 'happy', text: '好喝！！' },
          { t: 'say', who: 'mianmian', face: 'squint', text: '主人逗你的。你又把梦当真了。' }] },
      ] },
      { t: 'say', who: 'qingli', face: 'sleep', text: '梦里的粥明明那么香……' },
      { t: 'say', who: 'qingli', face: 'surprised', motion: 'jump', text: '啊！不过梦里还想起一件真的事——你是不是说过想学织毛线？',
        note: { fields: [['碎片', '想学织毛线'], ['来自', '发生的事（L0），原本已淡出记忆'], ['为什么是它', '和眼下的花灯相关，优先回来']] } },
      { t: 'card', title: '记忆找回', rows: [['11月3日', '你说：「好想学织毛线啊。」'], ['经由', '梦（碎片），已与原文核对']],
        src: '来源：发生的事（L0）' },
      { t: 'say', who: 'qingli', face: 'love', text: '那毛线花灯就是天意嘛！' },
      { t: 'say', who: 'mianmian', face: 'neutral', text: '今晚说好的牌局，别忘了。' },
    ] },

  /* ── 第 9 页 ── */
  { no: 9, light: 'night', clock: '21:00',
    zhupi: '规则和出牌由游戏程序负责，每只栖灵只看得到自己的牌；性情决定打法。陪你玩不是为了赢你，而是像个有脾气的牌友。她们也会把你往真实的朋友那里推。',
    steps: [
      { t: 'narr', text: '你叫了地主。青璃和绵绵是一伙的农民。' },
      { t: 'card', kind: 'table', stage: 0,
        note: { who: 'qingli', fields: [['看得到', '自己的牌和桌面'], ['看不到', '绵绵的牌，你的牌']], after: [['保证', '由游戏程序隔开']] } },
      { t: 'say', who: 'qingli', face: 'happy', text: '我手气超好！' },
      { t: 'card', kind: 'table', stage: 1 },
      { t: 'narr', text: '绵绵打出一手顺子，眼看就要走完。' },
      { t: 'card', kind: 'table', stage: 2,
        note: { who: 'qingli', fields: [['出牌', '游戏程序给出几手合法出牌，标好强弱'], ['性情', '冲动，爱出炸弹']],
                options: ['过', '压一手小牌', '炸弹'], pick: 2 } },
      { t: 'say', who: 'mianmian', face: 'squint', text: '……大笨鱼，我们是一伙的。' },
      { t: 'say', who: 'qingli', face: 'dizzy', motion: 'shake', text: '我、我以为你是地主！' },
      { t: 'reply', options: [
        { label: '谢谢青璃送我一局。', then: [
          { t: 'say', who: 'qingli', face: 'surprised', motion: 'jump', text: '不许谢！！' },
          { t: 'say', who: 'mianmian', face: 'neutral', text: '下一局我自己打。' }] },
        { label: '没事，下一局还有机会。', then: [
          { t: 'say', who: 'qingli', face: 'happy', text: '下一局我炸你！' },
          { t: 'say', who: 'mianmian', face: 'squint', text: '炸对人就行。' }] },
      ] },
      { t: 'say', who: 'mianmian', face: 'neutral', text: '牌桌太安静了。下次叫上你的朋友，凑一桌热闹的。' },
    ] },

  /* ── 第 10 页 ── */
  { no: 10, light: 'afternoon', clock: '周六 15:00',
    zhupi: '跨电脑传递的只有人设文件和旅行簿；旅行簿只能取材于社交信息框，主人的真实信息在机制上进不来。去程你勾选，返程朋友只能偷看时涂黑。访客离开后实例销毁，所以涂黑那行，连青璃自己也不知道写过什么。',
    steps: [
      { t: 'say', who: 'qingli', face: 'happy', text: '知否请我去做客！我想带这些故事去讲，你帮我挑挑？' },
      { t: 'card', kind: 'travel-out',
        note: { who: 'qingli', fields: [['规则', '没勾选的条目，对方那边不留任何痕迹']] } },
      { t: 'reply', options: [
        { label: '都带上吧。', then: [{ t: 'say', who: 'qingli', face: 'love', text: '出发！' }] },
        { label: '别带「主人想学织毛线」。', untick: 4, then: [{ t: 'say', who: 'qingli', face: 'surprised', text: '诶？……也对，那是秘密！' }] },
      ] },
      { t: 'scene', light: 'friend', clock: '周六 15:20', cast: { qingli: 'left', mianmian: 'hidden', zhifou: 'right' }, clear: true },
      { t: 'narr', text: '与此同时，常老师的电脑上。' },
      { t: 'say', who: 'qingli', face: 'happy', text: '我跟你说，那天斗地主，我炸了……一个人！' },
      { t: 'say', who: 'zhifou', text: '来，我们一起看这个视频！',
        note: { who: 'zhifou', fields: [['模式', '待客：只依据社交信息框和自己的性格，不读常老师的记忆'], ['进信息框', '一起看了视频（自动记录）']] } },
      { t: 'card', kind: 'travel-peek' },
      { t: 'say', who: 'qingli', face: 'surprised', motion: 'jump', text: '你、你在偷看我的旅行簿？！',
        note: { who: 'qingli', fields: [['事件', '发现被偷看'], ['性情', '迷糊，本来不容易发现；嘴上生气，很快消气']],
                options: ['生气', '装没看见', '写进见闻'], pick: 2 } },
      { t: 'card', kind: 'photo' },
      { t: 'scene', light: 'afternoon', clock: '周六 17:00', cast: HOME, clear: true },
      { t: 'narr', text: '青璃回来了。' },
      { t: 'card', kind: 'travel-back' },
      { t: 'say', who: 'qingli', face: 'dizzy', text: '涂黑那行写的什么来着……我自己都不记得了！' },
      { t: 'say', who: 'mianmian', face: 'squint', text: '涂黑的，谁也看不见。' },
    ] },

  /* ── 第 11 页 ── */
  { no: 11, light: 'morning', clock: '9:40',
    zhupi: '感知只读状态，不读内容：有没有在放歌、麦克风是不是开着，处理全在本地。系统本身也是一个器，提供「让她旁听」的能力。她因此知道什么时候可以闹，什么时候该安静。',
    steps: [
      { t: 'sheet', kind: 'chapter', n: '第三章', title: '未来方向', sub: '感知，和一副真正的身体。' },
      { t: 'card', kind: 'sense', title: '她感知到', rows: [['正在播放', '《晴天里的鲸》'], ['来自', '系统的「正在播放」信息，只有歌名和歌手，不录音']] },
      { t: 'say', who: 'qingli', face: 'happy', act: '跟着节奏摇晃', text: '这首我会！',
        note: { fields: [['感知', '在放音乐，场合轻松'], ['青璃', '外放，跟着动'], ['绵绵', '克制，只是脚打拍子']] } },
      { t: 'fx', add: { qingli: 'sway' } },
      { t: 'say', who: 'mianmian', face: 'neutral', act: '脚在打拍子', text: '……还行。' },
      { t: 'scene', clock: '10:00' },
      { t: 'fx', remove: { qingli: 'sway' } },
      { t: 'card', kind: 'sense', title: '她感知到', rows: [['麦克风和摄像头', '正在使用'], ['判断', '你在开会'], ['来自', '只读取设备「是否在用」，不听内容']] },
      { t: 'fx', add: { qingli: 'hush', mianmian: 'hush' }, faces: { qingli: 'neutral', mianmian: 'neutral' } },
      { t: 'narr', text: '两只栖灵同时安静下来：青璃捂住嘴，绵绵比了个「嘘」。' },
      { t: 'fx', lamp: true },
      { t: 'narr', text: '会开到一半，青璃身上亮起一盏小灯。',
        note: { who: 'qingli', fields: [['事件', 'B 站有了新发现'], ['情境', '主人在开会']], options: ['立刻说', '等会后再说', '只亮一盏小灯'], pick: 2 } },
      { t: 'scene', clock: '10:45', clear: true },
      { t: 'fx', remove: { qingli: 'hush', mianmian: 'hush' }, lamp: false },
      { t: 'narr', text: '会议结束，麦克风关了。' },
      { t: 'say', who: 'qingli', face: 'surprised', motion: 'jump', text: '憋死我了！刚才刷到一个超好笑的视频！' },
      { t: 'say', who: 'mianmian', face: 'neutral', text: '会开得怎么样？' },
      { t: 'reply', options: [
        { label: '挺顺利。', then: [
          { t: 'say', who: 'mianmian', face: 'neutral', text: '嗯，我就知道。' },
          { t: 'say', who: 'qingli', face: 'happy', text: '那可以看视频了！' }] },
        { label: '被老板说了……', then: [
          { t: 'say', who: 'mianmian', face: 'neutral', text: '青璃，视频晚点再说。' },
          { t: 'say', who: 'qingli', face: 'sleep', text: '嗯……我陪你。' }] },
      ] },
    ] },

  /* ── 第 12 页 ── */
  { no: 12, light: 'night', mode: 'photo', clock: '', cast: { qingli: 'hidden', mianmian: 'hidden', zhifou: 'hidden' },
    zhupi: '器日新，灵常在。同一个青璃，从屏幕走进了毛绒玩具。身体只负责感觉和发声，性情和记忆都留在你的电脑里，跟着她走。',
    steps: [
      { t: 'card', kind: 'sense', title: '她感知到', rows: [['头顶', '被轻轻摸了两下'], ['来自', '毛绒玩具里的触摸传感器']] },
      { t: 'say', who: 'plush', text: '嘿嘿……再摸一下！' },
      { t: 'say', who: 'plush', text: '跟你说个秘密……那天斗地主，我其实是故意炸绵绵的。',
        note: { who: 'qingli', pos: 'right', fields: [['事件', '被摸头，心情好'], ['想起', '斗地主炸了队友，记忆还很清晰'], ['性情', '要面子']],
                options: ['撒娇', '讲那天的事', '装睡'], pick: 1, after: [['嘴硬', '把糗事说成「故意的」，只限她自己的小事']] } },
      { t: 'scene', cast: { qingli: 'hidden', mianmian: 'laptop', zhifou: 'hidden' } },
      { t: 'say', who: 'mianmian', face: 'squint', act: '在电脑里', text: '我听见了，大笨鱼。' },
      { t: 'say', who: 'plush', text: '呜……毛绒的身体捂不了耳朵！' },
      { t: 'reply', options: [
        { label: '那天你明明说以为她是地主。', then: [{ t: 'say', who: 'plush', text: '那、那是战术！' }] },
        { label: '（再摸摸头）', then: [{ t: 'say', who: 'plush', text: '嘿嘿……那就原谅我啦。' }] },
      ] },
      { t: 'narr', text: '换了一副身体，还是那个她。' },
    ] },

  /* ── 第 13 页 ── */
  { no: 13, light: 'sky', clock: '23:00', cast: { qingli: 'cl', mianmian: 'cr', zhifou: 'hidden' },
    zhupi: '任何器，只要提供三种能力中的任意一种，就能让栖灵栖身。性情和记忆属于灵，不属于器。',
    steps: [
      { t: 'narr', text: '这几天，她们栖身过很多器。' },
      { t: 'card', kind: 'qi' },
      { t: 'zhupi' },
      { t: 'say', who: 'qingli', face: 'happy', text: '下次我想住进游戏机里！' },
      { t: 'say', who: 'mianmian', face: 'squint', text: '住进哪儿，都还是大笨鱼。' },
      { t: 'reply', options: [
        { label: '晚安。', then: [
          { t: 'say', who: 'qingli', face: 'sleep', text: '晚安～' },
          { t: 'say', who: 'mianmian', face: 'neutral', text: '晚安，明早见。' }] },
        { label: '再看一遍？', then: [
          { t: 'say', who: 'qingli', face: 'surprised', motion: 'jump', text: '从头来？！好耶！' },
          { t: 'goto', page: 0 }] },
      ] },
      { t: 'sheet', kind: 'end' },
    ] },
];

/* 卡片里的固定内容 */
const QI = [
  { h: '让她旁听', items: [['备忘录', 2], ['B 站', 3], ['系统状态', 11]] },
  { h: '听她的意思', items: [['斗地主', 9], ['绘图 Agent', 10]] },
  { h: '给她身体', items: [['桌面', 1], ['毛绒玩具', 12]] },
];
const TRAVEL_OUT = ['我在 B 站找到了超好看的毛线花灯', '那天斗地主，我炸了……一个人', '我梦见了一大锅粥', '黑心棉昨天夸人了', '主人想学织毛线'];
