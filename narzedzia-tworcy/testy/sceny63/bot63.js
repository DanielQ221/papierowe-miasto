// bot63: gra jak gracz prawdziwymi przyciskami; ARG ziarno,czas_ms,miejsce(centrum|sv|kraina)
if(typeof Ventura!=='undefined')for(let i=0;i<200&&!Ventura.gotowe;i++)await new Promise(r=>setTimeout(r,100));
const [z0,czas,mj]=ARG.split(',');let zi=+z0;const los=()=>{zi=(zi*1103515245+12345)&0x7fffffff;return zi/0x7fffffff};const Y=gra.you,O=5376,log={},zle={},t0=performance.now();
const err=(k,e)=>{const q=k+': '+String(e&&e.stack||e).slice(0,260);zle[q]=(zle[q]||0)+1};window.addEventListener('error',e=>err('ERR',e.error||e.message));window.addEventListener('unhandledrejection',e=>err('PROM',e.reason));
const M={centrum:[[3,8],[40,-40],[-60,30],[90,3],[10,-120],[-120,-6]],sv:[[O-60,O+9],[O+300,O-60],[O-500,O-176],[O+900,O-300]],pol:[[-61,91.4],[165,16],[-32,239.5],[-63,44],[5541,4931],[5541,5021.5],[5425,4908],[O+14,O+19],[O-34,O+30]],kraina:[[150,-7],[-150,7],[7,150],[-7,-150],[330,5],[-420,60],[60,430]]}[mj];
const wid=e=>e&&e.offsetParent!==null&&getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).opacity>.1;
let st=0,lastM='';for(let it=0;performance.now()-t0<+czas;it++){
 if(it%14===0){try{if(Life.inside&&Life.leave)Life.leave()}catch(e){err('leave',e)}if(gra.you.car)try{gra.api.leave()}catch(e){err('apileave',e)}K(20);const m=M[(it/14|0)%M.length];Object.assign(Y,{x:m[0],z:m[1],y:0,sy:undefined,by:undefined});Life.d.t=(6+los()*17)*60;K(30);await new Promise(r=>setTimeout(r,60))}
 gra.api.keys.clear();const k=['ArrowUp','ArrowUp','ArrowUp','ArrowLeft','ArrowRight','ArrowDown',' '][los()*7|0];gra.api.keys.add(k);if(los()<.4)gra.api.keys.add('ArrowUp');
 for(let f=0;f<6;f++){try{K(12)}catch(e){err('tick',e)}await new Promise(r=>setTimeout(r,1))}
 if(!Number.isFinite(Y.x+Y.z+Y.h))err('NaN gracza',0);
 const B=[...document.querySelectorAll('button')].filter(b=>wid(b)&&!/set|menu|start|play|profil|18|usu|reset|kod|wyjd/i.test(b.id+' '+b.className)&&!/Usu|Reset|Wyczy|18\+|Pobierz|Wgraj|Zdj/i.test(b.textContent));
 const A=['act','act2','act3'].map(i=>document.getElementById(i)).filter(wid);const c=los()<.75&&A.length?A[los()*A.length|0]:B[los()*B.length|0];if(c){const n=(c.textContent.trim()||c.id).slice(0,40);log[n]=(log[n]||0)+1;try{c.click()}catch(e){err('klik '+n,e)}}
 try{K(8)}catch(e){err('tick po '+(c&&c.textContent),e)}
 // okna z listami: zamknij co kilka kroków
 if(it%5===4){for(const b of document.querySelectorAll('button'))if(wid(b)&&/^(Zamknij|×|✕|Wróć|Do widzenia|OK)$/i.test(b.textContent.trim())){try{b.click()}catch(e){err('zamknij',e)}break}document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))}
 if(it%12===6&&st<6){try{R()}catch(e){err('R',e)}await S(st++)}
}
return {it:st,zle,n:Object.keys(log).length,log:Object.entries(log).sort((a,b)=>b[1]-a[1]).slice(0,70).map(q=>q.join('×')).join('; ')}
