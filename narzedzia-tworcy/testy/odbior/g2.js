// asfalt od nawierzchni do ziemi z zapisem w połowie
var zd=0;
const out=[],y=gra.you;const T0=ARG||'2';
const na=(x,z,h)=>{y.x=x;y.z=z;y.h=h;y.y=0;K(3);y.x=x;y.z=z;y.h=h};
const szukaj=t=>{const W=t===4?.5:1.25;for(let r=6;r<90;r+=1)for(let a=0;a<6.28;a+=.2){const x=Math.round((Math.cos(a)*r+20)*4)/4,z=Math.round((Math.sin(a)*r+20)*4)/4;let ok=1;for(let i=-W;i<=W&&ok;i+=.25)for(let j=-W;j<=W&&ok;j+=.25)if(Lopata.twardo(x+i,z+j)!==t)ok=0;if(ok&&!Lopata.zakaz(x,z)&&gra.free(x,z,.5)&&gra.free(x,z-.66,.5)&&!Lopata.zakaz(x,z+1.4))return[x,z]}return null};
const vol=()=>{let H=0,U=0,D=0,G=0;for(const p of Ziemia.POLA)if(p.wol)for(let k=0;k<p.H.length;k++){if(p.H[k]>0)G+=p.H[k];else D-=p.H[k];U+=p.U[k]}return `kopiec ${(G/16).toFixed(3)} dół ${(D/16).toFixed(3)} gruz ${(U/16).toFixed(3)}`};
const krok=n=>{for(let i=0;i<n;i++)K(1)};
const q=szukaj(+T0);na(q[0],q[1]-.66,0);Lopata.start('szpadel');let seria='';
for(let i=0;i<34;i++){if(Life.d.need.e<30)Life.d.need.e=90;y.x=q[0];y.z=q[1]-.66;y.h=0;const t=Lopata.coTu();if(!t.q.t){const w=t.q.narz;out.push(`${i}: ${t.m.id} ${t.m.d.toFixed(2)} „${t.q.wsk}” → ${w}`);Lopata.zmien(w);continue}
 const w=t.m.id+'/'+t.q.t;if(w!==seria){seria=w;out.push(`${i}: ${Lopata.tr.n} ${t.q.t} ${t.m.id} ${vol()}`)}Lopata.kop();if(!Prace.robi&&Lopata.tr.n==='mlot'){}for(let j=0;j<900&&(Prace.robi||j<2);j++)K(1);krok(22);
 if(i===3||i===12||i===13||i===24){Lopata.zapiszJuz();const a=vol(),s=JSON.stringify(Life.d.city.kop).length;Lopata.wczytaj();out.push('ZAPIS '+a+' | po '+vol()+' | znaków '+s);Lopata.start(t.q.t==='kop'?'lopata':'mlot')}
 zd=(typeof zd==="undefined"?0:zd)+1;if(zd===3||zd===9||zd===22){Ziemia.tick(1);Z(q[0]+2.6,2.6,q[1]-2.4,q[0],-.2,q[1]);await S("k"+zd)}}
out.push(vol(),'energia '+Life.d.need.e.toFixed(0),JSON.stringify(Life.d.city.narz),JSON.stringify(Life.d.city.plyty||0));
// zasypanie i odtworzenie
for(let i=0;i<9;i++){Life.d.need.e=90;y.x=q[0];y.z=q[1]-.66;y.h=0;Lopata.zasyp(4);for(let j=0;j<2000&&(Prace.robi||j<3);j++)K(1);krok(20);}
out.push('zasypane: '+vol()+' h='+Ziemia.h(...q).toFixed(2));
for(let i=0;i<10;i++){y.x=q[0];y.z=q[1]-.8;y.h=0;Lopata.ubij();for(let j=0;j<600&&(Prace.robi||j<3);j++)K(1)}out.push('ubite h='+Ziemia.h(...q).toFixed(2));Life.d.coin=200;Lopata.odtworz();for(let j=0;j<900&&(Prace.robi||j<3);j++)K(1);out.push('po odtworzeniu '+Grunt.co(...q).id+' '+vol()+' monety '+Life.d.coin);Z(q[0]+2.6,2.6,q[1]-2.4,q[0],-.2,q[1]);await S('kon');
return out.join('\n')
