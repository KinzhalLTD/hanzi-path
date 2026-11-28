// Authored offline Mandarin passages. Keep the original English/Arabic
// curriculum and saved card identities intact; do not translate at runtime.
const hpCultureReadings = {
  ...hpExtraCultureReadings,
  '夏 · 商': {
    zh: '中国传统记载的第一个王朝是夏朝，约为公元前2070年至1600年。商朝约为公元前1600年至1046年。商代的王室在龟甲和兽骨上刻字，留下了甲骨文。这是目前已知最早的成熟汉字系统，也是现代汉字的源头。',
    py: 'Zhōngguó chuántǒng jìzǎi de dì yī gè wángcháo shì Xiàcháo, yuē wéi gōngyuán qián 2070 nián zhì 1600 nián. Shāngcháo yuē wéi gōngyuán qián 1600 nián zhì 1046 nián. Shāngdài de wángshì zài guījiǎ hé shòugǔ shàng kè zì, liúxià le jiǎgǔwén. Zhè shì mùqián yǐzhī zuì zǎo de chéngshú Hànzì xìtǒng, yě shì xiàndài Hànzì de yuántóu.',
  },
  '周朝': {
    zh: '周朝从公元前1046年延续到前256年，约有八百年，是中国历史上延续时间最长的王朝。孔子生活在这一时期的后期，提倡孝敬父母、道德和学习。道家思想的重要人物老子也与这个时代有关。',
    py: 'Zhōucháo cóng gōngyuán qián 1046 nián yánxù dào qián 256 nián, yuē yǒu bābǎi nián, shì Zhōngguó lìshǐ shàng yánxù shíjiān zuì cháng de wángcháo. Kǒngzǐ shēnghuó zài zhè yī shíqī de hòuqī, tíchàng xiàojìng fùmǔ, dàodé hé xuéxí. Dàojiā sīxiǎng de zhòngyào rénwù Lǎozǐ yě yǔ zhège shídài yǒuguān.',
  },
  '秦朝': {
    zh: '公元前221年，秦始皇统一六国，成为中国历史上的第一位皇帝。他统一文字、度量衡和货币，连接长城，并修建了有兵马俑陪葬的陵墓。英语中对中国的称呼，其来源可能与“秦”有关。',
    py: 'Gōngyuán qián 221 nián, Qín Shǐhuáng tǒngyī liù guó, chéngwéi Zhōngguó lìshǐ shàng de dì yī wèi huángdì. Tā tǒngyī wénzì, dùliànghéng hé huòbì, liánjiē Chángchéng, bìng xiūjiàn le yǒu bīngmǎyǒng péizàng de língmù. Yīngyǔ zhōng duì Zhōngguó de chēnghu, qí láiyuán kěnéng yǔ “Qín” yǒuguān.',
  },
  '汉朝': {
    zh: '汉朝从公元前206年延续到公元220年。“汉族”和“汉字”的名称都与汉朝有关。张骞出使西域，推动了丝绸之路的发展。公元105年前后，蔡伦改进了造纸术。',
    py: 'Hàncháo cóng gōngyuán qián 206 nián yánxù dào gōngyuán 220 nián. “Hànzú” hé “Hànzì” de míngchēng dōu yǔ Hàncháo yǒuguān. Zhāng Qiān chūshǐ Xīyù, tuīdòng le Sīchóu zhī Lù de fāzhǎn. Gōngyuán 105 nián qiánhòu, Cài Lún gǎijìn le zàozhǐshù.',
  },
  '唐朝': {
    zh: '唐朝从618年延续到907年，是诗歌、艺术和贸易繁荣的时代。首都长安是当时世界上最大的城市之一。阿拉伯和穆斯林商人来到中国港口。751年，唐朝军队与阿拔斯王朝军队在怛罗斯交战。',
    py: 'Tángcháo cóng 618 nián yánxù dào 907 nián, shì shīgē, yìshù hé màoyì fánróng de shídài. Shǒudū Cháng’ān shì dāngshí shìjiè shàng zuì dà de chéngshì zhī yī. Ālābó hé Mùsīlín shāngrén láidào Zhōngguó gǎngkǒu. 751 nián, Tángcháo jūnduì yǔ Ābásī Wángcháo jūnduì zài Dáluósī jiāozhàn.',
  },
  '四大发明': {
    zh: '造纸术、印刷术、火药和指南针被称为中国古代的四大发明。这些发明改变了世界。宋代的毕昇发明了活字印刷术。',
    py: 'Zàozhǐshù, yìnshuāshù, huǒyào hé zhǐnánzhēn bèi chēngwéi Zhōngguó gǔdài de sì dà fāmíng. Zhèxiē fāmíng gǎibiàn le shìjiè. Sòngdài de Bì Shēng fāmíng le huózì yìnshuāshù.',
  },
  '宋 · 元': {
    zh: '宋朝从960年延续到1279年，城市和贸易迅速发展，并出现了纸币。后来，蒙古统治者忽必烈建立了元朝。元朝从1271年延续到1368年，马可·波罗在这一时期来到中国。',
    py: 'Sòngcháo cóng 960 nián yánxù dào 1279 nián, chéngshì hé màoyì xùnsù fāzhǎn, bìng chūxiàn le zhǐbì. Hòulái, Měnggǔ tǒngzhìzhě Hūbìliè jiànlì le Yuáncháo. Yuáncháo cóng 1271 nián yánxù dào 1368 nián, Mǎkě Bōluó zài zhè yī shíqī láidào Zhōngguó.',
  },
  '明朝 · 郑和': {
    zh: '明朝从1368年延续到1644年。北京紫禁城在这一时期建成，今天看到的许多长城城墙也在明代重修。穆斯林航海家郑和在1405年至1433年间七次远航，到达阿拉伯地区和东非，他派出的使者还到过麦加。',
    py: 'Míngcháo cóng 1368 nián yánxù dào 1644 nián. Běijīng Zǐjìnchéng zài zhè yī shíqī jiànchéng, jīntiān kàndào de xǔduō Chángchéng chéngqiáng yě zài Míngdài chóngxiū. Mùsīlín hánghǎijiā Zhèng Hé zài 1405 nián zhì 1433 nián jiān qī cì yuǎnháng, dàodá Ālābó dìqū hé Dōngfēi, tā pàichū de shǐzhě hái dàoguo Màijiā.',
  },
  '清朝': {
    zh: '清朝从1644年延续到1912年，是中国最后一个帝制王朝。这一时期中国的疆域达到很大的规模，后来又面临与外国列强的战争。1911年的辛亥革命推动了帝制的结束。',
    py: 'Qīngcháo cóng 1644 nián yánxù dào 1912 nián, shì Zhōngguó zuìhòu yī gè dìzhì wángcháo. Zhè yī shíqī Zhōngguó de jiāngyù dádào hěn dà de guīmó, hòulái yòu miànlín yǔ wàiguó lièqiáng de zhànzhēng. 1911 nián de Xīnhài Gémìng tuīdòng le dìzhì de jiéshù.',
  },
  '现代中国': {
    zh: '中华民国成立于1912年，中华人民共和国成立于1949年。1978年改革开放以后，中国逐渐发展成为世界第二大经济体。沙特阿拉伯与中国于1990年建交，中国现在是沙特最大的贸易伙伴。',
    py: 'Zhōnghuá Mínguó chénglì yú 1912 nián, Zhōnghuá Rénmín Gònghéguó chénglì yú 1949 nián. 1978 nián gǎigé kāifàng yǐhòu, Zhōngguó zhújiàn fāzhǎn chéngwéi shìjiè dì èr dà jīngjìtǐ. Shātè Ālābó yǔ Zhōngguó yú 1990 nián jiànjiāo, Zhōngguó xiànzài shì Shātè zuì dà de màoyì huǒbàn.',
  },
  '春节': {
    zh: '春节是中国最重要的传统节日，通常在一月下旬到二月中旬之间。家人一起吃团圆饭，孩子们收到红包，门上贴春联。“福”字常常倒着贴，因为“倒”和“到”同音，表示福气到了。',
    py: 'Chūnjié shì Zhōngguó zuì zhòngyào de chuántǒng jiérì, tōngcháng zài yī yuè xiàxún dào èr yuè zhōngxún zhījiān. Jiārén yīqǐ chī tuányuánfàn, háizimen shōudào hóngbāo, mén shàng tiē chūnlián. “Fú” zì chángcháng dàozhe tiē, yīnwèi “dào” hé “dào” tóngyīn, biǎoshì fúqi dào le.',
  },
  '生肖': {
    zh: '十二生肖依次是鼠、牛、虎、兔、龙、蛇、马、羊、猴、鸡、狗和猪，每个农历年对应一种动物。2026年的农历新年从2月17日开始，这一年是马年。',
    py: 'Shí’èr shēngxiào yīcì shì shǔ, niú, hǔ, tù, lóng, shé, mǎ, yáng, hóu, jī, gǒu hé zhū, měi gè nónglì nián duìyìng yī zhǒng dòngwù. 2026 nián de nónglì xīnnián cóng 2 yuè 17 rì kāishǐ, zhè yī nián shì mǎnián.',
  },
  '元宵节': {
    zh: '元宵节在农历正月十五，是春节庆祝活动的最后一天。人们赏花灯、猜灯谜，还吃香甜的汤圆，庆祝团圆。',
    py: 'Yuánxiāojié zài nónglì zhēngyuè shíwǔ, shì Chūnjié qìngzhù huódòng de zuìhòu yī tiān. Rénmen shǎng huādēng, cāi dēngmí, hái chī xiāngtián de tāngyuán, qìngzhù tuányuán.',
  },
  '清明节': {
    zh: '清明节通常在四月初。家人到祖先的墓地扫墓、献花，表达尊敬和怀念。人们也会趁着春光外出踏青。',
    py: 'Qīngmíngjié tōngcháng zài sì yuè chū. Jiārén dào zǔxiān de mùdì sǎomù, xiànhuā, biǎodá zūnjìng hé huáiniàn. Rénmen yě huì chènzhe chūnguāng wàichū tàqīng.',
  },
  '端午节': {
    zh: '端午节在农历五月初五。人们赛龙舟，吃用竹叶包裹糯米做成的粽子。这个节日常与纪念诗人屈原的故事联系在一起。',
    py: 'Duānwǔjié zài nónglì wǔ yuè chū wǔ. Rénmen sài lóngzhōu, chī yòng zhúyè bāoguǒ nuòmǐ zuòchéng de zòngzi. Zhège jiérì cháng yǔ jìniàn shīrén Qū Yuán de gùshi liánxì zài yīqǐ.',
  },
  '中秋节': {
    zh: '中秋节在农历八月十五。家人团聚，赏月、吃月饼，讲述嫦娥的传说。圆圆的月亮象征着家人团圆。',
    py: 'Zhōngqiūjié zài nónglì bā yuè shíwǔ. Jiārén tuánjù, shǎng yuè, chī yuèbǐng, jiǎngshù Cháng’é de chuánshuō. Yuányuán de yuèliang xiàngzhēngzhe jiārén tuányuán.',
  },
  '茶文化': {
    zh: '中国是茶的故乡。著名的茶有龙井绿茶、乌龙茶、红茶和普洱茶。客人为表示感谢，可以在主人倒茶时用两根手指轻敲桌面。',
    py: 'Zhōngguó shì chá de gùxiāng. Zhùmíng de chá yǒu Lóngjǐng lǜchá, wūlóngchá, hóngchá hé Pǔ’ěrchá. Kèrén wèi biǎoshì gǎnxiè, kěyǐ zài zhǔrén dào chá shí yòng liǎng gēn shǒuzhǐ qīng qiāo zhuōmiàn.',
  },
  '书法': {
    zh: '书法是中国重要的传统艺术，用毛笔蘸墨在宣纸上书写。笔、墨、纸、砚被称为“文房四宝”。',
    py: 'Shūfǎ shì Zhōngguó zhòngyào de chuántǒng yìshù, yòng máobǐ zhàn mò zài xuānzhǐ shàng shūxiě. Bǐ, mò, zhǐ, yàn bèi chēngwéi “wénfáng sì bǎo”.',
  },
  '人口与民族': {
    zh: '中国人口约有十四亿，共有五十六个民族。汉族人口最多。其他民族包括回族和维吾尔族等，其中有许多人信仰伊斯兰教。',
    py: 'Zhōngguó rénkǒu yuē yǒu shísì yì, gòng yǒu wǔshíliù gè mínzú. Hànzú rénkǒu zuì duō. Qítā mínzú bāokuò Huízú hé Wéiwú’ěrzú děng, qízhōng yǒu xǔduō rén xìnyǎng Yīsīlánjiào.',
  },
  '家庭': {
    zh: '孝敬父母是中国家庭的重要价值观。祖父母常常帮助照顾孙辈，子女长大后也承担照顾年迈父母的责任。这种重视家庭的观念在中国和沙特社会中都很重要。',
    py: 'Xiàojìng fùmǔ shì Zhōngguó jiātíng de zhòngyào jiàzhíguān. Zǔfùmǔ chángcháng bāngzhù zhàogù sūnbèi, zǐnǚ zhǎngdà hòu yě chéngdān zhàogù niánmài fùmǔ de zérèn. Zhè zhǒng zhòngshì jiātíng de guānniàn zài Zhōngguó hé Shātè shèhuì zhōng dōu hěn zhòngyào.',
  },
  '面子': {
    zh: '“面子”指一个人在别人面前的尊严和名誉。一般应当公开表扬，私下提出建议，避免当众批评别人。“给面子”就是表示尊重。',
    py: '“Miànzi” zhǐ yī gè rén zài biérén miànqián de zūnyán hé míngyù. Yībān yīngdāng gōngkāi biǎoyáng, sīxià tíchū jiànyì, bìmiǎn dāngzhòng pīpíng biérén. “Gěi miànzi” jiù shì biǎoshì zūnzhòng.',
  },
  '关系': {
    zh: '在中国做生意，个人信任和人际关系很重要。拜访、聚餐和遵守承诺都有助于建立关系。很多时候，先建立信任，再谈合作。',
    py: 'Zài Zhōngguó zuò shēngyi, gèrén xìnrèn hé rénjì guānxi hěn zhòngyào. Bàifǎng, jùcān hé zūnshǒu chéngnuò dōu yǒuzhù yú jiànlì guānxi. Hěn duō shíhou, xiān jiànlì xìnrèn, zài tán hézuò.',
  },
  '商务礼仪': {
    zh: '递交和接收名片时要用双手，收下后先看一看再放好。称呼别人时可以用姓氏加职务，例如“王总”。宴会上，贵宾通常面向门口而坐，也可以用茶或果汁代替酒来敬饮。',
    py: 'Dìjiāo hé jiēshōu míngpiàn shí yào yòng shuāngshǒu, shōuxià hòu xiān kàn yi kàn zài fàng hǎo. Chēnghu biérén shí kěyǐ yòng xìngshì jiā zhíwù, lìrú “Wáng Zǒng”. Yànhuì shàng, guìbīn tōngcháng miànxiàng ménkǒu ér zuò, yě kěyǐ yòng chá huò guǒzhī dàitì jiǔ lái jìngyǐn.',
  },
  '数字': {
    zh: '数字八的发音与“发”相近，因此常被看作吉祥的数字。六代表顺利，九让人联想到长久。四与“死”的发音相近，所以有些建筑会避开四楼的编号。',
    py: 'Shùzì bā de fāyīn yǔ “fā” xiāngjìn, yīncǐ cháng bèi kànzuò jíxiáng de shùzì. Liù dàibiǎo shùnlì, jiǔ ràng rén liánxiǎng dào chángjiǔ. Sì yǔ “sǐ” de fāyīn xiāngjìn, suǒyǐ yǒuxiē jiànzhù huì bìkāi sì lóu de biānhào.',
  },
  '送礼': {
    zh: '送礼时用双手，主人可能先礼貌地推辞一两次。一般避免送钟和伞，因为这些词的发音容易让人联想到不吉利的意思。包装通常避免白色和黑色，红色和金色则象征喜庆。',
    py: 'Sònglǐ shí yòng shuāngshǒu, zhǔrén kěnéng xiān lǐmào de tuīcí yī liǎng cì. Yībān bìmiǎn sòng zhōng hé sǎn, yīnwèi zhèxiē cí de fāyīn róngyì ràng rén liánxiǎng dào bù jílì de yìsi. Bāozhuāng tōngcháng bìmiǎn báisè hé hēisè, hóngsè hé jīnsè zé xiàngzhēng xǐqìng.',
  },
  '现代生活': {
    zh: '手机在中国日常生活中非常重要。人们用微信聊天和工作，用微信支付或支付宝扫码付款。中国拥有世界上最大的高铁网络，里程超过四万五千公里。高考也是许多学生人生中的重要考试。',
    py: 'Shǒujī zài Zhōngguó rìcháng shēnghuó zhōng fēicháng zhòngyào. Rénmen yòng Wēixìn liáotiān hé gōngzuò, yòng Wēixìn Zhīfù huò Zhīfùbǎo sǎomǎ fùkuǎn. Zhōngguó yōngyǒu shìjiè shàng zuì dà de gāotiě wǎngluò, lǐchéng chāoguò sì wàn wǔ qiān gōnglǐ. Gāokǎo yě shì xǔduō xuésheng rénshēng zhōng de zhòngyào kǎoshì.',
  },
  '八大菜系': {
    zh: '中国八大菜系包括鲁菜、川菜、粤菜、苏菜、闽菜、浙菜、湘菜和徽菜，分别来自山东、四川、广东、江苏、福建、浙江、湖南和安徽。川菜以麻辣著名，粤菜口味清淡，湘菜则以辣味出名。',
    py: 'Zhōngguó bā dà càixì bāokuò Lǔcài, Chuāncài, Yuècài, Sūcài, Mǐncài, Zhècài, Xiāngcài hé Huīcài, fēnbié láizì Shāndōng, Sìchuān, Guǎngdōng, Jiāngsū, Fújiàn, Zhèjiāng, Húnán hé Ānhuī. Chuāncài yǐ málà zhùmíng, Yuècài kǒuwèi qīngdàn, Xiāngcài zé yǐ làwèi chūmíng.',
  },
  '清真菜': {
    zh: '中国的回族和维吾尔族等民族有悠久的清真饮食传统。兰州牛肉面、羊肉串和大盘鸡都是受欢迎的菜肴。寻找清真餐厅时，可以留意“清真”标志。',
    py: 'Zhōngguó de Huízú hé Wéiwú’ěrzú děng mínzú yǒu yōujiǔ de qīngzhēn yǐnshí chuántǒng. Lánzhōu niúròumiàn, yángròuchuàn hé dàpánjī dōu shì shòu huānyíng de càiyáo. Xúnzhǎo qīngzhēn cāntīng shí, kěyǐ liúyì “qīngzhēn” biāozhì.',
  },
  '饺子': {
    zh: '饺子用面皮包住馅料，可以水煮，也可以煎着吃。在中国北方，除夕吃饺子是一项重要习俗。饺子的形状像古代的金元宝，象征财富。',
    py: 'Jiǎozi yòng miànpí bāozhù xiànliào, kěyǐ shuǐzhǔ, yě kěyǐ jiānzhe chī. Zài Zhōngguó běifāng, chúxī chī jiǎozi shì yī xiàng zhòngyào xísú. Jiǎozi de xíngzhuàng xiàng gǔdài de jīn yuánbǎo, xiàngzhēng cáifù.',
  },
  '北京烤鸭': {
    zh: '北京烤鸭的鸭皮烤得酥脆发亮。上桌后，厨师把鸭肉切成薄片。吃的时候，用薄饼卷上鸭肉、葱丝、黄瓜和甜面酱。',
    py: 'Běijīng kǎoyā de yāpí kǎo de sūcuì fāliàng. Shàng zhuō hòu, chúshī bǎ yāròu qiē chéng báopiàn. Chī de shíhou, yòng báobǐng juǎn shàng yāròu, cōngsī, huángguā hé tiánmiànjiàng.',
  },
  '火锅': {
    zh: '吃火锅时，大家围坐在桌边，把肉片、蔬菜和豆腐放进热汤里煮熟。重庆的麻辣火锅很有名，北京也有清真的涮羊肉。',
    py: 'Chī huǒguō shí, dàjiā wéizuò zài zhuō biān, bǎ ròupiàn, shūcài hé dòufu fàng jìn rè tāng lǐ zhǔshú. Chóngqìng de málà huǒguō hěn yǒumíng, Běijīng yě yǒu qīngzhēn de shuàn yángròu.',
  },
  '筷子礼仪': {
    zh: '不要把筷子竖着插在米饭里，因为这让人联想到祭奠逝者时使用的香。不要用筷子敲碗或指着别人。不用时，把筷子放在筷架上或碗旁。',
    py: 'Bú yào bǎ kuàizi shùzhe chā zài mǐfàn lǐ, yīnwèi zhè ràng rén liánxiǎng dào jìdiàn shìzhě shí shǐyòng de xiāng. Bú yào yòng kuàizi qiāo wǎn huò zhǐzhe biérén. Bú yòng shí, bǎ kuàizi fàng zài kuàijià shàng huò wǎn páng.',
  },
  '五声音阶': {
    zh: '中国传统音乐常用宫、商、角、徵、羽五个音，组成五声音阶。它们大致相当于简谱的一、二、三、五、六。可以在下方的乐器上试着弹奏。',
    py: 'Zhōngguó chuántǒng yīnyuè cháng yòng gōng, shāng, jué, zhǐ, yǔ wǔ gè yīn, zǔchéng wǔshēng yīnjiē. Tāmen dàzhì xiāngdāng yú jiǎnpǔ de yī, èr, sān, wǔ, liù. Kěyǐ zài xiàfāng de yuèqì shàng shìzhe tánzòu.',
  },
  '古筝': {
    zh: '古筝是一种横放着弹奏的拨弦乐器，通常有二十一根弦。它的声音常让人联想到流动的水。今天，古筝是年轻人学习的热门乐器之一。',
    py: 'Gǔzhēng shì yī zhǒng héngfàngzhe tánzòu de bōxián yuèqì, tōngcháng yǒu èrshíyī gēn xián. Tā de shēngyīn cháng ràng rén liánxiǎng dào liúdòng de shuǐ. Jīntiān, gǔzhēng shì niánqīngrén xuéxí de rèmén yuèqì zhī yī.',
  },
  '古琴': {
    zh: '古琴是中国最古老的乐器之一，有七根弦，深受古代文人喜爱。“高山流水”的故事讲述两位朋友通过音乐互相理解。“知音”也因此用来形容真正理解自己的人。',
    py: 'Gǔqín shì Zhōngguó zuì gǔlǎo de yuèqì zhī yī, yǒu qī gēn xián, shēn shòu gǔdài wénrén xǐ’ài. “Gāoshān Liúshuǐ” de gùshi jiǎngshù liǎng wèi péngyou tōngguò yīnyuè hùxiāng lǐjiě. “Zhīyīn” yě yīncǐ yòng lái xíngróng zhēnzhèng lǐjiě zìjǐ de rén.',
  },
  '二胡': {
    zh: '二胡是一种只有两根弦的拉弦乐器，音色像人声，常常带有忧伤的感觉。盲人音乐家阿炳创作的“二泉映月”是最著名的二胡曲之一。',
    py: 'Èrhú shì yī zhǒng zhǐ yǒu liǎng gēn xián de lāxián yuèqì, yīnsè xiàng rénshēng, chángcháng dàiyǒu yōushāng de gǎnjué. Mángrén yīnyuèjiā Ā Bǐng chuàngzuò de “Èrquán Yìngyuè” shì zuì zhùmíng de èrhú qǔ zhī yī.',
  },
  '琵琶': {
    zh: '琵琶是一种梨形的四弦乐器，用手指快速拨弦来演奏。著名的琵琶曲“十面埋伏”描绘了古代战场，模仿刀剑和战马的声音。',
    py: 'Pípa shì yī zhǒng líxíng de sì xián yuèqì, yòng shǒuzhǐ kuàisù bōxián lái yǎnzòu. Zhùmíng de pípa qǔ “Shímiàn Máifú” miáohuì le gǔdài zhànchǎng, mófǎng dāojiàn hé zhànmǎ de shēngyīn.',
  },
  '笛子': {
    zh: '笛子通常用竹子制成，在专门的孔上贴一层薄膜。这层笛膜让声音明亮，带有独特的振动感。它与阿拉伯的奈伊笛都属于富有表现力的吹奏乐器。',
    py: 'Dízi tōngcháng yòng zhúzi zhìchéng, zài zhuānmén de kǒng shàng tiē yī céng bómó. Zhè céng dímó ràng shēngyīn míngliàng, dàiyǒu dútè de zhèndònggǎn. Tā yǔ Ālābó de Nàiyī Dí dōu shǔyú fùyǒu biǎoxiànlì de chuīzòu yuèqì.',
  },
  '京剧': {
    zh: '京剧结合了歌唱、表演、杂技和华丽的服装。脸谱的颜色有不同含义：红色常代表忠勇，黑色代表正直，白色代表狡诈。',
    py: 'Jīngjù jiéhé le gēchàng, biǎoyǎn, zájì hé huálì de fúzhuāng. Liǎnpǔ de yánsè yǒu bùtóng hányì: hóngsè cháng dàibiǎo zhōngyǒng, hēisè dàibiǎo zhèngzhí, báisè dàibiǎo jiǎozhà.',
  },
  '编钟': {
    zh: '编钟由一组悬挂的青铜钟组成，用木槌敲击，每口钟能发出两个不同的音。著名的曾侯乙编钟约铸于公元前433年，共有六十五口钟，今天仍然可以演奏。',
    py: 'Biānzhōng yóu yī zǔ xuánguà de qīngtóng zhōng zǔchéng, yòng mùchuí qiāojī, měi kǒu zhōng néng fāchū liǎng gè bùtóng de yīn. Zhùmíng de Zēng Hóu Yǐ Biānzhōng yuē zhù yú gōngyuán qián 433 nián, gòng yǒu liùshíwǔ kǒu zhōng, jīntiān réngrán kěyǐ yǎnzòu.',
  },
};

function hpCultureReadingHtml(card) {
  const reading = hpCultureReadings[card.zh];
  if (!reading) return `<p role="status">${hpText('Chinese reading is unavailable for this card.', 'القراءة الصينية غير متاحة لهذه البطاقة.')}</p>`;
  return `<section class="hp-culture-reading" aria-labelledby="hp-culture-reading-title">
    <h3 id="hp-culture-reading-title">${hpText('Chinese reading', 'القراءة بالصينية')}</h3>
    <p class="hp-culture-chinese" lang="zh-Hans" dir="ltr">${esc(reading.zh)}</p>
    <h4>${hpText('Pinyin', 'بينيين')}</h4>
    <p class="hp-culture-pinyin" lang="zh-Latn-pinyin" dir="ltr">${esc(reading.py)}</p>
  </section>`;
}

let hpCultureVoiceButton = null;
let hpCultureVoiceEpoch = 0;
function hpCultureVoiceLabel(button, active) {
  if (!button) return;
  const label = active
    ? hpText('Stop Chinese reading', 'إيقاف القراءة الصينية')
    : hpText('Read passage in Chinese', 'قراءة النص بالصينية');
  button.setAttribute('aria-label', label);
  button.setAttribute('title', label);
  button.setAttribute('aria-pressed', String(active));
}
function hpStopCultureReading() {
  hpCultureVoiceEpoch++;
  hpCultureVoiceLabel(hpCultureVoiceButton, false);
  hpCultureVoiceButton = null;
  narrating = false;
  stopVoice();
}
async function hpReadCulture(card, button) {
  if (hpCultureVoiceButton === button) { hpStopCultureReading(); return; }
  if (!S.sound) {
    toast(hpText('Turn on sound in Settings to listen.', 'فعّل الصوت من الإعدادات للاستماع.'));
    return;
  }
  const reading = hpCultureReadings[card.zh];
  if (!reading) { toast(hpText('Chinese reading is unavailable.', 'القراءة الصينية غير متاحة.')); return; }
  if (!RN && !webVoice('zh-CN', 'n')) {
    toast(hpText('No Mandarin voice is available on this device. Add one in your device’s speech settings, then try again.',
      'لا يتوفر صوت للمندرينية على هذا الجهاز. أضفه من إعدادات النطق في جهازك ثم حاول مجددًا.'));
    return;
  }
  hpStopCultureReading();
  const epoch = hpCultureVoiceEpoch;
  hpCultureVoiceButton = button;
  hpCultureVoiceLabel(button, true);
  try {
    // Always speak the displayed Hanzi, never the UI translation or pinyin.
    if (RN) {
      const rate = Math.max(.35, Math.min(1.4, .8 * vSpeedMul()));
      // Music ducking is optional; a suspended Web Audio context must not
      // prevent the device's Mandarin speech from playing.
      try { musDuck(Math.min(60, 2 + reading.zh.length * .27 / rate)); } catch {}
      const result = await native('speak', { text: reading.zh, lang: 'zh-CN', rate, voice: 'n' });
      if (!result?.ok) throw new Error('Mandarin playback unavailable');
    } else {
      await say(reading.zh, { lang: 'zh-CN', rate: .8 });
    }
  } catch {
    if (epoch === hpCultureVoiceEpoch) toast(hpText(
      'Chinese audio could not play. Check your device’s Mandarin voice and try again.',
      'تعذّر تشغيل الصوت الصيني. تحقّق من توفر صوت المندرينية على جهازك وحاول مجددًا.'));
  } finally {
    if (epoch === hpCultureVoiceEpoch) {
      hpCultureVoiceLabel(button, false);
      hpCultureVoiceButton = null;
    }
  }
}
