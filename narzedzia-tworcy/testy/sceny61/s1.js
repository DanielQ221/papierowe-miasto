// s1: długa stabilność: gracz chodzi i jeździ po dzielnicach; liczymy błędy, NaN, obiekty w scenie, pamięć geometrii i czas klatki. ARG: ziarno,uderzenia
for(let i=0;i<200&&!Ventura.gotowe;i++)await new Promise(r=>setTimeout(r,100));
const Y=gra.you,O=5376,[se,ud]=ARG.split(',').map(Number),o=[],t0=performance.now();HUD(0);const M=[[-60,9],[300,-60],[-500,-176],[900,-300],[1500,-100],[-900,-400],[500,-700],[2000,300],[0,-900]];let er='',nan=0,bad=0,upusz=0,maxms=0,mm=0,nn=0;const zlicz=()=>{let n=0;gra.S.traverse(()=>n++);return n};
for(let it=se;performance.now()-t0<70000;it++){const [x,z]=M[it%M.length];Life.d.t=((it*5+8)%24)*60;Object.assign(Y,{x:x+O,z:z+O,sy:undefined,y:0,yaw:it,h:it});gra.api.keys.clear();gra.api.keys.add('ArrowUp');for(let f=0;f<10;f++){const a=performance.now();K(30);const d=(performance.now()-a)/30;maxms=Math.max(maxms,d);mm+=d;nn++;await new Promise(r=>setTimeout(r,4));
if(ud&&f===5){const L=Miasto.piesi.filter(n=>n.co&&(n.co.L||n.co.P)&&!n.down&&!n.tum);for(const n of L.slice(0,2)){try{Potr.czlowiek(n,4,1,{lez:2})}catch(e){bad++;er=String(e.stack||e).slice(0,300)}}}
for(const n of Miasto.piesi)if(!Number.isFinite(n.x+n.z+n.g.position.y)||n.u.bones.some(b=>!Number.isFinite(b.quaternion.x+b.position.y)))nan++;upusz=Math.max(upusz,Codz.LEZA.length)}
R();o.push([Math.round(mm/nn*10)/10,Miasto.piesi.length,zlicz(),gra.ren.info.memory.geometries,gra.ren.info.memory.textures]);mm=0;nn=0}
gra.api.keys.clear();return JSON.stringify({er,ob:o.length,nan,bad,upusz,maxms:+maxms.toFixed(1),pierw:o.slice(0,3),ost:o.slice(-3),pies:Miasto.piesi.length})
