// Wybór nagranych polskich głosów z gry Wonderdoodle: node glosy.js <repo> <godot>
const fs=require('fs'),p=require('path'),[,,A,B]=process.argv;global.window=global;eval(fs.readFileSync(p.join(A,'glosy/spis.js'),'utf8'));
const V=GLOSY.v,K=['czesc','gadka','narazie','uwaga','ala','wstaje','zlosc','klakson','podziw','noc','pogoda'],W=[];const ile={ko:7,mo:7,kd:4,md:4,ks:2,ms:2},ma={};
V.forEach((v,i)=>{if(!v||v.r||!fs.existsSync(p.join(A,'glosy/g/'+i+'.mp3')))return;const k=v.p+v.w;ma[k]=(ma[k]||0)+1;if(ma[k]>(ile[k]||0))return;const o={f:i,p:v.p,w:v.w,k:{}};for(const c of K)if(v.k[c])o.k[c]=v.k[c];W.push(o);fs.copyFileSync(p.join(A,'glosy/g/'+i+'.mp3'),p.join(B,'glosy/'+i+'.mp3'));});
fs.writeFileSync(p.join(B,'glosy/spis.json'),JSON.stringify(W));console.log(ma,W.length);
