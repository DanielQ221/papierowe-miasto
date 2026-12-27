for(let i=0;i<200&&!Ventura.gotowe;i++)await new Promise(r=>setTimeout(r,100));
const Y=gra.you,O=Ventura.OX,P=Ventura.OZ,ren=gra.ren,o=[];const info=()=>{ren.info.autoReset=false;ren.info.reset();R();const q=[ren.info.render.calls,ren.info.render.triangles/1000|0];ren.info.autoReset=true;return q};
for(const [n,x,z] of [['v1',O-40,P+10],['v2',O+4,P-90],['st',50,57],['st2',0,-60],['wies',300,40]]){Y.x=x;Y.z=z;Y.sy=undefined;K(90);for(const [d,p] of [[13,.42],[7.2,.2]]){Y.dist=d;Y.pitch=p;K(40);let m=[0,0];for(let a=0;a<4;a++){Y.yaw=a*1.57+.2;K(3);const q=info();m=[Math.max(m[0],q[0]),Math.max(m[1],q[1])]}o.push([n,d,...m])}}
return JSON.stringify(o)
