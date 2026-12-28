// r1: szuka „błony” między ręką a tułowiem: trójkąty łączące kość ręki z tułowiem poniżej pachy
const out=[];const bad=[];
for(const K0 of ['M','W'])for(let i=0;i<28;i++){const p={...FOLK[K0][i]};if(!p)continue;for(const kr of [0,'#3f5f8a'])for(const sk of [0,1]){if(sk&&K0==='M')continue;const q={...p,coat:kr,skirt:sk?'#334455':0,dress:0,rob:''};if(K0==='M'&&i>5||K0==='W'&&i>5)continue;const g=human(q,LUDZ),G=g.userData.lod.a.geometry,P=G.attributes.position,B=G.attributes.skinIndex,W=G.attributes.skinWeight,I=G.index.array;
const arm=v=>{let a=0;for(let j=0;j<4;j++){const b=B.getComponent(v,j);if(b>=3&&b<=6)a+=W.getComponent(v,j)}return a};let n=0,ym=9,yx=0;for(let t=0;t<I.length;t+=3){const a=[0,1,2].map(j=>arm(I[t+j])),y=[0,1,2].map(j=>P.getY(I[t+j]));if(Math.max(...a)-Math.min(...a)>.5&&Math.min(...y)<1.56){n++;ym=Math.min(ym,...y);yx=Math.max(yx,...y)}}
if(n){const k=K0+(kr?'+plaszcz':'')+(sk?'+spodnica':'');const o=out[k]=out[k]||[];o.push([i,n,+ym.toFixed(2),+yx.toFixed(2)])}}}
return Object.entries(out).map(([k,v])=>k+' '+JSON.stringify(v)).join('\n')||'czysto'
