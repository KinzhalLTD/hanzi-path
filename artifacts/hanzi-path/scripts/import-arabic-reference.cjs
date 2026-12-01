// Development-only import of the owner's literal reference content, never its
// demonstration identity, subscription state, XP or executable application.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const ts = require('typescript');
const input = process.argv[2] || 'generated-artifacts/arabic-reference/reference.html';
const source = fs.readFileSync(input, 'utf8');
const wanted = { CARDS:'cards', CH:'chapters', PROVERBS:'proverbs', KABSA:'recipe',
  EVENTS:'occasions', RIDDLES:'riddles', ROOT:'roots', NUMW:'numbers', TIMELINE:'timeline',
  DLG:'dialogues', PLACE:'placement', HARAKAT:'harakat',
  UNITS:'referenceUnits', GRAM:'referenceGrammar', GATE:'checkpoint', LETTERS:'referenceLetters' };
const result = { provenance:{ source:'Owner-supplied design/arabic-course-preview.html',
  sha256:crypto.createHash('sha256').update(source).digest('hex'), reviewed:false } };
for (const match of source.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)) {
  const ast = ts.createSourceFile('reference.js', match[1], ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  const visit = node => {
    if (ts.isVariableDeclaration(node) && wanted[node.name.text] && node.initializer) {
      // Only literal data. References/calls/functions fail rather than importing
      // hidden feature logic or evaluating the source app.
      const literal = node.initializer;
      const check = n => {
        if (ts.isCallExpression(n) || ts.isFunctionExpression(n) || ts.isArrowFunction(n)
          || ts.isPropertyAccessExpression(n) || ts.isSpreadElement(n))
          throw new Error('Non-literal reference data: ' + node.name.text);
        ts.forEachChild(n, check);
      };
      check(literal);
      result[wanted[node.name.text]] = vm.runInNewContext('(' + literal.getText(ast) + ')', {}, {timeout:1000});
    }
    ts.forEachChild(node, visit);
  };
  visit(ast);
}
for (const key of Object.values(wanted)) if (!result[key]) throw new Error('Missing reference data: ' + key);
const output=JSON.stringify(result,null,2)+'\n',target=path.join(__dirname,'../content/ar-reference.json');
if(process.argv.includes('--check')){
  require('node:assert/strict').equal(fs.readFileSync(target,'utf8'),output,'Supplied literal content must match the archive exactly');
  console.log('PASS exact owner-source content parity, including all 16 literal content datasets.');
}else fs.writeFileSync(target,output);
console.log('Imported owner content:', Object.fromEntries(Object.entries(result)
  .filter(([key]) => key !== 'provenance').map(([key, value]) => [key, Array.isArray(value) ? value.length : Object.keys(value).length])));
