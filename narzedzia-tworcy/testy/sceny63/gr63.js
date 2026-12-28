// gr63: oczami gracza: miejsca x,z,yaw,h;... z HUD-em; ARG poj='1' dodatkowo z autem
if(typeof Ventura!=='undefined')for(let i=0;i<200&&!Ventura.gotowe;i++)await new Promise(r=>setTimeout(r,100));
const Y=gra.you;let i=0;const o=[];for(const q of ARG.split(';')){const [x,z,yaw,h,jaz]=q.split(',').map(Number);Life.d.t=(h||11)*60;Object.assign(Y,{x,z,y:0,sy:undefined,by:undefined,yaw:yaw*Math.PI/180,h:yaw*Math.PI/180});gra.api.keys.clear();for(let k=0;k<8;k++){K(20);await new Promise(r=>setTimeout(r,60))}gra.api.keys.add('ArrowUp');K(45);gra.api.keys.clear();K(6);gra.frame?gra.frame(1,.033):R();R();await S(i++);o.push([Y.x|0,Y.z|0,World.where?World.where(1):0,document.getElementById('act')?.textContent])}
return o
