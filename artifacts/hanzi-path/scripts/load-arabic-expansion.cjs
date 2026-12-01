const fs = require('node:fs');
const path = require('node:path');
module.exports = function loadArabicExpansion() {
  const root = path.join(__dirname, '../content/ar-expansion');
  const read = name => JSON.parse(fs.readFileSync(path.join(root, name + '.json'), 'utf8'));
  return { ...read('manifest'), cards: { ...read('wisdom'), ...read('culture') }, units: read('lessons'), photos: read('photos'), library: require('./load-arabic-culture-library.cjs')() };
};
