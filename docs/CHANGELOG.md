# تاریخچه‌ی تغییرات تبارمند (`docs/CHANGELOG.md`)

تمام تغییرات فنی و بصری پروژه به‌صورت اسپرینت‌به‌اسپرینت در این فایل ثبت می‌شوند.

## [v0.1.0] - نسخه پایه (Baseline Storefront)
- **هسته فروشگاه (RTL SPA):** پیاده‌سازی کامل ساختار تک‌صفحه‌ای راست‌به‌چپ با ۳ نمای `#viewHome`, `#viewMap`, `#viewAuth` بدون وابستگی خارجی.
- **کاتالوگ و راهنمای خرما:** افزودن ۱۴ محصول در ۳ دسته (خرمای خوراکی، فرآورده‌ها، جعبه هدیه) با جست‌وجو، مرتب‌سازی و کنترل موجودی، به‌همراه راهنمای ۱۰ نوع خرما با تقویم برداشت.
- **موتور گرافیک و لوگو:** طراحی سیستم تصویرسازی برداری رویه‌ای (`js/art.js`)، خوشه نخل انیمیشنی Hero و لوگوی ماسک‌شده با تغییر رنگ پویا (`css/logo.css`).
- **موتور شباهت و سبد خرید:** پیاده‌سازی الگوریتم Z-score و شباهت کسینوسی (`js/similarity.js`)، ماتریس حرارتی شباهت، پنل پیشنهاد هوشمند (`#rec`) و سبد خرید کشویی متصل به `localStorage`.
- **تم و دسترس‌پذیری:** پشتیبانی از حالت روز و شب بدون پرش اولیه، اعتبارسنجی فرم‌های نمایشی ورود/ثبت نام و رعایت استاندارد `prefers-reduced-motion`.

## [v0.2.0] - انتشار نهایی سیستم طراحی شیشه‌ای (Liquid Glass Glow-Up - COMPLETED)
- **Sprint 01 (Docs Foundation - COMPLETED):** ایجاد مستندات مرجع معماری (`AI-CONTEXT.md`, `docs/ARCHITECTURE.md`, `docs/CHANGELOG.md`) بدون تغییر در کدهای اجرایی.
- **Sprint 02 (Tokens & Liquid Glass Header - COMPLETED):** پیاده‌سازی سیستم توکن‌های دوحالته Liquid Glass (`--lg-*`) با پیش‌فرض حالت شب (`#120B07`, `#A86414`, `#F2C97D`) و فال‌بک `@supports` در `css/base.css`؛ ارتقای سربرگ چسبان شیشه‌ای با اهداف لمسی ۴۴ پیکسلی در `css/header.css` و افزودن دکمه دسترس‌پذیر توقف حرکت‌ها (`#motionBtn` / `html.motion-paused`).
- **Sprint 03 (Aurora Hero & Liquid Glass Products - COMPLETED):** پیاده‌سازی استایل Shayanode Liquid Glass در بخش آغازین (لایه‌های نوری `.lg-aurora` با انیمیشن آرام `@keyframes lg-drift` و نوار اعتماد شیشه‌ای `.strip`) و بخش محصولات (تایپوگرافی واترمارک بزرگ `.lg-watermark`، نور پس‌زمینه `.lg-product-light`، شبکه واکنش‌گرای ۳/۲/۱ و کارت‌های شیشه‌ای `.card` با شعاع ۲۸ پیکسل در هر دو تم شب و روز).
- **Sprint 04 (SVG Lighting, 5-Axis Radar Chart & Glass Types/Map - COMPLETED):** ارتقای گرادیان‌ها و سایه‌روشن‌های برداری در `<defs>` و `js/art.js`؛ پیاده‌سازی تابع خالص `radarSvg` برای رسم نمودار راداری ۵ محوره تعاملی در `#mxInfo`؛ و اعمال استایل Liquid Glass به کارت‌های انواع خرما (`css/types.css` به‌همراه واترمارک `انواع خرما`) و صفحه نقشه‌ی شباهت (`css/similarity.css`).
- **Sprint 05 (Final Glass Modules & QA - COMPLETED):** ارتقای کشوی سبد خرید (`css/cart.css`)، پنل پیشنهاد (`css/recommendation.css`)، صفحه ورود و ثبت نام (`css/auth.css`) و پابرگ (`css/footer.css`) به استایل Liquid Glass؛ رفع باگ رنگ `<select>` در حالت شب ویندوز؛ یکپارچه‌سازی نهایی `radarSvg` و تابع ایمن‌سازی `esc` در `js/app.js`؛ و تکمیل ممیزی دسترس‌پذیری (اهداف لمسی ۴۴ پیکسلی) و امنیت DOM.

## [v0.2.1] - برداشت تعاملی خوشه نخل و هدیه نخلستان (Interactive Harvest & Coupon - COMPLETED)
- **Sprint 06 (Interactive Date Harvest & Coupon HUD - COMPLETED):** قابلیت چیدن تعاملی هر ۲۹ دانه خرما از خوشه نخل Hero (`#bunch`) با معماری ۳ لایه SVG (`.date-slot > .pick-date > use`)، فیزیک سقوط گرانشی (`@keyframes date-fall`) و تکانه‌ی رشته نخل (`@keyframes strand-kick`)؛ افزودن نوار پیشرفت شیشه‌ای `#harvestHud` و کارت جایزه کد تخفیف نمایشی `NAKHL20` (۲۰٪ تخفیف برداشت نخلستان) با دکمه‌های «کپی کد» و «چیدن دوباره» و پشتیبانی کامل از `html.motion-paused` و `prefers-reduced-motion`.
