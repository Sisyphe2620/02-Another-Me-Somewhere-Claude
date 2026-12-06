// Another Me Somewhere · 旅途节奏（V2.59.66）
// 1) 今日特色站：每天按日期选一座整点大站（一天内固定，每天换）。在那里：站台气泡写"今日特色站"、特产七折、相册照片带金边。
// 每天第一次打开游戏时用提示条说一次今天的特色站。
// 2) 夜里静音：本地时间 23 点到早上 7 点、而且 2 分钟没碰鼠标键盘时，停站的提示条不弹、音效不响（玩家在操作时照常出声）。
(()=>{
 const DAY=(ts=Date.now())=>Math.floor((ts-new Date(ts).getTimezoneOffset()*60000)/864e5);
 const today=()=>((DAY()*7+3)%12+12)%12;
 Object.assign(I18N.zh,{'rh.feat':'⭐ 今日特色站','rh.featTip':'今天的特色站是{st}（{h} 点），特产七折，照片带金边。'});
 Object.assign(I18N.en,{'rh.feat':'⭐ Today\'s featured stop','rh.featTip':'Today\'s featured stop is {st} ({h}:00): specialties 30% off, golden photo frame.'});
 window.amsFeature={today,isToday:i=>i===today(),label:()=>t('rh.feat'),tip:()=>t('rh.featTip',{st:HOUR_STATIONS[today()],h:today()+1})};
 // 每天第一次打开时提示一次今天的特色站（存 ams-rhythm-v1）
 setTimeout(()=>{try{if(localStorage.getItem('ams-rhythm-v1')==String(DAY()))return;localStorage.setItem('ams-rhythm-v1',String(DAY()))}catch(e){}window.cafe?.toast?.(t('rh.featTip',{st:HOUR_STATIONS[today()],h:today()+1}))},9000);
 // ---------- 夜里静音 ----------
 let act=Date.now();for(const ev of ['pointerdown','pointermove','keydown','wheel','touchstart'])addEventListener(ev,()=>{act=Date.now()},{passive:true,capture:true});
 const quiet=()=>{const h=new Date().getHours();return (h>=23||h<7)&&Date.now()-act>120000};
 window.amsQuiet=quiet;
 const S=window.sfx;if(S)for(const k of Object.keys(S)){const f=S[k];if(typeof f!=='function'||['muted','mode','out','ctx','quiet'].includes(k))continue;S[k]=(...a)=>quiet()?undefined:f(...a)}
 setInterval(()=>document.body.classList.toggle('ams-quiet',quiet()),5000);
})();
