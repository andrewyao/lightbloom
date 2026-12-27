# Light My Way: manga stories about growing up

Twenty-two manga stories about growing up, from puberty and crushes to vaping, studying and standing up to bullies.

In Chinese, the game is 照亮我的路: 成长漫画故事 (Simplified) or 成長漫畫故事 (Traditional).

A manga reading game built with Vite. Requires Node 20.19 or later in the 20 line, or Node 22.12 or later.

```sh
npm install
npm run dev
```

`npm run build` writes a static site to `dist/`. Serve that folder over HTTP. Opening its `index.html` directly from disk does not work. The game makes no requests to other sites. Open the Field guide to review takeaways, change the age band or gender, or clear everything the browser has saved.

## Review status

**The expert review is outstanding.** A child health professional and a safeguarding educator still need to review the stories and the age bands. Until they do, the game shows a note about this on every visit, before the first story. The Field guide shows the same note. Its text is `note` in `src/i18n.js`. A fluent reader also needs to check the Chinese versions of the note, the name and its description.

## Deploy

The game is live at [andrewyao.app/manga](https://andrewyao.app/manga/). `scripts/deploy-web.sh` builds it into `public/manga` in the sibling `andrewyao-app` checkout. It does not commit or push there. The site adds the page's search text and a count of page loads.

`showcase/` holds the game's entry in Light City, the site's homepage.

## Points

- Each choice panel earns 10 points the first time a reader reveals it. Both choices are worth the same.
- Finishing a story earns 30 points, once.
- Points raise the reader's rank, up to Manga Master at 1890 for a reader who can open every story. A reader with fewer stories needs fewer points.
- Only stories the reader can open count. Points for a hidden story stay saved and return if the story does.

The Uncomfortable Secret, The Promise and The Quiet Swing earn no points. They deal with abuse, cruel messages and self-harm, and they tell readers they can leave at any time. The browser stores that they were finished, but not the choices made in them.

The rules are in `src/progress.js`. The score is derived from the panels found, so replaying a scene never adds points twice.

## Content

The 24 fictional stories are a prototype. They were first written for ages 11–12, and the age bands were added later without changing the text. The library groups the stories into shelves. A child health professional and a safeguarding educator should review the scripts and the age bands before use with children. Each decision starts with three manga panels. Keep reading reveals two covered outcomes. Selecting an alternative earlier in the story replaces its result and removes everything that followed, while keeping earned points. It has no audio or free-text input.

The Sensitive shelf holds two drafts, The Promise and The Quiet Swing. `npm run dev` shows them, and `npx vite build --mode draft --outDir dist-draft` builds a copy with them. Every other build includes only released stories: the ones in `shelves` in `src/shelves.js`. `scripts/released.js` leaves the rest out, then searches the finished files and fails the build if it finds any draft words or pictures. To release the drafts after an expert review, move `[22,23]` from `draftShelves` to `shelves`. Released stories must come before drafts in the story files. Check the crisis line numbers in each language first.

## Age bands

The first screen asks for an age band (6–10, 10–12 or 12+) and a gender. The answers stay in the browser.

- Each story has its own, narrower age band, which its card shows.
- 6–10 opens the stories that start at age 8 or younger. It leaves out puberty, dares and drugs.
- 10–12 and 12+ open every story. For 12+, stories that end before age 12 move to the For younger readers shelf.
- A story can also be limited to girls or boys. The Emergency Kit is for girls and Something Is Changing is for boys. A reader who prefers not to say gets both.

The bands and rules are in `src/reader.js`. Give every new story a band there.

## Languages

The menu in the header switches between English, Simplified Chinese and Traditional Chinese. Traditional Chinese uses Taiwan vocabulary. The first visit follows the browser's language, and a choice from the menu is remembered. Switching during a story keeps the reader's place.

The Chinese scripts are draft translations. A native speaker, a child health professional and a safeguarding educator should review them before use with children.

Interface text is in `src/i18n.js`. Stories are in `src/stories/`, one file per language. All three story files must keep the same order and shape. Add new stories at the end. Art files are named by position, and saved progress uses each story's id. `src/shelves.js` lists the stories on each shelf.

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

Stories have one or more decisions. Each script uses six metadata fields followed by scene rows of heading, narration, choice A, outcome A, choice B and outcome B. The final object includes a localized `setting` for time and place and can include a reader question, an opening warning or an endings array with the closing line for each terminal choice. Write the shared first two panels’ caption in all three languages in `src/stories/leads.js`.

By default, both choices lead to the next row, with the final outcomes ending the story. To branch, add a route in `src/story.js` keyed by story id. Give each scene a row of `[stableId, nextA, nextB, optionalArt]` in script order. Start with the first row, use null for an ending and keep existing numeric ids for saved progress. All scenes must be reachable without loops. In Nobody Saw the book repair can last until closing time, skipping the mall encounter.

In `src/pages/`, each intro-N.jpg holds four columns and three rows. Each row adds two panels for story 2N and two for story 2N+1. Each original 3 × 3 story sheet provides a third setup panel and two outcomes per row. For a longer story supply an array of five individual JPG filenames per additional scene, in reading order followed by outcomes A and B. Keep the smaller cover sheets for the shelf. The reader follows the device’s reduced motion setting.
