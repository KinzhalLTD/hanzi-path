// The release also appends science, symbolism and legend chapters after the
// original culture dataset. These passages belong to those expanded chapters.
const hpExtraCultureReadings = {
  '造纸术': {
    zh: '公元105年前后，蔡伦改进造纸术，使用树皮、麻、破布和旧渔网等材料造纸。与昂贵的丝绸和笨重的竹简相比，纸更便宜，也更轻便。',
    py: 'Gōngyuán 105 nián qiánhòu, Cài Lún gǎijìn zàozhǐshù, shǐyòng shùpí, má, pòbù hé jiù yúwǎng děng cáiliào zàozhǐ. Yǔ ángguì de sīchóu hé bènzhòng de zhújiǎn xiāngbǐ, zhǐ gèng piányi, yě gèng qīngbiàn.',
  },
  '指南针': {
    zh: '1088年，沈括记录了磁针的使用，并发现磁针所指的方向与正北并不完全相同，这就是磁偏角。十二世纪初，中国船只已经使用指南针导航。',
    py: '1088 nián, Shěn Kuò jìlù le cízhēn de shǐyòng, bìng fāxiàn cízhēn suǒ zhǐ de fāngxiàng yǔ zhèng běi bìng bù wánquán xiāngtóng, zhè jiù shì cípiānjiǎo. Shí’èr shìjì chū, Zhōngguó chuánzhī yǐjīng shǐyòng zhǐnánzhēn dǎoháng.',
  },
  '火药': {
    zh: '大约在九世纪，道教炼丹者寻找长生不老药时，将硝石、硫黄和木炭混合，逐渐发现了火药。1044年的文献记录了早期火药配方。',
    py: 'Dàyuē zài jiǔ shìjì, Dàojiào liàndānzhě xúnzhǎo chángshēng bùlǎoyào shí, jiāng xiāoshí, liúhuáng hé mùtàn hùnhé, zhújiàn fāxiàn le huǒyào. 1044 nián de wénxiàn jìlù le zǎoqī huǒyào pèifāng.',
  },
  '印刷术': {
    zh: '雕版印刷在唐代发展起来。公元868年印制的《金刚经》是现存最早有明确日期的印刷书籍之一。大约1040年，毕昇发明了用烧制的泥活字进行印刷的方法。',
    py: 'Diāobǎn yìnshuā zài Tángdài fāzhǎn qǐlái. Gōngyuán 868 nián yìnzhì de “Jīngāngjīng” shì xiàncún zuì zǎo yǒu míngquè rìqī de yìnshuā shūjí zhī yī. Dàyuē 1040 nián, Bì Shēng fāmíng le yòng shāozhì de ní huózì jìnxíng yìnshuā de fāngfǎ.',
  },
  '算盘': {
    zh: '中国古人很早就使用算筹和十进位计数法，后来又发展了算盘。《九章算术》已经使用负数。五世纪时，祖冲之算出圆周率在3.1415926和3.1415927之间。',
    py: 'Zhōngguó gǔrén hěn zǎo jiù shǐyòng suànchóu hé shí jìnwèi jìshùfǎ, hòulái yòu fāzhǎn le suànpán. “Jiǔzhāng Suànshù” yǐjīng shǐyòng fùshù. Wǔ shìjì shí, Zǔ Chōngzhī suànchū yuánzhōulǜ zài 3.1415926 hé 3.1415927 zhījiān.',
  },
  '地动仪': {
    zh: '公元132年，张衡制造了地动仪。这个青铜装置周围有八条龙，每条龙口中含着一颗球，下方各有一只蟾蜍。发生地震时，球落进蟾蜍口中，用来指示地震传来的方向。',
    py: 'Gōngyuán 132 nián, Zhāng Héng zhìzào le dìdòngyí. Zhège qīngtóng zhuāngzhì zhōuwéi yǒu bā tiáo lóng, měi tiáo lóng kǒu zhōng hánzhe yī kē qiú, xiàfāng gè yǒu yī zhī chánchú. Fāshēng dìzhèn shí, qiú luò jìn chánchú kǒu zhōng, yòng lái zhǐshì dìzhèn chuánlái de fāngxiàng.',
  },
  '天文': {
    zh: '中国天文学家长期记录彗星、日月食和新出现的星体。1054年，他们记录了一颗明亮的“客星”，那次超新星爆发形成了蟹状星云。1088年，苏颂建造了水力驱动的天文钟楼。',
    py: 'Zhōngguó tiānwénxuéjiā chángqī jìlù huìxīng, rìyuèshí hé xīn chūxiàn de xīngtǐ. 1054 nián, tāmen jìlù le yī kē míngliàng de “kèxīng”, nà cì chāoxīnxīng bàofā xíngchéng le Xièzhuàng Xīngyún. 1088 nián, Sū Sòng jiànzào le shuǐlì qūdòng de tiānwén zhōnglóu.',
  },
  '中医': {
    zh: '中医的传统理论重视阴阳平衡和气的运行，常见方法包括草药、针灸和推拿。1578年，李时珍完成《本草纲目》，记载了约一千九百种药物。这些内容属于医学史知识，不是个人治疗建议。',
    py: 'Zhōngyī de chuántǒng lǐlùn zhòngshì yīnyáng pínghéng hé qì de yùnxíng, chángjiàn fāngfǎ bāokuò cǎoyào, zhēnjiǔ hé tuīná. 1578 nián, Lǐ Shízhēn wánchéng “Běncǎo Gāngmù”, jìzǎi le yuē yīqiān jiǔbǎi zhǒng yàowù. Zhèxiē nèiróng shǔyú yīxuéshǐ zhīshi, bú shì gèrén zhìliáo jiànyì.',
  },
  '青蒿素': {
    zh: '二十世纪七十年代，屠呦呦从古代医家葛洪的记载中得到启发，用低温方法从青蒿中提取出青蒿素。这项发现帮助挽救了数百万疟疾患者的生命。',
    py: 'Èrshí shìjì qīshí niándài, Tú Yōuyōu cóng gǔdài yījiā Gě Hóng de jìzǎi zhōng dédào qǐfā, yòng dīwēn fāngfǎ cóng qīnghāo zhōng tíqǔ chū qīnghāosù. Zhè xiàng fāxiàn bāngzhù wǎnjiù le shù bǎiwàn nüèjí huànzhě de shēngmìng.',
  },
  '丝绸与瓷器': {
    zh: '中国人在几千年前就掌握了养蚕和织丝技术，并长期保守其中的秘密。瓷器用高岭土等原料，在超过1200摄氏度的高温中烧成，坚硬、轻薄而透光。景德镇是著名的制瓷中心。',
    py: 'Zhōngguórén zài jǐ qiān nián qián jiù zhǎngwò le yǎngcán hé zhīsī jìshù, bìng chángqī bǎoshǒu qízhōng de mìmì. Cíqì yòng gāolǐngtǔ děng yuánliào, zài chāoguò 1200 shèshìdù de gāowēn zhōng shāochéng, jiānyìng, qīngbó ér tòuguāng. Jǐngdézhèn shì zhùmíng de zhìcí zhōngxīn.',
  },
  '都江堰': {
    zh: '公元前256年前后，李冰在四川主持修建都江堰。它用“鱼嘴”分水堤分开河流，而不是用大坝堵住河水，既能防洪，又能灌溉平原。这个水利工程至今仍在发挥作用。',
    py: 'Gōngyuán qián 256 nián qiánhòu, Lǐ Bīng zài Sìchuān zhǔchí xiūjiàn Dūjiāngyàn. Tā yòng “yúzuǐ” fēnshuǐdī fēnkāi héliú, ér bú shì yòng dàbà dǔzhù héshuǐ, jì néng fánghóng, yòu néng guàngài píngyuán. Zhège shuǐlì gōngchéng zhìjīn réng zài fāhuī zuòyòng.',
  },
  '杂交水稻': {
    zh: '二十世纪七十年代，袁隆平等科学家发展了高产杂交水稻技术，大幅提高水稻产量，为中国和其他地区的粮食供应作出了重要贡献。',
    py: 'Èrshí shìjì qīshí niándài, Yuán Lóngpíng děng kēxuéjiā fāzhǎn le gāochǎn zájiāo shuǐdào jìshù, dàfú tígāo shuǐdào chǎnliàng, wèi Zhōngguó hé qítā dìqū de liángshi gōngyìng zuòchū le zhòngyào gòngxiàn.',
  },
  '航天': {
    zh: '2019年，嫦娥四号实现了人类探测器首次月球背面着陆。2024年，嫦娥六号带回首批月背样品。中国天宫空间站于2022年完成建造。中国也拥有世界上最大的高铁网络。',
    py: '2019 nián, Cháng’é Sì Hào shíxiàn le rénlèi tàncèqì shǒucì yuèqiú bèimiàn zhuólù. 2024 nián, Cháng’é Liù Hào dàihuí shǒupī yuèbèi yàngpǐn. Zhōngguó Tiāngōng Kōngjiānzhàn yú 2022 nián wánchéng jiànzào. Zhōngguó yě yōngyǒu shìjiè shàng zuì dà de gāotiě wǎngluò.',
  },
  '龙': {
    zh: '中国龙象征力量、智慧、好运和雨水，与一些西方故事中的恶龙不同。五爪龙曾是皇帝的标志。中国人也常称自己为“龙的传人”。',
    py: 'Zhōngguó lóng xiàngzhēng lìliang, zhìhuì, hǎoyùn hé yǔshuǐ, yǔ yīxiē Xīfāng gùshi zhōng de èlóng bùtóng. Wǔ zhuǎ lóng céng shì huángdì de biāozhì. Zhōngguórén yě cháng chēng zìjǐ wéi “lóng de chuánrén”.',
  },
  '凤凰': {
    zh: '凤凰在中国传统中被称为百鸟之王，象征美德与和谐，也曾是皇后的标志。婚礼上常见龙和凤凰一起出现，称为“龙凤呈祥”，寄托美好的祝愿。',
    py: 'Fènghuáng zài Zhōngguó chuántǒng zhōng bèi chēngwéi bǎi niǎo zhī wáng, xiàngzhēng měidé yǔ héxié, yě céng shì huánghòu de biāozhì. Hūnlǐ shàng chángjiàn lóng hé fènghuáng yīqǐ chūxiàn, chēngwéi “lóng fèng chéng xiáng”, jìtuō měihǎo de zhùyuàn.',
  },
  '红色': {
    zh: '红色在中国传统文化中象征喜悦、好运和庆祝。传统婚服、节日灯笼和装着压岁钱的红包，都常常使用红色。',
    py: 'Hóngsè zài Zhōngguó chuántǒng wénhuà zhōng xiàngzhēng xǐyuè, hǎoyùn hé qìngzhù. Chuántǒng hūnfú, jiérì dēnglong hé zhuāngzhe yāsuìqián de hóngbāo, dōu chángcháng shǐyòng hóngsè.',
  },
  '黄色': {
    zh: '明清时期，某些明黄色的服饰专供皇帝使用，普通人不能随意穿着。紫禁城许多建筑也使用金黄色的屋顶，体现皇家的身份。',
    py: 'Míng Qīng shíqī, mǒuxiē mínghuángsè de fúshì zhuāngōng huángdì shǐyòng, pǔtōngrén bù néng suíyì chuānzhuó. Zǐjìnchéng xǔduō jiànzhù yě shǐyòng jīnhuángsè de wūdǐng, tǐxiàn huángjiā de shēnfen.',
  },
  '白色': {
    zh: '在中国传统中，白色常与哀悼和葬礼联系在一起。因此在喜庆场合，人们通常避免用白纸包装礼物，也会谨慎选择白色鲜花。',
    py: 'Zài Zhōngguó chuántǒng zhōng, báisè cháng yǔ āidào hé zànglǐ liánxì zài yīqǐ. Yīncǐ zài xǐqìng chǎnghé, rénmen tōngcháng bìmiǎn yòng báizhǐ bāozhuāng lǐwù, yě huì jǐnshèn xuǎnzé báisè xiānhuā.',
  },
  '八': {
    zh: '八在中国文化中常被看作吉祥数字。有人愿意为带有多个八的电话号码或车牌支付更高价格。北京奥运会开幕式在2008年8月8日晚上八点举行。',
    py: 'Bā zài Zhōngguó wénhuà zhōng cháng bèi kànzuò jíxiáng shùzì. Yǒu rén yuànyì wèi dàiyǒu duō gè bā de diànhuà hàomǎ huò chēpái zhīfù gèng gāo jiàgé. Běijīng Àoyùnhuì kāimùshì zài 2008 nián 8 yuè 8 rì wǎnshang bā diǎn jǔxíng.',
  },
  '四': {
    zh: '因为四与“死”的发音相近，一些人会避开这个数字。有些建筑不使用四楼的编号，也可能避开十四楼或二十四楼。这是一种文化习惯，并不是所有人都在意。',
    py: 'Yīnwèi sì yǔ “sǐ” de fāyīn xiāngjìn, yīxiē rén huì bìkāi zhège shùzì. Yǒuxiē jiànzhù bù shǐyòng sì lóu de biānhào, yě kěnéng bìkāi shísì lóu huò èrshísì lóu. Zhè shì yī zhǒng wénhuà xíguàn, bìng bú shì suǒyǒu rén dōu zàiyì.',
  },
  '六 · 九': {
    zh: '六常让人联想到顺利，“六六大顺”表示事事顺利。九与“久”同音，象征长久，也曾与皇权有关。宫殿大门上的门钉常排列成每行九个。',
    py: 'Liù cháng ràng rén liánxiǎng dào shùnlì, “liù liù dà shùn” biǎoshì shìshì shùnlì. Jiǔ yǔ “jiǔ” tóngyīn, xiàngzhēng chángjiǔ, yě céng yǔ huángquán yǒuguān. Gōngdiàn dàmén shàng de méndīng cháng páiliè chéng měi háng jiǔ gè.',
  },
  '福倒了': {
    zh: '过年时，有些家庭把“福”字倒着贴在门上。“福倒了”听起来像“福到了”，表达希望好运来到家中的心愿。',
    py: 'Guònián shí, yǒuxiē jiātíng bǎ “fú” zì dàozhe tiē zài mén shàng. “Fú dào le” tīng qǐlái xiàng “fú dào le”, biǎodá xīwàng hǎoyùn láidào jiā zhōng de xīnyuàn.',
  },
  '年年有余': {
    zh: '年夜饭上常有一整条鱼，有时还会特意留下一些不吃完。因为“鱼”和“余”同音，“年年有余”表达每一年都有富足生活的愿望。',
    py: 'Niányèfàn shàng cháng yǒu yī zhěng tiáo yú, yǒushí hái huì tèyì liúxià yīxiē bù chī wán. Yīnwèi “yú” hé “yú” tóngyīn, “nián nián yǒu yú” biǎodá měi yī nián dōu yǒu fùzú shēnghuó de yuànwàng.',
  },
  '蝙蝠': {
    zh: '蝙蝠在中国传统艺术中是吉祥的图案，因为“蝠”与“福”同音。五只蝙蝠代表“五福”：长寿、富贵、健康、美德和善终。',
    py: 'Biānfú zài Zhōngguó chuántǒng yìshù zhōng shì jíxiáng de tú’àn, yīnwèi “fú” yǔ “fú” tóngyīn. Wǔ zhī biānfú dàibiǎo “wǔ fú”: chángshòu, fùguì, jiànkāng, měidé hé shànzhōng.',
  },
  '岁寒三友': {
    zh: '松、竹、梅在中国绘画中常常一起出现，被称为“岁寒三友”。它们在寒冷季节仍能保持生命力，象征坚韧、正直和希望。',
    py: 'Sōng, zhú, méi zài Zhōngguó huìhuà zhōng chángcháng yīqǐ chūxiàn, bèi chēngwéi “suì hán sān yǒu”. Tāmen zài hánlěng jìjié réng néng bǎochí shēngmìnglì, xiàngzhēng jiānrèn, zhèngzhí hé xīwàng.',
  },
  '莲花': {
    zh: '莲花在佛教和中国文学中常象征纯洁与高尚。周敦颐用“出淤泥而不染”赞美莲花，表达身处复杂环境仍保持品格的理想。',
    py: 'Liánhuā zài Fójiào hé Zhōngguó wénxué zhōng cháng xiàngzhēng chúnjié yǔ gāoshàng. Zhōu Dūnyí yòng “chū yūní ér bù rǎn” zànměi liánhuā, biǎodá shēn chǔ fùzá huánjìng réng bǎochí pǐngé de lǐxiǎng.',
  },
  '玉': {
    zh: '在中国古代，玉非常珍贵，有时甚至比黄金更受重视。玉象征美德、纯洁和守护。孔子曾用玉的品质比喻君子的品德。',
    py: 'Zài Zhōngguó gǔdài, yù fēicháng zhēnguì, yǒushí shènzhì bǐ huángjīn gèng shòu zhòngshì. Yù xiàngzhēng měidé, chúnjié hé shǒuhù. Kǒngzǐ céng yòng yù de pǐnzhì bǐyù jūnzǐ de pǐndé.',
  },
  '阴阳': {
    zh: '阴常与暗、静和月亮联系在一起，阳常与光、动和太阳联系在一起。在中国传统哲学中，阴阳是相互补充的力量，而不是敌人，万物在二者的平衡中变化。',
    py: 'Yīn cháng yǔ àn, jìng hé yuèliang liánxì zài yīqǐ, yáng cháng yǔ guāng, dòng hé tàiyáng liánxì zài yīqǐ. Zài Zhōngguó chuántǒng zhéxué zhōng, yīnyáng shì xiānghù bǔchōng de lìliang, ér bú shì dírén, wànwù zài èr zhě de pínghéng zhōng biànhuà.',
  },
  '石狮': {
    zh: '宫殿、寺庙和银行门前常有一对石狮。雄狮脚下通常踩着绣球，雌狮身边则常有幼狮，二者象征守护。',
    py: 'Gōngdiàn, sìmiào hé yínháng mén qián cháng yǒu yī duì shíshī. Xióngshī jiǎo xià tōngcháng cǎizhe xiùqiú, císhī shēn biān zé cháng yǒu yòushī, èr zhě xiàngzhēng shǒuhù.',
  },
  '送礼禁忌': {
    zh: '中国一些传统送礼禁忌与谐音有关。例如，人们通常避免送钟，不愿与亲近的人分梨，也避免给男性送绿帽子。了解这些习惯有助于表达尊重。',
    py: 'Zhōngguó yīxiē chuántǒng sònglǐ jìnjì yǔ xiéyīn yǒuguān. Lìrú, rénmen tōngcháng bìmiǎn sòng zhōng, bú yuàn yǔ qīnjìn de rén fēn lí, yě bìmiǎn gěi nánxìng sòng lǜ màozi. Liǎojiě zhèxiē xíguàn yǒuzhù yú biǎodá zūnzhòng.',
  },
  '熊猫': {
    zh: '大熊猫被视为中国的国宝，也象征和平与友谊。中国与一些国家开展大熊猫保护合作，这种文化交流有时被称为“熊猫外交”。',
    py: 'Dàxióngmāo bèi shìwéi Zhōngguó de guóbǎo, yě xiàngzhēng hépíng yǔ yǒuyì. Zhōngguó yǔ yīxiē guójiā kāizhǎn dàxióngmāo bǎohù hézuò, zhè zhǒng wénhuà jiāoliú yǒushí bèi chēngwéi “xióngmāo wàijiāo”.',
  },
  '中国结': {
    zh: '中国结通常用一根连续的绳子编成，常见颜色是红色。人们把它挂在家里、车内或节日装饰中，寄托团结、平安和好运的祝愿。',
    py: 'Zhōngguójié tōngcháng yòng yī gēn liánxù de shéngzi biānchéng, chángjiàn yánsè shì hóngsè. Rénmen bǎ tā guà zài jiā lǐ, chē nèi huò jiérì zhuāngshì zhōng, jìtuō tuánjié, píng’ān hé hǎoyùn de zhùyuàn.',
  },
  '囍': {
    zh: '“囍”由两个“喜”字并排组成，读作双喜。中国婚礼上常把红色的双喜字贴在门窗和装饰品上，表达成双的喜悦与祝福。',
    py: '“Xǐ” yóu liǎng gè “xǐ” zì bìngpái zǔchéng, dú zuò shuāngxǐ. Zhōngguó hūnlǐ shàng cháng bǎ hóngsè de shuāngxǐ zì tiē zài mén chuāng hé zhuāngshìpǐn shàng, biǎodá chéngshuāng de xǐyuè yǔ zhùfú.',
  },
  '盘古开天': {
    zh: '传说宇宙最初像一颗黑暗的巨蛋，盘古在里面沉睡了一万八千年。他醒来后用斧头劈开混沌，轻的部分升为天，重的部分沉为地。他站在天地之间，把天空一点点撑高。',
    py: 'Chuánshuō yǔzhòu zuìchū xiàng yī kē hēi’àn de jù dàn, Pángǔ zài lǐmiàn chénshuì le yī wàn bā qiān nián. Tā xǐnglái hòu yòng fǔtou pīkāi hùndùn, qīng de bùfen shēng wéi tiān, zhòng de bùfen chén wéi dì. Tā zhàn zài tiāndì zhījiān, bǎ tiānkōng yīdiǎndiǎn chēng gāo.',
  },
  '女娲补天': {
    zh: '传说女娲感到孤独，便用黄河边的泥土造出人类。后来天空破裂，洪水和烈火涌出。女娲熔炼五色石，把天空的裂缝补好，保护了人们。',
    py: 'Chuánshuō Nǚwā gǎndào gūdú, biàn yòng Huáng Hé biān de nítǔ zào chū rénlèi. Hòulái tiānkōng pòliè, hóngshuǐ hé lièhuǒ yǒngchū. Nǚwā róngliàn wǔsèshí, bǎ tiānkōng de lièfèng bǔ hǎo, bǎohù le rénmen.',
  },
  '后羿射日': {
    zh: '传说古时有十个太阳，每天轮流升起。有一天，它们一起出现在天空，庄稼被晒焦，河流也干了。神箭手后羿射下九个太阳，只留一个照亮世界。',
    py: 'Chuánshuō gǔshí yǒu shí gè tàiyáng, měi tiān lúnliú shēngqǐ. Yǒu yī tiān, tāmen yīqǐ chūxiàn zài tiānkōng, zhuāngjia bèi shài jiāo, héliú yě gān le. Shénjiànshǒu Hòu Yì shèxià jiǔ gè tàiyáng, zhǐ liú yī gè zhàoliàng shìjiè.',
  },
  '嫦娥奔月': {
    zh: '传说后羿因英勇得到长生不老药。有人想偷药时，嫦娥为了保护它，把药吞下。她的身体变轻，飞向月亮，从此与玉兔一起住在月宫。',
    py: 'Chuánshuō Hòu Yì yīn yīngyǒng dédào chángshēng bùlǎoyào. Yǒu rén xiǎng tōu yào shí, Cháng’é wèile bǎohù tā, bǎ yào tūnxià. Tā de shēntǐ biàn qīng, fēixiàng yuèliang, cóngcǐ yǔ Yùtù yīqǐ zhù zài yuègōng.',
  },
  '精卫填海': {
    zh: '传说炎帝的女儿在东海溺亡，后来化作名叫精卫的小鸟。它每天从山上衔来石子和树枝，投入大海，决心把海填平。这个故事象征不轻易放弃的精神。',
    py: 'Chuánshuō Yándì de nǚ’ér zài Dōng Hǎi nìwáng, hòulái huàzuò míng jiào Jīngwèi de xiǎoniǎo. Tā měi tiān cóng shān shàng xiánlái shízǐ hé shùzhī, tóurù dàhǎi, juéxīn bǎ hǎi tiánpíng. Zhège gùshi xiàngzhēng bù qīngyì fàngqì de jīngshén.',
  },
  '夸父逐日': {
    zh: '传说巨人夸父从东向西追赶太阳。他口渴难耐，喝下黄河的水，最后仍因疲惫和干渴而倒下。他丢下的手杖化成桃林，为后来的人遮阴。',
    py: 'Chuánshuō jùrén Kuāfù cóng dōng xiàng xī zhuīgǎn tàiyáng. Tā kǒukě nánnài, hēxià Huáng Hé de shuǐ, zuìhòu réng yīn píbèi hé gānkě ér dǎoxià. Tā diūxià de shǒuzhàng huàchéng táolín, wèi hòulái de rén zhēyīn.',
  },
  '大禹治水': {
    zh: '传说洪水泛滥时，大禹没有继续用堵水的方法，而是开挖河道，把水引向大海。他治水十三年，三次经过家门都没有进去。这个故事赞扬责任和奉献。',
    py: 'Chuánshuō hóngshuǐ fànlàn shí, Dà Yǔ méiyǒu jìxù yòng dǔ shuǐ de fāngfǎ, ér shì kāiwā hédào, bǎ shuǐ yǐn xiàng dàhǎi. Tā zhìshuǐ shísān nián, sān cì jīngguò jiāmén dōu méiyǒu jìnqù. Zhège gùshi zànyáng zérèn hé fèngxiàn.',
  },
  '牛郎织女': {
    zh: '传说牛郎与天上的织女相爱并结为夫妻。王母娘娘用发簪划出银河，把他们分开。但每年有一个夜晚，喜鹊会搭成一座桥，让两人相会。',
    py: 'Chuánshuō Niúláng yǔ tiān shàng de Zhīnǚ xiāng’ài bìng jié wéi fūqī. Wángmǔ Niángniang yòng fàzān huàchū Yínhé, bǎ tāmen fēnkāi. Dàn měi nián yǒu yī gè yèwǎn, xǐquè huì dā chéng yī zuò qiáo, ràng liǎng rén xiānghuì.',
  },
  '白蛇传': {
    zh: '传说白蛇化身为白素贞，在杭州西湖的桥上遇见许仙。许仙借伞给她，两人后来成婚。一位和尚发现她的身份，把她镇在雷峰塔下。',
    py: 'Chuánshuō báishé huàshēn wéi Bái Sùzhēn, zài Hángzhōu Xī Hú de qiáo shàng yùjiàn Xǔ Xiān. Xǔ Xiān jiè sǎn gěi tā, liǎng rén hòulái chénghūn. Yī wèi héshang fāxiàn tā de shēnfen, bǎ tā zhèn zài Léifēng Tǎ xià.',
  },
  '梁祝': {
    zh: '故事中，祝英台女扮男装去读书，与梁山伯相伴三年。梁山伯知道她的身份时，她已经被许配给别人。梁山伯悲伤而逝，祝英台来到他的墓前，后来两人化作蝴蝶相伴。',
    py: 'Gùshi zhōng, Zhù Yīngtái nǚ bàn nán zhuāng qù dúshū, yǔ Liáng Shānbó xiāngbàn sān nián. Liáng Shānbó zhīdào tā de shēnfen shí, tā yǐjīng bèi xǔpèi gěi biérén. Liáng Shānbó bēishāng ér shì, Zhù Yīngtái láidào tā de mù qián, hòulái liǎng rén huàzuò húdié xiāngbàn.',
  },
  '孟姜女': {
    zh: '传说孟姜女的丈夫被征去修筑长城。她在寒冬远行送寒衣，却得知丈夫已经去世。她悲痛地哭泣，长城的一段因此倒塌，露出了丈夫的遗骨。',
    py: 'Chuánshuō Mèng Jiāngnǚ de zhàngfu bèi zhēng qù xiūzhù Chángchéng. Tā zài hándōng yuǎnxíng sòng hányī, què dézhī zhàngfu yǐjīng qùshì. Tā bēitòng de kūqì, Chángchéng de yī duàn yīncǐ dǎotā, lùchū le zhàngfu de yígǔ.',
  },
  '花木兰': {
    zh: '故事中，木兰的父亲年迈却被征召出征。木兰女扮男装，替父从军，征战十二年而未被发现身份。战争结束后，她谢绝官职，只希望骑马返回家乡。',
    py: 'Gùshi zhōng, Mùlán de fùqīn niánmài què bèi zhēngzhào chūzhēng. Mùlán nǚ bàn nán zhuāng, tì fù cóngjūn, zhēngzhàn shí’èr nián ér wèi bèi fāxiàn shēnfen. Zhànzhēng jiéshù hòu, tā xièjué guānzhí, zhǐ xīwàng qí mǎ fǎnhuí jiāxiāng.',
  },
  '愚公移山': {
    zh: '故事中，九十岁的愚公决心搬走挡在家门前的两座大山。邻居嘲笑他，他却说子孙可以继续努力，而山不会增高。传说上天被他的毅力感动，派神把山搬走。',
    py: 'Gùshi zhōng, jiǔshí suì de Yúgōng juéxīn bānzǒu dǎng zài jiāmén qián de liǎng zuò dàshān. Línjū cháoxiào tā, tā què shuō zǐsūn kěyǐ jìxù nǔlì, ér shān bú huì zēnggāo. Chuánshuō shàngtiān bèi tā de yìlì gǎndòng, pài shén bǎ shān bānzǒu.',
  },
  '鲤鱼跃龙门': {
    zh: '传说鲤鱼沿黄河逆流而上，来到名叫龙门的险急瀑布前。只有跃过龙门的鲤鱼才能化成龙。这个故事常用来比喻经过努力，取得重大的突破。',
    py: 'Chuánshuō lǐyú yán Huáng Hé nìliú ér shàng, láidào míng jiào Lóngmén de xiǎnjí pùbù qián. Zhǐ yǒu yuèguò Lóngmén de lǐyú cái néng huàchéng lóng. Zhège gùshi cháng yòng lái bǐyù jīngguò nǔlì, qǔdé zhòngdà de tūpò.',
  },
  '屈原与端午': {
    zh: '屈原是两千三百多年前楚国的诗人和大臣。相传他遭到不公正的放逐，后来因忧国而投江身亡。人们划船寻找他，把米食投入水中，后来形成了赛龙舟和吃粽子的传说。',
    py: 'Qū Yuán shì liǎng qiān sān bǎi duō nián qián Chǔguó de shīrén hé dàchén. Xiāngchuán tā zāodào bù gōngzhèng de fàngzhú, hòulái yīn yōuguó ér tóu jiāng shēnwáng. Rénmen huá chuán xúnzhǎo tā, bǎ mǐshí tóurù shuǐ zhōng, hòulái xíngchéng le sài lóngzhōu hé chī zòngzi de chuánshuō.',
  },
  '孙悟空': {
    zh: '故事中，孙悟空从石头中诞生，学会七十二变，一个筋斗能翻十万八千里，还有可大可小的金箍棒。他大闹天宫后，被压在山下五百年，后来保护唐僧西行取经。',
    py: 'Gùshi zhōng, Sūn Wùkōng cóng shítou zhōng dànshēng, xuéhuì qīshí’èr biàn, yī gè jīndǒu néng fān shí wàn bā qiān lǐ, hái yǒu kě dà kě xiǎo de jīngūbàng. Tā dà nào Tiāngōng hòu, bèi yā zài shān xià wǔbǎi nián, hòulái bǎohù Tángsēng xīxíng qǔjīng.',
  },
  '叶公好龙': {
    zh: '故事中，一位贵族自称很喜欢龙，墙上画着龙，门上也雕着龙。真龙听说后便来拜访。可他真的看见龙时，却吓得大叫，转身逃跑了。',
    py: 'Gùshi zhōng, yī wèi guìzú zìchēng hěn xǐhuan lóng, qiáng shàng huàzhe lóng, mén shàng yě diāozhe lóng. Zhēnlóng tīngshuō hòu biàn lái bàifǎng. Kě tā zhēn de kànjiàn lóng shí, què xià de dà jiào, zhuǎnshēn táopǎo le.',
  },
};
