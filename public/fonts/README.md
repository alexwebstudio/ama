# Шрифты American Modeling Academy

| Источник | Гарнитура | Где |
|---|---|---|
| @fontsource/oswald (300, 400, 500) | Oswald (OFL) | H1, H2, названия, имена, кнопки, меню, капс-подписи |
| @fontsource/playfair-display (400) | Playfair Display (OFL) | логотип, цены, номера, крупные цифры |
| Manrope-Variable-{Cyrillic,Latin,LatinExt}.woff2 | Manrope (OFL, variable 200–800) | абзацы, отзывы, FAQ, формы |
| @fontsource/unbounded (500) | Unbounded | только слово alexwebstudio в подвале |

Oswald и Playfair подключены в `app/layout.tsx` (CSS из пакетов, кириллица + латиница по unicode-range), Manrope — через `next/font/local`.
