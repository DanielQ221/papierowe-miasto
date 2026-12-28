// widoki do oceny grafiki: ARG = godzina[,miejsce]; miejsca: stare, dom, sv, kraina
const [go,mi]=ARG.split(','),G=gra,Y=G.you;for(let i=0;i<200&&!Ventura.gotowe;i++)await new Promise(r=>setTimeout(r,100));HUD(0);Life.d.t=+go*60;const O=5376;
const V={stare:[[14,2.6,30,0,2,0],[-9,2.2,-24,-14,2,-60],[24,3,-6,40,2.4,-24],[4,6,62,-6,1,24]],sv:[[O-60,2.6,O+12,O-20,3,O-6],[O+24,2.8,O-60,O+60,4,O-110],[O-160,2.6,O-40,O-120,6,O-90],[O+140,3,O+30,O+200,3,O-20]]};
const kr=V[mi]?null:mi;let L=V[mi];if(kr){const [i,j]=World.where(kr),x=i*224,z=j*224;L=[[x+5,2.6,z+26,x-4,2,z],[x+18,3,z-20,x+40,2,z-46],[x-14,2.4,z+40,x-40,2.4,z+60],[x+40,8,z+50,x,1,z]]}
const p0=L[0];if(p0[0]>4000)Miasto.przenies(p0[0],p0[2],0);else Object.assign(Y,{x:p0[0]+2,z:p0[2],y:0,by:undefined,sy:undefined});if(kr)Miasto.przenies(p0[0],p0[2],0);K(60);let n=0;for(const [x,h,z,a,b,c] of L){Object.assign(Y,{x:x+3,z:z+2,sy:undefined,by:undefined});K(12);const y=World.y(x,z);Z(x,y+h,z,a,World.y(a,c)+b,c);await S(n++)}return 1
