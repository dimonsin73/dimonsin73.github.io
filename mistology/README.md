# Міфічная Беларусь — статычная версія

Гэта самастойная статычная копія сайта «Міфічная Беларусь»: чысты HTML + CSS +
JavaScript без React і зборшчыкаў. Увесь кантэнт захоўваецца ў JSON, таму яго
можна рэдагаваць без ведання кода.

## Хуткі старт

Самы просты спосаб паглядзець сайт — адкрыць `index.html` у браўзеры. Усё
працуе і праз `file://`, паколькі няма запытаў да сервера.

Для распрацоўкі зручней запускаць лакальны сервер (каб кэш і адносныя шляхі
паводзілі сябе як на хосцінгу):

```bash
python3 -m http.server 8080
# адкрыйце http://localhost:8080
```

## Што дзе ляжыць

```
.
├── index.html            гатовыя старонкі (вынік зборкі)
├── pantheon.html
├── bestiary.html
├── rituals.html
├── spells.html
├── artifacts.html
│
├── data/                 КАНТЭНТ — рэдагуйце тут
│   ├── site.json         назва, навігацыя, галоўная старонка
│   ├── pantheon.json     багі і падпісы мадалак
│   ├── bestiary.json     духі і пачвары
│   ├── rituals.json      абрады, кола сезонаў
│   ├── spells.json       замовы
│   └── artifacts.json    арнамент, строі, сакральныя артэфакты
│
├── images/
│   ├── backgrounds/      фоны старонак (bg-*.webp)
│   ├── gods/             партрэты багоў (*.webp)
│   └── bestiary/         істоты бестыярыя (best-*.webp)
│                          для актыўных карцінак — тры копіі:
│                          -sm / -md / -lg .webp (гл. ніжэй)
├── fonts/                Cinzel і Crimson Text (.woff2 + .woff)
│
├── pug/                  шаблоны старонак
│   ├── layout.pug        агульны каркас (head, шапка, падвал, скрыпты)
│   ├── partials/         header, footer, mixins
│   └── *.pug             асобныя старонкі
│
├── sass/                 зыходныя стылі (BEM-класы, без Tailwind)
│   ├── main.scss         пункт уваходу (парадак @import)
│   ├── _tokens.scss      палітра і радыусы (галоўны файл для тэмы)
│   ├── _fonts.scss       @font-face
│   ├── _base.scss        база, скролбар, станы старонкі
│   ├── _layout.scss      кантэйнер і сетка старонак
│   ├── _components.scss  кнопкі, раздзяляльнікі, фільтры, акордэоны
│   ├── _header.scss      шапка і мабільнае меню
│   ├── _footer.scss      падвал
│   ├── _home.scss        галоўная старонка
│   ├── _pantheon.scss    пантэон багоў
│   ├── _bestiary.scss    бестыярый
│   ├── _rituals.scss     кола сезонаў і панэль абраду
│   ├── _spells.scss      замовы
│   ├── _artifacts.scss   арнамент і строі
│   └── _modal.scss       мадалкі багоў і бестыярыя
│
├── css/
│   └── main.css          вынік кампіляцыі SASS (генеруецца)
│
├── js/
│   ├── data.js           згенераваныя дадзеныя для мадалак (не рэдагуйце)
│   ├── app.js            шапка, мабільнае меню, з’яўленне блокаў
│   ├── filters.js        фільтры пантэона / бестыярыя / замоў
│   ├── modals.js         мадалкі багоў і бестыярыя
│   ├── rituals.js        кола сезонаў і панэль абраду
│   ├── spells.js         акордэоны замоў
│   ├── artifacts.js      арнамент і акордэоны строяў
│   └── home.js           уголлі ў галоўным экране
│
├── build.py              зборка: Pug + JSON → HTML, SASS → CSS
├── scripts/
│   └── convert_images.py JPG/PNG → WebP + тры адаптыўныя копіі
├── requirements.txt      залежнасці для зборкі
└── package.json          неабавязковыя npm-каманды-абгорткі
```

## Як рэдагаваць кантэнт

Усе тэксты ляжаць у `data/*.json`. Пасля змен трэба перасабраць сайт
(гл. ніжэй) — або рэдагаваць адразу гатовыя `.html`, калі зборка не патрэбна.

Агульныя правілы:

- **Кадзіроўка** — UTF-8. Беларускія літары можна пісаць звычайна.
- **`id`** элементаў павінны быць унікальнымі ў межах файла: па іх працуюць
  фільтры, мадалкі і спасылкі.
- **Шляхі да малюнкаў** — адносныя, ад кораня сайта, напрыклад
  `images/gods/piarun.webp`. Фармат толькі WebP.
- **Фармат тэксту** — звычайны тэкст; HTML унутры радкоў не інтэрпрэтуецца.
- Пасля дадання новага элемента пераканайцеся, што ён трапіў у патрэбную
  групу/катэгорыю і што для яго ёсць малюнак.

### site.json

- `brand`, `tagline`, `copyright` — лагатып і подпісы ў шапцы/падвале.
  Дэкаратыўныя руны (`᚛`, `᚜`) задаюцца ў Pug, не ў JSON.
- `nav` — пункты меню: `id`, `href`, `label`. `id` павінен супадаць з `active`
  старонкі ў `build.py` (каб падсвятляўся актыўны пункт).
- `home` — галоўная: загаловак, апісанне, кнопкі, блок «Пра рэсурс» і карткі
  раздзелаў.

### pantheon.json

- `items` — плоскі спіс багоў без фільтраў і падзелу на групы.
- У бога: `id`, `name`, `glowColor`, `domain`, `domainShort`, `description`,
  `attributes` (масіў), `symbol`, `animal`, `sacredPlant`, `image`.
- `modallabels` — падпісы ў мадалцы.

### bestiary.json

- `items`: `id`, `name`, `danger` (падпіс), `dangerColor`
  (`emerald` / `amber` / `red`), `habitat`, `habitatLabel`, `category`
  (`forest` / `water` / `home` / `field`), `appearance`, `description`,
  `traits` (масіў), `howToAvert`, `image`.
- `filters` — кнопкі фільтра; `id` павінны супадаць з `category`.
- `legend` — легенда небяспекі.

### rituals.json

- `items`: `id`, `name`, `month`, `season` (`winter` / `spring` / `summer` /
  `autumn`), `seasonLabel`, `icon`, `color`, `description`, `actions` (масіў),
  `sacred`.
- `wheel.nodes` — размяшчэнне кнопак на коле: `id` абраду, `x`/`y` у працэнтах.
- `wheel.seasonLabels`, `wheel.center` — падпісы сезонаў і цэнтральны сімвал.

### spells.json

- `items`: `id`, `title`, `category` (`health` / `harvest` / `protection` /
  `love`), `categoryLabel`, `color` (`blue` / `green` / `orange` / `pink`),
  `origin`, `purpose`, `text`, `instructions`, `warning`.
- `filters` — кнопкі фільтра; `id` павінны супадаць з `category`.
- `disclaimer`, `labels` — тэкст папярэджання і падпісы блокаў.

### artifacts.json

- `ornament.symbols`: `id`, `symbol`, `name`, `meaning`, `x`/`y` у працэнтах.
- `costumes`: `icon`, `name`, `region`, `description`, `details` (масіў).
- `sacral`: `icon`, `era`, `name`, `description`, `found`.
- `background` — фон для панэлі арнаменту.

## Зборка

Патрэбны Python 3.8+ і тры бібліятэкі. Рэкамендуецца віртуальнае асяроддзе:

```bash
python3 -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt

python3 build.py
```

Што робіць `build.py`:

1. Рэндэрыць `pug/*.pug` з данымі `data/*.json` → шэсць `.html` у корані.
2. Кампілюе `sass/main.scss` → `css/main.css`.
3. Генеруе `js/data.js` (дадзеныя для мадалак і інтэрактыву).
4. Рыхуе `images/og-image.webp` (1200×630) для соцсетак.
5. Піша `robots.txt` і `sitemap.xml`.

`css/main.css` цалкам генеруецца з `sass/` — не рэдагуйце яго ўручную.

### Адаптыўныя малюнкі

Усе выявы ляжаць у WebP. Для карцінак, якія выкарыстоўвае сайт (шляхі з
`data/*.json` і фон галоўнай), `scripts/convert_images.py` рыхтуе тры копіі:

- `<name>-sm.webp` — да 480 px, quality 50 (тэлефон);
- `<name>-md.webp` — да 900 px, quality 68 (планшэт);
- `<name>-lg.webp` — да 1600 px, quality 82 (дэсктоп).

Перастварыць копіі пасля дадання/замены выявы:

```bash
/tmp/opencode/venv/bin/python scripts/convert_images.py
```

У разметцы карткі выкарыстоўваюць `<picture>` з `media`-запытамі
(`>= 1024px` → `-lg`, `>= 640px` → `-md`, інакш `-sm`); мадалкі — тую ж
схему ў `js/modals.js`. Фоны (`home-hero__bg`, `page-hero__bg`,
`ornament__backdrop`) атрымліваюць інлайн-пераменныя `--bg-sm`, `--bg-md`,
`--bg-lg`, а міксін `responsive-background` у `sass/_base.scss` пераключае
іх па тых жа брэйкпойнтах. Павінна быць тры копіі для кожнай карцінкі, што
згадваецца ў даных; інакш браўзер возьме бліжэйшую наяўную.

Пуці ў гэтых пераменных пачынаюцца з `../images/...`: `url()` у CSS-пераменнай
разрашаецца адносна `css/main.css`, а не HTML. Дзякуючы гэтаму фоны працуюць
і ў корані дамена, і на падпуці (напрыклад, GitHub Pages `/mistology/`).
Не замяняйце іх на `/images/...` — на падпуце такі шлях вядзе на іншы сайт.

Стылі пабудаваныя на BEM-класах (`block__element--modifier`), утылітарных
класаў Tailwind няма. Станы інтэрактыву трымаюцца на атрыбутах, а не на
наборах класаў: `data-scrolled`, `data-menu-open`, `data-open`, `data-active`,
`aria-pressed`, `body[data-modal-open="true"]`.

### Тэхнічнае SEO

Адрас сайта для `canonical`, `og:url`, `robots.txt` і `sitemap.xml` зададзены
у `build.py` канстантай `SITE_URL` (па змаўчанні
`https://dimonsin73.github.io/mistology`). Пры пераносе на іншы дамен ці
падпуць перадайце яго праз асяроддзе:

```bash
SITE_URL=https://example.com/project python3 build.py
```

У `<head>` кожнай старонкі ёсць `canonical`, `hreflang`, `og:*`, Twitter Card
і JSON-LD (`WebSite` + `WebPage`). Абложка для соцсетак — `images/og-image.webp`
(1200×630, генеруецца з фона галоўнай); фавикон — `favicon.svg`.

Пры змене адраса сайта або даданні старонкі перасоберце праект і заліце
новыя `sitemap.xml` і `robots.txt` разам з HTML.

## Як змяніць тэму

Адкрыйце `sass/_tokens.scss`: там усе колеры ў фармаце OKLCH і радыус.
Змяніце значэнні `--background`, `--foreground`, `--primary`, `--border` і
перасабярыце CSS — увесь сайт перафарбуецца. Асобныя акцэнты (колеры багоў і
сезонаў) задаюцца ў `data/*.json`.

## Публікацыя

На хосцінг трэба заліць толькі тое, што патрэбна браўзеру:

```
*.html
css/
js/
images/
fonts/
favicon.svg
robots.txt
sitemap.xml
```

`pug/`, `sass/`, `data/`, `build.py`, `scripts/`, `requirements.txt`,
`package.json` — гэта зыходнікі для зборкі; на серверы яны не патрэбныя
(але і не шкодзяць).
Сайт цалкам статычны, таму падыходзіць любы хосцінг або GitHub Pages / Netlify /
Cloudflare Pages: дастаткова пакласці файлы ў корань.

## Заўвагі

- Шрыфты Cinzel і Crimson Text распаўсюджваюцца па ліцэнзіі SIL Open Font
  License; файлы ўжо ўключаны ў `fonts/`.
- Мадалкі закрываюцца па Escape, кліку па фону і кнопцы ✕; фокус вяртаецца на
  элемент, які іх адкрыў.
- Пры `prefers-reduced-motion: reduce` анімацыі (полымя, уголлі, з’яўленне
  блокаў) адключаюцца.
- Калі ладзіце сайт у падпапку (напрыклад, `example.com/mif/`), адносныя шляхі
  працуюць без змен; для карэктных спасылак у меню дастаткова пакласці ўсе
  файлы разам.
