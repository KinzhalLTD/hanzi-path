// Run pure guards from the real preparation script, without executing its
// connector setup or making a provider request.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, 'syncHanziChineseApple.ts'), 'utf8');
const ast = ts.createSourceFile('preparation.ts', source, ts.ScriptTarget.Latest, true);
const guards = ast.statements.filter(n => ts.isFunctionDeclaration(n)
  && ['exactPrice', 'unpricedDraft'].includes(n.name?.text)).map(n => n.getText(ast)).join('\n');
const ctx = vm.createContext({});
vm.runInContext(ts.transpileModule(guards, { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText, ctx);
const snapshot = (territory, amount, currency = 'SAR') => ({
  common: { pricing: { territory_prices: { [territory]: { amount_micros: amount, currency } } } },
});
assert.equal(ctx.exactPrice(snapshot('SA', 37450000), 37450000), true);
assert.equal(ctx.exactPrice(snapshot('SAU', 37450000), 37450000), true);
assert.equal(ctx.exactPrice(snapshot('SA', 37490000), 37450000), false, 'Apple-rounded price must require approval');
assert.equal(ctx.exactPrice(snapshot('SA', 37490000), 37490000), true, 'accept the newly publisher-approved monthly total');
assert.equal(ctx.exactPrice(snapshot('SA', 339000000), 339000000), true, 'accept the newly publisher-approved yearly total');
assert.equal(ctx.exactPrice(snapshot('SA', 339000000), 337050000), false, 'the different Apple yearly total must require separate approval');
assert.equal(ctx.exactPrice(snapshot('SA', 37450000, 'USD'), 37450000), false);
assert.equal(ctx.exactPrice({ common: {} }, 37450000), false);
const draft = { store_status: { raw_store_status: 'MISSING_METADATA' }, common: {
  title: 'Approved replacement', pricing: { territory_prices: {} },
} };
assert.equal(ctx.unpricedDraft(draft, 'Approved replacement'), true);
assert.equal(ctx.unpricedDraft(draft, 'Another product'), false);
draft.common.pricing.territory_prices.SA = { amount_micros: 37490000 };
assert.equal(ctx.unpricedDraft(draft, 'Approved replacement'), false, 'Never overwrite a priced draft silently');
assert.doesNotMatch(source, /\b(?:deleteProduct|detachProductsFromEntitlement|purchasePackage)\s*\(/);
const activation = fs.readFileSync(path.join(__dirname, 'activateHanziChineseV2.ts'), 'utf8');
assert.doesNotMatch(activation, /\b(?:deleteProduct|archiveProduct|detachProductsFromEntitlement|purchasePackage)\s*\(/);
assert.match(activation, /legacy\/new pro grant missing/i);
assert.match(activation, /originalGrants\.map\(p => p\.id\), \.\.\.selected\.map/);
assert.match(activation, /assert\.equal\(price\?\.amount_micros, plan\.micros/);
assert(activation.indexOf('await readStore(product, plan)') < activation.indexOf('await attachProductsToEntitlement('),
  'Read both actual Apple prices before entitlement or package writes');
console.log('PASS: exact SAR guard, Saudi territory normalization, rounded-price rejection, unpriced-draft recovery and legacy safety.');
