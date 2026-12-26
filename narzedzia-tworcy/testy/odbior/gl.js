// pomiar grup głośności: ile energii daje dźwięk przy niskim, średnim, wysokim i wyłączonym
const o=[];Snd.init();await new Promise(r=>setTimeout(r,300));const A=Snd.A;if(!A)return'brak A';const an=A.createAnalyser();an.fftSize=2048;Snd.fx.connect(an);Poz.ustaw('gsil',{wyl:1,l:1});Poz.ustaw('gsyr',{wyl:1,l:1});const D=new Float32Array(2048);
const mier=async(f,ms)=>{f();let s=0,n=0,t=performance.now();while(performance.now()-t<ms){await new Promise(r=>setTimeout(r,25));an.getFloatTimeDomainData(D);for(const v of D)s+=v*v;n+=D.length}return Math.sqrt(s/n)};
for(const[id,f]of[['gnarz',()=>Snd.wiertarka?Snd.hammer():0],['gpog',()=>Snd.grom?Snd.thunder():0],['ggra',()=>Snd.land()]]){const w=[];for(const v of[0,1,2,{wyl:1,l:1}]){Poz.ustaw(id,v);await new Promise(r=>setTimeout(r,250));w.push((await mier(f,450)).toFixed(4))}Poz.ustaw(id,1);o.push(id+' nisko/średnio/wysoko/wył '+w.join(' '))}
for(const id of['gsyr'])for(const v of[0,1,2,{wyl:1,l:1}]){Poz.ustaw(id,v);await new Promise(r=>setTimeout(r,400));o.push(id+' '+JSON.stringify(v)+' '+Poz.w[id])}
return o.join('\n')
