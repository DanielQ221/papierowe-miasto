// j4: dziury w ziemi: z ilu punktów widać tło zamiast ziemi. ARG x,z,yaw;...
for(let i=0;i<200&&!Ventura.gotowe;i++)await new Promise(r=>setTimeout(r,100));
const Y=gra.you,O=5376;HUD(0);Life.d.t=11*60;let i=0;const out=[];for(const q of ARG.split(';')){const [x,z,yaw,cz]=q.split(',').map(Number);Object.assign(Y,{x:O+x,z:O+z,sy:undefined,y:0});for(let k=0;k<(cz||2);k++){K(45);await new Promise(r=>setTimeout(r,300))}gra.hero.g.visible=false;Z(O+x-Math.sin(yaw)*12,9,O+z-Math.cos(yaw)*12,O+x+Math.sin(yaw)*10,.6,O+z+Math.cos(yaw)*10);await S(i++)}
return JSON.stringify(out)
