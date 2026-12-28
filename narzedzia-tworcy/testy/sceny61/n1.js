// n1: ile trójkątów i wywołań w nocy; ARG x,z,yaw,godz;...
for(let i=0;i<200&&!Ventura.gotowe;i++)await new Promise(r=>setTimeout(r,100));
const Y=gra.you,O=5376,o=[],ren=gra.ren;HUD(0);let k=0;for(const w of ARG.split(';')){const [x,z,yw,h]=w.split(',').map(Number);Life.d.t=h*60;Object.assign(Y,{x:x+O,z:z+O,sy:undefined,y:0,yaw:yw,h:yw});for(let i=0;i<5;i++){K(30);await new Promise(r=>setTimeout(r,60))}
const li=(f)=>{const s=[];gra.S.traverseVisible(q=>{});return s};ren.info.autoReset=false;ren.info.reset();R();const q={...ren.info.render};ren.info.autoReset=true;
// podział: po rodzicach pierwszego poziomu
const T=new Map();const fr=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(gra.cam.projectionMatrix,gra.cam.matrixWorldInverse));gra.S.traverseVisible(m=>{if(!m.isMesh||!m.geometry)return;if(m.frustumCulled&&!fr.intersectsObject(m))return;const g=m.geometry,c=g.index?g.index.count:g.attributes.position?g.attributes.position.count:0,dr=Math.min(c,g.drawRange.count),t=dr/3*(m.isInstancedMesh?m.count:g.isInstancedBufferGeometry?g.instanceCount:1);let a=m;while(a.parent&&a.parent!==gra.S)a=a.parent;const nm=(a.name||'')+'/'+(m.name||m.material&&(m.material.name||m.material.type)||'')+(m.isSkinnedMesh?'/kosci':'')+(m.isInstancedMesh?'/inst':'')+(m.castShadow?'*':'');const e=T.get(nm)||[0,0];e[0]+=t;e[1]++;T.set(nm,e)});
o.push([w,Math.round(q.triangles/1000)+'k',q.calls,[...T].sort((a,b)=>b[1][0]-a[1][0]).slice(0,9).map(([n,e])=>n+':'+Math.round(e[0]/1000)+'k/'+e[1]).join('  ')]);await S(k++)}
return o.map(q=>q.join(' | ')).join('\n')
