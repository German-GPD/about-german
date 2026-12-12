# German / GPD

Личное цифровое пространство German / GPD — разработка, технологии, интерфейсы, инструменты и цифровые эксперименты.

**Сайт:** https://german-gpd.github.io/about-german/  
**GitHub:** https://github.com/German-GPD  
**Telegram:** https://t.me/german_gpd

## Что внутри

- **Profile** — кратко обо мне, GPD Bot и мини-игра Pixel Run.
- **Stack & Skills** — технологии и направления, с которыми работаю и которые изучаю.
- **Toolkit** — IDE, инструменты разработки, дизайн, публикация, ИИ и командная работа.
- **Community Picks** — подборка полезных программ от German'$ Code Team.
- **Contact** — основные и дополнительные площадки.

## Визуальная система

Графитовые поверхности, выразительная типографика, монохромный векторный маскот, клетчатая сетка с подсветкой одной ячейки под курсором и точечные пиксельные акценты. Анимации учитывают `prefers-reduced-motion`.

## Технологии

HTML · CSS · Vanilla JavaScript · Canvas API · GitHub Pages

Сайт не требует сборщика или JavaScript-фреймворка. Локальные логотипы лежат в `assets/icons/`.

## Структура

```text
about-german/
├── index.html
├── site.css
├── script.js
├── game.js
├── 404.html
├── assets/
│   ├── eagle-silhouette.svg
│   └── icons/
├── tools/
│   └── optimize_images.py
├── robots.txt
├── sitemap.xml
├── README.md
└── LICENSE
```

Файлы подтверждения Google и Яндекса оставлены в корне для поисковой верификации.

## Локальный запуск

```bash
git clone https://github.com/German-GPD/about-german.git
cd about-german
python -m http.server 8000
```

Открой http://localhost:8000.

## Лицензия

Оригинальные тексты, дизайн и творческие материалы распространяются по CC BY-NC 4.0. Сторонние материалы и товарные знаки остаются собственностью правообладателей.
