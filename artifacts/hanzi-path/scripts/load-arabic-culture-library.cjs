// Authored introductory readings, not full editions of the classical works.
const fs = require('node:fs');
const path = require('node:path');
const SOURCES = {
  literature: 'https://www.gust.edu.kw/library/e-resources/libguide/arabic-literature/preislamic-al',
  classics: 'https://www.gust.edu.kw/library/libguide/arabic-literature/islamic-al',
  hilal: 'https://en.wikipedia.org/wiki/Arabic_epic_literature',
  quran: 'https://quran.com/89',
  antarah: 'https://www.britannica.com/biography/Antarah-ibn-Shaddad',
  muallaqat: 'https://www.britannica.com/topic/Al-Muallaqat-Arabic-literature',
  mutanabbi: 'https://www.britannica.com/biography/al-Mutanabbi',
  provinces: 'https://saudipedia.com/en/article/2077/geography/provinces-and-cities/provinces-of-saudi-arabia',
  heritage: 'https://whc.unesco.org/en/statesparties/sa',
  customs: 'https://ich.unesco.org/en/state/saudi-arabia-SA',
  history: 'https://saudipedia.com/en/article/2403/geography/provinces-and-cities/saudi-arabia',
  food: 'https://saudipedia.com/en/article/708/society/food-and-drinks/saudi-cuisine',
  occasions: 'https://my.gov.sa/en/content/139',
  proverbs: 'https://ar.wikisource.org/wiki/%D9%85%D8%AC%D9%85%D8%B9_%D8%A7%D9%84%D8%A3%D9%85%D8%AB%D8%A7%D9%84'
};
const tri = a => ({ ar: a[0], en: a[1], zh: a[2] });
const foodChecks = [
  [['ما الحبوب الأساسية في الكبسة؟','Which grain is central to kabsa?','卡布萨的主要谷物是什么？'],['أرز','Rice','米'],['شوفان','Oats','燕麦'],['ذرة','Maize','玉米']],
  [['ما المكون الأساسي للجريش؟','What is jareesh based on?','贾里什主要用什么？'],['قمح مجروش','Cracked wheat','碎麦'],['موز','Banana','香蕉'],['بن','Coffee','咖啡']],
  [['كيف يفرد عجين المرقوق؟','How is marqooq dough rolled?','马尔古格面皮如何处理？'],['رقيقًا','Thinly','擀薄'],['كتلة واحدة كبيرة','One large lump','整块不分'],['لا يستعمل العجين','No dough is used','不使用面团']],
  [['ما شكل المطازيز؟','What shape are matazeez?','马塔齐兹是什么形状？'],['أقراص صغيرة','Small discs','小圆片'],['حبوب قهوة','Coffee beans','咖啡豆'],['أوراق كاملة','Whole leaves','整叶']],
  [['ما الذي يجب نزعه من التمر؟','What must be removed from dates?','椰枣需要去掉什么？'],['النوى','Stones','果核'],['كل الحلاوة','All sweetness','全部甜味'],['الخبز','Bread','面包']],
  [['أي فاكهة في المعصوب؟','Which fruit is in masoub?','马苏卜用哪种水果？'],['الموز','Banana','香蕉'],['الليمون وحده','Only lemon','只有柠檬'],['التفاح وحده','Only apple','只有苹果']],
  [['ما الذي يعطي السليق قوامه في الوصفة؟','Which ingredients give this saleeg its texture?','本配方哪些材料形成萨利格质地？'],['الأرز والحليب','Rice and milk','米与牛奶'],['الخبز والتمر','Bread and dates','面包与椰枣'],['البن والهيل','Coffee and cardamom','咖啡与豆蔻']],
  [['كيف توضع حشوة المطبق؟','How is mutabbaq filled?','穆塔巴格怎样装馅？'],['تطوى داخل العجين','Folded inside dough','包折在面皮里'],['تترك نيئة فوق الطبق','Left raw on the plate','生放盘上'],['تحذف دائمًا','Always omitted','总是去掉']],
  [['من يتولى القلي؟','Who should handle frying?','谁应负责油炸？'],['بالغ متمرس','A competent adult','有经验的成年人'],['طفل وحده','A child alone','独自的儿童'],['أي شخص دون احتياط','Anyone without precautions','毫无防护的任何人']],
  [['كيف تطهى الكليجا هنا؟','How is kleija cooked here?','这里的克莱贾如何烹制？'],['تخبز في الفرن','Baked in an oven','烤箱烘烤'],['تقدم عجينًا نيئًا','Served as raw dough','生面团食用'],['تجمد فقط','Only frozen','只冷冻']],
  [['ماذا نفعل قبل صب القهوة؟','What happens before serving coffee?','倒咖啡前做什么？'],['نصفيها بعد هدوء الرواسب','Strain after grounds settle','沉淀后过滤'],['نضيف أوراقًا مجهولة','Add unidentified leaves','添加未知叶片'],['نلمس الإناء الساخن مباشرة','Touch the hot pot directly','直接触碰热壶']]
];
module.exports = function loadCultureLibrary() {
  const read = name => JSON.parse(fs.readFileSync(path.join(__dirname, '../content/ar-library', name + '.json'), 'utf8'));
  const sets = {}, cards = {};
  const intro = ['قراءة تعليمية أصلية مبسطة؛ المرجع للسياق ومتابعة القراءة، وليس النص ترجمة مقتبسة منه.',
    'An original simplified educational reading. The reference provides background and further reading, not a quoted translation.',
    '原创简化教学阅读；链接用于背景与延伸阅读，并非从该来源摘译。'];
  for (const [name, source, kind, ic] of [
    ['legends','literature','folklore','eye'], ['people','literature','biography','tent'],
    ['classics','classics','literature','book'], ['regions','provinces','culture','fort'],
    ['customs','customs','culture','dallah'], ['heritage','heritage','culture','fort'],
    ['history','history','history','fort'], ['food','food','culture','pot'],
    ['occasions','occasions','culture','moon']
  ]) {
    const rows = read(name); sets[name] = rows.map(r => r.id);
    rows.forEach((r, index) => {
      if (cards[r.id]) throw new Error('Duplicate culture ID: ' + r.id);
      const q = r.q || (name === 'food' ? foodChecks[index] : null);
      cards[r.id] = {
        ar:r.t[0], en:r.t[1], zh:r.t[2], read:r.p[0], readEn:r.p[1], readzh:r.p[2],
        bodyAr:r.p[0].split(/[.。]/)[0]+'.', bodyEn:r.p[1].split(/[.。]/)[0]+'.', body:r.p[2].split(/[.。]/)[0]+'。',
        sourceNote:tri(intro),kind:r.kind || kind, ic, tag:'文化阅读',
        words:r.w.map(w => [w[0],w[2],w[1]]), qAr:q.map(t=>t[0]), qEn:q.map(t=>t[1]), q:q.map(t=>t[2]),
        src:SOURCES[r.source || source], expansion:true, artOnly:!r.photo, ...(r.photo?{photo:r.photo}:{}),
        ...(r.occasion?{occasion:r.occasion}:{})
      };
      const historicalSources={
        paper:'https://link.springer.com/chapter/10.1007/978-3-319-44654-7_3',
        baghdad:'https://unesdoc.unesco.org/ark:/48223/pf0000392206',
        'china-sea':'https://www.cambridge.org/core/books/muslim-merchants-of-premodern-china/merchants-of-an-imperial-trade/2736CF75BA700D965FAA934381F261EC',
        'early-rock':SOURCES.heritage,'incense-road':SOURCES.heritage,dadan:SOURCES.heritage,
        nabataeans:SOURCES.heritage,'faw-trade':SOURCES.heritage,'ukaz-history':SOURCES.literature,
        battuta:'https://www.britannica.com/biography/Ibn-Battuta',
        rihla:'https://www.britannica.com/topic/Travels-by-Ibn-Battutah',
        hayy:'https://www.britannica.com/topic/Hayy-ibn-Yaqzan'
      };
      if(historicalSources[r.id])cards[r.id].src=historicalSources[r.id];
      if (name === 'food') cards[r.id].recipeData = {
        servings:4, ingredients:r.ingredients.map(tri), steps:r.steps.map(tri),
        safety:tri([
          'وصفة منزلية تعليمية؛ المقادير تتغير حسب الخامة. تحقق من مسببات الحساسية على العبوات، خصوصًا القمح والحليب والبيض. تجنب التلوث بين النيئ والمطهو؛ يصل الدجاج إلى 74°م داخليًا، ويطهى البيض تمامًا. الزيت والسوائل الساخنة بإشراف بالغ؛ الأوقات ليست ضمانًا للنضج. برد الطعام سريعًا واحفظ الباقي مبردًا.',
          'An educational household version; ingredients affect results. Check labels for allergens, especially wheat, milk and egg. Prevent raw/cooked cross-contamination; chicken must reach 74°C internally and eggs must cook fully. Adults handle hot oil and liquids; time alone does not guarantee doneness. Cool food promptly and refrigerate leftovers.',
          '家常教学版本，原料会影响结果。检查包装过敏原，尤其小麦、奶、蛋。生熟分开；鸡肉中心须达74°C，鸡蛋须熟透。热油与热液体由成年人处理，时间不能保证熟度。及时降温并冷藏剩食。'
        ])
      };
    });
  }
  const proverbs=read('proverbs');sets.proverbs=[];
  proverbs.forEach((r,i)=>{
    const id='proverb-'+String(i+1).padStart(2,'0'); sets.proverbs.push(id);
    const example=proverbs[(i+17)%proverbs.length].e, other=proverbs[(i+31)%proverbs.length].e;
    cards[id]={
      ar:r.a,en:r.m[1],zh:r.m[2],kind:'literature',ic:'quote',expansion:true,artOnly:true,
      bodyAr:r.m[0],bodyEn:r.m[1],body:r.m[2],
      sourceNote:tri(['مثل أو تعبير متداول؛ المعنى والمثال أصليان. بعض العبارات أبيات شعرية أو ذات سياق ديني؛ لا تثبت هذه البطاقة نسبتها إلى قائل. المرجع مجموعة تاريخية للمقارنة، وليس مصدرًا لكل عبارة.',
        'A familiar saying with an original explanation and example. Some expressions have poetic or religious contexts; this card does not establish attribution. The reference is a historical comparison, not a source for every saying.',
        '常见谚语或表达，释义与例句原创。部分来自诗歌或有宗教语境，本卡不作署名认证；参考文献用于历史比较，并非每句话的出处。']),
      read:r.a+' '+r.m[0]+'\n\nمثال: '+r.e[0],
      readEn:r.m[1]+'\n\nExample: '+r.e[1],readzh:r.m[2]+'\n\n例子：'+r.e[2],
      words:[[r.a,r.m[2],r.m[1]]],src:SOURCES.proverbs,
      qAr:['أي مثال ورد في الشرح؟',r.e[0],example[0],other[0]],
      qEn:['Which example appeared in this explanation?',r.e[1],example[1],other[1]],
      q:['解释中出现了哪个例子？',r.e[2],example[2],other[2]]
    };
  });
  return {schemaVersion:1,languageReview:'pending',cards,sets,proverbs:proverbs.map(r=>[r.a,r.m[2],r.m[2]])};
};
