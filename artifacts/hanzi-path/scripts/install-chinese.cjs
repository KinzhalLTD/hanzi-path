const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const read = name => JSON.parse(fs.readFileSync(path.join(__dirname, '../localization', name), 'utf8'));

module.exports = function installChinese(html) {
  const ui = read('zh-ui.json'), common = read('zh-common.json');
  function replace(from, to) {
    if (!html.includes(from)) throw new Error('Chinese language anchor changed: ' + from.slice(0, 60));
    html = html.replace(from, to);
  }
  replace("const t=k=>(T[S.lang||'en'][k]??T.en[k]??k);",
    `T.zh=${JSON.stringify(ui)};\nconst t=k=>(T[S.lang||'en']?.[k]??T.en[k]??k);`);
  replace("const hpText = (en, ar) => isAr() ? ar : en;",
    "const hpText = (en, ar) => isAr() ? ar : S.lang==='zh' ? hpChineseText(en) : en;");
  replace("const price=k=>(window.__prices&&window.__prices[k])||PRICES[S.lang||'en'][k];",
    "const price=k=>(window.__prices&&window.__prices[k])||PRICES[S.lang||'en']?.[k]||'—';");
  replace("const quip=k=>{", `QUIPS.zh=${JSON.stringify({
    ok: ['答对了，真棒！', '每天进步一点点！', '熊猫也为你鼓掌！', '学得越来越熟练了！'],
    bad: ['别担心，错误也是学习的一部分。', '再试一次，我陪着你。', '慢慢来，你正在进步。'],
    streak: ['学习记录又增长了！', '保持适合自己的节奏吧。'],
    perfect: ['全部答对！为你鼓掌！', '完美的一课，好好庆祝一下！'],
    idle: ['今天动手写一个汉字吧。', '试试带有中文变量名的代码。', '听一听，再轻声跟读。', '我是小包，陪你一起学习。', '每天一个词，也是一种进步。'],
  })};\nconst quip=k=>{`);
  replace('<button data-l="en"><i>英</i><div class="grow">English<div class="sub">Learn Chinese in English</div></div>›</button>',
    '<button data-l="en"><i>英</i><div class="grow">English<div class="sub">Learn Chinese in English</div></div>›</button><button data-l="zh" lang="zh-Hans"><i>中</i><div class="grow">简体中文<div class="sub">中文界面 · 原有双语学习释义</div></div>›</button>');
  replace('<button data-v="en" aria-pressed="${S.lang===\'en\'}">English</button>',
    '<button data-v="en" aria-pressed="${S.lang===\'en\'}">English</button><button data-v="zh" aria-pressed="${S.lang===\'zh\'}" lang="zh-Hans">简体中文</button>');
  // Only reviewed UI literals in language conditionals are translated. Do not
  // walk rendered text or rewrite vocabulary, code exercises or user input.
  html = html.replace(/(<script[^>]*>)([\s\S]*?)(<\/script>)/gi, (whole, open, code, close) => {
    if (open.includes('application/json')) return whole;
    const ast = ts.createSourceFile('ui.js', code, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
    const edits = [];
    function visit(node) {
      if (ts.isConditionalExpression(node) && ['isAr()', 'ar'].includes(node.condition.getText(ast))
        && ts.isStringLiteral(node.whenFalse) && ts.isStringLiteral(node.whenTrue)
        && common[node.whenFalse.text]) {
        edits.push({ start: node.getStart(ast), end: node.end,
          text: `(S.lang==='zh'?${JSON.stringify(common[node.whenFalse.text])}:(${node.getText(ast)}))` });
        return;
      }
      ts.forEachChild(node, visit);
    }
    visit(ast);
    for (const e of edits.sort((a, b) => b.start - a.start)) code = code.slice(0, e.start) + e.text + code.slice(e.end);
    return open + code + close;
  });
  const helpers = `
const hpChineseCopy=${JSON.stringify(common)};
const hpChinesePatterns=${JSON.stringify([
    ['^(.+) correct in a row$', '连续答对 $1 题'],
    ['^Match! (.+) pairs left\\.$', '配对成功！还剩 $1 组。'],
    ['^(.+) out of 3 stars$', '$1／3 星'],
    ['^ \\+(.+) XP for quick answers\\.$', ' 快速作答，额外获得 $1 经验。'],
    ['^ (.+) coins for completing all exercises correctly\\.$', ' 全部答对，获得 $1 金币。'],
    ['^ (.+) coins for completing the lesson\\.$', ' 完成课程，获得 $1 金币。'],
    ['^(.+) XP to reach it$', '还需 $1 经验'],
    ['^\\+(.+) points above your best$', '比个人纪录高 $1 分'],
    ['^Next target: beat (.+) points\\.$', '下个目标：超过 $1 分。'],
    ['^Cloud backup: (.+) XP\\. Choose a replacement direction below\\.$', '云端备份：$1 经验。请在下方选择替换方向。'],
  ])};
function hpChineseText(value){
  if(typeof value!=='string')return value;
  if(Object.prototype.hasOwnProperty.call(hpChineseCopy,value))return hpChineseCopy[value];
  const key=Object.keys(T.en).find(key=>T.en[key]===value&&typeof T.zh[key]==='string');
  if(key)return T.zh[key];
  const saving=value.match(/^Save (\\d+)% vs monthly$/);
  if(saving)return '比按月订阅节省 '+saving[1]+'%';
  for(const [pattern,replacement] of hpChinesePatterns){
    const expression=new RegExp(pattern);
    if(expression.test(value))return value.replace(expression,replacement);
  }
  return value;
}
`;
  return html.replace('</head>', `<script>${helpers}</script></head>`);
};
