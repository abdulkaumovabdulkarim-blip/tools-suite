# Tools Suite (Next.js)

Каждый инструмент — отдельная страница со своим адресом, title, description и текстом (`/ru/json-formatter`, `/en/json-formatter`).
Страницы отдаются готовым HTML, есть переключатель RU/EN, sitemap.xml, robots.txt, hreflang и микроразметка (FAQ, WebApplication).

## Запуск

```
npm install
npm run dev        # http://localhost:3000
```

Продакшен:

```
cp .env.example .env.local     # укажите свой домен в NEXT_PUBLIC_SITE_URL
npm run build
npm start
```

`NEXT_PUBLIC_SITE_URL` нужен для canonical, hreflang и sitemap. Без него в адресах будет localhost.

## Структура

- `src/app/[lang]/` — главная и страницы инструментов (`[slug]`), общий layout с шапкой, рекламными слотами и переключателем языка
- `src/lib/tools-meta.js` — SEO-тексты каждого инструмента на RU и EN (название, описание, шаги, FAQ)
- `src/components/tools.jsx` — код всех 25 инструментов
- `src/lib/dict.js` — английские переводы интерфейса инструментов (ключ — русская строка из кода)
- `src/lib/ui.js` — тексты сайта (шапка, главная, заголовки блоков)
- `src/middleware.js` — «/» → «/ru» или «/en» по языку браузера (в Next.js 16 файл называется `proxy.js`)

## Как добавить инструмент

1. Напишите компонент в `src/components/tools.jsx`, оборачивая видимые строки в `t("русский текст")`, и добавьте его в `TOOL_COMPONENTS`.
2. Добавьте перевод строк в `src/lib/dict.js`.
3. Добавьте запись в `src/lib/tools-meta.js` (slug, категория, тексты RU и EN). Страница, sitemap и карточка на главной появятся сами.

## Что сделать после запуска

- Подключить сайт в Google Search Console и Яндекс Вебмастер и отправить `https://ваш-домен/sitemap.xml`
- Заменить заглушки рекламы в `src/app/[lang]/layout.jsx` на реальные блоки
