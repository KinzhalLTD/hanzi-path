/* Original enrichment stays separate from the publisher's imported reference.
   No lesson IDs, completion records, billing decisions or source rows are replaced. */
function hpArExpandedCatalogue(base, pack) {
  const fail = message => { throw new Error('Arabic enrichment: ' + message); };
  const text = (value, field) => {
    if (typeof value !== 'string' || !value.trim()) fail('missing ' + field);
  };
  const languages = (value, field) => {
    for (const lang of ['ar', 'en', 'zh']) text(value?.[lang], field + '.' + lang);
  };
  const idCheck = id => {
    if (!/^[a-z][a-z0-9-]*$/.test(id)) fail('invalid stable ID: ' + id);
  };
  if (pack?.schemaVersion !== 1 || pack.languageReview !== 'pending') fail('unsupported or unreviewed manifest state');
  if (!pack.cards || !pack.units || !pack.photos) fail('incomplete content pack');
  const result = JSON.parse(JSON.stringify(base));
  result.photos = JSON.parse(JSON.stringify(pack.photos));
  for (const [id, p] of Object.entries(pack.photos)) {
    idCheck(id); languages(p.caption, 'photo caption'); languages(p.alt, 'photo alt');
    text(p.author, 'photo author'); text(p.changes, 'photo modifications');
    if (!['CC0 1.0', 'CC BY-SA 4.0'].includes(p.license)) fail('unverified photo licence: ' + id);
    if (!/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/.test(p.source) ||
        !/^https:\/\/creativecommons\.org\/(?:licenses|publicdomain)\//.test(p.licenseUrl)) fail('invalid photo credit link');
    if (!(p.width > 0 && p.height > 0)) fail('missing photo dimensions');
  }
  for (const [id, card] of Object.entries(pack.cards)) {
    idCheck(id);
    if (Object.hasOwn(result.cards, id)) fail('article ID collision: ' + id);
    for (const field of ['ar', 'en', 'zh', 'read', 'readzh', 'readEn', 'body', 'bodyEn', 'bodyAr']) text(card[field], id + '.' + field);
    if (!['wisdom', 'culture'].includes(card.kind) || !Object.hasOwn(pack.photos, card.photo)) fail('invalid article kind/photo: ' + id);
    if (card.kind === 'wisdom') {
      languages(card.moral, id + '.moral');
      if (card.src) fail('fiction must not be attributed to a historical source');
    } else if (!/^https:\/\/(?:ich|whc)\.unesco\.org\//.test(card.src)) fail('missing factual source: ' + id);
    for (const field of ['q', 'qEn', 'qAr']) {
      if (!Array.isArray(card[field]) || card[field].length !== 4 || new Set(card[field].slice(1)).size !== 3) fail('invalid translated quiz: ' + id);
      card[field].forEach(value => text(value, id + '.' + field));
    }
    if (!Array.isArray(card.words) || card.words.length < 4) fail('missing glossary: ' + id);
    card.words.forEach(word => { for (let i = 0; i < 3; i++) text(word[i], id + '.words'); });
    result.cards[id] = { ...JSON.parse(JSON.stringify(card)), expansion: true };
  }
  for (const [id, unit] of Object.entries(pack.units)) {
    idCheck(id);
    if (Object.hasOwn(result.referenceUnits, id)) fail('unit ID collision: ' + id);
    languages(unit.titles, id + '.titles');
    if (!['A1', 'A2'].includes(unit.lv) || !Object.hasOwn(pack.photos, unit.photo)) fail('invalid practice unit: ' + id);
    if (!Array.isArray(unit.words) || unit.words.length !== 10) fail('practice unit needs ten complete words');
    unit.words.forEach(word => {
      for (const i of [0, 1, 2, 3, 5, 6, 7, 8, 9]) text(word[i], id + '.words');
    });
    result.referenceUnits[id] = JSON.parse(JSON.stringify(unit));
  }
  const added = [];
  for (const [key, ids] of Object.entries(pack.chapterAdditions || {})) {
    const chapter = result.chapters.find(c => c.k === key);
    if (!chapter || !Array.isArray(ids)) fail('unknown culture chapter: ' + key);
    ids.forEach(id => {
      if (!Object.hasOwn(pack.cards, id)) fail('unknown culture reading: ' + id);
      added.push(id);
    });
    if (Array.isArray(chapter.sub6)) chapter.sub6.push(['文化阅读练习', 'قراءات ثقافية', ids.slice(), []]);
    else chapter.cards = [...(chapter.cards || []), ...ids];
  }
  const wisdom = pack.wisdomChapter;
  if (!wisdom || result.chapters.some(c => c.k === wisdom.k)) fail('invalid wisdom chapter');
  for (const id of wisdom.cards || []) {
    if (pack.cards[id]?.kind !== 'wisdom') fail('unknown wisdom story: ' + id);
    added.push(id);
  }
  if (new Set(added).size !== added.length || added.length !== Object.keys(pack.cards).length) fail('each reading must appear in exactly one chapter');
  result.chapters.unshift({ ...JSON.parse(JSON.stringify(wisdom)), expansion: true });
  for (const [key, photo] of Object.entries(pack.chapterPhotos || {})) {
    if (!Object.hasOwn(pack.photos, photo)) fail('unknown chapter photo');
    const chapter = result.chapters.find(c => c.k === key);
    if (!chapter) fail('unknown illustrated chapter');
    chapter.photo = photo;
  }
  result.enrichment = { units: Object.keys(pack.units).length, readings: Object.keys(pack.cards).length, languageReview: pack.languageReview };
  return result;
}
if (typeof module !== 'undefined' && module.exports) module.exports = { hpArExpandedCatalogue };
