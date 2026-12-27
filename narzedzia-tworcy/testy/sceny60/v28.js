// motocykl i joystick w mieście
for(let i=0;i<200&&!Ventura.gotowe;i++)await new Promise(r=>setTimeout(r,100));
const Y=gra.you,O=Ventura.OX,P=Ventura.OZ,k=gra.api.keys,o=[];Life.d.t=11*60;
for(const [kd,joy] of [['motor',0],['sedan',1],['quad',0]]){try{Y.x=O-30;Y.z=P+8;K(20);const r=City.spawn(kd,'#2f6fb0',O-40,P-1.5-(joy?0:0),Math.PI/2,'',{ok:1});r.siln=1;Y.x=r.x;Y.z=r.z+1.7;K(3);gra.api.enter(r,1);for(let i=0;i<150&&Y.car!==r;i++)K(1);r.siln=1;gra.set.car=joy?'joy':'arrows';let mx=0,mr=0,ok=1;const st=null;
 for(let i=0;i<150;i++){if(joy&&st){st.y=1;st.x=i>90?.5:0}else{k.add('ArrowUp');if(i>90&&i<120)k.add('ArrowLeft');else k.delete('ArrowLeft')}K(1);mx=Math.max(mx,Math.abs(r.v));mr=Math.max(mr,Math.abs(r.rol||0));if(!isFinite(r.x))ok=0;if(i===88||i===112){R();await S(kd+i)}}
 k.clear();if(st)st.x=st.y=0;o.push([kd,joy,Y.car===r,'v',+(mx*3.6/1.36).toFixed(0),'gy',+(r.gy||0).toFixed(2),'rol',+mr.toFixed(2),ok,'hp',r.hp|0]);gra.leave();K(60);}catch(e){o.push([kd,e.message.slice(0,120)])}}
return JSON.stringify(o)
