const out=[],y=gra.you;let msg=[];const say0=gra.say;const H=document.getElementById('say')||{};
const zl=n=>{const o=[];for(let i=0;i<n;i++){K(1);}return o};
const stan=()=>{let v=0,n=0,u=0;for(const p of Ziemia.POLA)if(p.wol){n++;for(let k=0;k<p.H.length;k++){v+=Math.abs(p.H[k]);u+=p.U[k]}}return{pola:n,H:+v.toFixed(3),U:+u.toFixed(2)}};
const na=(x,z,h)=>{y.x=x;y.z=z;y.h=h;y.y=0;K(3);y.x=x;y.z=z;y.h=h;gra.hero.g.position.set(x,World.y(x,z),z)};
const szukaj=t=>{const W=t===4?.5:1.25;for(let r=6;r<90;r+=1)for(let a=0;a<6.28;a+=.2){const x=Math.round((Math.cos(a)*r+20)*4)/4,z=Math.round((Math.sin(a)*r+20)*4)/4;let ok=1;for(let i=-W;i<=W&&ok;i+=.25)for(let j=-W;j<=W&&ok;j+=.25)if(Lopata.twardo(x+i,z+j)!==t)ok=0;if(ok&&!Lopata.zakaz(x,z)&&gra.free(x,z,.5)&&gra.free(x,z-.66,.5)&&!Lopata.zakaz(x,z+1.4)&&Math.abs(World.y(x,z)-World.y(x,z-1.5))<.1)return[x,z]}return null};
const rob=async(n,ile)=>{Lopata.zmien(n);for(let i=0;i<ile;i++){Lopata.kop();for(let j=0;j<900&&(Prace.robi||j<3);j++)K(1)}for(let j=0;j<40;j++)K(1)};
Life.d.need.e=100;for(const [nm,t] of [['asfalt',2],['plyty',4],['beton',1]]){const q=szukaj(t);if(!q){out.push(nm+' BRAK');continue}na(q[0],q[1]-.66,0);Lopata.start('szpadel');const m=Lopata.coTu();const a=stan(),L=Snd.lamie;await rob('szpadel',3);const b=stan();out.push(nm,JSON.stringify(q),m.m.id,'wskazówka:',m.q.wsk,'przed',JSON.stringify(a),'po',JSON.stringify(b),'przycisk',Lopata.nearby().map(q=>q[1]).join('|'));Lopata.koniec();}
// trawa obok chodnika: celuję w płyty
{let q=null;for(let x=-60;x<60&&!q;x+=.25)for(let z=-60;z<60&&!q;z+=.25)if(Lopata.twardo(x,z)===0&&Lopata.twardo(x,z+.66)===4&&!Lopata.zakaz(x,z+.66)&&gra.free(x,z,.5))q=[x,z];na(q[0],q[1],0);Lopata.start('szpadel');out.push('stoję na trawie '+Grunt.co(q[0],q[1]).id+' celuję '+Lopata.coTu().m.id+' → '+Lopata.coTu().q.wsk);Lopata.koniec()}
return out.join('\n')
