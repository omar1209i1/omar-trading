/* بنك المحتوى. الصيغ:
   words : english|عربي
   cloze : جملة فيها ___|الصح|غلط|غلط|الشرح
   err   : جزء|جزء|جزء|رقم الجزء الغلط (1-3)|التصحيح|الشرح
   order : الجملة بالإنجليزي|معناها   (كل كلمة بوابة)
   listen: كلمات متشابهة في النطق */
const BANK = {
A1: {
words: `house|بيت
water|ماء
friend|صديق
morning|الصباح
bread|خبز
window|نافذة
car|سيارة
sister|أخت
teacher|معلم
hungry|جائع
cold|بارد
cheap|رخيص
kitchen|مطبخ
winter|الشتاء
to sleep|ينام
to buy|يشتري
to drink|يشرب
to write|يكتب
to open|يفتح
to run|يركض
key|مفتاح
street|شارع
hospital|مستشفى
airport|مطار
doctor|طبيب
milk|حليب
chicken|دجاج
tired|تعبان
happy|سعيد
new|جديد
easy|سهل
heavy|ثقيل
yesterday|أمس
tomorrow|غدًا
week|أسبوع
left|يسار
behind|خلف
shoes|حذاء
money|نقود
rain|مطر`,
cloze: `Mona ___ to school every day.|goes|go|going|مع he / she / it نضيف s أو es للفعل في المضارع البسيط.
They ___ my friends.|are|is|am|مع they نستخدم are.
I ___ from Riyadh.|am|is|are|مع I نستخدم am دائمًا.
She ___ like coffee.|doesn't|don't|isn't|النفي مع she يكون doesn't وبعدها الفعل بدون s.
___ you speak English?|Do|Does|Are|السؤال مع you والفعل العادي يبدأ بـ Do.
There ___ two cars outside.|are|is|be|اثنتين يعني جمع، فنقول there are.
This is ___ apple.|an|a|some|قبل صوت العلة (a, e, i, o, u) نستخدم an.
My brother is ___ than me.|taller|tall|tallest|للمقارنة بين اثنين نضيف er ثم than.
I was tired, so I ___ to bed early.|went|go|goed|ماضي go هو went، فعل شاذ.
We ___ at home last night.|were|was|are|مع we في الماضي نستخدم were.
Ali can ___ very fast.|swim|swims|swimming|بعد can يجي الفعل مجردًا بدون إضافات.
The book is ___ the table.|on|in|at|فوق السطح نستخدم on.
I wake up ___ 6 o'clock.|at|on|in|مع الساعة نستخدم at.
My birthday is ___ May.|in|on|at|مع الشهور نستخدم in.
Look! The baby ___ now.|is sleeping|sleeps|sleep|شيء يحدث الآن: am / is / are مع ing.
How ___ money do you have?|much|many|any|المال لا يُعد في الإنجليزية، فنستخدم much.
How ___ brothers do you have?|many|much|old|الإخوة يُعدّون، فنستخدم many.
This is my father. ___ name is Saad.|His|Her|Him|ملكية المذكر: his.
I gave ___ the keys.|her|she|hers|بعد الفعل نستخدم ضمير المفعول: her.
I don't have ___ questions.|any|some|a|في النفي نستخدم any.
___ is your birthday? In June.|When|Where|Who|السؤال عن الوقت: When.
___ do you live? In Jeddah.|Where|When|What|السؤال عن المكان: Where.
Did you ___ the match?|watch|watched|watching|بعد did يرجع الفعل لأصله.
I want ___ a new phone.|to buy|buy|buying|بعد want نستخدم to ثم الفعل.
Those ___ are expensive.|shoes|shoe|shoe's|الكلمة those للجمع، فالاسم بعدها جمع.
He ___ breakfast at seven.|has|have|having|مع he تتحول have إلى has.`,
err: `She|have|a big house.|2|has|مع she نقول has وليس have.
He|don't|like fish.|2|doesn't|مع he النفي doesn't.
I am|go to|school by bus.|1|I|لا نجمع am مع الفعل العادي: I go.
Yesterday|I buy|a new bag.|2|I bought|كلمة yesterday تعني ماضي: bought.
We are|live|in Dammam.|1|We|لا نستخدم are قبل فعل عادي: We live.
Can you|to help|me, please?|2|help|بعد can الفعل مجرد بدون to.
I have|three|child.|3|children|جمع child هو children.
She is|a|engineer.|2|an|كلمة engineer تبدأ بصوت علة، فنستخدم an.
The weather|are|hot today.|2|is|الطقس مفرد: is.
My father|work|in a bank.|2|works|مع my father نضيف s.`,
order: `My sister drinks milk every morning|أختي تشرب الحليب كل صباح
We are playing football now|نحن نلعب كرة القدم الآن
Where is the nearest hospital|أين أقرب مستشفى؟
I want to buy bread|أريد أن أشتري خبزًا
She does not like cold water|هي لا تحب الماء البارد
He went to the airport yesterday|ذهب إلى المطار أمس
Can you open the window|هل تستطيع فتح النافذة؟
My car is behind the house|سيارتي خلف البيت`,
listen: `ship|sheep|chip
cat|cut|cart
bed|bad|bird
thirteen|thirty|three
pen|pan|pin
walk|work|woke
coat|goat|boat
live|leave|leaf`},
A2: {
words: `weather|الطقس
ticket|تذكرة
luggage|أمتعة
neighbor|جار
health|صحة
to borrow|يستعير
to forget|ينسى
to choose|يختار
to arrive|يصل
to spend|يصرف
to cook|يطبخ
to wait|ينتظر
crowded|مزدحم
dangerous|خطير
quiet|هادئ
lazy|كسول
angry|غاضب
clean|نظيف
bridge|جسر
island|جزيرة
passenger|راكب
receipt|فاتورة
meeting|اجتماع
advice|نصيحة
accident|حادث
medicine|دواء
headache|صداع
journey|رحلة
language|لغة
holiday|إجازة
early|مبكر
almost|تقريبًا
together|معًا
enough|كافٍ
forest|غابة
lost|ضائع
strange|غريب
to teach|يعلّم
to win|يفوز
to travel|يسافر`,
cloze: `I have never ___ sushi.|eaten|ate|eat|مع have نستخدم التصريف الثالث: eaten.
She ___ TV when I called.|was watching|watches|is watching|حدث كان مستمرًا في الماضي وقطعه حدث آخر.
If it rains, we ___ at home.|will stay|stayed|would stay|الحالة الأولى: If + مضارع، ثم will.
This is the ___ movie I've ever seen.|best|better|good|مع ever seen نستخدم صيغة التفضيل: the best.
You ___ smoke here. It's forbidden.|mustn't|don't have to|needn't|الممنوع: mustn't. أما don't have to فمعناها غير ضروري.
I've lived here ___ 2015.|since|for|from|مع نقطة بداية محددة نستخدم since.
We've been friends ___ ten years.|for|since|during|مع مدة زمنية نستخدم for.
I'm not good ___ math.|at|in|on|التعبير الثابت: good at.
He drives very ___.|carefully|careful|care|نصف الفعل drives، فنحتاج حالًا ينتهي بـ ly.
I enjoy ___ books.|reading|to read|read|بعد enjoy يجي الفعل مع ing.
She decided ___ her job.|to leave|leaving|leave|بعد decide نستخدم to ثم الفعل.
There isn't ___ milk in the fridge.|much|many|few|الحليب لا يُعد: much.
The man ___ lives next door is a pilot.|who|which|whose|للأشخاص نستخدم who.
I'm tired. I ___ to bed early tonight.|am going to go|went|have gone|نية للمستقبل القريب: going to.
You look sick. You ___ see a doctor.|should|would|are|للنصيحة نستخدم should.
Have you finished your homework ___?|yet|already yet|ever|في السؤال والنفي مع المضارع التام نستخدم yet.
This bag is ___ expensive for me.|too|enough|very much|too تعني أكثر من اللازم.
He isn't old ___ to drive.|enough|too|very|enough تجي بعد الصفة.
I used to ___ tea, but now I don't.|drink|drinking|drank|بعد used to الفعل مجرد.
My phone is not as fast ___ yours.|as|than|like|للمساواة أو نفيها: as ... as.
We arrived ___ the airport late.|at|to|on|مع arrive والأماكن المحددة نستخدم at وليس to.
Whose jacket is this? It's ___.|mine|my|me|بدون اسم بعدها نستخدم mine.
Turn ___ the lights before you sleep.|off|out of|down to|turn off تعني أطفئ.
I look forward to ___ you.|seeing|see|saw|بعد look forward to نستخدم ing.`,
err: `I have|saw|this film before.|2|seen|بعد have التصريف الثالث: seen.
He is|more taller|than me.|2|taller|لا نجمع more مع er.
I am agree|with you|about this.|1|I agree|agree فعل، فلا يحتاج am.
She told|to me|the truth.|2|me|بعد tell يجي الشخص مباشرة بدون to.
If I will|see him,|I will tell him.|1|If I|بعد if في هذه الحالة مضارع بدون will.
We enjoyed|to swim|in the sea.|2|swimming|بعد enjoy نستخدم ing.
I need|some|informations.|3|information|information لا تُجمع.
I went|to home|after work.|2|home|نقول go home بدون to.
There is|many people|in the mall.|1|There are|people جمع: there are.
She sings|very|beautiful.|3|beautifully|نصف الفعل بالحال: beautifully.`,
order: `I have never been to London|لم أذهب إلى لندن من قبل
She was cooking when I arrived|كانت تطبخ عندما وصلت
You should drink more water|ينبغي أن تشرب ماءً أكثر
We are going to travel tomorrow|سوف نسافر غدًا
This is the best restaurant here|هذا أفضل مطعم هنا
He forgot to bring his passport|نسي أن يحضر جوازه
If you study you will pass|إذا ذاكرت ستنجح
The train leaves in ten minutes|القطار يغادر بعد عشر دقائق`,
listen: `quite|quiet|quick
price|prize|rice
want|won't|went
feel|fill|fell
light|right|night
hat|heart|hot
wear|war|were
collect|correct|connect`},
B1: {
words: `to improve|يحسّن
to achieve|يحقق
to avoid|يتجنب
to complain|يشتكي
to suggest|يقترح
to depend|يعتمد
to reduce|يقلل
to apologize|يعتذر
to persuade|يقنع
to refuse|يرفض
knowledge|معرفة
environment|البيئة
opportunity|فرصة
experience|خبرة
behavior|سلوك
decision|قرار
deadline|موعد نهائي
salary|راتب
skill|مهارة
goal|هدف
habit|عادة
confident|واثق
reliable|يُعتمد عليه
stubborn|عنيد
generous|كريم
curious|فضولي
exhausted|منهك
ancient|قديم جدًا
available|متاح
suddenly|فجأة
although|على الرغم من
instead|بدلًا من ذلك
recently|مؤخرًا
pollution|تلوث
customer|عميل
government|حكومة
disease|مرض
purpose|غرض
evidence|دليل
crowd|حشد`,
cloze: `If I ___ rich, I would travel the world.|were|am|will be|الحالة الثانية للخيال: If + ماضي ثم would.
The bridge ___ in 1990.|was built|built|has built|الجسر لم يبنِ نفسه: مبني للمجهول was built.
She said she ___ tired.|was|is|has|في نقل الكلام نرجع زمنًا للخلف: is تصبح was.
I'd rather ___ at home tonight.|stay|to stay|staying|بعد would rather الفعل مجرد.
By the time we arrived, the film ___.|had started|has started|starts|حدث سبق حدثًا في الماضي: had مع التصريف الثالث.
He's used to ___ up early.|getting|get|got|be used to تعني متعود، وبعدها ing.
___ it was raining, we went out.|Although|Despite|Because of|قبل جملة كاملة: although. أما despite فبعدها اسم.
___ the rain, we went out.|Despite|Although|However|قبل اسم نستخدم despite.
I wish I ___ more time.|had|have|will have|التمني عن الحاضر يستخدم الماضي.
She has been working here ___ she graduated.|since|for|while|من لحظة محددة: since.
Can you tell me where ___?|the bank is|is the bank|does the bank|السؤال غير المباشر ترتيبه عادي: فاعل ثم فعل.
He apologized ___ being late.|for|about to|of|التعبير الثابت: apologize for.
It depends ___ the weather.|on|of|from|نقول depend on وليس from.
You'd better ___ now.|leave|to leave|leaving|بعد had better الفعل مجرد.
The car ___ I bought is red.|that|who|whose|للأشياء: that أو which.
We ran out ___ milk.|of|from|off|run out of تعني نفد.
She suggested ___ a taxi.|taking|to take|take to|بعد suggest نستخدم ing.
He must ___ at work. His car isn't here.|be|to be|been|استنتاج قوي: must ثم الفعل المجرد.
I'm going to have my hair ___.|cut|cutting|to cut|have something done: شخص آخر يعملها لك.
There were ___ people that we couldn't move.|so many|so much|such|الناس يُعدّون: so many.
I'll call you as soon as I ___.|arrive|will arrive|arrived|بعد as soon as للمستقبل نستخدم المضارع.
He gave ___ smoking last year.|up|off|away|give up تعني يترك.
Neither of us ___ the answer.|knew|didn't know|not knew|neither منفية أصلًا، فلا ننفي مرتين.
Unless you ___, you will miss the bus.|hurry|don't hurry|will hurry|unless تعني إذا لم، فلا نضيف نفيًا.`,
err: `If I would have|time,|I would help you.|1|If I had|لا نستخدم would بعد if، بل الماضي: If I had time.
The meeting|was cancel|yesterday.|2|was cancelled|المبني للمجهول يحتاج التصريف الثالث.
I'm looking|forward to|meet you.|3|meeting you|بعد look forward to نستخدم ing.
He asked me|where did I|live.|2|where I|السؤال المنقول ترتيبه عادي: where I live.
Despite|he was sick,|he came.|1|Although|قبل جملة كاملة نستخدم although.
She made me|to laugh|a lot.|2|laugh|بعد make someone الفعل مجرد.
I have|finished it|yesterday.|1|I|مع yesterday نستخدم الماضي البسيط لا المضارع التام.
He is interested|on|history.|2|in|التعبير الثابت: interested in.
The news|are|very good.|2|is|news مفرد رغم حرف s.
Everyone|have|a chance to speak.|2|has|everyone تعامل كمفرد.`,
order: `The report was written by my manager|كُتب التقرير من قِبل مديري
I wish I had more free time|أتمنى لو عندي وقت فراغ أكثر
She asked me where I worked|سألتني أين أعمل
He has been learning English for years|هو يتعلم الإنجليزية منذ سنوات
If I were you I would apologize|لو كنت مكانك لاعتذرت
We should avoid wasting our time|ينبغي أن نتجنب إضاعة وقتنا
Could you tell me what happened|هل يمكنك أن تخبرني ماذا حدث؟
They had left before we arrived|كانوا قد غادروا قبل أن نصل`,
listen: `advice|advise|device
affect|effort|afford
breath|breathe|bread
thought|taught|though
desert|dessert|deserve
loose|lose|loss
crash|crush|cash
expect|aspect|inspect`},
B2: {
words: `to postpone|يؤجل
to acknowledge|يقرّ بـ
to enhance|يعزز
to anticipate|يتوقع
to overcome|يتغلب على
to negotiate|يتفاوض
to neglect|يهمل
to justify|يبرر
to exaggerate|يبالغ
to distinguish|يميّز
consequence|عاقبة
perspective|وجهة نظر
obstacle|عقبة
assumption|افتراض
incentive|حافز
revenue|إيرادات
shortage|نقص
awareness|وعي
reluctant|متردد
inevitable|حتمي
sufficient|كافٍ
accurate|دقيق
vulnerable|عرضة للخطر
sophisticated|متطور
ambiguous|غامض
beneficial|مفيد
sustainable|مستدام
temporary|مؤقت
gradually|تدريجيًا
approximately|تقريبًا
nevertheless|ومع ذلك
whereas|في حين أن
trend|اتجاه سائد
threat|تهديد
commitment|التزام
debt|دَين
poverty|فقر
witness|شاهد
burden|عبء
mutual|متبادل`,
cloze: `If I had known, I ___ you.|would have told|would tell|had told|الحالة الثالثة، ندم على الماضي: would have مع التصريف الثالث.
Not only ___ late, but he also forgot the files.|was he|he was|did he|بعد Not only في البداية نقلب ترتيب الفعل والفاعل.
She denied ___ the money.|taking|to take|take|بعد deny نستخدم ing.
The project is expected ___ by June.|to be finished|to finish it|finishing|مبني للمجهول بعد to: to be finished.
He speaks as if he ___ everything.|knew|know|will know|as if للتخيل تأخذ الماضي.
I'd prefer you ___ here.|didn't smoke|not smoking|won't smoke|بعد I'd prefer ثم شخص نستخدم الماضي.
Hardly had I sat down ___ the phone rang.|when|than|then|التركيب الثابت: Hardly ... when.
By next year, I ___ here for a decade.|will have worked|will work|have worked|شيء يكتمل قبل نقطة في المستقبل: will have.
You ___ have told me! I was worried.|should|must|can|لوم على الماضي: should have.
The results were ___ better than expected.|far|very|so|قبل المقارنة نستخدم far أو much وليس very.
It's high time we ___ a decision.|made|make|will make|بعد it's high time نستخدم الماضي.
He succeeded ___ convincing them.|in|to|at to|التعبير الثابت: succeed in.
The company, ___ CEO resigned, is struggling.|whose|which|who|للملكية: whose.
She insisted ___ paying the bill.|on|in|for|التعبير الثابت: insist on.
We can't rule ___ that possibility.|out|off|away|rule out تعني يستبعد.
___ hard he tries, he can't sleep.|However|Whatever|Although|however مع صفة أو حال: مهما.
The more you practice, ___ you get.|the better|better|the best|التركيب: the more ... the better.
He was accused ___ lying.|of|for|with|التعبير الثابت: accused of.
I regret ___ you that you failed.|to inform|informing of|inform|regret to مع خبر سيئ ستقوله الآن.
She can't ___ been serious. She was laughing.|have|has|be|استنتاج منفي عن الماضي: can't have.
Sales rose, ___ profits fell.|whereas|despite|whereby|للتباين بين جملتين: whereas.
You may borrow it provided that you ___ it back.|bring|will bring|brought|بعد provided that نستخدم المضارع.`,
err: `If I would have|known,|I would have come.|1|If I had|في الحالة الثالثة: If I had known.
Never|I have seen|such a mess.|2|have I seen|بعد Never في البداية نقلب الترتيب.
He suggested|to apply|for the job.|2|applying|بعد suggest نستخدم ing وليس to.
The number of|students|are increasing.|3|is increasing|the number of تعامل كمفرد.
She is used to|work|under pressure.|2|working|بعد be used to نستخدم ing.
One of my|friend|lives abroad.|2|friends|بعد one of يجي جمع.
I would have|went|if you had asked.|2|gone|بعد have التصريف الثالث: gone.
We discussed|about|the issue.|2|-|discuss تأخذ المفعول مباشرة.
It was|such good|that I cried.|2|so good|قبل صفة وحدها: so.
Despite of|the delay,|we finished.|1|Despite|نقول despite أو in spite of، ولا نخلطهما.`,
order: `He should have told us the truth|كان ينبغي أن يخبرنا بالحقيقة
I would have helped if you had asked|كنت سأساعد لو طلبت
The more you read the more you learn|كلما قرأت أكثر تعلمت أكثر
She is not used to working alone|ليست معتادة على العمل وحدها
Nobody knows whose idea this was|لا أحد يعرف فكرة من كانت هذه
We must find a sustainable solution soon|يجب أن نجد حلًا مستدامًا قريبًا
The meeting has been postponed until Monday|تأجل الاجتماع إلى الاثنين
He denied having seen the documents|أنكر أنه رأى المستندات`,
listen: `personal|personnel|person
economic|economy|ecology
principle|princess|participle
considerable|considerate|considered
assure|assume|assumed
policy|police|polite
industrial|industrious|industry
adapt|adopt|adept`},
C1: {
words: `to alleviate|يخفف
to undermine|يقوّض
to scrutinize|يفحص بدقة
to refute|يدحض
to foster|يرعى وينمّي
to deteriorate|يتدهور
to reconcile|يوفّق بين
to advocate|يناصر
to encompass|يشمل
to deter|يردع
ubiquitous|منتشر في كل مكان
meticulous|شديد الدقة
resilient|سريع التعافي
obsolete|عفا عليه الزمن
plausible|معقول ومقبول
unprecedented|غير مسبوق
detrimental|ضار
redundant|زائد عن الحاجة
candid|صريح
arbitrary|تعسفي
coherent|مترابط
tentative|مبدئي
discrepancy|تباين
scarcity|ندرة
setback|انتكاسة
loophole|ثغرة
prejudice|تحيّز
breakthrough|إنجاز كبير
incentive scheme|برنامج حوافز
ambivalence|تضارب المشاعر
hence|ومن ثَم
albeit|وإن كان
seldom|نادرًا
thereby|وبذلك
to embark on|يشرع في
to grapple with|يصارع مشكلة
to thrive|يزدهر
to hinder|يعيق
eloquent|فصيح
pragmatic|عملي وواقعي`,
cloze: `Had I ___ earlier, I would have acted.|known|know|been knowing|حذفنا if وقلبنا الترتيب: Had I known.
Little ___ that he was being watched.|did he know|he knew|he did know|بعد Little في البداية نقلب الترتيب.
She recommended that he ___ a lawyer.|see|sees|saw to|بعد recommend that يأتي الفعل مجردًا.
It is essential that everyone ___ on time.|be|is being|will be to|صيغة subjunctive: الفعل مجرد be.
Were it not ___ your help, I'd have failed.|for|to|of|التركيب الثابت: were it not for.
Only after the meeting ___ the truth.|did I learn|I learned|I did learn|بعد Only after نقلب ترتيب الجملة الرئيسية.
The evidence, ___ limited, is convincing.|albeit|despite|whereas|albeit تعني وإن كان، وتأتي قبل صفة.
He is on the ___ of quitting.|verge|border|corner|التعبير الثابت: on the verge of.
The plan fell ___ at the last minute.|through|down|over|fall through تعني فشلت الخطة.
We need to ___ the root of the problem.|address|speak|say|address a problem تعني يعالجها.
She has a ___ understanding of the law.|thorough|through|though|thorough تعني شامل، وتختلف عن through.
No sooner had he left ___ it started raining.|than|when|then|التركيب الثابت: No sooner ... than.
His argument doesn't hold ___.|water|ground up|air|hold water تعني أن الحجة منطقية.
The law will come ___ effect in May.|into|to|in to be|come into effect تعني يبدأ سريانه.
___ been warned, they were prepared.|Having|Being|Have|حدث اكتمل قبل الآخر: Having مع التصريف الثالث.
The policy is ___ to cause controversy.|bound|bounded|binding|be bound to تعني من المؤكد أن.
I can't help ___ that he's lying.|thinking|to think|thought|بعد can't help نستخدم ing.
Costs have risen, ___ reducing our profits.|thereby|hence that|whereby|thereby مع ing تعني وبذلك.
The committee turned ___ the proposal.|down|away of|off|turn down تعني يرفض.
Under no circumstances ___ this door.|should you open|you should open|you open|بعد Under no circumstances نقلب الترتيب.
She takes her health for ___.|granted|grant|given that|take for granted: تعتبره أمرًا مضمونًا.
He would sooner ___ than apologize.|resign|to resign|resigning|بعد would sooner الفعل مجرد.`,
err: `Not until later|I realized|my mistake.|2|did I realize|بعد Not until نقلب الترتيب.
It is vital|that he|attends daily.|3|attend daily|بعد vital that الفعل مجرد.
Neither the boss|nor the staff members|was informed.|3|were informed|الفعل يتبع الأقرب، والأقرب هنا جمع.
The data|which it was|collected is old.|2|which was|which هي الفاعل، فلا نكرر it.
She was|prevented|to leave.|3|from leaving.|نقول prevent from ثم ing.
Having finished|the exam,|the bell rang.|3|we heard the bell|فاعل الجملة لازم يكون هو من أنهى الاختبار.
He is one of|the few who|understands it.|3|understand it|who تعود على الجمع the few.
No sooner had I|arrived|when it began.|3|than it began|No sooner تأخذ than.
We look forward|to receive|your reply.|2|to receiving|to هنا حرف جر، فبعدها ing.
Were I|to know,|I would told you.|3|I would tell you|بعد would الفعل مجرد.`,
order: `Had I known I would have stayed|لو كنت أعلم لبقيت
Never have I heard such an excuse|لم أسمع قط عذرًا كهذا
We cannot take our success for granted|لا يمكننا اعتبار نجاحنا أمرًا مضمونًا
She insisted that he be told immediately|أصرّت على إخباره فورًا
The plan is bound to face criticism|من المؤكد أن الخطة ستواجه انتقادات
Only then did they understand the risk|عندها فقط فهموا الخطر
His theory has yet to be proven|لم تُثبت نظريته بعد
Technology has undermined our ability to focus|أضعفت التقنية قدرتنا على التركيز`,
listen: `thorough|through|throw
eminent|imminent|immune
elicit|illegal|elect
precede|proceed|process
ingenious|ingenuous|indigenous
complement|compliant|competent
access|excess|assess
moral|morale|mortal`}
};
if (typeof module !== 'undefined') module.exports = BANK;
