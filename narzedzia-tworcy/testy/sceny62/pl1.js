// ARG: x,z,f,sek,ile zabrane,k,t0 : plac w krainie
const [x,z,f,co,r0,k0,t0]=ARG.split(',').map(Number);const G=gra,Y=G.you;HUD(0);Life.d.t=11*60;const er=[];console.error=console.warn=(...a)=>er.push(a.map(String).join(' ').slice(0,160));Object.assign(Y,{x,z,h:0,yaw:0,y:0,by:undefined,sy:undefined});
let k=0,A=null;for(;k<50;k++){K(8);A=Plac.A;if(A&&A.M.length>2)break;}if(!A)return {brak:1,MI:[...Plac.MIEJSCA].map(([a,b])=>a+':'+(b?[b.x,b.z].map(Math.round):0))};
const kl=A.i+','+A.j;if(f){Plac.koniec();const Zz=Life.d.place[kl];Zz.f=f;Zz.u=Life.d.day*1440+Life.d.t;Zz.st={};if(r0)Zz.st.r='1'.repeat(r0);if(k0)Zz.st.k=1;if(t0)Zz.st.t0=t0;}
for(k=0;k<40;k++){K(6);A=Plac.A;if(f===2?Plac.GD.length:A&&A.R.length>(f?1:2))break;}
const m=Life.d.place[kl].m,h=m[2],s=Math.sin(h),c=Math.cos(h),sw=(a,b)=>[m[0]+a*c+b*s,m[1]-a*s+b*c],y0=World.y(m[0],m[1]);const v=sw(17,13);Object.assign(Y,{x:v[0],z:v[1],h:h+Math.PI});
const S3=async(n,a,b,hh,ta,tb,th)=>{const q=sw(a,b),w=sw(ta,tb);Z(q[0],y0+hh,q[1],w[0],y0+th,w[1]);await S(n)};const LOG=[];let t=0;
for(let q=0;q<4;q++){for(let i=0;i<(co||3);i++){K(30);t++;Life.d.t=11*60}const e=Plac.A&&Plac.A.ek;LOG.push(t+'s '+(e?[e.kurs,e.auto?e.auto.st+'@'+e.auto.a.toFixed(0):'-','zad '+e.zad.filter(z=>z.ok).length+'/'+e.zad.length,'tr '+e.traw.ile().toFixed(2)+' '+e.st.t0,'ros '+e.st.s,e.hs||'-',e.os.map(o=>o.fz).join(',')].join('|'):'GD '+Plac.GD.length+' A '+(Plac.A?Plac.A.zap.f+'/'+Plac.A.zap.n:'-')));await S3(q,13,25,9,-3,-1,1.5);if(q===3)await S3(4,-14,20,4,-4,-2,1.5);}
return {kl,LOG,er:er.slice(0,3),st:JSON.stringify(Life.d.place[kl]).slice(0,260),dom:Bud.B.map(b=>[b.plan&&b.plan.id,b.kr&&b.kr.length,b.kr&&b.kr.filter(k=>k.ok).length,b.drz.length])}
