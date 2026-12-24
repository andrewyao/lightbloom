# What Would You Do?

A manga reading game built with Vite. Requires Node 20.19 or later in the 20 line, or Node 22.12 or later.

```sh
npm install
npm run dev
```

`npm run build` writes a static site to `dist/`. Serve that folder over HTTP. Opening its `index.html` directly from disk does not work. The game makes no requests to other sites. Open the Field guide to review takeaways or clear points and progress.

## Deploy

The game is live at [andrewyao.app/manga](https://andrewyao.app/manga/). `scripts/deploy-web.sh` builds it into `public/manga` in the sibling `andrewyao-app` checkout. It does not commit or push there. The site adds the page's search text and a count of page loads.

`showcase/` holds the game's entry in Light City, the site's homepage.

## Points

- Each choice panel earns 10 points the first time a reader reveals it. Both choices are worth the same.
- Finishing a story earns 30 points, once.
- Points raise the reader's rank, up to Manga Master at 1890.

The Uncomfortable Secret, The Promise and The Quiet Swing earn no points. They deal with abuse, cruel messages and self-harm, and they tell readers they can leave at any time. The browser stores that they were finished, but not the choices made in them.

The rules are in `src/progress.js`. The score is derived from the panels found, so replaying a scene never adds points twice.

## Content

The 24 fictional stories are a prototype for ages 11–12. The library groups them into shelves. A child health professional and a safeguarding educator should review the scripts before use with children. The prototype uses illustrated choices with immediate feedback and a shared next scene. It has no audio or free-text input.

The Sensitive shelf holds two drafts, The Promise and The Quiet Swing. `npm run dev` shows them. The published build hides them, although their text and art are still in its files. To publish them after an expert review, move `[22,23]` into the main `shelves` list in `src/main.js`. Check the crisis line numbers in each language first.

## Languages

The menu in the header switches between English, Simplified Chinese and Traditional Chinese. Traditional Chinese uses Taiwan vocabulary. The first visit follows the browser's language, and a choice from the menu is remembered. Switching during a story keeps the reader's place.

The Chinese scripts are draft translations. A native speaker, a child health professional and a safeguarding educator should review them before use with children.

Interface text is in `src/i18n.js`. Stories are in `src/stories/`, one file per language. All three story files must keep the same order and shape. Add new stories at the end. Art files are named by position, and saved progress uses each story's id. `shelves` in `src/main.js` lists the stories on each shelf.

## Editorial references

- [WHO overview of sexuality education](https://www.who.int/news-room/fact-sheets/detail/comprehensive-sexuality-education)
- [KidsHealth on voice changes](https://kidshealth.org/ChildrensHealthNetwork/en/kids/changing-voice.html)
- [NHS on starting periods](https://www.nhs.uk/conditions/periods/starting-periods/)
- [NHS on conception](https://www.nhs.uk/pregnancy/trying-for-a-baby/trying-to-get-pregnant/)
- [eSafety on unwanted contact](https://www.esafety.gov.au/kids/I-want-help-with/someone-is-contacting-me-and-i-dont-want-them-to)
- [NSPCC on personal safety](https://www.nspcc.org.uk/advice-for-families/pants-underwear-rule/)
- [CDC on youth vaping](https://www.cdc.gov/tobacco/e-cigarettes/youth.html)
- [CDC on cannabis edibles and poisoning](https://www.cdc.gov/cannabis/health-effects/poisoning.html)
- [Nemours KidsHealth on alcohol](https://www.nemours.org/kidshealth/parents/articles/alcohol.html)
- [NIDA on steroids and supplements](https://nida.nih.gov/publications/drugfacts/anabolic-steroids)
- [NHS on poisoning](https://www.nhs.uk/conditions/poisoning/)
- [KidsHealth on cyberbullying](https://kidshealth.org/en/teens/cyberbullying.html)
- [Nemours KidsHealth on talking about suicide](https://www.nemours.org/kidshealth/teens/articles/talking-about-suicide.html)
- [988 Lifeline, United States](https://988lifeline.org/)
- [1925 line, Taiwan](https://mohw.gov.tw/cp-16-48244-1.html)
- [12356 line, mainland China](https://m.gmw.cn/2024-12/25/content_1303931839.htm)
- [UNC Learning Center on studying](https://learningcenter.unc.edu/tips-and-tools/studying-101-study-smarter-not-harder/)

## Browser checks

With Chrome installed, run `npm test`. It builds the game and plays the result in an isolated browser context.

## Manga pages

Each chapter uses a 3 × 3 illustration sheet under `src/pages/`. Each row is a scene. The left column introduces it, the middle reveals choice A and the right reveals choice B. Six panels appear on a completed page. Panels remain visible until the reader leaves the story. The smaller cover sheets keep the library lightweight. The reader follows the device’s reduced motion setting.
