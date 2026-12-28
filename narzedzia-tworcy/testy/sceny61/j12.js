// j12: 18+: sami dorośli wśród przechodniów, policja tylko z policyjnym wyposażeniem, też w deszczu
for(let i=0;i<200&&!Ventura.gotowe;i++)await new Promise(r=>setTimeout(r,100));
const Y=gra.you,O=5376,o={ludzi:0,dzieci:0,role:{},polParasol:0,pol:0,rol:0};HUD(0);const t0=performance.now();let m=0;
for(const [x,z,g,d] of [[0,10,10,0],[300,-60,13,0],[-500,-176,15,1],[545,-275,8,0],[-60,-60,17,1],[-300,-90,12,1],[480,-80,20,0],[100,-176,16,0],[-670,-300,9,0],[0,10,14,1]]){if(performance.now()-t0>60000)break;Life.d.t=g*60;Pogoda.ustaw(d?'deszcz':'slonce',200);Object.assign(Y,{x:O+x,z:O+z,sy:undefined,y:0});for(let a=0;a<4;a++){K(40);await new Promise(r=>setTimeout(r,60))}for(const n of Miasto.piesi){o.ludzi++;if((n.p&&n.p.size||1)<.9)o.dzieci++;const r=n.co&&n.co.r||'-';o.role[r]=(o.role[r]||0)+1}for(const n of [...gra.npcs,...Miasto.piesi])if(n.u&&/olicj/.test(n.name||'')){o.pol++;if(n.u.par||n.co&&(n.co.L||n.co.P))o.polParasol++}m++}
o.miejsc=m;return JSON.stringify(o)
