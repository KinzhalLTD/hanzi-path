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
// Legal explanations are bundled like EN/AR. They are not a new hosted URL.
hpLegalCopy.terms.zh = `<h1>使用条款</h1><p>汉字之路 · Kinzhal LTD Co.</p>
<h2>学习用途</h2><p>本应用用于个人中文练习。练习测试和证书不是官方 HSK 考试、认证或资格。</p>
<h2>账户与进度</h2><p>账户为可选项。云端备份、恢复及团队分享需要主动确认。恢复可能替换本地进度，请先保留导出副本。金币仅用于应用内练习和装饰，没有现金价值。可在账户界面申请删除账户及云端数据。</p>
<h2>Pro 订阅</h2><p>月度与年度订阅包含相同的 HSK 2–6 和进阶语法。HSK 1 与核心游戏免费。批准的沙特价格为每月 37.45 沙特里亚尔，或每年一次性收取 337.05 沙特里亚尔。以付款前 Apple 显示的本地价格和周期为准。费用通过 Apple 账户收取，除非在当前周期结束前至少 24 小时取消，否则自动续订。在 iPhone 设置 → 你的姓名 → 订阅中管理或取消。可在应用内恢复购买。删除账户或应用不会取消订阅。没有免费试用或付费金币。</p>
<h2>许可与法律</h2><p>iOS 应用许可适用 <a href="https://www.apple.com/legal/internet-services/itunes/dev/stdeula/">Apple 标准许可协议</a>。在法律允许范围内适用沙特阿拉伯法律，不限制法定消费者权利。支持：<a href="mailto:it@kinbss.org">it@kinbss.org</a>。</p>`;
hpLegalCopy.privacy.zh = `<h1>隐私政策</h1><p>汉字之路 · Kinzhal LTD Co.</p>
<h2>本地学习</h2><p>无需登录即可离线学习。本地保存语言、设置和学习进度。可以在设置中重置本地数据；卸载应用可能导致本地数据丢失。</p>
<h2>可选在线服务</h2><p>Apple 或 Google 登录通过 Firebase 验证。只有主动选择备份、恢复或团队分享时，才通过已配置的服务处理相关学习数据。界面不会导入他人的账户或付费权益。可在账户界面请求删除账户和云端数据。</p>
<h2>处理的信息</h2><p>登录服务处理账户标识及你授权提供的姓名、邮箱。购买服务处理交易记录与订阅权益状态。选择云端备份时会处理学习进度；选择加入机构时会分享所说明的学习摘要。你可以不登录、不开启可选服务，或请求删除账户及其云端数据。删除本地数据不等于取消订阅。</p>
<h2>购买与设备功能</h2><p>Apple 与 RevenueCat 用于验证购买和订阅权益。语音使用设备支持的声音。通知需主动授权；小组件仅使用选择提供的学习摘要。自愿观看的激励广告由适用的广告隐私选择控制，不强迫观看广告。</p>
<h2>联系</h2><p>支持：<a href="mailto:it@kinbss.org">it@kinbss.org</a>。隐私页面：<a href="https://kinzhal.space/hanzi-path/privacy.html">kinzhal.space/hanzi-path/privacy.html</a>。适用沙特阿拉伯法律及法定数据权利。</p>`;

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
