// Interface-only localization. Existing English/Arabic educational translations
// remain content, rather than replacing word meanings with the answer in Hanzi.
const hpChineseOriginalApplyLang = applyLang;
applyLang = () => {
  hpChineseOriginalApplyLang();
  if (S.lang === 'zh') document.documentElement.lang = 'zh-Hans';
};
const hpChineseOnboarding = SCREENS.onboard;
SCREENS.onboard = app => {
  hpChineseOnboarding(app);
  const title = app.querySelector('.hp-onboarding h2');
  if (title) {
    title.insertAdjacentHTML('beforeend', ' · <span lang="zh-Hans">选择语言</span>');
    if (title.nextElementSibling) title.nextElementSibling.innerHTML = '<span lang="en">Interface language</span> · <span lang="ar" dir="rtl">لغة الواجهة</span> · <span lang="zh-Hans">界面语言</span>';
  }
};

const hpChineseHelp = SCREENS.help;
SCREENS.help = (m, arg) => {
  if (S.lang !== 'zh') return hpChineseHelp(m, arg);
  const questions = [
    ['如何开始学习？', '在首页开始课程，或选择复习、书写、文化与游戏。课程包含词汇卡片和短练习。原有英文、阿拉伯文释义保留为学习内容。'],
    ['哪些内容免费？', 'HSK 1 与核心游戏保持免费。Pro 的月度和年度订阅包含相同的 HSK 2–6 及进阶语法。'],
    ['如何管理订阅？', '在 Pro 界面查看 Apple 的完整本地价格和收费周期。年度费用一次性收取。可恢复购买，或在 Apple 订阅设置中管理与取消；删除应用或账户不会取消订阅。'],
    ['可以离线学习吗？', '内置学习内容可以离线使用。登录、购买验证、可选云端服务和广告需要相应的网络或设备支持。语音取决于设备可用的普通话声音。'],
    ['进度如何保存？', '学习进度与语言设置保存在此设备。覆盖或恢复进度前，请保留导出的进度代码。备份不会转移账户或付费权限。'],
    ['如何切换语言？', '打开“我的”→“设置”→“语言”，选择 العربية、English 或简体中文。切换语言不会重置学习进度。'],
    ['如何删除数据或账户？', '在个人设置中可删除本地数据，在账户界面可请求删除账户及云端数据。请先阅读确认提示；删除操作不会自动取消 Apple 订阅。'],
  ];
  m.innerHTML = `${topbar()}<h1>帮助与支持</h1>
    <label>搜索常见问题<input id="hp-zh-help-search" class="search" type="search" placeholder="课程、订阅、进度…" value="${esc(arg?.q || '')}"></label>
    <div id="hp-zh-help-items" class="col" style="gap:10px"></div>
    <button id="hp-zh-help-pro" class="btn block">查看 Pro 与恢复购买</button>
    <button id="hp-zh-help-settings" class="btn ghost block">打开个人设置</button>
    <button id="hp-zh-help-support" class="btn ghost block">联系支持</button>
    <div class="row" style="gap:12px;flex-wrap:wrap"><button id="hp-zh-help-privacy" class="link">隐私政策</button><button id="hp-zh-help-terms" class="link">使用条款</button></div>`;
  const show = () => {
    const q = $('#hp-zh-help-search', m).value.trim().toLowerCase();
    const found = questions.filter(pair => pair.join(' ').toLowerCase().includes(q));
    $('#hp-zh-help-items', m).innerHTML = found.length
      ? found.map(([title, body]) => `<details class="card"><summary>${esc(title)}</summary><p>${esc(body)}</p></details>`).join('')
      : '<p role="status">没有找到相关问题。</p>';
  };
  $('#hp-zh-help-search', m).oninput = show;
  $('#hp-zh-help-pro', m).onclick = () => hpOpenProInfo(document.activeElement);
  $('#hp-zh-help-settings', m).onclick = () => go('me');
  $('#hp-zh-help-support', m).onclick = () => openUrl(LEGAL.support);
  $('#hp-zh-help-privacy', m).onclick = () => hpShowLegal('privacy');
  $('#hp-zh-help-terms', m).onclick = () => hpShowLegal('terms');
  show();
};
