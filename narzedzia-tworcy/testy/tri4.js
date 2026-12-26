(async()=>{const [b,p]=await require('./lib2')({width:400,height:800},true);await p.click('#play');
for(const [x,z] of [[20,16],[234,40]]){await p.evaluate(([x,z])=>Object.assign(gra.you,{x,z,yaw:.9,y:0,by:undefined,sy:undefined}),[x,z]);await p.waitForTimeout(6000);console.log(process.env.D?'v3':'v4',x,JSON.stringify(await p.evaluate(()=>gra.info())))}await b.close()})()
