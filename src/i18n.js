import {stories} from './stories/en.js'
import {storiesZhHans} from './stories/zh-hans.js'
import {storiesZhHant} from './stories/zh-hant.js'
// Keys are the lang attribute values. The browser picks Chinese glyph shapes from them.
export const locales = {
en:{name:'English',stories,
 shelves:['Growing up','Drugs','Studying','Friends & safety','Honesty & trust','Dares & pressure','Sensitive'],
 title:'What Would You Do?',language:'Language',
 tagline:'Growing up, together',intro:'Choose your manga. Make a choice and watch the next panel come to life. Every new panel you find earns points.',
 finished:(n,all)=>`${n} of ${all} finished`,done:'Done',
 footer:'3 scenes per story · Leave whenever you like · Every choice earns the same · No sign-up',
 guide:'Field guide',allStories:'All stories',back:'Stories',
 safety:'If someone makes you feel unsafe, tell an adult you trust. Keep telling until someone helps. If you’re in immediate danger, get to safety if you can and call local emergency services.',
 privacy:'This preview saves finished chapters, the panels you’ve found and your language in this browser when storage is available. Anyone sharing the browser may see them, including which choices you’ve explored. Stories marked “No points here” earn none, and your choices in them are never saved.',
 clear:'Clear points and progress',confirmClear:'Clear all points, found panels and finished stories on this browser?',
 hidden:'Your choice reveals this panel',next:'What happens next?',
 finish:'Finish story',nextScene:'Next scene',other:'Explore another choice',
 complete:'Story complete',remember:'What to remember',again:'Play again',
 ranks:['New Reader','Page Turner','Panel Hunter','Story Hero','Manga Master'],
 points:n=>`${n} ${n===1?'point':'points'}`,toNext:n=>`${n} to next rank`,topRank:'Every panel found!',
 rankUp:'Rank up!',found:(n,all)=>`${n} / ${all} panels found`,seen:'Found',unscored:'No points here. Take your time.'},
'zh-Hans':{name:'简体中文',stories:storiesZhHans,
 shelves:['成长','烟酒与毒品','学习','朋友与安全','诚实与信任','挑战与压力','敏感话题'],
 title:'你会怎么做？',language:'语言',
 tagline:'一起长大',intro:'选一本漫画。做出选择，看看下一格会发生什么。每发现一格新画面都能得分。',
 finished:(n,all)=>`已完成 ${n} / ${all}`,done:'已完成',
 footer:'每个故事 3 幕 · 随时可以离开 · 每个选择得分相同 · 不用注册',
 guide:'成长指南',allStories:'全部故事',back:'故事',
 safety:'如果有人让你觉得不安全，告诉你信任的大人。一直说到有人帮助你为止。如果正处在危险中，尽可能先到安全的地方，并拨打当地的紧急电话。',
 privacy:'在浏览器允许存储时，这个预览版只会在本浏览器中保存已完成的故事、你发现的画面和你选择的语言。共用这个浏览器的人可能会看到这些记录，包括你看过哪些选择。标着“不计分”的故事没有得分，你在里面的选择也不会被保存。',
 clear:'清除得分和进度',confirmClear:'要清除本浏览器上所有的得分、已发现的画面和已完成的故事吗？',
 hidden:'做出选择，揭开这一格',next:'接下来会怎样？',
 finish:'完成故事',nextScene:'下一幕',other:'看看另一个选择',
 complete:'故事完成',remember:'记住这些',again:'再玩一次',
 ranks:['新读者','翻页高手','画格猎人','故事英雄','漫画大师'],
 points:n=>`${n} 分`,toNext:n=>`再得 ${n} 分升级`,topRank:'所有画面都找到了！',
 rankUp:'升级啦！',found:(n,all)=>`已发现 ${n} / ${all} 格`,seen:'已发现',unscored:'这个故事不计分，慢慢来。'},
'zh-Hant':{name:'繁體中文',stories:storiesZhHant,
 shelves:['成長','菸酒與毒品','學習','朋友與安全','誠實與信任','挑戰與壓力','敏感話題'],
 title:'你會怎麼做？',language:'語言',
 tagline:'一起長大',intro:'選一本漫畫。做出選擇，看看下一格會發生什麼事。每發現一格新畫面都能得分。',
 finished:(n,all)=>`已完成 ${n} / ${all}`,done:'已完成',
 footer:'每個故事 3 幕 · 隨時可以離開 · 每個選擇得分相同 · 不用註冊',
 guide:'成長指南',allStories:'所有故事',back:'故事',
 safety:'如果有人讓你覺得不安全，告訴你信任的大人。一直說到有人幫助你為止。如果正處在危險中，盡可能先到安全的地方，並撥打當地的緊急電話。',
 privacy:'在瀏覽器允許儲存時，這個預覽版只會在這個瀏覽器中儲存已完成的故事、你發現的畫面和你選擇的語言。共用這個瀏覽器的人可能會看到這些紀錄，包括你看過哪些選擇。標示「不計分」的故事沒有得分，你在裡面的選擇也不會被儲存。',
 clear:'清除得分和進度',confirmClear:'要清除這個瀏覽器上所有的得分、已發現的畫面和已完成的故事嗎？',
 hidden:'做出選擇，揭開這一格',next:'接下來會怎麼樣？',
 finish:'完成故事',nextScene:'下一幕',other:'看看另一個選擇',
 complete:'故事完成',remember:'記住這些',again:'再玩一次',
 ranks:['新讀者','翻頁高手','畫格獵人','故事英雄','漫畫大師'],
 points:n=>`${n} 分`,toNext:n=>`再得 ${n} 分升級`,topRank:'所有畫面都找到了！',
 rankUp:'升級啦！',found:(n,all)=>`已發現 ${n} / ${all} 格`,seen:'已發現',unscored:'這個故事不計分，慢慢來。'}
}
export const languageKey='lightbloom.language'
export function preferredLanguage(){
 try{const saved=localStorage.getItem(languageKey);if(Object.hasOwn(locales,saved))return saved}catch{}
 for(const tag of navigator.languages){
   if(/^en\b/i.test(tag))return 'en'
   if(/^zh\b/i.test(tag))return /hant/i.test(tag)||/-(tw|hk|mo)\b/i.test(tag)&&!/hans/i.test(tag)?'zh-Hant':'zh-Hans'
 }
 return 'en'
}
