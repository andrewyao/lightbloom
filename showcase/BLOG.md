# No score is saved

You are reading a manga in a browser. Sam's volcano report is due tomorrow, and you choose what happens next. A new panel appears and you get 10 points. You go back, make the other choice, and get 10 more. Then you switch the page to Chinese to see how it reads. The page redraws with every panel where you left it, and your score is still 20.

That last part could easily go wrong. To redraw the page, the game makes both the drawing and the scoring calls again for every choice in the open story.

What Would You Do? is a manga reading game I wrote for children. Each story has its own age band. The game has 24 short stories, in English and two Chinese scripts. It is plain JavaScript built with Vite, with no server. This post is about how it keeps score, and about the places where it finds things by counting.

![The interactive explainer: two manga panels, the score, and the saved list of found panels](explainer.png)

There is an interactive version in [explainer.html](explainer.html). GitHub shows that file as source, so download it and open it in a browser. It runs a port of the game's scoring rules, and you can edit the saved data.

## The score is worked out on demand

Each story has three scenes, and each scene has two choices. Revealing a choice panel for the first time earns 10 points. Finishing a story for the first time earns 30.

The game saves no score. It keeps a set of found panels and a set of finished stories, and [works the score out](https://github.com/andrewyao/lightbloom/blob/48728daabe4060e6d1ed6bdbacf9989a3c3d92f8/src/progress.js#L30 "export const points=()=>") when something asks:

```js
// The score is always derived from what was found, so replaying a scene cannot add points twice.
export const points=()=>found.size*PANEL_POINTS+[...done].filter(isScored).length*FINISH_POINTS
```

A found panel is saved under an id such as `volcano.0.1`, which means the volcano story, first scene, choice B. A set holds each id once, so finding a panel again changes nothing.

The celebration uses the same function. The page [asks for the score](https://github.com/andrewyao/lightbloom/blob/48728daabe4060e6d1ed6bdbacf9989a3c3d92f8/src/main.js#L52 "const before=progress.points()"), records the panel, asks again, and shows the difference. If the difference is 0, there is no burst.

## What a counter would do

The common way is to save a number and add to it. I built that version on the explainer page and gave both the same reader, who has finished one story with 60 points.

Reading the story again gives the counter another 60. You might expect that one. The language switch is easier to miss. The page [repeats each choice](https://github.com/andrewyao/lightbloom/blob/48728daabe4060e6d1ed6bdbacf9989a3c3d92f8/src/main.js#L178 "if(n in picks)choose(n,picks[n])") to rebuild itself:

```js
 for(let n=0;n<scenes;n++){
   ask(n)
   if(n in picks)choose(n,picks[n])
 }
 if(ended)finish()
```

`choose` scores the panel and `finish` scores the story. So one language switch on a finished story takes the counter from 60 to 120, and all the reader did was change the language. The browser test [checks for this](https://github.com/andrewyao/lightbloom/blob/48728daabe4060e6d1ed6bdbacf9989a3c3d92f8/tests/smoke.js#L149 "'a language switch earns nothing'").

I then ran 1,000 made-up readers who tap at random in one story, 40 taps each. The counter was wrong for all 1,000, by 216 points on average. The derived score was wrong for none. Those readers go back far more than a person would, so the size of the error means little. At 10 taps each, 893 of them already had a wrong score.

You might also suspect reloading and clearing. Neither causes drift, provided the counter is saved and cleared with everything else.

There is also a more careful counter, which checks the set before it adds. It was right for every one of those readers. It fails when the rules change. Suppose an update stops a story earning points. The derived score skips that story's panels [when it loads](https://github.com/andrewyao/lightbloom/blob/48728daabe4060e6d1ed6bdbacf9989a3c3d92f8/src/progress.js#L23 "for(const id of JSON.parse("), and drops from 60 to 0. The careful counter still says 60, because it cannot tell which points came from where. By then it is a second copy of something the set already knows.

## Some stories earn nothing

Three stories deal with serious subjects. They [earn no points](https://github.com/andrewyao/lightbloom/blob/48728daabe4060e6d1ed6bdbacf9989a3c3d92f8/src/progress.js#L6 "const unscored=new Set("), show no stars, and the browser does not save which choices were made. The comment in the code gives the reason. These stories tell readers they can leave at any point, so nothing in them is rewarded. The browser does save that they were finished.

The check is one line at the top of the function that records a panel:

```js
export function findPanel(i,n,j){
 if(!isScored(i))return
```

That line keeps the choices out of storage and out of the score. The screens ask the same `isScored` question to hide the stars and the running total.

Two of the three are drafts. The published build [leaves out their shelf](https://github.com/andrewyao/lightbloom/blob/48728daabe4060e6d1ed6bdbacf9989a3c3d92f8/src/main.js#L14 "if(import.meta.env.MODE!=='production')"). I built it to see what that hides. The draft text is still in the JavaScript, and four draft pictures, about 2.4 MB, are in the output folder. The README says so too. Leaving out the shelf stops a reader from meeting a draft by accident, and nothing more. The README also says that a child health professional and a safeguarding educator [should review the scripts](https://github.com/andrewyao/lightbloom/blob/48728daabe4060e6d1ed6bdbacf9989a3c3d92f8/README.md#L30 "should review the scripts before use with children") before children use them.

## Finding things by counting

Each story has one picture file, a grid of three rows and three columns. The row is the scene. The columns are the question, choice A and choice B. The game shows one cell by [sliding the sheet](https://github.com/andrewyao/lightbloom/blob/48728daabe4060e6d1ed6bdbacf9989a3c3d92f8/src/art.js#L7 "background-position:${col*50}% ${row*50}%") behind a frame. There are no picture names to keep in step with the text.

The file itself is found by counting as well. The story at position 11 uses `11.jpg`. The shelves are lists of positions, and the three language files are matched by position. Saved progress is the exception, because it uses each story's id.

So the order of the list matters. Take out the sixth story without renaming any picture files, and the 18 stories after it get another story's pictures. One of the drafts also moves down a place and lands on a published shelf. I made that edit to a copy of the real game and built it. The draft appeared, and 17 of the 22 published covers were wrong. The 18th story was the draft that stayed hidden. The README says to [add new stories at the end](https://github.com/andrewyao/lightbloom/blob/48728daabe4060e6d1ed6bdbacf9989a3c3d92f8/README.md#L40 "Add new stories at the end"), but it does not mention removing one. The browser test looks for draft titles in the published build, and its pattern matches the page I got. Listing ids on the shelves would remove the problem.

## Where the set still loses something

Each open tab reads the saved list once and keeps its own copy. When you find a panel, the tab [writes its whole copy](https://github.com/andrewyao/lightbloom/blob/48728daabe4060e6d1ed6bdbacf9989a3c3d92f8/src/progress.js#L40 "localStorage.setItem(foundKey,JSON") over what is there. I opened the real game in two tabs, found a different panel in each, and reloaded. The score was 10. It should have been 20.

Finished stories do not have this problem, because [each has its own key](https://github.com/andrewyao/lightbloom/blob/48728daabe4060e6d1ed6bdbacf9989a3c3d92f8/src/progress.js#L44 "localStorage.setItem(doneKey(i)"). The game still has the bug. Reading the list again just before writing would close most of the gap.

## How I checked the port

The explainer runs a copy of the rules, so I compared it with the real module. After each of 18,000 random operations, including reloads and damaged saved data, every score, rank, flag and stored string matched. I also played the built game in a browser for 120 random taps, and the score, saved list and picture positions matched the port after each one. Since then, the game has started counting only the stories a reader can open. The explainer still matches for a reader who can open all of them.

## My learnings

- Save what happened, and work out the total. The total then follows the rules when they change.
- Before I replay actions to redraw a page, I need to know that every one of them is safe to repeat. Here the set makes them safe.
- A counter that checks a set first gives the right answer until the rules change. At that point I would have two records and no way to tell which is right.
- Hiding something in the interface leaves it in the files. If a draft must stay private, it should not be in the build.
- Finding things by position saves naming them, and it makes the order of a list part of the program. Anything that decides what a child can see should use an id.
- One key for each fact is safer than one key for a whole list, because two tabs can then write without erasing each other.
