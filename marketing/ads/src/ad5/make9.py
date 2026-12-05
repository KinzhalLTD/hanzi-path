"""Youth ads v2 (stage9): Canva 3D characters + neon street, realistic iPhone, real app screens. Usage: python3 make9.py AD [stills]"""
import sys, json, os, subprocess, asyncio, glob
S='__ROOT__'; R='__REPO__'
AD=sys.argv[1]; STILLS=[float(x) for x in sys.argv[2].split(',')] if len(sys.argv)>2 else None
V1=f'{S}/vid/out/hp_ar'; V2=f'{S}/vid/out/hp_ar2'
FR=[f'{V2}/9_vo',f'{V2}/1_home',f'{V2}/2_word',f'{V1}/3_lesson',f'{V2}/8_ba',f'{V2}/6_write',f'{V2}/7_culture',f'{V1}/5_talk',f'{V2}/10_price',f'{V2}/11_spring',f'{V2}/12_banquet']
D=f'{S}/ad5/'
ADS={
 'yo_ar':dict(aud='ar',bpm=130,total=18.46,music='phonk',
   img=dict(bg=D+'riyadh_s.jpg',h1=D+'saudi_y1_c.png',h2=D+'saudi_y2_c.png',av=D+'chinese_y2_c.png'),
   glow='rgba(255,46,136,.85)',glow2='rgba(0,209,255,.85)',glowA='rgba(255,46,136,.4)',h1x=-60,h2x=470,endHx=-200,endHr=-4,qx=[640,780,900],
   notif=dict(name='小林 🇨🇳',when='الآن',txt='我们去哪儿？😄',avBg='#ffe3ec,#ffd1a8'),
   hook1='صاحبك الصيني أرسل لك 👀',hook1hi=[1,2],hook2='وش يقول؟! 😳',
   chat1=dict(name='小林 · شياو لين',status='متصل الآن',avBg='#ffe3ec,#ffd1a8',ph='اكتب رسالة…',msgs=[dict(txt='我们去哪儿？😄',sub='wǒmen qù nǎr?',t=0)],typing=None),
   c2a='ولا تعرف ترد؟ 😶',c2b='افتح مسار هانزي 👇',c2bhi=[1,2],c2pill='الحل بجيبك 📱',
   appName='مسار هانزي',vo0=20,voN=66,zoom=1.12,cardY=200,ringY=478,ringH=316,sayY=1330,
   c3a='جمل جاهزة لكل موقف',c3b='我们去吃饭吧！',c3bhi=[0],c3bFont='Sans,Emoji',c3c='يلا نروح ناكل! 🍜',c3say='🔊 اسمعها وانطقها صح',
   chat2=dict(name='小林 · شياو لين',status='متصل الآن',avBg='#ffe3ec,#ffd1a8',ph='اكتب رسالة…',
     msgs=[dict(txt='我们去哪儿？😄',sub='wǒmen qù nǎr?',t=-1),dict(me=1,txt='我们去吃饭吧！🍜',sub='wǒmen qù chīfàn ba!',t=.05),dict(txt='你的中文说得真好！🔥',sub='nǐ de Zhōngwén shuō de zhēn hǎo!',t=1.45,size=52)],typing=[.55,1.45]),
   c4a='أرسل ✅',c4b='صينيتك ممتازة! 🔥',c4bhi=[0],c4pill='أنا؟ طبعًا 😎',c4px=720,
   mont=[dict(f=2,at=1.4,l='+٥٠٠٠ كلمة HSK 📚',c='#FF2E88'),dict(f=4,at=2.6,l='القواعد بالعربي ✍️',c='#7B2CFF'),dict(f=3,at=3.3,l='النغمات الأربع 🎵',c='#00A3FF'),dict(f=5,at=4.6,l='اكتب الحرف بيدك 🖌️',c='#E0245E'),
         dict(f=6,at=5.0,l='ثقافة الصين 🏮',c='#D4880F'),dict(f=7,at=2.8,l='محادثات حقيقية 💬',c='#0FA37F'),dict(f=1,at=.2,l='امتحان HSK تجريبي 📝',c='#FF5A1F'),dict(f=2,at=.3,l='نطق بصوت استوديو 🔊',c='#C2185B')],
   endH='مسار هانزي',endFont='Cairo,Emoji',endP='تعلّم الصينية بالعربية',endPFont='Cairo,Emoji',endPill='قريبًا على متجر آبل 🔥'),
 'yo_zh':dict(aud='zh',bpm=130,total=18.46,music='phonk',s3mock=1,
   img=dict(bg=D+'beijing_s.jpg',h1=D+'chinese_y1_c.png',h2=D+'chinese_y2_c.png',av=D+'saudi_y2_c.png'),
   glow='rgba(0,209,255,.85)',glow2='rgba(255,46,136,.85)',glowA='rgba(0,209,255,.4)',h1x=-60,h2x=470,endHx=-200,endHr=-4,qx=[640,780,900],
   notif=dict(name='سعود 🇸🇦',when='刚刚',txt='إِلَى أَيْنَ نَذْهَبُ؟ 😄',rtl=1,avBg='#e3fff0,#b8f0ff'),
   hook1='沙特朋友 给你发消息 👀',hook1hi=[0],hook2='他说 啥？！😳',hookSize=96,
   chat1=dict(name='سعود · 沙特朋友',status='在线',avBg='#e3fff0,#b8f0ff',ph='发消息…',msgs=[dict(txt='إِلَى أَيْنَ نَذْهَبُ؟ 😄',rtl=1,sub='ilā ayna nadh-hab? · 我们去哪儿？',t=0)],typing=None),
   c2a='完全 看不懂？😶',c2b='打开 汉字之路 👇',c2bhi=[1],c2pill='答案就在 手机里 📱',
   appName='汉字之路 · 阿拉伯语课程',zoom=1.12,cardY=200,ringY=466,ringH=322,sayY=1330,
   c3a='每个场景 都有现成句子',c3b='هَيَّا نَتَغَدَّى!',c3bhi=[0],c3bFont='Cairo,Emoji',c3bRtl=True,c3c='我们去吃午饭吧！🍽️',c3say='🔊 听一听，跟着读',
   chat2=dict(name='سعود · 沙特朋友',status='在线',avBg='#e3fff0,#b8f0ff',ph='发消息…',
     msgs=[dict(txt='إِلَى أَيْنَ نَذْهَبُ؟ 😄',rtl=1,sub='我们去哪儿？',t=-1),dict(me=1,txt='هَيَّا نَتَغَدَّى! 🍽️',rtl=1,sub='hayyā nataghaddā!',t=.05),dict(txt='مَا شَاءَ اللّٰه! عَرَبِيَّتُكَ مُمْتَازَة 🔥',rtl=1,sub='天哪！你的阿拉伯语太棒了！',t=1.45,size=50)],typing=[.55,1.45]),
   c4a='发送 ✅',c4b='他夸我 阿拉伯语棒！🔥',c4bhi=[2],c4pill='那当然 😎',c4px=720,
   mont=[dict(mock='trace',l='28个字母 一笔一画 ✍️',c='#FF2E88'),dict(mock='word',l='常用词 + 标准发音 🔊',c='#7B2CFF'),dict(mock='rtl',l='从右往左读 ↩️',c='#00A3FF'),dict(mock='quiz',l='趣味测验 🎯',c='#0FA37F'),
         dict(mock='chat',l='情景对话 💬',c='#D4880F'),dict(mock='trace',l='手写练习 🖌️',c='#E0245E'),dict(mock='word',l='中文讲解 📖',c='#FF5A1F'),dict(mock='quiz',l='每天几分钟 ⏱️',c='#C2185B')],
   endH='阿拉伯语课程',endFont='Sans,Emoji',endP='用中文学阿拉伯语 · 界面预览',endPFont='Sans,Emoji',endPill='即将上线 🔥'),
}

SA=dict(h1=D+'saudi_y1_c.png',h2=D+'saudi_y2_c.png',av=D+'chinese_y2_c.png')
CN=dict(h1=D+'chinese_y1_c.png',h2=D+'chinese_y2_c.png',av=D+'saudi_y2_c.png')
ARB=dict(aud='ar',bpm=130,total=18.46,music='phonk',glow='rgba(255,46,136,.85)',glow2='rgba(0,209,255,.85)',glowA='rgba(255,46,136,.4)',h1x=-60,h2x=470,qx=[640,780,900],appName='مسار هانزي',sayY=1330,c4a='أرسل ✅',c4px=720,
   endH='مسار هانزي',endFont='Cairo,Emoji',endPFont='Cairo,Emoji',endPill='قريبًا على متجر آبل 🔥')
ZHB=dict(aud='zh',bpm=130,total=18.46,music='phonk',s3mock=1,glow='rgba(0,209,255,.85)',glow2='rgba(255,46,136,.85)',glowA='rgba(0,209,255,.4)',h1x=-60,h2x=470,qx=[640,780,900],appName='汉字之路 · 阿拉伯语课程',
   zoom=1.12,cardY=200,ringY=466,ringH=322,sayY=1330,c4a='发送 ✅',c4px=720,c2b='打开 汉字之路 👇',c2bhi=[1],c2pill='答案就在 手机里 📱',
   endH='阿拉伯语课程',endFont='Sans,Emoji',endP='用中文学阿拉伯语 · 界面预览',endPFont='Sans,Emoji',endPill='即将上线 🔥',
   mont=[dict(mock='trace',l='28个字母 一笔一画 ✍️',c='#FF2E88'),dict(mock='word',l='常用词 + 标准发音 🔊',c='#7B2CFF'),dict(mock='rtl',l='从右往左读 ↩️',c='#00A3FF'),dict(mock='quiz',l='趣味测验 🎯',c='#0FA37F'),
         dict(mock='chat',l='情景对话 💬',c='#D4880F'),dict(mock='trace',l='手写练习 🖌️',c='#E0245E'),dict(mock='word',l='中文讲解 📖',c='#FF5A1F'),dict(mock='quiz',l='每天几分钟 ⏱️',c='#C2185B')])
ZM=dict(name='سعود · 沙特朋友',status='在线',avBg='#e3fff0,#b8f0ff',ph='发消息…')
AM=dict(status='متصل الآن',avBg='#ffe3ec,#ffd1a8',ph='اكتب رسالة…')
ADS.update({
 'deal_ar':dict(ARB,img=dict(SA,bg=D+'riyadh_s.jpg'),
   notif=dict(name='周经理 🇨🇳',when='الآن',txt='每台三千二百元。',avBg='#ffe3ec,#ffd1a8'),
   hook1='المورّد الصيني أرسل السعر 💸',hook1hi=[1],hook2='وش ترد؟ 🤔',
   chat1=dict(AM,name='周经理 · مدير المبيعات',msgs=[dict(txt='这是我们的报价，每台三千二百元。',sub='عرضنا: ٣٢٠٠ يوان للوحدة',subRtl=1,size=50,t=0)],typing=None,draft=[.75,3],draftTxt='太贵了！'),
   c2a='بتكتب له «太贵了»؟ 😬',c2stop=[1.0,'✋ لا! ردّ جاف يخرّب الصفقة'],c2b='خلّ مسار هانزي يعلّمك 👇',c2bhi=[1,2],c2pill='الرد الأذكى؟ 🤔',
   s3=dict(f=8,a0=66,a1=125,dur=3.0,tb=2.0,rings=[dict(l=3,r=3,y=1100,h=220,t=1.6)]),
   c3a='محادثات عمل حقيقية 💼',c3b='أفضل ردّ ✅',c3bhi=[0,1],c3bFont='Cairo,Emoji',c3bRtl=True,c3c='لو طلبنا ٥٠٠ وحدة… كم الخصم؟ 💡',c3cSize=54,c3say='',
   chat2=dict(AM,name='周经理 · مدير المبيعات',msgs=[dict(txt='这是我们的报价，每台三千二百元。',sub='عرضنا: ٣٢٠٠ يوان للوحدة',subRtl=1,size=46,t=-1),
     dict(me=1,txt='谢谢。如果我们订五百台，价格能优惠多少？',sub='لو طلبنا ٥٠٠ وحدة، كم الخصم؟',subRtl=1,size=46,t=.05),dict(txt='五百台的话，我们可以给百分之五的折扣。🤝',sub='لـ ٥٠٠ وحدة: خصم ٥٪',subRtl=1,size=46,t=1.45)],typing=[.55,1.45]),
   c4b='خصم ٥٪ بسطر واحد 🤝',c4bhi=[0,1],c4pill='تاجر شاطر 😎',
   mont=[dict(f=8,at=.4,l='مصطلحات تجارية 📘',c='#FF2E88'),dict(f=8,at=4.0,l='ردود أذكى ✅',c='#0FA37F'),dict(f=7,at=2.8,l='محادثات عمل 💬',c='#00A3FF'),dict(f=2,at=1.4,l='+٥٠٠٠ كلمة HSK 📚',c='#7B2CFF'),
         dict(f=4,at=2.6,l='القواعد بالعربي ✍️',c='#E0245E'),dict(f=9,at=1.2,l='أعياد الصين 🧧',c='#D4880F'),dict(f=1,at=.2,l='امتحان HSK تجريبي 📝',c='#FF5A1F'),dict(f=2,at=.3,l='نطق بصوت استوديو 🔊',c='#C2185B')],
   endP='الصينية للأعمال والحياة'),
 'cny_ar':dict(ARB,img=dict(SA,bg=D+'riyadh_s.jpg'),
   notif=dict(name='小林 🇨🇳',when='الآن',txt='新年快乐！🧧',avBg='#ffe3ec,#ffd1a8'),
   hook1='صاحبك الصيني يهنّيك بالسنة الصينية 🧧',hook1hi=[4,5],hook2='وش ترد؟ 😳',hookSize=84,
   chat1=dict(AM,name='小林 · شياو لين',msgs=[dict(txt='新年快乐！🧧',sub='xīnnián kuàilè!',t=0)],typing=None),
   c2a='ما تعرف الرد؟ 😶',c2b='افتح مسار هانزي 👇',c2bhi=[1,2],c2pill='تقويم الأعياد الصينية 📅',
   s3=dict(f=9,a0=56,a1=150,dur=1.5,tb=2.3,rings=[dict(l=5,r=5,y=771,h=197,t=1.0),dict(l=66,r=5,y=1362,h=217,t=1.9,rad=24)]),
   c3a='كل عيد صيني… بتهنئته وكلماته 🏮',c3b='新年快乐！恭喜发财！',c3bhi=[0],c3bSize=92,c3c='سنة سعيدة… وأتمنى لك الرخاء 🧧',c3cSize=50,c3say='',
   chat2=dict(AM,name='小林 · شياو لين',msgs=[dict(txt='新年快乐！🧧',sub='xīnnián kuàilè!',t=-1),dict(me=1,txt='新年快乐！恭喜发财！🧧',sub='xīnnián kuàilè! gōngxǐ fācái!',t=.05),dict(txt='哇！你还会说“恭喜发财”！🔥',sub='wā! nǐ hái huì shuō “gōngxǐ fācái”!',size=50,t=1.45)],typing=[.55,1.45]),
   c4b='صاحبك انبهر! 🧧🔥',c4bhi=[0,1],c4pill='جاهز للعيد 😎',
   mont=[dict(f=9,at=1.2,l='أعياد الصين 🧧',c='#E0245E'),dict(f=2,at=1.4,l='+٥٠٠٠ كلمة HSK 📚',c='#FF2E88'),dict(f=4,at=2.6,l='القواعد بالعربي ✍️',c='#7B2CFF'),dict(f=3,at=3.3,l='النغمات الأربع 🎵',c='#00A3FF'),
         dict(f=5,at=4.6,l='اكتب الحرف بيدك 🖌️',c='#C2185B'),dict(f=6,at=5.0,l='ثقافة الصين 🏮',c='#D4880F'),dict(f=7,at=2.8,l='محادثات حقيقية 💬',c='#0FA37F'),dict(f=1,at=.2,l='امتحان HSK تجريبي 📝',c='#FF5A1F')],
   endP='تعلّم الصينية بالعربية'),
 'deal_zh':dict(ZHB,img=dict(CN,bg=D+'beijing_s.jpg'),
   notif=dict(name='سعود 🇸🇦',when='刚刚',txt='السِّعْرُ مُرْتَفِعٌ قَلِيلًا.',rtl=1,avBg='#e3fff0,#b8f0ff'),
   hook1='沙特客户 说价格 太高了 💸',hook1hi=[0],hook2='你怎么回？🤔',
   chat1=dict(ZM,msgs=[dict(txt='السِّعْرُ مُرْتَفِعٌ قَلِيلًا.',rtl=1,sub='价格有点儿高。',t=0)],typing=None,draft=[.75,3],draftTxt='لا!'),
   c2a='想直接说 “不”？😬',c2stop=[1.0,'✋ 别！太生硬了'],
   phr=dict(title='阿拉伯语 · 商务 · 谈价格',cards=[['شُكْرًا عَلَى اهْتِمَامِكُمْ.','shukran ʿalā ihtimāmikum.','感谢您的关注。'],['نُقَدِّمُ خَصْمًا لِلْكَمِّيَّاتِ الْكَبِيرَة.','nuqaddimu khaṣman lil-kammiyyāti l-kabīra.','大批量订购，我们有折扣。'],['كَمْ قِطْعَةً تَحْتَاجُونَ؟','kam qiṭʿatan taḥtājūn?','您需要多少件？']],o0=dict(fs=46,h=280),o1=dict(fs=46,h=280),o2=dict(fs=46,h=280)),
   c3a='每个商务场景 都有标准说法',c3b='نُقَدِّمُ خَصْمًا لِلْكَمِّيَّاتِ الْكَبِيرَة',c3bhi=[1],c3bFont='Cairo,Emoji',c3bRtl=True,c3bSize=74,c3c='大批量订购，我们有折扣 🤝',c3say='🔊 听一听，跟着读',
   chat2=dict(ZM,msgs=[dict(txt='السِّعْرُ مُرْتَفِعٌ قَلِيلًا.',rtl=1,sub='价格有点儿高。',t=-1),dict(me=1,txt='نُقَدِّمُ خَصْمًا لِلْكَمِّيَّاتِ الْكَبِيرَة 🤝',rtl=1,sub='大批量订购，我们有折扣。',size=48,t=.05),dict(txt='مُمْتَاز! نَطْلُبُ خَمْسَمِئَةِ قِطْعَة 🔥',rtl=1,sub='太好了！我们订五百件！',size=48,t=1.45)],typing=[.55,1.45]),
   c4b='订单 到手！🔥',c4bhi=[0,1],c4pill='那当然 😎'),
 'ram_zh':dict(ZHB,img=dict(CN,bg=D+'beijing_s.jpg'),
   notif=dict(name='سعود 🇸🇦',when='刚刚',txt='رَمَضَانُ كَرِيمٌ 🌙',rtl=1,avBg='#e3fff0,#b8f0ff'),
   hook1='沙特朋友 祝你 斋月快乐 🌙',hook1hi=[2],hook2='该怎么回？😳',
   chat1=dict(ZM,msgs=[dict(txt='رَمَضَانُ كَرِيمٌ 🌙',rtl=1,sub='ramaḍānu karīm · 斋月快乐',t=0)],typing=None),
   c2a='不知道 怎么回？😶',
   phr=dict(title='阿拉伯语 · 节日问候 · 斋月',cards=[['رَمَضَانُ كَرِيمٌ','ramaḍānu karīm','斋月快乐（问候）'],['اللَّهُ أَكْرَمُ','allāhu akram','标准回答：真主更慷慨'],['كُلُّ عَامٍ وَأَنْتُمْ بِخَيْرٍ','kullu ʿāmin wa-antum bikhayr','年年安康']],o0=dict(fs=66),o1=dict(fs=72,h=280),o2=dict(fs=58)),
   c3a='节日问候 和标准回答',c3b='اللَّهُ أَكْرَمُ',c3bhi=[0],c3bFont='Cairo,Emoji',c3bRtl=True,c3bSize=110,c3c='标准回答：真主更慷慨 🌙',c3say='🔊 听一听，跟着读',
   chat2=dict(ZM,msgs=[dict(txt='رَمَضَانُ كَرِيمٌ 🌙',rtl=1,sub='ramaḍānu karīm',t=-1),dict(me=1,txt='اللَّهُ أَكْرَمُ 🌙',rtl=1,sub='allāhu akram',t=.05),dict(txt='مَا شَاءَ اللَّه! 🌙❤️',rtl=1,sub='天哪！你连这个都会！',t=1.45)],typing=[.55,1.45]),
   c4b='沙特朋友 被我惊到了 🌙',c4bhi=[0],c4pill='那当然 😎'),
})

ADS.update({
 'summit_ar':dict(ARB,summit=1,img=dict(bg=D+'summit_hall.jpg',L=D+'chinese_del_c.png',R=D+'saudi_del_c.png',me=D+'saudi_del_c.png',h2=D+'saudi_del_c.png',av=D+'chinese_del_c.png'),Lflip=True,Rflip=False,meX=-260,meFlip=False,endFlip=False,
   hook1='قمّة سعودية–صينية 🇸🇦🇨🇳',hook1hi=[0],hookSize=88,
   b1=dict(main='你下次来中国，我带你去长城。',py='Nǐ xià cì lái Zhōngguó, wǒ dài nǐ qù Chángchéng.',tr='في زيارتك القادمة سآخذك إلى سور الصين',trRtl=1,fs=56),b1x=40,b1tail='left',
   hook2='والمترجم… غايب! 😳',
   c2a='لحظة… 🤫',c2b='مسار هانزي عنده الرد 👇',c2bhi=[0,1],s2f=10,s2at=2.67,
   s3=dict(f=10,a0=440,a1=503,dur=2.2,tb=1.9,rings=[dict(l=3,r=3,y=954,h=211,t=1.3)]),
   c3a='مأدبة عمل… بالصيني 🥢',c3b='أفضل ردّ ✅',c3bhi=[0,1],c3bFont='Cairo,Emoji',c3bRtl=True,c3c='وأهلًا بك في الرياض… أضيّفك قهوة عربية ☕',c3cSize=48,c3say='',
   b2=dict(main='太好了！也欢迎您来利雅得，我请您喝阿拉伯咖啡。☕',py='Tài hǎo le! Yě huānyíng nín lái Lìyǎdé, wǒ qǐng nín hē Ālābó kāfēi.',tr='رائع! وأهلًا بك في الرياض، أضيّفك قهوة عربية',trRtl=1,fs=48),b2x=420,b2tail='right',
   b3=dict(main='一言为定！🤝',py='Yì yán wéi dìng!',tr='اتفقنا!',trRtl=1,fs=60),b3x=40,b3tail='left',
   c4b='بدون مترجم 👏',c4bhi=[0,1],c4pill='لغة القمّة… بين يديك',
   mont=ADS['yo_ar']['mont'],endP='تعلّم الصينية بالعربية'),
 'summit_zh':dict(ZHB,summit=1,img=dict(bg=D+'summit_hall.jpg',L=D+'saudi_del_c.png',R=D+'chinese_del_c.png',me=D+'chinese_del_c.png',h2=D+'chinese_del_c.png',av=D+'saudi_del_c.png'),Lflip=False,Rflip=False,meX=-260,meFlip=False,endFlip=False,
   hook1='中沙 高峰会谈 🇨🇳🇸🇦',hook1hi=[0],hookSize=88,
   b1=dict(main='فِي زِيَارَتِكَ الْقَادِمَةِ أَدْعُوكَ إِلَى قَهْوَةٍ عَرَبِيَّةٍ فِي الرِّيَاض.',rtl=1,py='fī ziyāratika l-qādima adʿūka ilā qahwa ʿarabiyya fī r-Riyāḍ.',tr='下次来访，我请您在利雅得喝阿拉伯咖啡。',fs=46),b1x=40,b1tail='left',
   hook2='翻译… 不在！😳',
   c2a='等一下… 🤫',c2b='汉字之路 有答案 👇',c2bhi=[0],s2mock='phrase',
   phr=dict(title='阿拉伯语 · 商务 · 宴请与邀请',cards=[['شُكْرًا عَلَى الدَّعْوَة.','shukran ʿalā d-daʿwa.','谢谢您的邀请。'],['شُكْرًا جَزِيلًا! وَأَهْلًا بِكُمْ فِي بِكِين.','shukran jazīlan! wa-ahlan bikum fī Bikīn.','非常感谢！也欢迎您来北京。'],['يُسْعِدُنِي ذَلِكَ كَثِيرًا.','yusʿidunī dhālika kathīran.','我非常乐意。']],o0=dict(fs=50,h=280),o1=dict(fs=46,h=280),o2=dict(fs=50,h=280)),
   c3a='宴请和邀请 都有标准说法',c3b='وَأَهْلًا بِكُمْ فِي بِكِين',c3bhi=[0],c3bFont='Cairo,Emoji',c3bRtl=True,c3bSize=92,c3c='也欢迎您来北京！🇨🇳',c3say='🔊 听一听，跟着读',
   b2=dict(main='شُكْرًا جَزِيلًا! وَأَهْلًا بِكُمْ فِي بِكِين.',rtl=1,py='shukran jazīlan! wa-ahlan bikum fī Bikīn.',tr='非常感谢！也欢迎您来北京。',fs=52),b2x=420,b2tail='right',
   b3=dict(main='حَيَّاكَ اللَّه! 🤝',rtl=1,py='ḥayyāka llāh!',tr='欢迎欢迎！',fs=60),b3x=40,b3tail='left',
   c4b='不用翻译 👏',c4bhi=[0,1],c4pill='峰会的语言 就在手中'),
})
A=ADS[AD]; frames=[sorted(glob.glob(d+'/*.jpg')) for d in FR]
html=open(f'{S}/ad5/stage9.html').read().replace('__ROOT__',S).replace('__REPO__',R).replace('DATA',json.dumps(dict(t=A,frames=frames),ensure_ascii=False))
run=f'{S}/ad5/stage9_run_{AD}.html'; open(run,'w').write(html)
from playwright.async_api import async_playwright
TOTAL=A['total']; BAR=4*60/A['bpm']; SEG=[('a',0,BAR),('b',BAR,2*BAR),('c',2*BAR,4*BAR),('d',4*BAR,6*BAR),('e',6*BAR,8*BAR),('f',8*BAR,TOTAL)]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--force-gpu-mem-available-mb=4096','--disable-gpu-rasterization']); pg=await b.new_page(viewport={'width':1080,'height':1920}); errs=[]
        pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('file://'+run); await pg.evaluate('document.fonts.ready'); await pg.evaluate('Promise.all(PRE.map(i=>i.decode().catch(()=>{})))'); await pg.wait_for_timeout(800)
        if STILLS:
            for t in STILLS:
                await pg.evaluate(f'render({t})'); await pg.wait_for_timeout(60); await pg.screenshot(path=f'{S}/ad5/s9_{AD}_{t}.jpg',type='jpeg',quality=88)
            print('errors',errs); await b.close(); return
        os.makedirs(f'{S}/ad5/seg9_{AD}',exist_ok=True)
        for name,a,z in [x for x in SEG if not os.environ.get('ONLY') or x[0] in os.environ['ONLY']]:
            n=round((z-a)*30); out=f'{S}/ad5/seg9_{AD}/{name}.mp4'; tmp=out[:-4]+'.tmp.mp4'
            ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-framerate','30','-i','-','-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-r','30',tmp],stdin=subprocess.PIPE)
            for j in range(n):
                await pg.evaluate(f'render({a+j/30:.5f})'); ff.stdin.write(await pg.screenshot(type='jpeg',quality=92))
            ff.stdin.close(); assert ff.wait()==0; os.replace(tmp,out)
        print('errors',errs); await b.close()
    if os.environ.get('NOCAT'): return
    lst=f'{S}/ad5/l9_{AD}.txt'; open(lst,'w').write(''.join(f"file '{S}/ad5/seg9_{AD}/{n}.mp4'\n" for n,_,_ in SEG))
    subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',lst,'-c','copy',f'{S}/ad5/v9_{AD}.mp4'],check=True)
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'{S}/ad5/v9_{AD}.mp4','-t',str(TOTAL),'-i',f"{S}/sf/{A['music']}.wav",'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','256k','-shortest','-movflags','+faststart',f'{S}/hanzi-path-story-{AD}.mp4'],check=True)
    print('done')
asyncio.run(main())
