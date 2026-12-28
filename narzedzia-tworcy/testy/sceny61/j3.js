for(let i=0;i<200&&!Ventura.gotowe;i++)await new Promise(r=>setTimeout(r,100));
const Y=gra.you,O=5376;HUD(0);Life.d.t=11*60;let i=0;for(const q of ARG.split(';')){const [x,z,dx,dz,h,r]=q.split(',').map(Number);Object.assign(Y,{x:O+x,z:O+z,sy:undefined,y:0});K(90);await new Promise(r=>setTimeout(r,400));K(60);gra.hero.g.visible=false;Z(O+x+dx,h||4,O+z+dz,O+x,.6,O+z);await S(i++)}
