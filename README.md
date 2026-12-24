# LightBloom

Open index.html in a browser. The preview uses local HTML, CSS, JavaScript and SVG with no build step or network requests. Open the Field guide to review takeaways or clear completion marks. Browser storage on file URLs varies by browser.

The eight fictional stories are a prototype for ages 11–12. A child health professional and a safeguarding educator should review the scripts before use with children. The prototype uses illustrated choices with immediate feedback and a shared next scene. It has no audio or free-text input.

## Editorial references

- [WHO overview of sexuality education](https://www.who.int/news-room/fact-sheets/detail/comprehensive-sexuality-education)
- [KidsHealth on voice changes](https://kidshealth.org/ChildrensHealthNetwork/en/kids/changing-voice.html)
- [NHS on starting periods](https://www.nhs.uk/conditions/periods/starting-periods/)
- [NHS on conception](https://www.nhs.uk/pregnancy/trying-for-a-baby/trying-to-get-pregnant/)
- [eSafety on unwanted contact](https://www.esafety.gov.au/kids/I-want-help-with/someone-is-contacting-me-and-i-dont-want-them-to)
- [NSPCC on personal safety](https://www.nspcc.org.uk/advice-for-families/pants-underwear-rule/)

## Browser checks

With Chrome installed and playwright-core available, run `node smoke.cjs` from this directory. The test runs in an isolated browser context.

## Manga pages

Each chapter uses a 3 × 3 illustration sheet under pages/. Each row is a scene. The left column introduces it, the middle reveals choice A and the right reveals choice B. Six panels appear on a completed page. Panels remain visible until the reader leaves the story. The smaller cover sheets keep the library lightweight. The reader follows the device’s reduced motion setting.
# lightbloom
