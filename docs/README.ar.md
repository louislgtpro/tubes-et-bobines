<div align="center">

<p><a href="../README.md">English</a> · <a href="README.fr.md">Français</a> · <a href="README.es.md">Español</a> · <a href="README.de.md">Deutsch</a> · <a href="README.it.md">Italiano</a> · <a href="README.pt-BR.md">Português (Brasil)</a> · <a href="README.id.md">Bahasa Indonesia</a> · <a href="README.ru.md">Русский</a> · <b>العربية</b> · <a href="README.hi.md">हिन्दी</a> · <a href="README.zh-Hans.md">简体中文</a> · <a href="README.zh-Hant.md">繁體中文</a></p>

<img src="logo.svg" alt="" width="180">

# Tubes & Bobines

**مسابقة الموسيقى والأفلام والمسلسلات لسهراتكم في المنزل.**<br>
كمبيوتر واحد يشغّل المقاطع، والجميع يجيبون من هواتفهم.

[![الإصدار](https://img.shields.io/github/v/release/louislgtpro/tubes-et-bobines?color=ff6f59)](https://github.com/louislgtpro/tubes-et-bobines/releases/latest)
[![الاختبارات](https://img.shields.io/github/actions/workflow/status/louislgtpro/tubes-et-bobines/tests.yml?branch=main&label=tests)](https://github.com/louislgtpro/tubes-et-bobines/actions/workflows/tests.yml)
[![الرخصة: MIT](https://img.shields.io/badge/license-MIT-2a9d8f)](../LICENSE)
![macOS, Linux, Windows](https://img.shields.io/badge/macOS%20%C2%B7%20Linux%20%C2%B7%20Windows-555)

[التثبيت](#install) · [طريقة اللعب](#how-to-play) · [الضبط](#configuration) · [حل المشكلات](#troubleshooting) · [التطوير](#development) · [الإشعارات القانونية](#legal)

<img src="round.png" alt="الشاشة الرئيسية أثناء إحدى الجولات: شريط كاسيت يدور، وقد أجاب فريق واحد من ثلاثة" width="840">

</div>

> [!IMPORTANT]
> **للاستخدام الخاص فقط.** العبوا في المنزل، مجانًا، مع العائلة والأصدقاء. لا للعب أمام الجمهور، ولا في منشأة، ولا في فعالية، ولا في بث عبر الإنترنت، ولا بغرض الربح.
>
> **قد تُغلق Deezer واجهتها البرمجية العامة (API)** في يناير 2027. وعندها ستتوقف الأغاني وموسيقى الأفلام عن العمل. تفاصيل الأمرين في قسم [الإشعارات القانونية](#legal).

<a id="features"></a>

## المزايا

- **9,867 عنوانًا**: 6,221 أغنية في 16 نوعًا منذ 1960، و1,360 مقطوعة من موسيقى الأفلام والمسلسلات، و1,543 صورة من الأفلام، و743 مقطع فيديو. نحو ربع الأغاني فرنسية.
- **لا حاجة إلى تثبيت أي شيء على الهواتف**، ولا إلى حساب: يكفي أن يمسح اللاعبون رمز QR.
- **الفرق أو كل لاعب بمفرده**، حتى 6 فرق أو 12 لاعبًا.
- **إجابات مكتوبة**، مع التغاضي عن الأخطاء الإملائية، أو **اختيار من متعدد**.
- **خمسة مستويات صعوبة**، من «سهل» إلى «محبوس في غرفة مع الموسيقى ليل نهار منذ الولادة».
- **القواعد قواعدكم**: السنوات، والأنواع، وعدد الجولات، ومدة المقاطع ومدة الإجابة.
- **اثنتا عشرة لغة**: English, Français, Español, Deutsch, Italiano, Português (Brasil), Bahasa Indonesia, Русский, العربية, हिन्दी, 简体中文, 繁體中文. يتبع كل جهاز لغته. وتظهر الأفلام والمسلسلات بعنوانها الإنجليزي، أو بعنوانها الأصلي باللغة التي أُنتجت بها: فالفيلم الفرنسي يحتفظ بعنوانه الفرنسي على جهاز مضبوط على الفرنسية.
- **اللاعبون عبر 4G / 5G** يمكنهم الانضمام من خلال عنوان مؤقت يمكن حمايته بكلمة مرور.
- **التحكم من جهاز لوحي**، والألعاب السابقة، واقتراح التحديث عند التشغيل.

<div dir="rtl">

| الإعداد | الانضمام |
| --- | --- |
| <img src="setup.png" alt="شاشة الإعداد: الفرق والأنواع والسنوات ومستوى الصعوبة"> | <img src="qr-codes.png" alt="رمز QR لكل فريق"> |
| **الهواتف** | **منصة التتويج** |
| <img src="phones.png" alt="الإجابات المكتوبة على اليسار، والاختيار من متعدد على اليمين"> | <img src="podium.png" alt="منصة التتويج النهائية"> |

</div>

<a id="install"></a>

## التثبيت

تحتاجون إلى كمبيوتر، واتصال بالإنترنت، وشبكة Wi-Fi مشتركة مع الهواتف.

**على macOS وLinux**

```bash
curl -fsSL https://raw.githubusercontent.com/louislgtpro/tubes-et-bobines/main/install.sh | sh
```

**على Windows 10 و11**، عبر PowerShell

```powershell
irm https://raw.githubusercontent.com/louislgtpro/tubes-et-bobines/main/install.ps1 | iex
```

يعرض السكربت ما سيقوم به وينتظر موافقتكم. وهو يثبّت:

<div dir="rtl">

| | macOS, Linux | Windows |
| --- | --- | --- |
| اللعبة | &lrm;`~/.tubes-et-bobines` | &lrm;`%LOCALAPPDATA%\tubes-et-bobines` |
| الأمر `tubes` | &lrm;`~/.local/bin` | &lrm;`%LOCALAPPDATA%\tubes-et-bobines\bin` |
| برنامج [Bun](https://bun.sh)، إن لم يكن موجودًا: وهو الذي يشغّل اللعبة | &lrm;`~/.bun` | &lrm;`%USERPROFILE%\.bun` |

</div>

يمكنكم قراءة السكربتين أولًا: [install.sh](../install.sh)، [install.ps1](../install.ps1).

<a id="optional-programs"></a>

### برامج اختيارية

تعمل اللعبة بدونها. ثبّتوها ثم أعيدوا تشغيل اللعبة.

<div dir="rtl">

| | مقاطع فيديو الأفلام والمسلسلات | اللاعبون عبر 4G / 5G |
| --- | --- | --- |
| البرنامج | [FFmpeg](https://ffmpeg.org/download.html) | [cloudflared](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/downloads/) |
| على macOS، باستخدام [Homebrew](https://brew.sh) | `brew install ffmpeg` | `brew install cloudflared` |
| Windows | `winget install Gyan.FFmpeg` | `winget install Cloudflare.cloudflared` |
| Debian, Ubuntu | `sudo apt install ffmpeg` | انظروا الرابط |

</div>

<a id="how-to-play"></a>

## طريقة اللعب

```bash
tubes
```

1. تُفتح الشاشة الرئيسية في المتصفح. اعرضوها على التلفزيون إن أمكن: فالصوت يصدر منه.
2. اختاروا الفرق والأنواع ومستوى الصعوبة، ثم اضغطوا **إنشاء اللعبة**.
3. يمسح كل فريق رمز QR الخاص به. وإذا سأل الكمبيوتر عن قبول الاتصالات الواردة، فوافقوا: فبذلك تتمكن الهواتف من الدخول.
4. اضغطوا **بدء**، ثم استمعوا وأجيبوا. لكل من الفنان والعنوان والسنة نقطة واحدة. تعادل على المركز الأول؟ اضغطوا **جولة فاصلة** على منصة التتويج: لا يجيب إلا المتعادلون من لاعبين أو فرق، بمحاولة واحدة في كل جولة، والفوز لأول من يرسل العنوان الصحيح.

أبقوا نافذة الطرفية مفتوحة أثناء اللعب: إغلاقها يوقف اللعبة.

<div dir="rtl">

| الأمر | |
| --- | --- |
| `tubes` | بدء اللعبة وفتح الشاشة الرئيسية |
| `tubes update` | تنزيل أحدث إصدار |
| `tubes version` | عرض الإصدار |
| `tubes help` | عرض قائمة الأوامر |

</div>

<a id="update"></a>

## التحديث

عند صدور إصدار جديد، تُخبركم اللعبة بذلك عند تشغيلها: اكتبوا <kbd>U</kbd> ثم اضغطوا <kbd>Enter</kbd> لتثبيته، أو اضغطوا <kbd>Enter</kbd> فقط للعب. تبقى ألعابكم السابقة محفوظة. وإذا فشل التنزيل، يبقى إصداركم الحالي كما هو.

<a id="uninstall"></a>

## إلغاء التثبيت

احذفوا مجلد اللعبة والأمر `tubes`. ويحتوي المجلد أيضًا على ألعابكم السابقة (`history.json`).

```bash
rm -r ~/.tubes-et-bobines ~/.local/bin/tubes
```

على Windows، عبر PowerShell:

```powershell
Remove-Item -Recurse "$env:LOCALAPPDATA\tubes-et-bobines"
```

<a id="configuration"></a>

## الضبط

معظم الإعدادات في الشاشة الرئيسية، عبر أيقونة الترس: اللغة، والوصول عبر 4G / 5G، ورمز QR لشبكة Wi-Fi، والتحكم من جهاز آخر.

وتغطي بضعة متغيرات بيئة بقية الإعدادات:

<div dir="rtl">

| المتغير | القيمة الافتراضية | |
| --- | --- | --- |
| `PORT` | `80`، ثم من `8080` إلى `8082` | منفذ اللعبة |
| `HOST` | كل الشبكات | العنوان الذي تستمع عليه اللعبة. القيمة `127.0.0.1` تمنع الهواتف من الدخول. |
| `HISTORY` | `history.json`، في مجلد اللعبة | ملف الألعاب السابقة |
| `NO_COLOR` | | بلا ألوان في الطرفية |

</div>

```bash
PORT=3000 tubes
```

> [!NOTE]
> يفتح الوصول عبر 4G / 5G عنوانًا مؤقتًا على الإنترنت من خلال Cloudflare، ويُغلق مع إغلاق اللعبة. عيّنوا كلمة مرور: فبدونها يستطيع كل من لديه العنوان الانضمام.

<a id="troubleshooting"></a>

## حل المشكلات

<details>
<summary dir="rtl"><b>الهاتف لا يستطيع فتح الصفحة</b></summary>

تأكدوا من أنه متصل بشبكة Wi-Fi نفسها التي يستخدمها الكمبيوتر، وليس بشبكة «ضيوف»، فهي غالبًا تعزل الأجهزة بعضها عن بعض. وقد يمنع VPN على الهاتف أو على الكمبيوتر الاتصال أيضًا. وإذا لم يعمل العنوان المنتهي بـ &lrm;`.local`، فاستخدموا العنوان الرقمي الظاهر أسفله.
</details>

<details>
<summary dir="rtl"><b>العنوان ينتهي بـ &lrm;<code>:8080</code></b></summary>

المنفذ المعتاد مشغول أو محجوز. كل شيء يعمل بالطريقة نفسها، ورموز QR تأخذ ذلك في الحسبان.
</details>

<details>
<summary dir="rtl"><b>أحد المقاطع لا يُحمَّل</b></summary>

اضغطوا **محاولة أخرى**. تأتي المقاطع من الإنترنت أثناء اللعب، فتحققوا من الاتصال. أما **تخطي هذه الجولة** فينتقل إلى ما بعدها.

وإذا تعطلت Deezer نفسها، فإن **اللعب بدون Deezer** يضع صور الأفلام ومقاطع الفيديو مكان الأغاني وموسيقى الأفلام، ما دام نوع **أفلام ومسلسلات** ضمن اللعبة. انظروا أيضًا [الملاحظة بشأن Deezer](#legal).
</details>

<details>
<summary dir="rtl"><b>لا توجد مقاطع فيديو</b></summary>

برنامج FFmpeg غير موجود: انظروا [برامج اختيارية](#optional-programs).
</details>

<details>
<summary><b><code>tubes</code>: command not found</b></summary>

افتحوا نافذة طرفية جديدة. وإذا لم يكفِ ذلك، أضيفوا &lrm;`~/.local/bin` إلى `PATH`.
</details>

<a id="development"></a>

## التطوير

```bash
git clone https://github.com/louislgtpro/tubes-et-bobines.git
cd tubes-et-bobines
bun tubes.js
```

لا اعتماديات، ولا حاجة إلى أي بناء. الأمر `bun test` يشغّل ألعابًا حقيقية في نحو دقيقة، ويحتاج إلى الإنترنت.

<div dir="rtl">

| | |
| --- | --- |
| `tubes.js` | الأمر `tubes`: التشغيل والتحديثات |
| `src/`&lrm; | الخادم (الألعاب والمقاطع والهواتف) والقواعد (سحب العناوين، وتصحيح الإجابات، والاختيار من متعدد) |
| `public/`&lrm; | صفحات الشاشة الرئيسية والهواتف |
| `lang/`&lrm; | ملف واحد لكل لغة |
| `data/`&lrm; | الفهرس، بعنوان واحد في كل سطر: الأغاني، وموسيقى الأفلام، وصور الأفلام، ومقاطع الفيديو |
| `data/titles.json` | عناوين الأفلام والمسلسلات: بالإنجليزية، وباللغة الأصلية، والأسماء الأخرى المقبولة في الإجابات |
| `tests/`&lrm; | `bun test` |
| `catalogue/`&lrm; | سكربتات Python التي أنشأت الفهرس وقوائمها المكتوبة يدويًا (`lists/`&lrm;)، وليست لازمة للعب |

</div>

<a id="contributing"></a>

### المساهمة

- **سنة خاطئة، أو عنوان في نوع غير صحيح، أو إجابة صحيحة رُفضت؟** [افتحوا بلاغًا (issue)](https://github.com/louislgtpro/tubes-et-bobines/issues).
- **ترجمة ركيكة؟** عدّلوا الملف في `lang/`&lrm;، أو ملف README بلغتكم في `docs/`&lrm;. لم يراجع متحدثون أصليون الترجمات بعد، لذا فالتصحيحات مرحب بها جدًا.
- **لغة جديدة؟** انسخوا `lang/en.json`، وترجموه، وأضيفوا اللغة إلى `public/i18n.js`، وترجموا ملف README هذا وضعوه في `docs/`&lrm;، ثم شغّلوا `bun test tests/lang.test.js`.
- **ملاحظات أخرى؟** اكتبوا إلى llegoutpro@gmail.com&lrm;.

التغييرات في كل إصدار مدرجة في [CHANGELOG.md](../CHANGELOG.md).

<a id="legal"></a>

## الإشعارات القانونية

هذه ترجمة: في حال وجود أي شك، تسود [النسخة الإنجليزية](../README.md#legal).

**الشفرة المصدرية** منشورة بموجب [رخصة MIT](../LICENSE). ولا تشمل هذه الرخصة أي موسيقى أو فيلم أو مسلسل أو صورة أو علامة تجارية.

**المصنفات.** لا يحتوي هذا المستودع على أي صوت أو فيديو أو صورة من الأفلام. أثناء اللعب، يطلب الكمبيوتر المقتطفات من Deezer وApple والصور من TMDB. وهي ملك لأصحاب حقوقها. وليس للمشروع أي اتفاق مع هذه الخدمات، ولا يمنح أي حقوق في محتواها.

**للاستخدام الخاص فقط.** بما تحمّله اللعبة من موسيقى ومقاطع وصور، لا يجوز لعبها إلا في إطار خاص: في المنزل، مجانًا، بين أفراد العائلة والأصدقاء. ويُحظر أي استخدام أمام الجمهور، أو في منشأة، أو في فعالية، أو في بث عبر الإنترنت، أو بغرض الربح، دون إذن مسبق من أصحاب الحقوق. وتسري شروط Deezer وApple وTMDB على المستخدم حتى في الإطار الخاص، وتقع على عاتقه مسؤولية الالتزام بها.

> [!IMPORTANT]
> في ديسمبر 2026، [كتبت Deezer في أحد ردودها في منتداها](https://web.archive.org/web/20261221073927/https://en.deezercommunity.com/features-feedback-44/permission-to-use-deezer-30-second-previews-in-a-music-quiz-game-app-not-video-83699) أنها ستنهي في يناير 2027 الوصول دون مصادقة إلى واجهتها البرمجية العامة (API). ثم أُعيدت صياغة ذلك الرد، وصار ينص على أن [Deezer تراجع الجدول الزمني](https://en.deezercommunity.com/features-feedback-44/permission-to-use-deezer-30-second-previews-in-a-music-quiz-game-app-not-video-83699). ولم يتأكد الإغلاق ولا موعده. وتأتي الأغاني وموسيقى الأفلام، أي نحو ثلاثة أرباع الفهرس، من هناك، وقد تتوقف عن العمل دون إشعار. أما صور الأفلام ومقاطع الفيديو فلا تعتمد عليها. وإذا أغلقت Deezer هذا الوصول، فسيُبحث عن مصدر آخر للموسيقى.

**الخصوصية.** تبقى الأسماء الأولى والإجابات والنقاط على كمبيوتركم. أثناء اللعب، تتلقى Deezer وApple وTMDB طلبات، وبالتالي يصلها عنوان IP الخاص بكم. وعند التشغيل، تستعلم اللعبة من GitHub عن وجود إصدار جديد. وإذا فعّلتم الوصول عبر 4G / 5G، تمر عبر Cloudflare حركة بيانات اللاعبين الذين يستخدمونه.

**المصادر**

- صور الأفلام: <a href="https://www.themoviedb.org"><img src="../public/tmdb.svg" alt="TMDB" height="12"></a>. <span lang="en" dir="ltr">This application uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB.</span>
- مقتطفات الأغاني وأغلفة الألبومات: [Deezer](https://www.deezer.com). مقتطفات الأفلام والمسلسلات: <span lang="en" dir="ltr">Provided courtesy of iTunes.</span>
- العناوين والتواريخ وأسماء المشاركين: [Wikidata](https://www.wikidata.org) و[MusicBrainz](https://musicbrainz.org)، ضمن الملك العام (CC0). عناوين العرض في إسبانيا والبرازيل: Wikipedia [الإسبانية](https://es.wikipedia.org) و[البرتغالية](https://pt.wikipedia.org) ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)).
- الخط: [Jost](https://indestructibletype.com/Jost.html)، [SIL Open Font License](../public/jost-OFL.txt).

مشروع Tubes & Bobines مشروع مستقل، غير تابع لأي من الشركات المذكورة. وتجدون الإشعارات الكاملة داخل اللعبة، في أسفل يمين الشاشة الرئيسية.
