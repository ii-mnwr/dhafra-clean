# Arabic strings waiting for a fluent reader

## Round 2 copy edit (17 Dec 2026, branch `arabic-r2`)

**This is an AI review (Claude), not a human fluent reader.** It does not count as the sign-off Principle 5 asks for. An Emirati reader still needs to read every line below on a phone.

Fixed and not reopened: the name «تل مرعب نظيف», the place «تل مرعب» (never «مريب»). Older lines further down still show «مريب»; the code now says «مرعب» everywhere.

Terms used across the app (one Arabic word each):
pass = بطاقة · stamp = ختم · plot = موقع · crew = الفريق / الفرق · pin = بلاغ · route = جولة · register/ledger = السجل · scan = امسح · sweep (the front-page grid) = حصر المواقع · a phone's GPS position = مكان (kept apart from موقع, which always means the plot).

| Key | Before | After | Why |
|---|---|---|---|
| `getPass` | احصل على بطاقة موقعي | خذ بطاقة موقعك | Mixed "you" (احصل) and "my" (موقعي) in one button; one voice now, and shorter |
| `q2` (leaving check) | أطفأتُ النار وغطّيت الرماد بالرمل | أطفأتُ النار وغطّيتُ الرماد وأخذتُ الفحم | English says "charcoal taken"; the Arabic dropped it. Vowel marks now match q1 |
| `leftSomething` | اضطررت لترك شيء | اضطررتُ إلى ترك شيء | «اضطر» takes «إلى» in MSA |
| `noSignup` | بلا تسجيل… | دون تسجيل… | Same wording as the front page note |
| `busy` | إرسال كثير من هذه الشبكة… | طلبات كثيرة من هذه الشبكة… | «إرسال كثير» is a word-for-word rendering; «طلبات كثيرة» is how Arabic apps say it |
| `crewSignInFirst` | ادخل برمز الفريق… | سجّل الدخول برمز الفريق… | «ادخل» reads as "come in"; «سجّل الدخول» is the usual sign-in term |
| `useGps` | استخدم موقعي | حدّد مكاني | «موقع» means the plot everywhere else; GPS position is now «مكان» |
| `locating` | جارٍ تحديد موقعك… | جارٍ تحديد مكانك… | Same: plot ≠ position |
| `gpsFail` | تعذّر تحديد موقعك. اسمح بالوصول إلى الموقع وحاول مجدداً. | تعذّر تحديد مكانك. فعّل خدمات الموقع وحاول مجدداً. | «خدمات الموقع» is the phone's own name for the setting (iOS/Android Arabic) |
| `gotLoc` | تم تحديد الموقع | حُدِّد مكانك | Plot ≠ position |
| `noGpsPlot` | بلا موقع جغرافي… | دون تحديد المكان… | Plot ≠ position |
| `noGpsTypePlot` | تعذّر تحديد الموقع. اكتب بدلاً منه رمز الموقع… | تعذّر تحديد مكانك. اكتب رمز الموقع… | "the location… instead of it, the plot code" was two different مواقع in one line |
| `noLoc` (crew list) | بلا موقع | بلا إحداثيات | "no plot" was the wrong reading; crews understand إحداثيات |
| `undoUntil` | تراجع، حتى {time} | تراجع حتى {time} | The comma split one phrase in two |
| `shareTitle` | بطاقة للمشاركة · ٩:١٦ | بطاقة للمشاركة (٩:١٦) | House rule: no middle dot next to Arabic-Indic digits (reads as ٠) |
| `sentThanks` | …بدل البحث في الكثبان | …بدلاً من البحث في الكثبان | Standard MSA form |
| `leftRecorded` | الموقع {plot} على جولة الفرق الصباحية. | الموقع {plot} ضمن جولة الفرق الصباحية. | "on the route" in Arabic is «ضمن» |
| `routeEmpty` | …كل موقع مستخدم مسجّل نظيفاً… | …خُتمت كل المواقع المستخدمة نظيفة… | «مسجّل نظيفاً» is a calque of "booked clean"; uses the app's stamp verb |
| `geoFeed` | بيانات الخريطة المفتوحة (GeoJSON) | افتح بيانات الخريطة (GeoJSON) | Read as "the open map data"; it is a link, so a verb |
| `pledgeHint` | يقع ختمك هنا عند المغادرة. | هنا يُوضع ختمك عند المغادرة. | «يقع» for a stamp landing reads translated |
| `clearedBooked` | أُزيلت {time} | أُزيل {time} | Matches `cleared` «أُزيل» on the same row |
| `symInUse` (map key) | مخيّم الآن | فيه مخيّم الآن | Alone, «مخيّم» can read as "camper"; "a camp is here now" |
| landing `sweep` | المسح | حصر المواقع | «المسح» is also "scan" (امسح الرمز) a few lines down; «حصر» is the register/census word |
| landing `leave` (front button) | مغادر | سأغادر | Pairs with «وصلت»: both first person, as in "I'm arriving / I'm leaving" |
| landing facts, steepest | …ووجه الانزلاق نفسه أشد | …أشد انحداراً | «أشد» alone leaves "steeper" unsaid |
| landing `notPrinted` | ليس رمز موقع مطبوعاً… | هذا ليس رمز موقع مطبوعاً… | A sentence cannot start on a bare «ليس» here |
| layout `DESC_AR` (share/SEO text) | …فتذهب الفرق فقط حيث لم يصل ختم. | …فلا تذهب الفرق إلا حيث لم يصل ختم. | «لا… إلا» is the natural Arabic "only" |
| Share card line | خرجنا نظيفين، {date} | مغادرة نظيفة، {date} | «خرجنا نظيفين» says *we* were clean, not the place |

Checked and kept (good as written): «ثُبِّت.», the pledge «سأتركه كما وجدته.», q1, q3, `stampIt` / `stamped`, the empty states (`ledgerEmpty`, `walletEmpty`), «اختفت آثارك.», the stamp ring, «تركنا تل مرعب نظيفاً.», the front-page headline, rules, people/bag counts (fmt.ts), the plot-count grammar (٤٠٠ موقع, ٣ مناطق).

### For the human Emirati reader: please decide

1. **«ثُبِّت.»** (the "Set." beside the trig mark after a clean stamp). Correct, and it fits the surveyor idea, but with no subject a camper may not know what was set. Option: «ثُبِّت الختم.»
2. **`stampIt` «اختم البطاقة نظيفة»**. Grammatical (a حال), but it may sound translated. Options: «اختم بطاقتك» or «اختم: تُرك نظيفاً».
3. **`markCleared` «تمت الإزالة»** as a crew button. Past tense on a button; «سجّل الإزالة» is the other option.
4. **«حصر المواقع»** for "The sweep". Is it natural, or would «سجل المواقع» be better?
5. **Front buttons «وصلت» / «سأغادر»**. Or the nouns «وصول» / «مغادرة» to match the camper page tabs?
6. **«الكثيب»** in the note placeholder: should it be the Emirati «الطعس»?
7. **`routeHidden`** keeps «{h} س» inside a sentence so the number agrees for 6, 12 and 24 hours; check that it reads well.
8. **«وجه الانزلاق»** (slip face) and **«منسوب»** (spot height): right survey words for a lay reader?


Principle 5 asks that a fluent reader signs off every Arabic string. None of these has been signed off yet. Strings marked **v4** were taken from the approved v4 concept; the rest were written for the rebuild (16 Dec 2026).

How to review: read each line on a phone at arm's length, in the screen it appears on (see the screenshot names in the report). Tick the box, or write the better wording next to it. The leaving screen (three checks and the stamp) is the Arabic-first screen; review it first.

Known open questions:
- Separators: Arabic lists use the Arabic comma «،» instead of «·», because a middle dot beside Arabic-Indic digits reads as zero (٠). Confirm this reads naturally.
- «تمت الإزالة» is used as the crew button label for *Mark cleared*; an imperative form may read better.
- Digits: Arabic screens use Arabic-Indic digits (٢٠٢٦); plot codes stay in Latin (TM-014), as in v4.
- Hours on the crew filter are «٦ س», «١٢ س».

## App screens (src/lib/i18n.tsx)

- [ ] `app`: مريب نظيف  (v4)
- [ ] `night`: ليل
- [ ] `day`: نهار
- [ ] `back`: رجوع
- [ ] `myPasses`: بطاقاتي
- [ ] `arriving`: وصول
- [ ] `leaving`: مغادرة
- [ ] `yourPlot`: موقعك، {area}
- [ ] `info1`: النار في الموقد فقط
- [ ] `info1h`: عند المغادرة: اسكب الماء وقلّب وغطِّ بالرمل.
- [ ] `info2`: اجمع نفاياتك أولاً بأول
- [ ] `info2h`: خذها إلى الحاوية، أو معك في السيارة.
- [ ] `info3`: مغادر؟ امسح هذه اللوحة مرة أخرى
- [ ] `info3h`: ثلاثة تأكيدات وتُختم بطاقتك.
- [ ] `people`: عدد أفراد مخيمك
- [ ] `fewer`: أقل
- [ ] `more`: أكثر
- [ ] `getPass`: احصل على بطاقة موقعي
- [ ] `saving`: جارٍ الحفظ…
- [ ] `noSignup`: بلا تسجيل. تبقى البطاقة على هذا الهاتف.
- [ ] `noPassLeave`: مغادر ولم تأخذ بطاقة؟
- [ ] `noPassLeaveGo`: سجّل خروجك الآن
- [ ] `passSaved`: حُفظت البطاقة
- [ ] `passSavedHint`: تبقى على هذا الهاتف. عند المغادرة امسح اللوحة مرة أخرى لتُختم البطاقة.
- [ ] `undoCheckin`: تراجع عن تسجيل الوصول
- [ ] `q1`: جمعتُ النفايات في أكياس وأخذتها  (v4)
- [ ] `q2`: أطفأتُ النار وغطّيت الرماد بالرمل  (v4)
- [ ] `q3`: لم أدفن شيئاً ولم أترك شيئاً خلفي  (v4)
- [ ] `stampIt`: اختم البطاقة نظيفة  (v4)
- [ ] `tickAll`: أكّد الثلاثة أولاً  (v4)
- [ ] `stamping`: جارٍ الختم…
- [ ] `stamped`: خُتمت نظيفة  (v4)
- [ ] `leftSomething`: اضطررت لترك شيء  (v4)
- [ ] `alreadyStamped`: خُتم هذا الموقع {when}. إن كنتم مخيماً آخر فاختموه أيضاً.
- [ ] `failed`: تعذّر الإرسال. تحقق من الإشارة وحاول مجدداً.
- [ ] `leftClean`: تُرك نظيفاً.
- [ ] `done`: تم
- [ ] `plotPass`: بطاقة الموقع  (v4)
- [ ] `liwa`: ليوا {y}
- [ ] `checkedIn`: الوصول  (v4)
- [ ] `checkedOut`: المغادرة  (v4)
- [ ] `noPass`: دون بطاقة
- [ ] `cleanSeasons`: مواسم نظيفة  (v4)
- [ ] `wovenWhen`: يُنسج عند الختم  (v4)
- [ ] `leftForCrew`: تُرك شيء للفريق
- [ ] `walletEmpty`: لا توجد بطاقات على هذا الهاتف بعد.
- [ ] `walletEmptyHint`: امسح لوحة الموقع عند وصولك وتُحفظ بطاقتك هنا.
- [ ] `stillOpen`: مغادر؟ امسح لوحة الموقع، أو
- [ ] `stampNow`: اختمها الآن
- [ ] `shareCard`: بطاقة للمشاركة
- [ ] `undoStamp`: تراجع عن الختم
- [ ] `undoUntil`: تراجع، حتى {time}  (quiet line under Done on the success screen, added round 3)
- [ ] `until`: حتى {time}
- [ ] `forget`: احذفها من هذا الهاتف
- [ ] `confirmForget`: حذف هذه البطاقة من هذا الهاتف؟ يبقى سجل الموقع لدى الفرق.
- [ ] `undone`: تم التراجع. لم يُحفظ شيء.
- [ ] `shareTitle`: بطاقة للمشاركة · ٩:١٦
- [ ] `arabic`: عربي
- [ ] `shareBtn`: شارك الصورة أو احفظها
- [ ] `saveBtn`: احفظ الصورة
- [ ] `making`: جارٍ تجهيز الصورة…
- [ ] `savedImg`: حُفظت الصورة في التنزيلات.
- [ ] `noStampYet`: لم تُختم هذه البطاقة بعد. بطاقة المشاركة تأتي مع الختم.
- [ ] `pinTitle`: أبلغ عن مخلفات
- [ ] `whatIsIt`: ما نوعها؟
- [ ] `bags`: أكياس نفايات
- [ ] `fire`: نار أو فحم
- [ ] `glass`: زجاج
- [ ] `broken`: أغراض مكسورة
- [ ] `tent`: خيمة وأعمدة
- [ ] `buried`: شيء مدفون
- [ ] `plastic`: بلاستيك وقوارير
- [ ] `bulky`: أثاث أو خيمة
- [ ] `other`: أخرى
- [ ] `note`: ملاحظة (اختياري)
- [ ] `notePh`: مثلاً: خلف الكثيب الثاني بجانب حاجز أحمر
- [ ] `where`: أين هي؟
- [ ] `useGps`: استخدم موقعي
- [ ] `locating`: جارٍ تحديد موقعك…
- [ ] `gpsFail`: تعذّر تحديد موقعك. اسمح بالوصول إلى الموقع وحاول مجدداً.
- [ ] `gotLoc`: تم تحديد الموقع
- [ ] `noGpsPlot`: بلا موقع جغرافي. سيبحث الفريق عنها في الموقع {plot}.
- [ ] `noGpsSend`: أرسل برمز الموقع فقط
- [ ] `send`: أرسل إلى الفريق
- [ ] `sending`: جارٍ الإرسال…
- [ ] `sentToCrew`: أُرسل إلى الفريق
- [ ] `sentThanks`: شكراً على صراحتك. يمكن للفريق الذهاب إليها مباشرة بدل البحث في الكثبان.
- [ ] `leftRecorded`: الموقع {plot} على جولة الفرق الصباحية.
- [ ] `another`: أبلغ عن شيء آخر
- [ ] `finish`: إنهاء
- [ ] `undo`: تراجع
- [ ] `undoHint`: أخطأت؟ يمكنك التراجع خلال ٣٠ دقيقة.
- [ ] `badPlot`: لم نتعرّف على رمز الموقع هذا.
- [ ] `badPlotHint`: تحقق من الرمز على اللوحة، مثل TM-014.
- [ ] `enterPlot`: رمز الموقع على اللوحة
- [ ] `go`: افتح الموقع
- [ ] `crew`: الفرق
- [ ] `route`: جولة الصباح
- [ ] `routeTab`: الجولة
- [ ] `pinsTab`: البلاغات
- [ ] `plotsTab`: المواقع
- [ ] `crewCode`: رمز الفريق
- [ ] `crewCodeHint`: مطلوب للإزالة وإعادة الفتح والحذف.
- [ ] `signIn`: دخول
- [ ] `checking`: جارٍ التحقق…
- [ ] `wrongCode`: رمز الفريق غير صحيح.
- [ ] `signOut`: خروج
- [ ] `markCleared`: تمت الإزالة
- [ ] `cleared`: أُزيل
- [ ] `reopen`: أعد الفتح
- [ ] `remove`: حذف
- [ ] `confirmRemove`: حذف هذا نهائياً؟ للأخطاء أو الرسائل المزعجة فقط.
- [ ] `stop`: المحطة {n}
- [ ] `near`: قرب {plot}
- [ ] `inNoStamp`: وصل {when}، دون ختم
- [ ] `pinnedWhen`: أُبلغ عنه {when}
- [ ] `walked`: تفقّده فريق {when}
- [ ] `stampedWhen`: خُتم {when}
- [ ] `leftWhen`: ترك شيئاً {when}
- [ ] `noLoc`: بلا موقع
- [ ] `directions`: الاتجاهات
- [ ] `unstampedFor`: دون ختم لأكثر من
- [ ] `anyAge`: الكل
- [ ] `hours`: {n} س
- [ ] `sortNear`: الأقرب أولاً
- [ ] `sortOld`: الأقدم أولاً
- [ ] `routeEmpty`: لا محطات. خُتمت كل المواقع أو تفقّدتها الفرق، ولا بلاغات مفتوحة.
- [ ] `openPins`: مفتوحة
- [ ] `clearedPins`: أُزيلت
- [ ] `noPins`: لا بلاغات.
- [ ] `checkins`: وصول
- [ ] `checkouts`: مغادرة
- [ ] `peopleN`: {n} أشخاص
- [ ] `mapFail`: لا يمكن عرض الخريطة على هذا الجهاز. استخدم القائمة وروابط الاتجاهات.
- [ ] `legendOpen`: وصل، دون ختم
- [ ] `legendClean`: خُتم نظيفاً
- [ ] `legendLitter`: بلاغ مخلفات
- [ ] `printTitle`: لوحات المواقع
- [ ] `prefix`: بادئة الموقع
- [ ] `from`: من
- [ ] `to`: إلى
- [ ] `print`: طباعة
- [ ] `printHint`: لوحة واحدة لكل ورقة A6. تُطبع بحبر واحد على كرتون أصفر بلون الكثيب، أو على ورق أبيض.
- [ ] `inkOnly`: ورق أبيض
- [ ] `signPlot`: الموقع  (v4)
- [ ] `signIn1`: وصلت؟ امسح الرمز لتحصل على بطاقة موقعك.  (v4)
- [ ] `signOut1`: مغادر؟ امسح الرمز لتُختم نظيفة.  (v4)

## Public page (src/lib/landing.ts)

Changed 16 Dec 2026 (round 2): `heroExample`, `emptyH`, `emptyP` were rewritten; the colophon strings left the page (they are in design/WHY.md, English only).

- [ ] `pin`: أبلغ عن مخلفات
- [ ] `passes`: بطاقاتي
- [ ] `crew`: الفرق
- [ ] `signs`: لوحات المواقع
- [ ] `latestTag`: آخر ختم، {day}
- [ ] `wasLeftClean`: تُرك نظيفاً.
- [ ] `heroExample`: يختم المخيِّم بطاقته عند لوحة الموقع، فيصبح الموقع أخضر على خريطة الفرق.
- [ ] `heroReal`: {weekday}، {time}. ختم المخيِّم بطاقته عند لوحة الموقع، فأصبح الموقع أخضر على خريطة الفرق في تل مريب.
- [ ] `replay`: أعد الختم
- [ ] `signLede`: يمسحها المخيِّمون عند الوصول ليحصلوا على بطاقة الموقع، ومرة أخرى عند المغادرة. لا تطبيق ولا تسجيل. تُطبع من التطبيق بحبر واحد، فتستطيع أي مطبعة في ليوا أن تطبع المزيد.
- [ ] `codeLabel`: لا توجد لوحة؟ اكتب رمز الموقع.
- [ ] `open`: افتح
- [ ] `stampLede`: عند تأكيد الأخير يقع الختم بحبر أخضر بلون الغاف، ويُنسج هذا الموسم في البطاقة بجانب المواسم التي قبله.
- [ ] `tryIt`: جرّبها هنا. لا يُرسل شيء.
- [ ] `shareH`: يصبح الختم بطاقة يمكن مشاركتها.
- [ ] `shareLede`: بمقاس ٩:١٦ لحالة واتساب وإنستغرام، مكتوبة بالعربية وبالإنجليزية لا مترجمة. تُحفظ في محفظة البطاقات، ولا تُفرض على شاشة النجاح. الصفوف المنسوجة تقول كم موسماً ترك هذا المخيم الكثيب نظيفاً.
- [ ] `crewH`: في الصباح تذهب الفرق حيث لم يصل ختم.
- [ ] `crewLede`: تجمع الجولة المواقع التي سُجّل الوصول إليها ولم تُختم، وبلاغات المخلفات التي تركها المخيِّمون. لكل بلاغ رمز مصوّر يقرؤه الفريق من الشاحنة.
- [ ] `bags`: أكياس نفايات
- [ ] `fire`: نار أو فحم
- [ ] `glass`: زجاج
- [ ] `broken`: أغراض مكسورة
- [ ] `tent`: خيمة وأعمدة
- [ ] `buried`: شيء مدفون
- [ ] `routeNow`: الجولة الآن
- [ ] `routeEmpty`: لا محطات الآن: خُتمت كل المواقع أو تفقّدتها الفرق، ولا بلاغات مفتوحة.
- [ ] `stop`: المحطة {n}
- [ ] `inNoStamp`: وصل {when}، دون ختم
- [ ] `pinned`: أُبلغ عنه {when}
- [ ] `openCrew`: افتح خريطة الفرق
- [ ] `measureH`: ما نقيسه.
- [ ] `measureLede`: الأرقام هنا فقط، في سجل واحد، ولا مكان لها في بقية الصفحة العامة. وهي مباشرة من قاعدة البيانات.
- [ ] `rateP`: من المواقع المستخدمة خُتمت نظيفة، أو وجدها فريق نظيفة، هذا الموسم. تسجيل الوصول يعطي العدد الحقيقي، فتكون النسبة صادقة.
- [ ] `unstampedP`: موقعاً سُجّل الوصول إليه قبل أكثر من ١٢ ساعة ولم يُختم. هذه جولة الصباح التالي.
- [ ] `medianP`: الوسيط من بلاغ المخلفات حتى إزالته على يد فريق.
- [ ] `noMedian`: لم يُزل أي بلاغ بعد.
- [ ] `min`: {n} دقيقة
- [ ] `emptyH`: تظهر الأرقام هنا كلما ختم المخيِّمون مواقعهم.
- [ ] `emptyP`: لم يُختم شيء بعد، فلا يوجد ما نعدّه. ومع وصول الأختام يعرض هذا السجل ثلاثة أرقام: نسبة المواقع المستخدمة التي خُتمت نظيفة، والمواقع التي سُجّل الوصول إليها ولم تُختم، ووسيط الوقت من بلاغ المخلفات حتى إزالته.
- [ ] `areasH`: المناطق هذا الموسم
- [ ] `areasP`: الصف المنسوج يعني أن المنطقة تجاوزت ٨٥٪ من المواقع المختومة نظيفة هذا الموسم. تُستخرج المنطقة من رمز الموقع، والأسماء مؤقتة حتى تتوفر خريطة مواقع المهرجان.
- [ ] `plotsOf`: {a} من {b} موقعاً
- [ ] `privacyH`: نراقب الكثيب، لا الناس.
- [ ] `privacyP`: المواقع وبلاغات المخلفات فقط: لا أسماء ولا وجوه ولا تتبّع للهواتف ولا حساب لختم الموقع. عندما يشارك الهاتف موقعه نحفظ مكان الموقع فقط، لا مساراً. سحب المهرجان على البطاقات المختومة يحتاج إلى راعٍ؛ وحتى ذلك الحين يبقى الختم على البطاقة وحده.
- [ ] `foot`: مريب نظيف، هاكاثون تطوير، المسار الأول: البيئة، الظفرة
- [ ] لكل موقع لوحة
- [ ] بلون الكثيب
- [ ] الذي تقف عليه.
- [ ] المغادرة مراسم صغيرة:
- [ ] ثلاثة تأكيدات
- [ ] وختم.

## Stamp, share card, areas, counts

- [ ] Stamp ring (src/components/v4/Stamp.tsx): غادر نظيفاً · تل مريب · ليوا ٢٠٢٦ · غادر نظيفاً ·  (v4)
- [ ] Stamp centre: نظيف  (v4)
- [ ] Share card kicker: ليوا ٢٠٢٦، تل مريب  (v4 used «·»)
- [ ] Share card line: خرجنا نظيفين، ١٦ ديسمبر  (v4 used «·»)
- [ ] Share card footer: تل مريب، ليوا  (v4)
- [ ] Areas (src/lib/areas.ts, working names): شمال مريب (v4) · مخيم التل · طريق المهرجان · تل مريب
- [ ] People counts (src/lib/fmt.ts): شخص واحد · شخصان · ٣–١٠ أشخاص · ١١+ شخصاً
- [ ] Language switch aria-label: التبديل إلى العربية
- [ ] Dates and times come from Intl (ar-AE, Arabic-Indic digits): «الأربعاء، ١٦ ديسمبر», «٣:٣٢ م», relative times like «منذ ٥ دقائق».


## Added for the final fixes (17 Dec 2026)

- [ ] `savedOffline`: حُفظ على هذا الهاتف. سيُرسَل عند توفّر الإشارة.
- [ ] `busy`: إرسال كثير من هذه الشبكة. حاول مجدداً بعد دقائق.
- [ ] `tooSoon`: الختم خلال عشر دقائق من الوصول يُحفظ، لكنه لا يُحتسب نظيفاً.
- [ ] `stampedEarly` (crew list): خُتم مبكراً جداً
- [ ] `crewSignInFirst`: ادخل برمز الفريق لترى الجولة والبلاغات والمواقع.
- [ ] `crewCodeHint` (changed): مطلوب لرؤية الجولة، وللإزالة وإعادة الفتح والحذف.
- [ ] `noGpsTypePlot`: تعذّر تحديد الموقع. اكتب بدلاً منه رمز الموقع من أقرب لوحة.
- [ ] `notInRegister` (plot signs): تُطبع الرموز المسجّلة فقط: {ranges}.
- [ ] Ledger zero states (src/lib/landing.ts): `none` لا يوجد · `unstampedNoneP` موقع سُجّل الوصول إليه قبل أكثر من {h} ساعة ولم يُختم. جولة الصباح التالي خالية. · `underMin` أقل من دقيقة · `plotsNone` ولا موقع من أصل {b}
- [ ] Ledger percentages now use «٪» in Arabic (were «%»).

## Added for the upgrades (17 Dec 2026, branch `upgrades`)

Pledge, crew checks, pins coming back, the problem line, the local norm.

- [ ] `pledge` (pledge row on the pass, beside the empty stamp outline): سأتركه كما وجدته.
- [ ] `pledgeHint` (caption under the pledge): يقع ختمك هنا عند المغادرة.
- [ ] `leftAsFound` (the row once stamped): تُرك كما وُجد.
- [ ] `crewMark` (quiet line on a pass a crew checked clean): تحقّق منه الفريق
- [ ] `pinsH` (My passes): بلاغاتك
- [ ] `pinOpen`: لدى الفريق، أُبلغ عنه {when}
- [ ] `pinCollected`: جمعه الفريق، شكراً  (brief asked for «جمعه الفريق · شكرًا»; written with the Arabic comma and «شكراً» to match the house rules: no middle dot in Arabic lines, tanween on the alif as elsewhere in the app)
- [ ] `pinGone`: لم يعد على قائمة الفرق
- [ ] `normLine` (Done screen): معظم المخيمات في {area} تركت مواقعها نظيفة هذا الأسبوع.
- [ ] `tracksGone` (Done screen with the dune map, headline): اختفت آثارك.
- [ ] `tracksLine` (under it): الموقع {plot} أخضر على خريطة الفرق، فلا حاجة لأن يأتي أحد للبحث فيه.
- [ ] `mapIn` / `mapOut` (label beside the plot on the Done map, after the plot code and «،»): سُجّل الوصول / تُرك كما وُجد
- [ ] `mapAria` (screen readers): خريطة الموقع {plot}: تُرك كما وُجد
- [ ] `mapCredit` (imagery credit on the Done map): الصور: Esri وMaxar وEarthstar Geographics
- [ ] Crew check: `crewCheck` تحقّق · `checkH` ماذا وجد الفريق في {plot}؟ · `bagsLabel` أكياس حملها الفريق · `fewerBags` أكياس أقل · `moreBags` أكياس أكثر · `checkedCleanBtn` وجدناه نظيفاً · `notCleanBtn` لم يكن نظيفاً · `checkedCleanWhen` وجده فريق نظيفاً {when} · `notCleanWhen` وجده فريق غير نظيف {when} · `clearCheck` تراجع عن التحقق · `cancel` إلغاء
- [ ] Bag counts (src/lib/fmt.ts `fmtBags`): دون أكياس · كيس واحد · كيسان · ٣–١٠ أكياس · ١١+ كيساً
- [ ] Landing `problem`: في الموسم الماضي زار مهرجان ليوا أكثر من ٧٠٠ ألف زائر، والكثيب واحد.
- [ ] Landing `problemAsk`: اترك موقعك كما وجدته.
- [ ] Landing `heroReal` (changed, time removed): ختم المخيِّم بطاقته عند لوحة الموقع، فأصبح الموقع أخضر على خريطة الفرق في تل مريب.
- [ ] Landing `latestTag` now takes a day in words: «آخر ختم، اليوم» / «أمس» / weekday / month (Intl).
- [ ] Landing `rateP` (changed): من المواقع المستخدمة تُركت نظيفة هذا الموسم، بختم المخيِّم أو بتحقّق فريق. تسجيل الوصول يعطي العدد الحقيقي، فتكون النسبة صادقة.
- [ ] Ledger split: `splitH` من يشهد بأنه نظيف · `splitStamped` ختمه المخيِّمون نظيفاً · `splitCrew` وجده فريق نظيفاً · `splitSpot` مواقع مختومة عاد فريق ليتحقق منها · `splitAgree` منها نظيفة كما خُتمت · `splitBags` أكياس حملتها الفرق
- [ ] `splitP`: تحقّق الفريق يتقدّم على ختم المخيِّم: الموقع المختوم الذي يجده فريق غير نظيف يُحتسب غير نظيف في النسبة أعلاه.

## Front page: the survey sheet (src/lib/landing.ts, 17 Dec 2026)

The old landing strings above (`problem`, `heroReal`, `rateP`, the ledger split and so on) left the front page with this rewrite.

- [ ] Hero lead (Kufam, top right): اترك موقعك في تل مرعب كما وجدته.
- [ ] Place in the strip: تل مرعب (the brand stays «مريب نظيف»: confirm both spellings, مرعب / مريب)
- [ ] Strip: `night` ليلة المهرجان {n} من {total} · `season` المهرجان من ١١ ديسمبر ٢٠٢٦ إلى ٢ يناير ٢٠٢٧ · `sunset` الغروب {t}
- [ ] `sheetAlt`: تل مرعب مرسوماً من بيانات ارتفاعه بخطوط كنتور مضاءة
- [ ] `crest` القمة، {m} م · `crestSub` فوق سطح البحر
- [ ] `caption`: تل مرعب مرسوماً من بيانات الارتفاع SRTM (بلاطات Terrarium): خط كل ٥ أمتار، يغمق حيث يدير المنحدر ظهره لضوء قادم من الشمال الغربي.
- [ ] Section: `tickN` {d} م شمالاً · `tickS` {d} م جنوباً · `tickCrest` القمة · `slipFace` وجه الانزلاق
- [ ] Section facts: المقطع / من الشمال إلى الجنوب عبر القمة · الانحدار / ١٣٧ م في ٨٨٠ م، الوجه الجنوبي · أشد ميل / (now: see Round 5 fixes) · المصدر / SRTM عبر Terrarium، خلايا ٣٠ م
- [ ] `sectionAria`: مقطع في تل مرعب من الشمال إلى الجنوب عبر القمة: القمة على ارتفاع ٢٢٤ م، والوجه الجنوبي ينحدر حتى ٨٧ م.
- [ ] Heading (Kufam): المسح
- [ ] `sweepLede`: لكل موقع تخييم في تل مرعب لوحة صفراء مرقّمة. حين يترك المخيّم موقعه كما وجده، يخضرّ مربعه هنا. وحين لا يفعل، تبدأ جولة الفرق الصباحية من عنده.
- [ ] Legend (superseded 17 Dec, see below): لم يُستخدم بعد · سُجّل الوصول، ولم يُترك كما وُجد بعد · تُرك كما وُجد
- [ ] `count`: {n} من {total} موقع تُركت كما وُجدت هذا الموسم. تمتلئ المربعات مع كل ختم، ولا شيء هنا مختلَق.
- [ ] `countNone` (zero said in words): لم يُترك بعدُ أي موقع من {total} كما وُجد هذا الموسم. تمتلئ المربعات مع كل ختم، ولا شيء هنا مختلَق.
- [ ] `registerAria`: سجل المواقع: {total} موقع في {areas} مناطق
- [ ] Entry: رمز الموقع · `open` افتح · doors وصلت / مغادر
- [ ] `found` (superseded 17 Dec, see below): لم يُستخدم بعد هذا الموسم · سُجّل الوصول، ولم يُترك كما وُجد بعد · تُرك كما وُجد هذا الموسم
- [ ] `notPrinted`: ليس رمز موقع مطبوعاً. الرموز من {ranges}.
- [ ] `note`: دون تسجيل. تبقى البطاقة في هاتفك، وإن غابت الشبكة ينتظر الختم ويُرسَل لاحقاً.
- [ ] Rules: أطفئ النار وغطِّ الرماد بالرمل. · خذ كل كيس إلى الحاوية أو معك. · لا تدفن شيئاً، فإبل الظفرة ترعى هنا بعد المهرجان.
- [ ] Nav and footer: أبلغ عن مخلفات · الفرق · لوحات المواقع · لوحات المواقع وبيانات الخريطة
- [ ] `foot`: المواقع والمخلفات فقط: لا أسماء ولا وجوه ولا تتبّع، هاكاثون تطوير، الظفرة

## Identity: the survey sheet (src/lib/i18n.tsx, src/app/plots, src/components/Brand.tsx, 17 Dec 2026)

Copy from `docs/ideas.md` (surveyor's voice). Have the same reviewer check these.

- [ ] Lockup: «مريب نظيف» beside MOREEB CLEAN (Kufam 800)
- [ ] `set` (small line above «تُرك كما وُجد» on the stamped pass and the Done screen): ثُبِّت.  — the surveyor's verb for a mark that has been placed; confirm it reads naturally to a camper, or suggest «تمّ التثبيت» / «خُتم».
- [ ] `setAria` (screen readers, the mark on the Done screen): علامة مريب مثبّتة على الموقع {plot}
- [ ] `walletEmpty`: لا مواقع مسجّلة على هذا الهاتف. · `walletEmptyHint`: امسح اللوحة عند موقعك لتفتح صفحته.
- [ ] `routeEmpty` (crew): لا محطات في الجولة. كل موقع مستخدم مسجّل نظيفاً، ولا بلاغات مفتوحة.
- [ ] `ledgerEmpty` (crew Plots tab): لا قراءات بعد. أول ختم في الموسم يفتح هذا السجل.
- [ ] `clearedBooked` (booked above a struck pin): أُزيلت {time}
- [ ] Plot sign front: `signPromise` اترك المكان كما وجدته. · `signScan` امسح عند وصولك ومغادرتك.
- [ ] Plot sign back: `signKey` مفتاح الخريطة · `signDrawn` مرسومة من قياسات تل مرعب: ارتفاعات SRTM، خلايا ٣٠ م.
- [ ] Map key labels: القمة · موقع · تُرك كما وُجد · مخيّم الآن · مخلفات للفريق · جولة الفريق · منسوب
- [ ] Print page: `printBack` اطبع مفتاح الخريطة على الظهر · `backTitle` ظهر كل لوحة · `backHint` يُطبع بعد كل لوحة، فتضعه الطباعة على الوجهين في ظهرها.

## Round 5 fixes (17 Dec 2026)

The front page no longer shows which plots are occupied (privacy): the register has two states plus the typed plot.

- [ ] Legend (src/lib/landing.ts): `keyNone` لم يُترك كما وُجد بعد · `keyOk` تُرك كما وُجد · `keyMe` الموقع الذي كتبته
- [ ] `found` (under the box when a code is typed): لم يُترك كما وُجد بعد هذا الموسم · تُرك كما وُجد هذا الموسم
- [ ] `count` / `countNone` second sentence: لا يخضرّ المربع إلا حين يترك المخيّم موقعه كما وجده، ولا شيء هنا مختلَق.
- [ ] `noPlot` (after Open on a code that is not on the register): لا يوجد موقع {code} في السجل. تحقّق من الرمز على لوحتك.
- [ ] Section fact `أشد ميل`: نحو ٤٢° في بياناتنا بخلايا ٣٠ م، ووجه الانزلاق نفسه أشد
- [ ] `repeatStamp` (src/lib/i18n.tsx, Done screen when the visit was already stamped): خُتمت هذه الزيارة من قبل الساعة {time}. الختم الأول هو الذي يُحتسب.
- [ ] Done screen after an early stamp now leads with `stampedEarly` (خُتم مبكراً جداً.) then the day and time, above `tooSoon`; confirm the line reads well as a sentence.
| brand (changed 18 Dec, owner decision) | تل مرعب نظيف | replaces مريب نظيف everywhere (مريب reads "suspicious"); place spelled تل مرعب throughout |

## Round 6 additions (18 Dec 2026, branch `r6`, AI-written, not yet read by a fluent reader)
- [ ] `why` (front page, first line under the top bar): استقبل مهرجان ليوا في دورته الماضية أكثر من ٧٠٠ ألف زائر. وعند فكّ المخيمات تبقى المخلفات في الرمال، فلا تجدها الفرق إلا لاحقاً بالبحث عنها.
- [ ] `tooSoonFix` (Done screen and My passes after an early stamp): لن تغادر الآن؟ اضغط «تراجع» في الأسفل، واختم من جديد عند مغادرتك فعلاً. عندها يمكن أن يُحتسب الختم.
- [ ] `busyStamp`: الشبكة مشغولة الآن. حُفظ الختم على هذا الهاتف وسيُرسَل تلقائياً خلال دقائق.
- [ ] `busyCheckin`: الشبكة مشغولة الآن. حُفظ تسجيل وصولك على هذا الهاتف وسيُرسَل تلقائياً خلال دقائق.
- [ ] `offlineCheckin`: لا توجد إشارة. حُفظ تسجيل وصولك على هذا الهاتف وسيُرسَل عند توفّر الإشارة.
- [ ] `sentCheckin`: أُرسل. تسجيل وصولك في السجل.

## r8 "Your camp" (19 Dec 2026)
New strings are in `src/lib/i18n-camp.ts` (`campAr`), written Arabic first by an AI (Claude), not yet read by a fluent reader. Most important to check: `marhaba`, `arriveWhat`, `qName`, `qPhone`, `qPhoneHint`, `leaveHi`, `lq1`–`lq3` and their yes buttons, `cardLeft` («ترك {name} الموقع {plot} كما وجده»), `cardSerial`, `friendLine`, `wallTitle`, `rewardLine`, `campDeleteSure`. The festival is named in words only: «خلال مهرجان ليوا في تل مرعب».
