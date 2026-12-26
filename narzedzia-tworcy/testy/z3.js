const y=gra.you; HUD(0); Pory.pogoda='rain'; y.x=60;y.z=60;
for(let i=0;i<200&&!Street.posts.length;i++)K(6,.05);
const P=Street.posts[0]; if(!P)return 'brak patrolu';
const near=(d,a,o=1.05)=>{const n=P.n,h=n.rh??n.h;return [n.x+Math.sin(h+a)*d,1.5,n.z+Math.cos(h+a)*d,n.x,o,n.z]};
const [fx,fz]=[Math.sin(P.h),Math.cos(P.h)];
y.x=P.n.x+fx*14;y.z=P.n.z+fz*14;K(30);Z(...near(3.2,.7));await S('radar');Z(...near(3,-1.5));await S('radarB');
y.x=P.n.x+fx*3;y.z=P.n.z+fz*3;K(30);Z(...near(3.2,-.6));await S('macha');
// kontrola
const n=P.n;n.h=n.rh=P.h+Math.PI;Zycie.domyslna;for(let i=0;i<20;i++){pose(n,0,World.y(n.x,n.z),1/30,null);wDloni(n.u,P.l,5,-.62,1.98,.36,.06,0,.12,1,.3)}P.t.visible=false;P.l.visible=true;Z(...near(3.2,-.6));await S('lizak');
// piesi w deszczu
const q=gra.npcs.filter(o=>o.g.visible&&o.u.kind==='human').map(o=>[o.name,!!o.par,o.par&&o.par.visible,!!o.cop]);
const w=gra.npcs.find(o=>o.par&&o.par.visible); 
const c=gra.npcs.find(o=>o.name&&!o.cop&&/Kuba|Kamil|Tadek/.test(o.name)); if(c){y.x=c.x+5;y.z=c.z;K(60);const d=2.8,h=(c.rh??c.h)-.6;Z(c.x+Math.sin(h)*d,1.4,c.z+Math.cos(h)*d,c.x,1.1,c.z);await S('parasol')}
return [P.par,P.n.par?1:0,q.length,c&&[c.name,!!c.par]];
