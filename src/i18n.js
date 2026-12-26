import {stories} from './stories/en.js'
import {storiesZhHans} from './stories/zh-hans.js'
import {storiesZhHant} from './stories/zh-hant.js'
// Keys are the lang attribute values. The browser picks Chinese glyph shapes from them.
export const locales = {
en:{name:'English',stories,
 shelves:['Growing up','Drugs','Studying','Friends & safety','Honesty & trust','Dares & pressure','Sensitive'],
 title:'Light My Way',language:'Language',
 tagline:'Manga stories about growing up',intro:'Make a choice and watch the next panel come to life. Every new panel you find earns points.',
 finished:(n,all)=>`${n} of ${all} finished`,done:'Done',
 footer:'Leave whenever you like · Every choice earns the same · No sign-up',
 guide:'Field guide',allStories:'All stories',back:'Stories',
 noteTitle:'Before you read',noteDone:'Continue',
 note:'These stories have not yet been reviewed by a child health professional or a safeguarding educator. Please read them together with a parent or another adult you trust. They are not medical advice. If you feel unsafe, tell a trusted adult or call your local emergency number.',
 safety:'If someone makes you feel unsafe, tell an adult you trust. Keep telling until someone helps. If you’re in immediate danger, get to safety if you can and call local emergency services.',
 privacy:'This preview saves your age band, your gender answer, finished chapters, the panels you’ve found and your language in this browser when storage is available. They are never sent anywhere. Anyone sharing the browser may see them, including which choices you’ve explored. Stories marked “No points here” earn none, and your choices in them are never saved.',
 clear:'Clear everything',confirmClear:'Clear your age band, gender, points, found panels and finished stories on this browser?',
 aboutYou:'First, about you',whyAsk:'We use this to pick stories for you. Your answers stay in this browser.',
 band:'Age band',bands:['6–10','10–12','12+'],gender:'Are you a girl or a boy?',genders:['Girl','Boy','Prefer not to say'],
 start:'Start reading',save:'Save',change:'Change age band or gender',younger:'For younger readers',
 ages:(min,max)=>`Ages ${min}–${max}`,
 more:'Keep reading',decision:'Decision',next:'What happens next?',
 finish:'Finish story',nextScene:'Next scene',
 complete:'Story complete',remember:'What to remember',again:'Play again',
 ranks:['New Reader','Page Turner','Panel Hunter','Story Hero','Manga Master'],
 points:n=>`${n} ${n===1?'point':'points'}`,toNext:n=>`${n} to next rank`,topRank:'Every panel found!',
 rankUp:'Rank up!',found:(n,all)=>`${n} / ${all} panels found`,seen:'Found',unscored:'No points here. Take your time.'},
'zh-Hans':{name:'简体中文',stories:storiesZhHans,
 shelves:['成长','烟酒与毒品','学习','朋友与安全','诚实与信任','挑战与压力','敏感话题'],
 title:'照亮我的路',language:'语言',
 // Draft Chinese: a fluent reader still needs to check title and tagline.
 tagline:'关于成长的漫画故事',intro:'做出选择，看看下一格会发生什么。每发现一格新画面都能得分。',
 finished:(n,all)=>`已完成 ${n} / ${all}`,done:'已完成',
 footer:'随时可以离开 · 每个选择得分相同 · 不用注册',
 guide:'成长指南',allStories:'全部故事',back:'故事',
 // Draft Chinese: a fluent reader still needs to check noteTitle, noteDone and note.
 noteTitle:'阅读之前',noteDone:'继续',
 note:'儿童健康专业人士和儿童保护教育工作者都还没有审阅过这些故事。请和家长或其他你信任的大人一起阅读。故事内容不是医疗建议。如果你觉得不安全，请告诉你信任的大人，或拨打当地的紧急电话。',
 safety:'如果有人让你觉得不安全，告诉你信任的大人。一直说到有人帮助你为止。如果正处在危险中，尽可能先到安全的地方，并拨打当地的紧急电话。',
 privacy:'在浏览器允许存储时，这个预览版只会在本浏览器中保存你的年龄段、你填写的性别、已完成的故事、你发现的画面和你选择的语言，不会发送到任何地方。共用这个浏览器的人可能会看到这些记录，包括你看过哪些选择。标着“不计分”的故事没有得分，你在里面的选择也不会被保存。',
 clear:'清除所有记录',confirmClear:'要清除本浏览器上你的年龄段、性别、得分、已发现的画面和已完成的故事吗？',
 aboutYou:'先认识一下你',whyAsk:'我们会用这些信息为你挑选故事。你的回答只会留在本浏览器中。',
 band:'年龄段',bands:['6–10','10–12','12+'],gender:'你是女孩还是男孩？',genders:['女孩','男孩','不想说'],
 start:'开始阅读',save:'保存',change:'修改年龄段或性别',younger:'适合更小的读者',
 ages:(min,max)=>`${min}–${max} 岁`,
 more:'继续阅读',decision:'选择',next:'接下来会怎样？',
 finish:'完成故事',nextScene:'下一幕',
 complete:'故事完成',remember:'记住这些',again:'再玩一次',
 ranks:['新读者','翻页高手','画格猎人','故事英雄','漫画大师'],
 points:n=>`${n} 分`,toNext:n=>`再得 ${n} 分升级`,topRank:'所有画面都找到了！',
 rankUp:'升级啦！',found:(n,all)=>`已发现 ${n} / ${all} 格`,seen:'已发现',unscored:'这个故事不计分，慢慢来。'},
'zh-Hant':{name:'繁體中文',stories:storiesZhHant,
 shelves:['成長','菸酒與毒品','學習','朋友與安全','誠實與信任','挑戰與壓力','敏感話題'],
 title:'照亮我的路',language:'語言',
 // Draft Chinese: a fluent reader still needs to check title and tagline.
 tagline:'關於成長的漫畫故事',intro:'做出選擇，看看下一格會發生什麼事。每發現一格新畫面都能得分。',
 finished:(n,all)=>`已完成 ${n} / ${all}`,done:'已完成',
 footer:'隨時可以離開 · 每個選擇得分相同 · 不用註冊',
 guide:'成長指南',allStories:'所有故事',back:'故事',
 // Draft Chinese: a fluent reader still needs to check noteTitle, noteDone and note.
 noteTitle:'開始閱讀之前',noteDone:'繼續',
 note:'這些故事目前還沒有經過兒童健康專業人員審閱，也還沒有經過兒少保護教育人員審閱。請和家長或其他你信任的大人一起讀。故事內容並不是醫療建議。如果你覺得不安全，請跟信任的大人說，或撥打當地的緊急電話。',
 safety:'如果有人讓你覺得不安全，告訴你信任的大人。一直說到有人幫助你為止。如果正處在危險中，盡可能先到安全的地方，並撥打當地的緊急電話。',
 privacy:'在瀏覽器允許儲存時，這個預覽版只會在這個瀏覽器中儲存你的年齡層、你填寫的性別、已完成的故事、你發現的畫面和你選擇的語言，不會傳送到任何地方。共用這個瀏覽器的人可能會看到這些紀錄，包括你看過哪些選擇。標示「不計分」的故事沒有得分，你在裡面的選擇也不會被儲存。',
 clear:'清除所有紀錄',confirmClear:'要清除這個瀏覽器上你的年齡層、性別、得分、已發現的畫面和已完成的故事嗎？',
 aboutYou:'先認識一下你',whyAsk:'我們會用這些資訊為你挑選故事。你的回答只會留在這個瀏覽器中。',
 band:'年齡層',bands:['6–10','10–12','12+'],gender:'你是女孩還是男孩？',genders:['女孩','男孩','不想說'],
 start:'開始閱讀',save:'儲存',change:'修改年齡層或性別',younger:'適合更小的讀者',
 ages:(min,max)=>`${min}–${max} 歲`,
 more:'繼續閱讀',decision:'選擇',next:'接下來會怎麼樣？',
 finish:'完成故事',nextScene:'下一幕',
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
