/* المنهج: 6 وحدات لكل مستوى.
   # العنوان|الهدف
   w كلمة|معناها|مثال والكلمة بين *نجمتين*
   g عنوان القاعدة|الشرح      x مثال|ترجمته
   c جملة فيها ___|الصح|غلط|غلط|الشرح
   o جملة للترتيب|معناها
   r نص المحادثة (سطر لكل متحدث)   q سؤال|الصح|غلط|غلط */
const UNITS_RAW = {
A1: `# عرّف بنفسك|تقول اسمك وعمرك وبلدك وشغلك
w name|اسم|My *name* is Omar.
w country|بلد|Which *country* are you from?
w job|وظيفة|She has a good *job*.
w city|مدينة|Riyadh is a big *city*.
w age|عمر|What is your *age*?
w married|متزوج|My brother is *married*.
w student|طالب|I am a *student* at school.
w nice|لطيف|Your teacher is very *nice*.
g فعل be: am / is / are|في الإنجليزي ما نقول "أنا طالب" بدون فعل. مع I نستخدم am، ومع he / she / it نستخدم is، ومع you / we / they نستخدم are.
x I am a student.|أنا طالب.
x She is from Jeddah.|هي من جدة.
x They are not married.|هم غير متزوجين.
c I ___ twenty years old.|am|is|have|العمر في الإنجليزي مع فعل be وليس have.
c My father ___ a doctor.|is|are|am|my father يعني he، فنستخدم is.
c You ___ very nice.|are|is|am|مع you دائمًا are.
c Sara and Mona ___ students.|are|is|am|شخصان يعني they، فنستخدم are.
c ___ you from Saudi Arabia?|Are|Is|Do|في السؤال نقدّم are على you.
o She is a student from Jeddah|هي طالبة من جدة
o What is your name|ما اسمك؟
r Tom: Hi! I am Tom. What is your name?
r Sami: My name is Sami. I am from Riyadh.
r Tom: Nice! Are you a student?
r Sami: No, I am a teacher. I am thirty years old.
q Where is Sami from?|Riyadh|Jeddah|London
q What is his job?|teacher|student|doctor
q How old is he?|thirty|thirteen|twenty
# عائلتي وأشيائي|تتكلم عن عائلتك والأشياء اللي تملكها
w brother|أخ|I have one *brother*.
w daughter|ابنة|Their *daughter* is six.
w parents|الوالدان|My *parents* live in Abha.
w phone|جوال|Where is my *phone*?
w bag|حقيبة|This *bag* is heavy.
w small|صغير|We have a *small* house.
w old|قديم أو كبير في السن|My car is very *old*.
w family|عائلة|I love my *family*.
g الملكية: have / has و my / his / her|نستخدم have مع I / you / we / they، و has مع he / she / it. وللملكية: my (لي)، his (له)، her (لها)، our (لنا)، their (لهم).
x I have two brothers.|عندي أخوان.
x He has a new car.|عنده سيارة جديدة.
x Her phone is old.|جوالها قديم.
c My sister ___ a cat.|has|have|is|my sister يعني she، فنستخدم has.
c We ___ a big family.|have|has|are|مع we نستخدم have.
c Ali loves ___ mother.|his|her|he|الملكية ترجع لعلي وهو مذكر: his.
c Noura is here, but ___ brother is not.|her|his|she|الملكية ترجع لنورة: her.
c They like ___ new house.|their|they|there|ملكيتهم: their. أما there فتعني هناك.
o My brother has two small daughters|أخي عنده ابنتان صغيرتان
o Our parents live in a big house|والدانا يسكنان في بيت كبير
r Laila: Is this your family?
r Huda: Yes. This is my brother, Fahad. He has two daughters.
r Laila: Is this old man your father?
r Huda: No, he is my uncle. My father has a white car, here!
q How many daughters does Fahad have?|two|one|three
q Who is the old man?|her uncle|her father|her brother
q What color is the car?|white|black|red
# يومي العادي|توصف روتينك من الصباح لليل
w to wake up|يستيقظ|I *wake up* at six.
w breakfast|فطور|We eat *breakfast* together.
w to work|يعمل|They *work* in a bank.
w to start|يبدأ|The class can *start* now.
w to finish|ينتهي من|I *finish* my homework at night.
w always|دائمًا|He is *always* late.
w never|أبدًا|I *never* drink coffee.
w evening|المساء|Good *evening*, everyone.
g المضارع البسيط|للعادات والحقائق. مع he / she / it نضيف s للفعل. للنفي don't أو doesn't، وللسؤال Do أو Does، وبعدها يرجع الفعل لأصله بدون s.
x He works every day.|هو يعمل كل يوم.
x She doesn't work on Friday.|هي لا تعمل يوم الجمعة.
x Do you drink tea?|هل تشرب الشاي؟
c My father ___ up early.|wakes|wake|waking|مع he نضيف s: wakes.
c I ___ eat meat.|don't|doesn't|am not|مع I النفي don't.
c ___ she work here?|Does|Do|Is|السؤال مع she يبدأ بـ Does.
c He doesn't ___ tea.|drink|drinks|drinking|بعد doesn't يرجع الفعل لأصله.
c The shop ___ at nine.|opens|open|opening|the shop يعني it، فنضيف s.
o He always wakes up very early|هو دائمًا يستيقظ مبكرًا جدًا
o Does your father work on Friday|هل يعمل والدك يوم الجمعة؟
r Ali: When do you wake up?
r Majed: I wake up at five. I run for thirty minutes.
r Ali: Every day?
r Majed: No, never on Friday! On Friday I sleep.
q When does he wake up?|at five|at nine|at thirty
q What does he do first?|He runs|He eats|He works
q What does he do on Friday?|He sleeps|He runs|He works
# في السوق|تسأل عن السعر وتطلب اللي تبيه
w shop|متجر|The *shop* is closed today.
w price|سعر|What is the *price* of this?
w expensive|غالي|This watch is too *expensive*.
w size|مقاس|Do you have a bigger *size*?
w to pay|يدفع|Can I *pay* by card?
w shirt|قميص|He is wearing a white *shirt*.
w bottle|قارورة|I need a *bottle* of water.
w to need|يحتاج|You *need* a new bag.
g كم؟ how much / how many|نستخدم how many مع الأشياء اللي تنعد (كتب، تفاح)، و how much مع اللي ما ينعد (ماء، فلوس) ومع السعر. و some في الإثبات، و any في النفي والسؤال.
x How much is this shirt?|بكم هذا القميص؟
x How many bottles do you need?|كم قارورة تحتاج؟
x I don't have any money.|ما عندي أي نقود.
c How ___ is this phone?|much|many|old is|السعر نسأل عنه بـ how much.
c How ___ apples do you want?|many|much|any|التفاح ينعد: how many.
c How ___ water do you drink?|much|many|often is|الماء لا ينعد: how much.
c There aren't ___ shoes here.|any|some|much|في النفي نستخدم any.
c I bought ___ bread and milk.|some|any|many|في الجملة المثبتة نستخدم some.
o How much is this white shirt|بكم هذا القميص الأبيض؟
o We do not need any water|لا نحتاج أي ماء
r Seller: Hello! Can I help you?
r Badr: Yes. How much is this shirt?
r Seller: It is ninety riyals.
r Badr: That is expensive. Do you have a cheap one?
r Seller: Yes, the blue one is forty.
r Badr: Great. I will take it.
q How much is the first shirt?|ninety|forty|nineteen
q What color does he buy?|blue|white|black
q Why not the first shirt?|expensive|small|old
# وين الطريق؟|توصف الأماكن وتسأل عن الاتجاهات
w right|يمين|Turn *right* at the bank.
w next to|بجانب|The café is *next to* the hotel.
w between|بين|I sit *between* my friends.
w corner|زاوية|The shop is on the *corner*.
w near|قريب من|Is there a hotel *near* the airport?
w to turn|ينعطف|Please *turn* left here.
w station|محطة|The train *station* is far.
w mosque|مسجد|There is a *mosque* on this street.
g there is / there are وحروف المكان|عشان تقول "يوجد" استخدم there is للمفرد و there are للجمع. والمكان: in (داخل)، on (فوق سطح)، at (عند نقطة محددة)، under (تحت).
x There is a bank near here.|يوجد بنك قريب من هنا.
x There are two hotels.|يوجد فندقان.
x The keys are under the chair.|المفاتيح تحت الكرسي.
c There ___ a mosque near my house.|is|are|have|مسجد واحد: there is.
c There ___ many cars today.|are|is|has|سيارات جمع: there are.
c The milk is ___ the fridge.|in|on|at|داخل الثلاجة: in.
c Your book is ___ the table.|on|in|at|فوق سطح: on.
c I am waiting ___ the bus stop.|at|on|under|نقطة محددة: at.
o There is a hotel next to the station|يوجد فندق بجانب المحطة
o Turn right at the next corner|انعطف يمينًا عند الزاوية التالية
r Man: Excuse me, where is the train station?
r Salem: Go straight, then turn left at the mosque.
r Man: Is it far?
r Salem: No, five minutes. It is next to a big hotel.
q What does the man want?|the station|a hotel|a mosque
q Where does he turn left?|at the mosque|at the hotel|at the bank
q Is it far?|No|Yes|He doesn't know
# وش سويت أمس؟|تحكي عن شي صار وانتهى
w last week|الأسبوع الماضي|I saw him *last week*.
w to visit|يزور|I want to *visit* my uncle.
w beach|شاطئ|The *beach* was beautiful.
w party|حفلة|The *party* starts at eight.
w to stay|يبقى|Can you *stay* here with me?
w to watch|يشاهد|Let's *watch* a film.
w tennis|تنس|She plays *tennis* well.
w great|رائع|We had a *great* time.
g الماضي البسيط|لحدث انتهى نضيف ed للفعل: visited. وبعض الأفعال شاذة وتنحفظ: go / went، see / saw، eat / ate، buy / bought. النفي والسؤال بـ did وبعدها أصل الفعل.
x I visited my uncle yesterday.|زرت عمي أمس.
x We went to the beach.|ذهبنا إلى الشاطئ.
x Did you see him?|هل رأيته؟
c We ___ a film last night.|watched|watch|watching|last night ماضي: watched.
c She ___ to Dubai last week.|went|goes|goed|ماضي go الشاذ: went.
c I didn't ___ him.|see|saw|seen|بعد didn't يرجع الفعل لأصله.
c ___ you eat lunch?|Did|Do you|Was|السؤال في الماضي بـ Did.
c They ___ very tired yesterday.|were|was|are|مع they في الماضي: were.
o We went to the beach last week|ذهبنا إلى الشاطئ الأسبوع الماضي
o Did you watch the match yesterday|هل شاهدت المباراة أمس؟
r Reem: How was your weekend?
r Dana: Great! I visited my grandmother in Taif.
r Reem: Did you go by car?
r Dana: No, by bus. We ate lunch and watched old photos.
q Who did Dana visit?|grandmother|uncle|friend
q How did she go?|by bus|by car|by plane
q Where is her grandmother?|Taif|Abha|Riyadh`,
A2: `# في المطار|تتصرف في السفر وتتكلم عن خططك
w flight|رحلة جوية|Our *flight* is at noon.
w gate|بوابة|Please go to *gate* seven.
w passport|جواز سفر|Show me your *passport*.
w to pack|يجهّز الشنطة|I need to *pack* my bags.
w to leave|يغادر|We *leave* in an hour.
w seat|مقعد|I want a window *seat*.
w delay|تأخير|Sorry for the *delay*.
w abroad|خارج البلد|She studies *abroad*.
g المستقبل: going to و will|نستخدم going to لخطة قررتها من قبل، و will لقرار سويته الحين أو وعد أو توقع.
x I'm going to travel in May.|سأسافر في مايو (خطة).
x I'm cold. I'll close the window.|بردان، سأغلق النافذة (قرار الآن).
x He won't forget.|لن ينسى.
c We bought the tickets. We ___ visit Rome.|are going to|will to|going|خطة جاهزة: going to مع are.
c The phone is ringing. I ___ answer it.|'ll|'m going|am|قرار لحظي: will.
c She is going to ___ abroad.|study|studies|studying|بعد to يجي أصل الفعل.
c Don't worry, I ___ tell anyone.|won't|don't|am not|وعد للمستقبل بالنفي: won't.
c What ___ you going to do?|are|will|do|مع going to نستخدم are.
o We are going to leave at noon|سوف نغادر عند الظهر
o I will help you pack your bags|سأساعدك في تجهيز حقائبك
r Officer: Passport, please. Where are you going?
r Yousef: To Istanbul. I'm going to stay for a week.
r Officer: Your flight has a delay of two hours.
r Yousef: Oh no! Is it still gate twelve?
r Officer: No, it is gate twenty now.
q How long will he stay?|a week|two hours|a month
q What is the problem?|a delay|no passport|a lost bag
q What is the new gate?|twenty|twelve|two
# في المطعم|تطلب أكلك وتقارن بين الخيارات
w menu|قائمة الطعام|Can I see the *menu*?
w to order|يطلب|Are you ready to *order*?
w dish|طبق|This *dish* is very popular.
w spicy|حار بالبهارات|Is the soup *spicy*?
w delicious|لذيذ|The food was *delicious*.
w bill|فاتورة الحساب|Can we have the *bill*, please?
w waiter|نادل|The *waiter* was friendly.
w fresh|طازج|The fish here is always *fresh*.
g المقارنة والتفضيل|الصفة القصيرة: er للمقارنة و est للتفضيل. الطويلة: more و the most. وفيه شواذ: good / better / best و bad / worse / worst.
x This soup is hotter than that one.|هذه الشوربة أسخن من تلك.
x It is more expensive than last year.|هو أغلى من السنة الماضية.
x This is the best dish.|هذا أفضل طبق.
c Fish is ___ than burgers.|healthier|healthy|more healthier|للمقارنة: healthier بدون more.
c This is the ___ restaurant in town.|most expensive|more expensive|expensivest|صفة طويلة في التفضيل: the most.
c My cooking is ___ than yours.|worse|bad|worst|مقارنة bad الشاذة: worse.
c It was the ___ meal of my life.|best|better|good|التفضيل من good: the best.
c Tea is not as strong ___ coffee.|as|than|like|التركيب as ... as.
o This dish is spicier than the soup|هذا الطبق أحر من الشوربة
o Could we have the bill please|هل يمكننا الحصول على الحساب من فضلك؟
r Waiter: Are you ready to order?
r Faisal: What is the best dish here?
r Waiter: The fish. It is fresh, but it is a little spicy.
r Faisal: Hmm, I don't like spicy food. I'll have the chicken.
r Waiter: Good choice. It is cheaper, too.
q What does the waiter suggest?|the fish|the chicken|the soup
q Why doesn't he take it?|It is spicy|It is old|It is small
q The chicken is...|cheaper|spicier|worse
# تجاربي في الحياة|تتكلم عن أشياء جربتها أو ما جربتها
w to try|يجرّب|You should *try* this game.
w to climb|يتسلق|They want to *climb* the mountain.
w camel|جمل|I rode a *camel* in the desert.
w ever|في أي وقت من قبل|Have you *ever* been to Egypt?
w already|بالفعل، من قبل|I have *already* eaten.
w famous|مشهور|He met a *famous* player.
w once|مرة واحدة|I have been there *once*.
w to break|يكسر|Be careful, don't *break* it.
g المضارع التام: have + التصريف الثالث|للتجارب بدون ذكر متى. إذا ذكرت الوقت (yesterday, in 2010) ارجع للماضي البسيط. since لبداية محددة، و for للمدة.
x I have been to Egypt twice.|زرت مصر مرتين.
x She has never eaten sushi.|لم تأكل السوشي أبدًا.
x I saw him yesterday.|رأيته أمس (وقت محدد).
c Have you ever ___ a camel?|ridden|rode|ride|التصريف الثالث من ride هو ridden.
c She ___ broken her phone.|has|have|is|مع she نستخدم has.
c I ___ him in 2019.|met|have met|meet|وقت محدد: ماضي بسيط.
c We have known him ___ five years.|for|since|from|مدة زمنية: for.
c He has worked here ___ January.|since|for|in|بداية محددة: since.
o Have you ever ridden a camel|هل سبق أن ركبت جملًا؟
o He has already seen this film|لقد شاهد هذا الفيلم من قبل
r Nasser: Have you ever climbed a mountain?
r Turki: Yes, once. I climbed one in Abha in 2020.
r Nasser: Was it difficult?
r Turki: Very! I broke my phone there, but the view was amazing.
q How many times has he climbed?|once|twice|never
q What did he break?|his phone|his leg|his bag
q When was it?|in 2020|yesterday|last week
# صحتك|توصف تعبك وتعطي نصيحة
w fever|حمى|He has a high *fever*.
w cough|سعال|I have a bad *cough*.
w pain|ألم|I feel *pain* in my back.
w to rest|يرتاح|You should *rest* at home.
w pharmacy|صيدلية|The *pharmacy* is open all night.
w healthy|صحي|Fruit is *healthy*.
w sick|مريض|She is *sick* today.
w to exercise|يتمرّن|I *exercise* three times a week.
g should / must / have to|should نصيحة. must و have to إلزام. mustn't ممنوع. لكن don't have to تعني "مو لازم" وليست ممنوع.
x You should sleep more.|ينبغي أن تنام أكثر.
x You must stop at a red light.|يجب أن تقف عند الإشارة الحمراء.
x You don't have to come.|ليس ضروريًا أن تأتي.
c You look tired. You ___ rest.|should|shouldn't|has to|نصيحة إيجابية: should.
c You ___ drive without a license.|mustn't|don't have to|should|ممنوع: mustn't.
c Tomorrow is a holiday. I ___ wake up early.|don't have to|mustn't|must|مو لازم: don't have to.
c She ___ to take this medicine daily.|has|must|should|قبل to نستخدم has، أما must و should فبدون to.
c He shouldn't ___ so much sugar.|eat|to eat|eating|بعد should أصل الفعل.
o You should drink water and rest|ينبغي أن تشرب ماءً وترتاح
o I have to go to the pharmacy|يجب أن أذهب إلى الصيدلية
r Doctor: What is the problem?
r Hani: I have a cough and a headache.
r Doctor: Do you have a fever?
r Hani: No, I don't.
r Doctor: Good. You should rest for two days. You don't have to take any medicine.
q What does Hani have?|a cough|a fever|back pain
q How long should he rest?|two days|a week|one night
q Does he need medicine?|No|Yes|Only at night
# احكِ لي قصة|تحكي موقف صار لك بالترتيب
w to happen|يحدث|What will *happen* next?
w to fall|يسقط|Be careful, you might *fall*.
w to hear|يسمع|I can't *hear* you.
w noise|ضجيج|What is that *noise*?
w dark|مظلم|The room was very *dark*.
w afraid|خائف|She is *afraid* of dogs.
w while|بينما|He called *while* I was sleeping.
w thief|لص|The police caught the *thief*.
g الماضي المستمر مع البسيط|الحدث الطويل المستمر: was / were + ing. والحدث القصير اللي قطعه: ماضي بسيط. غالبًا while قبل الطويل و when قبل القصير.
x I was sleeping when he called.|كنت نائمًا عندما اتصل.
x While we were eating, the lights went out.|بينما كنا نأكل انطفأت الأنوار.
c I ___ TV when I heard a noise.|was watching|watched to|am watching|حدث مستمر قطعه صوت: was watching.
c While they were playing, it ___ to rain.|started|was starting to|starts|حدث قصير قطع المستمر: started.
c She was cooking when the phone ___.|rang|was ringing on|rings|حدث قصير في الماضي: rang.
c We ___ driving home when we saw him.|were|was|are|مع we في الماضي: were.
c What were you ___ at nine last night?|doing|do|did|بعد were نستخدم ing.
o I was sleeping when I heard a noise|كنت نائمًا عندما سمعت ضجيجًا
o He fell while he was running home|سقط بينما كان يركض إلى البيت
r Omar: Last night I was reading when I heard a noise.
r Saad: Were you afraid?
r Omar: Yes! It was dark, and I thought it was a thief.
r Saad: So what was it?
r Omar: My cat! She was playing with a bottle.
q What was Omar doing?|reading|sleeping|cooking
q What did he think it was?|a thief|a cat|a friend
q What was it really?|his cat|a dog|the wind
# شروط وخطط|تقول: إذا صار كذا بسوي كذا
w to save|يوفّر|I want to *save* money.
w exam|اختبار|The *exam* is on Sunday.
w to pass|ينجح في|I hope you *pass* the test.
w to fail|يرسب|Don't worry, you won't *fail*.
w to invite|يدعو|Let's *invite* our neighbors.
w plan|خطة|Do you have a *plan* for today?
w to hurry|يستعجل|We must *hurry* or we'll be late.
w unless|إلا إذا|I won't go *unless* you come.
g الشرط الأول: if + مضارع ثم will|لشيء ممكن يصير فعلًا. بعد if مضارع بسيط، وفي الجهة الثانية will. لا تستخدم will بعد if. و unless تعني if not.
x If it rains, we will stay home.|إذا أمطرت سنبقى في البيت.
x If you don't study, you will fail.|إذا لم تذاكر سترسب.
x Unless you hurry, you will be late.|إذا لم تستعجل ستتأخر.
c If you ___ hard, you will pass.|study|will study|studied|بعد if مضارع بسيط بدون will.
c If he calls, I ___ tell you.|will|am|did|في جواب الشرط: will.
c We'll be late if we ___ now.|don't leave|won't leave|didn't left|بعد if ننفي بـ don't.
c If she ___ time, she will help.|has|will have|have|مع she في المضارع: has.
c ___ you hurry, you will miss it.|Unless|If|Because|إذا لم تستعجل: unless.
o If you save money you will travel|إذا وفّرت المال ستسافر
o She will fail unless she studies|سترسب إلا إذا ذاكرت
r Amal: The exam is on Sunday. Are you ready?
r Lama: Not yet. If I study tonight, I'll be fine.
r Amal: I'm inviting some friends tonight. Will you come?
r Lama: I can't, unless you help me study first!
r Amal: Deal. Come at five.
q When is the exam?|on Sunday|tonight|at five
q Lama will come if Amal...|helps her|calls her|pays her
q When will they meet?|at five|at nine|on Sunday`,
B1: `# الشغل والمقابلات|تتكلم عن خبرتك وتجاوب في مقابلة
w to apply|يتقدم بطلب|I will *apply* for this job.
w interview|مقابلة|Her *interview* went well.
w colleague|زميل عمل|My *colleague* helped me.
w to hire|يوظّف|They want to *hire* ten people.
w to resign|يستقيل|He decided to *resign*.
w promotion|ترقية|She got a *promotion* last month.
w responsible|مسؤول|Who is *responsible* for this?
w strength|نقطة قوة|Patience is my biggest *strength*.
g المضارع التام المستمر|have / has been + ing لشيء بدأ في الماضي وما زال مستمرًا، والتركيز على المدة. أما الأفعال اللي توصف حالة مثل know فتبقى have known.
x I have been working here for two years.|أعمل هنا منذ سنتين.
x How long have you been waiting?|منذ متى وأنت تنتظر؟
x I have known him since 2015.|أعرفه منذ 2015.
c She has been ___ here since May.|working|worked|work|بعد has been نستخدم ing.
c How long ___ you been learning English?|have|are|did|التركيب: have you been.
c I have ___ him for years.|known|been knowing|knew|know فعل حالة، فلا يأخذ ing.
c He ___ been looking for a job.|has|have|is|مع he نستخدم has.
c They've been waiting ___ an hour.|for|since|from|مدة زمنية: for.
o She has been working here since May|هي تعمل هنا منذ مايو
o How long have you been learning English|منذ متى وأنت تتعلم الإنجليزية؟
r Manager: Tell me about your experience.
r Rakan: I have been working in sales for six years.
r Manager: Why do you want to leave your job?
r Rakan: I like my colleagues, but there is no chance of promotion.
r Manager: And your biggest strength?
r Rakan: I stay calm under pressure.
q How long has he worked in sales?|six years|two years|six months
q Why does he want to leave?|no promotion|bad colleagues|low salary
q What is his strength?|staying calm|working fast|being honest
# لو كنت مكانك|تتخيل مواقف وتعطي رأيك فيها
w to get rich|يصير غنيًا|Not everyone wants to *get rich*.
w to afford|يقدر على تكلفته|I can't *afford* a new car.
w dream|حلم|Her *dream* is to be a pilot.
w to imagine|يتخيل|Can you *imagine* life without phones?
w to quit|يترك نهائيًا|He wants to *quit* smoking.
w honest|صادق|To be *honest*, I don't like it.
w to regret|يندم على|You will *regret* this decision.
w choice|خيار|We had no other *choice*.
g الشرط الثاني: if + ماضي ثم would|لشيء خيالي أو بعيد الاحتمال الآن. الفعل بعد if ماضي لكن المعنى حاضر. ومع be نفضّل were مع الجميع: If I were you.
x If I had more time, I would travel.|لو كان عندي وقت أكثر لسافرت.
x If I were you, I would accept.|لو كنت مكانك لوافقت.
x What would you do?|ماذا كنت ستفعل؟
c If I ___ you, I'd tell the truth.|were|am|would be|النصيحة الثابتة: If I were you.
c If she had money, she ___ buy it.|would|will|can|جواب الشرط الثاني: would.
c If we ___ in London, we'd speak English daily.|lived|live|would live|بعد if ماضي بسيط.
c What would you do if you ___ your job?|lost|lose|would lose|موقف خيالي: ماضي بعد if.
c I would help him if I ___.|could|can|will|ماضي can هو could.
o If I were you I would quit|لو كنت مكانك لتركت الأمر
o What would you do if you failed|ماذا كنت ستفعل لو فشلت؟
r Maha: If you had a million riyals, what would you do?
r Abeer: I would quit my job and travel.
r Maha: Really? I would buy a house for my parents.
r Abeer: That is kinder. To be honest, I would get bored after a year of travel.
q What would Abeer do first?|quit her job|buy a house|save it
q Who would Maha buy a house for?|her parents|herself|Abeer
q Abeer thinks a year of travel is...|enough|too short|expensive
# كيف تُصنع الأشياء؟|تركّز على الحدث بدل الفاعل
w to produce|ينتج|Our farms *produce* dates.
w factory|مصنع|The *factory* is near the port.
w to deliver|يوصّل|They will *deliver* it tomorrow.
w to discover|يكتشف|Scientists *discover* new things daily.
w damage|ضرر|The storm caused a lot of *damage*.
w to repair|يصلح|Can you *repair* my laptop?
w material|مادة خام|What *material* is it made of?
w to export|يصدّر|We *export* oil to many countries.
g المبني للمجهول: be + التصريف الثالث|إذا الفاعل غير مهم أو غير معروف. زمن الجملة يظهر في be: is made، was made، will be made. ونذكر الفاعل بـ by إذا احتجنا.
x Dates are grown in Qassim.|يُزرع التمر في القصيم.
x Oil was discovered in 1938.|اكتُشف النفط عام 1938.
x It will be repaired by an expert.|سيُصلح على يد خبير.
c These phones ___ made in China.|are|is|have|phones جمع: are made.
c The window was ___ last night.|broken|broke|breaking|بعد was التصريف الثالث: broken.
c Your order will ___ delivered today.|be|been|is|بعد will نستخدم be.
c The book was written ___ a doctor.|by|from|with|نذكر الفاعل بـ by.
c The bridge ___ in 2005.|was built|built|is building|في الماضي للمجهول: was built.
o Oil was discovered here in 1938|اكتُشف النفط هنا عام 1938
o Your car will be repaired tomorrow|ستُصلح سيارتك غدًا
r Guide: Welcome to our factory. It was built in 1990.
r Visitor: What is produced here?
r Guide: Chocolate with dates. The dates are grown in Qassim.
r Visitor: Is it exported?
r Guide: Yes, half of it is sold abroad.
q When was the factory built?|in 1990|in 1938|in 2005
q What is grown in Qassim?|dates|chocolate|coffee
q How much is sold abroad?|half|all|none
# قال لي وقلت له|تنقل كلام الناس بشكل صحيح
w to admit|يعترف|He had to *admit* his mistake.
w to promise|يعد|I *promise* to be on time.
w to warn|يحذّر|I tried to *warn* you.
w rumor|إشاعة|It is only a *rumor*.
w to trust|يثق بـ|You can *trust* me.
w secret|سر|Can you keep a *secret*?
w to mention|يذكر|Did he *mention* my name?
w to argue|يتجادل|They always *argue* about money.
g الكلام المنقول|إذا نقلت كلامًا قيل في الماضي، ارجع زمنًا للخلف: is تصبح was، will تصبح would، can تصبح could. مع say بدون شخص، ومع tell لازم شخص. والسؤال المنقول ترتيبه عادي.
x He said he was busy.|قال إنه مشغول.
x She told me she would come.|قالت لي إنها ستأتي.
x He asked where I lived.|سأل أين أسكن.
c She said she ___ tired.|was|is being|be|is ترجع إلى was.
c He ___ me he was late.|told|said|spoke|يوجد شخص بعد الفعل: told.
c They said they ___ call us.|would|will to|are|will تصبح would.
c He asked me where I ___.|worked|did work at|do work|السؤال المنقول بدون did وبترتيب عادي.
c She ___ that she loved it.|said|told|asked me|بدون شخص بعد الفعل: said.
o He told me that he was busy|أخبرني أنه كان مشغولًا
o She asked me if I trusted him|سألتني إن كنت أثق به
r Nouf: Did you talk to Khalid?
r Rana: Yes. He said he was going to resign.
r Nouf: Really? He told me he loved his job!
r Rana: He asked me not to mention it. So it is a secret, OK?
r Nouf: Don't worry. You can trust me.
q What did Khalid tell Rana?|He will resign|He is happy|He is sick
q What did he tell Nouf?|He loved his job|He was busy|He was tired
q Rana wants Nouf to...|keep a secret|call Khalid|resign
# ناس وأماكن|توصف الأشياء بجمل مركّبة
w landlord|مالك العقار|The *landlord* raised the rent.
w rent|إيجار|Our *rent* is very high.
w neighborhood|حي|This is a quiet *neighborhood*.
w to move|ينتقل|We plan to *move* next month.
w furniture|أثاث|All the *furniture* is new.
w noisy|مزعج الصوت|The street is *noisy* at night.
w view|إطلالة|The room has a sea *view*.
w convenient|ملائم وسهل|The location is very *convenient*.
g جمل الوصل: who / which / where / whose|نربط بها معلومة بالاسم اللي قبلها: who للأشخاص، which أو that للأشياء، where للمكان، whose للملكية. ولا تكرر الضمير بعدها.
x The man who called is my landlord.|الرجل الذي اتصل هو مالك البيت.
x The house which we rented is big.|البيت الذي استأجرناه كبير.
x This is the café where we met.|هذا المقهى الذي التقينا فيه.
c The woman ___ lives upstairs is a doctor.|who|which|where|شخص: who.
c This is the school ___ I studied.|where|which|who|المكان الذي درست فيه: where.
c The man ___ car was stolen is angry.|whose|who|which|ملكية السيارة: whose.
c The sofa ___ we bought is broken.|that|who|where|شيء: that.
c I like the book you gave ___.|me|me it|it to me|لا نكرر الضمير it لأن الكتاب مذكور.
o The man who called is my landlord|الرجل الذي اتصل هو مالك العقار
o This is the café where we met|هذا هو المقهى الذي التقينا فيه
r Agent: This is the apartment that I told you about.
r Bandar: Nice view! Is the neighborhood noisy?
r Agent: No, it's quiet. The family who lives next door is lovely.
r Bandar: And the rent?
r Agent: Three thousand a month, and the furniture is included.
q What does Bandar like?|the view|the rent|the noise
q The neighborhood is...|quiet|noisy|far
q What is included?|the furniture|the water|the parking
# رأيك في التقنية|تناقش وتربط أفكارك
w device|جهاز|Turn off your *device*, please.
w privacy|خصوصية|I worry about my *privacy*.
w addicted|مدمن|He is *addicted* to his phone.
w benefit|فائدة|The main *benefit* is speed.
w to waste|يضيّع|Don't *waste* your time.
w to replace|يحل محل|Robots may *replace* some workers.
w opinion|رأي|In my *opinion*, it is useful.
w to agree|يوافق|I *agree* with you completely.
g أدوات الربط|although وبعدها جملة كاملة، despite وبعدها اسم أو ing. however تبدأ جملة جديدة وبعدها فاصلة. because بعدها جملة، و because of بعدها اسم. so للنتيجة.
x Although it is expensive, I like it.|مع أنه غالٍ إلا أنه يعجبني.
x Despite the price, I bought it.|رغم السعر اشتريته.
x It is useful. However, it is slow.|هو مفيد، لكنه بطيء.
c ___ he was tired, he kept working.|Although|Despite|However|بعدها جملة كاملة: although.
c ___ the cost, they accepted.|Despite|Although|Because|بعدها اسم: despite.
c I stayed home ___ the rain.|because of|because|so|بعدها اسم: because of.
c Phones are useful. ___, they waste time.|However|Although|Despite|جملة جديدة وبعدها فاصلة: however.
c I was busy, ___ I didn't answer.|so|because|although|النتيجة: so.
o Although it is expensive people buy it|مع أنه غالٍ إلا أن الناس يشترونه
o In my opinion phones waste our time|في رأيي الجوالات تضيّع وقتنا
r Talal: In my opinion, phones have made us lonely.
r Ziyad: I don't agree. I talk to my brother abroad every day because of my phone.
r Talal: True. However, look around this café. Nobody is talking.
r Ziyad: Good point. Although phones are useful, we need limits.
q Talal thinks phones make us...|lonely|smarter|busy
q Where is Ziyad's brother?|abroad|in the café|at work
q In the end, Ziyad says we need...|limits|new phones|more cafés`,
B2: `# ندم وفرص ضاعت|تتكلم عن ماضٍ كان ممكن يكون مختلف
w to blame|يلوم|Don't *blame* yourself.
w to miss out|يفوّت الفرصة|Come with us or you'll *miss out*.
w careless|مهمل|It was a *careless* mistake.
w to hesitate|يتردد|Don't *hesitate* to ask.
w lesson|درس|It taught me an important *lesson*.
w outcome|نتيجة|Nobody expected this *outcome*.
w to turn out|يتبيّن|It may *turn out* to be true.
w missed chance|فرصة ضائعة|It was a *missed chance* for the team.
g الشرط الثالث و should have|لتخيّل ماضٍ مختلف: If + had + تصريف ثالث، ثم would have + تصريف ثالث. وللوم أو الندم: should have + تصريف ثالث.
x If I had studied, I would have passed.|لو ذاكرت لنجحت.
x You should have told me.|كان ينبغي أن تخبرني.
x If he hadn't hesitated, he would have won.|لو لم يتردد لفاز.
c If I ___ known, I would have come.|had|have|would have|بعد if في الشرط الثالث: had.
c She would have ___ if you had asked.|helped|help|helping|بعد would have تصريف ثالث.
c You ___ have locked the door!|should|must|will|لوم على الماضي: should have.
c If they hadn't left, we ___ have met.|would|will|had|جواب الشرط الثالث: would have.
c I shouldn't have ___ so fast.|driven|drove|drive|التصريف الثالث من drive هو driven.
o If I had studied I would have passed|لو ذاكرت لنجحت
o You should have told me the truth|كان ينبغي أن تخبرني بالحقيقة
r Hatim: I heard you sold your shares too early.
r Waleed: Don't remind me. If I had waited a month, I would have doubled my money.
r Hatim: You shouldn't blame yourself. Nobody knew.
r Waleed: True. But I should have asked an expert.
q What does Waleed regret?|selling early|buying late|losing his job
q If he had waited, he would have...|made more money|lost it all|found a job
q What should he have done?|asked an expert|sold faster|told Hatim
# أكيد أو يمكن؟|تستنتج وتعبّر عن درجة يقينك
w clue|دليل يقود للحل|The police found a *clue*.
w to assume|يفترض|Don't *assume* he is wrong.
w suspicious|مشبوه|His story sounds *suspicious*.
w obvious|واضح جدًا|The answer is *obvious*.
w to deny|ينكر|He may *deny* everything.
w proof|إثبات|Do you have any *proof*?
w to vanish|يختفي|Ships used to *vanish* here.
w likely|مرجّح|Rain is *likely* tonight.
g الاستنتاج: must / might / can't|must be متأكد أنه صح. might be احتمال. can't be متأكد أنه غلط. وللماضي نضيف have + تصريف ثالث: must have left.
x She must be at home. The lights are on.|أكيد أنها في البيت.
x He might have forgotten.|ربما نسي.
x It can't be him. He is abroad.|مستحيل أن يكون هو.
c The lights are off. They ___ be out.|must|can't|should have|استنتاج قوي مثبت: must.
c It ___ be Ali. He's in Paris now.|can't|must|might have|استحالة: can't.
c I'm not sure, but she ___ be sick.|might|must|can't|غير متأكد: might.
c The ground is wet. It must ___ rained.|have|has|be|عن الماضي: must have.
c He might have ___ the bus.|missed|miss|missing|بعد might have تصريف ثالث.
o He must have left his keys here|لا بد أنه ترك مفاتيحه هنا
o She might not have heard the news|ربما لم تسمع الخبر
r Detective: The door wasn't broken, so the thief must have had a key.
r Officer: It might have been the driver.
r Detective: It can't have been him. He was at the hospital all night.
r Officer: Then who? The guard?
r Detective: He denied it, but his story is suspicious.
q How did the thief get in?|with a key|by a window|by force
q Why can't it be the driver?|He was in hospital|He has no key|He is honest
q Whose story is suspicious?|the guard's|the driver's|the officer's
# فاوض واقنع|تفاوض على سعر أو اتفاق بأسلوب راقٍ
w deal|صفقة|We finally made a *deal*.
w to compromise|يتنازل للوصول لحل وسط|Both sides must *compromise*.
w offer|عرض|I can't refuse this *offer*.
w reasonable|معقول|That sounds *reasonable*.
w to insist|يصرّ|If you *insist*, I'll pay.
w contract|عقد|Read the *contract* carefully.
w discount|خصم|Could you give us a *discount*?
w in advance|مقدّمًا|You have to pay *in advance*.
g فعل + ing أو to؟|بعض الأفعال بعدها ing: suggest, avoid, consider, deny, mind. وبعضها to: agree, offer, refuse, manage, promise. وبعد حروف الجر دائمًا ing.
x I suggest waiting a week.|أقترح الانتظار أسبوعًا.
x They agreed to lower the price.|وافقوا على خفض السعر.
x I'm interested in buying it.|أنا مهتم بشرائه.
c They refused ___ the contract.|to sign|signing|sign|بعد refuse نستخدم to.
c Would you consider ___ the price?|lowering|to lower|lower|بعد consider نستخدم ing.
c We managed ___ a better deal.|to get|getting|get|بعد manage نستخدم to.
c Do you mind ___ until Monday?|waiting|to wait|wait|بعد mind نستخدم ing.
c She's good at ___ people.|persuading|persuade|to persuade|بعد حرف الجر at نستخدم ing.
o They agreed to give us a discount|وافقوا على إعطائنا خصمًا
o Would you mind paying in advance|هل تمانع الدفع مقدّمًا؟
r Seller: The best I can offer is fifty thousand.
r Yara: I was hoping to pay around forty-two.
r Seller: That is too low. Would you consider forty-seven?
r Yara: If you include free delivery, we have a deal.
r Seller: Fine, but I must insist on half in advance.
q What is the final price?|47,000|42,000|50,000
q What does Yara ask for?|free delivery|more time|a contract
q The seller wants half...|in advance|next month|in cash
# أخبار ومجتمع|تفهم الأخبار الرسمية وتلخصها
w survey|استبيان|The *survey* included 500 people.
w to increase|يزداد|Prices will *increase* soon.
w decline|انخفاض|There was a sharp *decline* in sales.
w issue|قضية|Traffic is a serious *issue*.
w policy|سياسة|The new *policy* starts in June.
w citizen|مواطن|Every *citizen* has rights.
w urgent|عاجل|This is an *urgent* message.
w to tackle|يعالج مشكلة|We must *tackle* this problem.
g المجهول في الأخبار|الأخبار تستخدم: It is said that... أو He is said to... عن كلام غير مؤكد. وللحدث المستمر is being done، وللمنتهي حديثًا has been done.
x It is believed that prices will rise.|يُعتقد أن الأسعار سترتفع.
x He is said to be very rich.|يُقال إنه غني جدًا.
x A new road is being built.|يجري بناء طريق جديد.
c It is ___ that he will resign.|believed|believing|believe|تركيب مجهول: is believed.
c She is said ___ a genius.|to be|being|be|بعد is said نستخدم to be.
c A new hospital is ___ built.|being|been|be|قيد التنفيذ الآن: is being.
c The law has ___ changed recently.|been|being|be|منتهٍ حديثًا: has been.
c He is thought to have ___ the country.|left|leave|leaving|بعد to have تصريف ثالث.
o A new policy is being discussed now|تُناقش سياسة جديدة الآن
o He is said to be very rich|يُقال إنه غني جدًا
r Reporter: According to a new survey, traffic is the most urgent issue for citizens.
r Expert: Yes, but there has been a small decline since the metro opened.
r Reporter: So is the problem being solved?
r Expert: Slowly. It is believed that things will improve within two years.
q What is the most urgent issue?|traffic|prices|jobs
q What caused the decline?|the metro|new roads|a new law
q Things will improve in...|two years|two months|ten years
# التعبيرات الدارجة|تفهم كلام الناس الحقيقي والأفلام
w to figure out|يكتشف الحل|I can't *figure out* this problem.
w to put off|يؤجل|Never *put off* important work.
w to get along|ينسجم|My brothers *get along* well.
w to come up with|يأتي بفكرة|We need to *come up with* a plan.
w to run into|يصادف|I often *run into* him at the gym.
w to let down|يخذل|I won't *let down* my team.
w a piece of cake|سهل جدًا|The test was *a piece of cake*.
w once in a blue moon|نادرًا جدًا|I eat fast food *once in a blue moon*.
g الأفعال المركّبة|فعل + حرف يعطي معنى جديدًا. إذا كان المفعول ضميرًا وقابلًا للفصل، يجي في الوسط: put it off وليس put off it. وبعضها لا ينفصل: run into him.
x We put the meeting off.|أجّلنا الاجتماع.
x Figure it out yourself.|اكتشفها بنفسك.
x I ran into her yesterday.|صادفتها أمس.
c The meeting? They put ___.|it off|off it|off|الضمير في الوسط: put it off.
c I ran ___ an old friend today.|into|out|up|run into تعني يصادف.
c She came up ___ a great idea.|with|to|for|التعبير: come up with.
c Please don't let ___.|me down|down me|down|الضمير في الوسط: let me down.
c Do you get ___ with your boss?|along|over|off|get along with: ينسجم مع.
o I ran into an old friend yesterday|صادفت صديقًا قديمًا أمس
o She came up with a brilliant idea|جاءت بفكرة رائعة
r Jed: You look happy! How was the presentation?
r Mishal: A piece of cake! And I ran into our old teacher there.
r Jed: Mr. Adams? Did you two finally get along?
r Mishal: Ha! He said he was proud. I guess I didn't let him down after all.
q The presentation was...|easy|hard|boring
q Who did Mishal meet?|an old teacher|a new boss|a cousin
q How did Mr. Adams feel?|proud|angry|sad
# التأكيد والأسلوب|تقوّي كلامك مثل المتحدثين الأصليين
w remarkable|لافت ومميز|It was a *remarkable* achievement.
w to emphasize|يؤكد على|I want to *emphasize* this point.
w hardly|بالكاد|I could *hardly* hear him.
w to convince|يقنع|You can't *convince* everyone.
w audience|جمهور|The *audience* loved her speech.
w speech|خطاب|He gave a short *speech*.
w struggle|كفاح|Life was a *struggle* for them.
w impact|أثر|Her words had a big *impact*.
g القلب والتأكيد|إذا بدأت بكلمة نفي مثل Never أو Rarely أو Not only، نقدّم الفعل المساعد على الفاعل. وللتأكيد أيضًا: What I need is... أو It was Ali who...
x Never have I seen such courage.|لم أرَ شجاعة كهذه قط.
x What matters is the result.|ما يهم هو النتيجة.
x It was Sara who called.|سارة هي من اتصلت.
c Never ___ so happy.|have I been|I have been|I was|بعد Never نقلب الترتيب.
c Not only ___ sing, but she also writes.|does she|she does|she|بعد Not only نقدّم does.
c ___ I need is a long holiday.|What|That|Which|للتأكيد: What I need is.
c It was my father ___ taught me.|who|which|what|تأكيد على شخص: It was ... who.
c Rarely ___ he make mistakes.|does|do|is|بعد Rarely نقدّم does.
o Never have I seen such a crowd|لم أرَ حشدًا كهذا قط
o What I need is a good plan|ما أحتاجه هو خطة جيدة
r Host: Your speech had a huge impact. What was your secret?
r Speaker: What I did was simple: I told a true story.
r Host: Were you nervous?
r Speaker: Very! I could hardly breathe. Never have I faced such a big audience.
r Host: Well, you convinced all of us.
q What was the secret?|a true story|a joke|long practice
q How did the speaker feel?|nervous|bored|angry
q The audience was...|big|small|rude`,
C1: `# الكتابة الرسمية|تكتب إيميل وتقرير بأسلوب احترافي
w to enquire|يستفسر رسميًا|I am writing to *enquire* about the role.
w regarding|بخصوص|I have a question *regarding* fees.
w to attach|يرفق|Please *attach* your CV.
w prompt|سريع بلا تأخير|Thank you for your *prompt* reply.
w convenience|الوقت المناسب|Reply at your earliest *convenience*.
w to comply|يلتزم|All staff must *comply* with the rules.
w to clarify|يوضح|Could you *clarify* this point?
w subsequently|لاحقًا|He was *subsequently* promoted.
g صيغة subjunctive|بعد recommend / suggest / insist / essential that نستخدم أصل الفعل بدون s مع كل الضمائر، والنفي not + الفعل. تعطي كلامك طابعًا رسميًا.
x I suggest that he see a lawyer.|أقترح أن يراجع محاميًا.
x It is vital that she be present.|من الضروري أن تكون حاضرة.
x We ask that you not smoke.|نطلب ألا تدخنوا.
c We recommend that she ___ early.|apply|applies|applied to|بعد recommend that أصل الفعل.
c It is essential that he ___ informed.|be|is being|been|صيغة subjunctive من be هي be.
c They insisted that I ___ late.|not be|am not|don't to be|النفي: not + أصل الفعل.
c The board demanded that he ___.|resign|resigns|resigning|بعد demand that أصل الفعل.
c I look forward to ___ from you.|hearing|hear|be hearing|to هنا حرف جر: ing.
o We recommend that she apply early|نوصي بأن تتقدم مبكرًا
o I look forward to hearing from you|أتطلع إلى ردكم
r Email: Dear Ms. Clark, I am writing regarding the analyst position.
r Email: My CV is attached. I was subsequently told that the deadline had been extended to 15 March.
r Email: Could you clarify whether this is correct?
r Email: I would appreciate a reply at your earliest convenience.
q Why is the writer emailing?|about a job|about a bill|to complain
q What needs clarifying?|the deadline|the salary|the CV
q The tone is...|formal|angry|humorous
# الاقتصاد والمال|تتابع نقاشًا اقتصاديًا وتشارك فيه
w to surge|يرتفع بحدة|Oil prices may *surge* again.
w to plummet|ينهار بسرعة|Shares can *plummet* overnight.
w volatile|شديد التقلب|The market is *volatile* this week.
w stagnant|راكد|Wages have remained *stagnant*.
w to allocate|يخصص|We should *allocate* more funds.
w surplus|فائض|The country has a budget *surplus*.
w to mitigate|يخفف من حدة|Gold can *mitigate* risk.
w lucrative|مربح جدًا|It is a *lucrative* business.
g جمل المشاركة participle|نختصر جملتين إذا كان الفاعل واحدًا: Having done للأسبق، و doing للمتزامن، والتصريف الثالث للمبني للمجهول. انتبه: الفاعل لازم يكون نفسه.
x Having sold his shares, he retired.|بعد أن باع أسهمه تقاعد.
x Fearing losses, investors left.|خوفًا من الخسارة انسحب المستثمرون.
x Founded in 1990, the firm grew fast.|تأسست الشركة عام 1990 ونمت سريعًا.
c ___ lost everything, he started again.|Having|Being|Had|حدث سابق: Having + تصريف ثالث.
c ___ a crash, they sold their shares.|Fearing|Feared|Fear|متزامن ومعلوم: ing.
c ___ in Japan, the car is reliable.|Made|Making|Having made|مبني للمجهول: التصريف الثالث.
c Not ___ what to do, she waited.|knowing|known|knew|النفي قبل ing: Not knowing.
c Prices rose, ___ many families to cut spending.|forcing|forced|to forcing|نتيجة للجملة: ing.
o Having sold his shares he retired early|بعد أن باع أسهمه تقاعد مبكرًا
o Fearing losses investors moved to gold|خوفًا من الخسائر اتجه المستثمرون إلى الذهب
r Host: Tech shares plummeted this week. Should people panic?
r Analyst: Not at all. Having surged for a year, prices were bound to correct.
r Host: So is it still a lucrative sector?
r Analyst: In the long run, yes, but it's volatile. I'd allocate no more than a third of my savings.
q What happened to tech shares?|They fell sharply|They rose|They stayed flat
q The analyst sees the fall as...|expected|shocking|permanent
q How much would he invest?|a third at most|half|everything
# العلم والأدلة|تناقش بحثًا وتتحفظ في أحكامك
w hypothesis|فرضية|The *hypothesis* was tested twice.
w to conduct|يُجري بحثًا|They will *conduct* a study.
w findings|نتائج البحث|The *findings* were published.
w flawed|معيب|The method was *flawed*.
w compelling|مقنع بقوة|There is *compelling* evidence.
w to correlate|يرتبط إحصائيًا|Sleep and mood often *correlate*.
w bias|انحياز|We must avoid *bias*.
w to replicate|يعيد التجربة بنفس النتيجة|Nobody could *replicate* the result.
g لغة التحفظ hedging|في الكتابة العلمية ما نجزم: appears to, tends to, is likely to, may well, suggests that. وتجنب proves إلا مع دليل قاطع.
x The data suggest that sleep helps.|تشير البيانات إلى أن النوم يساعد.
x Teenagers tend to sleep late.|يميل المراهقون إلى السهر.
x This may well be true.|هذا مرجّح أن يكون صحيحًا.
c Children tend ___ languages quickly.|to learn|learning|learn|بعد tend نستخدم to.
c The drug appears to ___ worked.|have|has|be|بعد appears to للماضي: have.
c This is ___ to cause debate.|likely|probably|maybe|التركيب: is likely to.
c It ___ well be the best option.|may|does|is|may well: مرجّح.
c The results seem to ___ our theory.|support|supporting|supports|بعد seem to أصل الفعل.
o The findings appear to support this theory|يبدو أن النتائج تدعم هذه النظرية
o Teenagers tend to go to bed late|يميل المراهقون إلى النوم متأخرين
r Student: This study claims coffee makes people live longer.
r Professor: Be careful. The findings correlate, but that doesn't prove a cause.
r Student: So the study is flawed?
r Professor: Not necessarily. Only forty people took part, though, and no one has replicated it.
q The study is about...|coffee|sleep|exercise
q The professor warns that a link is not...|a cause|a number|a study
q What is one weakness?|a small sample|a high cost|old data
# الجدال والرأي|تبني حجة وترد على الطرف الآخر
w to concede|يسلّم بصحة نقطة|I *concede* that you have a point.
w stance|موقف|What is your *stance* on this?
w controversial|مثير للجدل|It is a *controversial* topic.
w to contradict|يناقض|Don't *contradict* yourself.
w flaw|عيب|There is a *flaw* in your logic.
w to reinforce|يعزز|This will *reinforce* my point.
w biased|منحاز|The article is clearly *biased*.
w valid|وجيه وصحيح|You made a *valid* point.
g الشرط بدون if|في الأسلوب الراقي نحذف if ونقلب: Had I known، Were I to ask، Should you need. المعنى نفسه لكنه أكثر رسمية.
x Had I known, I would have objected.|لو علمت لاعترضت.
x Were he to resign, chaos would follow.|لو استقال لعمّت الفوضى.
x Should you need help, call me.|إن احتجت مساعدة فاتصل بي.
c ___ I known, I would have acted.|Had|If|Have|حذفنا if فقدّمنا had.
c ___ you need anything, let me know.|Should|Would|Had|للاحتمال المهذب: Should you.
c Were she ___ accept, we'd celebrate.|to|will|that|التركيب: were she to.
c Had it not ___ for you, I'd have lost.|been|being|be|Had it not been for: لولا.
c ___ it not for the rain, we'd be outside.|Were|Was|If|لولا المطر الآن: Were it not for.
o Should you need any help call me|إن احتجت أي مساعدة فاتصل بي
o Had I known I would have objected|لو علمت لاعترضت
r Lina: Remote work should be a legal right.
r Adam: That's controversial. Were it to become law, small firms would suffer.
r Lina: I concede that some would struggle, but your argument assumes everyone would choose it.
r Adam: That's a valid point. Still, I'd want stronger evidence.
q What is Lina's stance?|for remote work|against it|undecided
q Who might suffer, says Adam?|small firms|workers|lawyers
q What does Adam still want?|more evidence|a new law|an apology
# فروق دقيقة|تختار الكلمة الأدق وتلتقط النبرة
w subtle|دقيق يصعب ملاحظته|There is a *subtle* difference.
w to imply|يلمّح|Are you trying to *imply* something?
w to infer|يستنتج من التلميح|What can we *infer* from this?
w blunt|صريح لدرجة الجفاف|To be *blunt*, it is bad.
w sarcastic|ساخر|His tone was *sarcastic*.
w tactful|لبق|A *tactful* reply avoids conflict.
w to convey|يوصل معنى|Pictures *convey* emotion well.
w understatement|تهوين متعمد في الوصف|Calling it cold is an *understatement*.
g المتلازمات collocations|كلمات تجي مع بعض دائمًا، والترجمة الحرفية تكسرها: make a decision, do research, take a risk, heavy rain, strong coffee, draw a conclusion.
x She made a difficult decision.|اتخذت قرارًا صعبًا.
x We did some research.|أجرينا بعض البحث.
x It is worth taking the risk.|يستحق المخاطرة.
c We need to ___ a decision soon.|make|do|have done|المتلازمة: make a decision.
c They are ___ research on sleep.|doing|making|building|المتلازمة: do research.
c There was ___ rain last night.|heavy|strong|big|المطر الغزير: heavy rain.
c What conclusion did you ___?|draw|make up|do|المتلازمة: draw a conclusion.
c He ___ a huge risk.|took|made|did|المتلازمة: take a risk.
o She made a difficult decision last night|اتخذت قرارًا صعبًا ليلة أمس
o We should not take such a risk|ينبغي ألا نخاطر هكذا
r Boss: Your report was... interesting.
r Karim: Interesting? Are you implying it was bad?
r Boss: Let me be blunt. The research is excellent, but the conclusion doesn't follow.
r Karim: I appreciate the honesty. I'd rather hear that than a tactful lie.
q "Interesting" here was...|a polite criticism|real praise|a joke
q What was excellent?|the research|the conclusion|the design
q Karim prefers...|honesty|politeness|silence
# طلاقة المتحدث الأصلي|تستخدم تعبيرات متقدمة بثقة
w to break the ice|يكسر الجمود|A joke can *break the ice*.
w to beat around the bush|يلف ويدور|Don't *beat around the bush*.
w a blessing in disguise|خير في صورة شر|Losing that job was *a blessing in disguise*.
w to cut corners|يستعجل على حساب الجودة|Good builders never *cut corners*.
w on the same page|متفقون على نفس الفهم|Let's make sure we're *on the same page*.
w the last straw|القشة الأخيرة|His rude reply was *the last straw*.
w to bear in mind|يضع في الحسبان|Please *bear in mind* the time.
w to go the extra mile|يبذل جهدًا إضافيًا|Great teachers always *go the extra mile*.
g الماضي للتأدب والتمني|I wish + ماضي (تمنٍّ للحاضر)، I wish + had (ندم على الماضي)، It's time + ماضي. وللتأدب: I was wondering if you could...
x I wish I spoke French.|أتمنى لو أتحدث الفرنسية.
x I wish I had listened.|ليتني استمعت.
x It's time we left.|حان وقت مغادرتنا.
c I wish I ___ more free time.|had|have|will have|تمنٍّ للحاضر: الماضي.
c I wish I ___ said that yesterday.|hadn't|didn't|haven't|ندم على الماضي: hadn't + تصريف ثالث.
c It's time you ___ a job.|found|find|will find|بعد it's time ثم فاعل: ماضي.
c I was ___ if you could help me.|wondering|wondered|wonder|طلب مهذب: I was wondering if.
c I'd rather you ___ tell him.|didn't|don't|won't|بعد I'd rather ثم شخص: ماضي.
o I was wondering if you could help|كنت أتساءل إن كان بإمكانك المساعدة
o I wish I had listened to you|ليتني استمعت إليك
r Nada: I'll stop beating around the bush. I'm leaving the company.
r Sue: What? I thought we were on the same page about the new project!
r Nada: We were. But they asked us to cut corners again. That was the last straw.
r Sue: I wish you had told me sooner. Maybe it's a blessing in disguise, though.
q What is Nada doing?|quitting|starting a project|taking leave
q Why?|Poor-quality work|Low pay|A rude boss
q Sue wishes Nada had...|told her earlier|stayed silent|worked harder`
};
const UNITS = {};
for (const l in UNITS_RAW) UNITS[l] = UNITS_RAW[l].split('\n# ').map(b => {
  const u = {w:[],g:null,x:[],c:[],o:[],r:[],q:[]};
  b.replace(/^# /,'').split('\n').forEach((s,i) => {
    if (!i) return [u.t,u.goal] = s.split('|');
    const k = s[0], v = s.slice(2);
    if (k==='g') u.g = v.split('|'); else if (k==='r') u.r.push(v); else u[k].push(v.split('|'));
  });
  return u;
});
if (typeof module !== 'undefined') module.exports = UNITS;
