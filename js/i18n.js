// Another Me Somewhere · 多语言：语言表 + t(key, vars) + 右下角语言按钮。存储键 ams-lang-v1。
// 计划首发 10 种语言。目前开场故事、旅程目标卡、语言按钮有中文和英文；繁体中文暂用简体，其他语言暂用英文。
// 其余界面文字还在代码里，之后逐个文件抽到这里。新文字请写成 I18N.zh / I18N.en 里的一条，再用 t('key') 取。
const LANGS=[
 ['zh','简体中文'],['en','English'],['zh-TW','繁體中文'],['ja','日本語'],['ko','한국어'],
 ['ru','Русский'],['de','Deutsch'],['fr','Français'],['es','Español'],['pt-BR','Português (Brasil)']
];
const LANG_FALLBACK={'zh-TW':['zh'],ja:['en'],ko:['en'],ru:['en'],de:['en'],fr:['en'],es:['en'],'pt-BR':['en'],en:['zh'],zh:['en']};
const I18N={zh:{},en:{}};
const LANG=(()=>{let l=null;try{l=localStorage.getItem('ams-lang-v1')}catch{}
 if(!l){const n=(navigator.language||'zh').toLowerCase();l=n.startsWith('zh')?(/tw|hk|hant/.test(n)?'zh-TW':'zh'):n.startsWith('pt')?'pt-BR':(LANGS.find(([k])=>n.startsWith(k))||['en'])[0]}
 return LANGS.some(([k])=>k===l)?l:'en'})();
function t(key,vars){const chain=[LANG,...(LANG_FALLBACK[LANG]||[]),'en','zh'];let s=key;for(const l of chain){const d=I18N[l];if(d&&d[key]!=null){s=d[key];break}}
 if(Array.isArray(s))s=s.join('');if(vars)s=s.replace(/\{(\w+)\}/g,(m,k)=>vars[k]!=null?vars[k]:m);return s}
// 某种语言是否已经完整翻译（按 zh 的条目数比对）
const langDone=l=>{const d=I18N[l];return !!d&&Object.keys(I18N.zh).every(k=>d[k]!=null)};
document.documentElement.lang=LANG;
(()=>{
 const btn=document.createElement('button');btn.className='trainctl lang-btn';btn.type='button';
 const menu=document.createElement('div');menu.className='lang-menu';menu.hidden=true;
 const sync=()=>{btn.textContent='🌐 '+(LANGS.find(([k])=>k===LANG)||LANGS[1])[1];btn.setAttribute('aria-label',t('lang.label'))};
 function render(){menu.innerHTML=`<b>${t('lang.label')}</b>`+LANGS.map(([k,n])=>`<button data-l="${k}" class="${k===LANG?'on':''}">${n}${langDone(k)?'':`<em>${t('lang.partial')}</em>`}</button>`).join('')}
 btn.onclick=e=>{e.stopPropagation();render();menu.hidden=!menu.hidden};
 menu.onclick=e=>{const b=e.target.closest('[data-l]');if(!b)return;try{localStorage.setItem('ams-lang-v1',b.dataset.l)}catch{}location.reload()};
 document.addEventListener('click',e=>{if(!menu.hidden&&!menu.contains(e.target))menu.hidden=true});
 const mount=()=>{const r=document.querySelector('.railscene');if(!r||btn.isConnected)return;sync();r.append(btn,menu)};
 addEventListener('DOMContentLoaded',mount);if(document.readyState!=='loading')mount();setTimeout(mount,500);
})();
Object.assign(I18N.zh,{'lang.label':'语言','lang.partial':'部分翻译'});
Object.assign(I18N.en,{'lang.label':'Language','lang.partial':'partial'});
