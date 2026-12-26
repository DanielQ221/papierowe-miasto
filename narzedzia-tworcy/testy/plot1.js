// auto w drewniany płot: szybko – łamie, wolno – staje; potem przejście pieszo przez wyłom i obok
HUD(0);const y=gra.you;gra.set.przepisy=false;gra.set.crime=0;const out=[];y.x=57;y.z=27;K(20);
const L=[];for(const [i,j] of [[0,0],[20,0],[-20,0],[0,20],[0,-20]]){const t=World.tile(57+i,27+j);for(const o of t.kr||[])if(o.n==='plot'&&!L.includes(o))L.push(o)}
out.push('płotów '+L.length);const wol=L.filter(o=>{const s=Math.sin(o.ry),c=Math.cos(o.ry);return [1,-1].some(q=>{for(let d=1;d<9;d+=1)if(!gra.free(o.x+s*q*(d+.9),o.z+c*q*(d+.9),1.3))return false;return true})});
let k=0;for(const v of [16,2.5]){const o=wol[k++*7%wol.length];if(!o){out.push('brak miejsca');break}const s=Math.sin(o.ry),c=Math.cos(o.ry);const q=[1,-1].find(q=>{for(let d=1;d<9;d++)if(!gra.free(o.x+s*q*(d+.9),o.z+c*q*(d+.9),1.3))return false;return true});
 const h=Math.atan2(-s*q,-c*q);const w=gra.ride(car('sedan','#3f8fd2',''),o.x+s*q*8,o.z+c*q*8,h,'sedan');w.own='t';w.pal=90;y.x=w.x;y.z=w.z;gra.enter(w,1);for(let i=0;i<(v<5?110:50);i++){if(i<18||v<5)w.v=v;K(1)}const prz=(o.x-w.x)*s*q+(o.z-w.z)*c*q;out.push('v='+v+' złamany '+!!o.off+' auto względem płotu '+(-prz).toFixed(2)+' m, hp '+(w.hp||0).toFixed(0)+' prędkość '+w.v.toFixed(1));Z(w.x+s*q*4+c*3,2.4,w.z+c*q*4-s*3,o.x,.6,o.z);await S('v'+v);gra.leave(1);K(5)}
return out.join('\n');
