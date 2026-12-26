// kierowca i pasażer w każdym rodzaju auta: widok z boku i z przodu, pomiar głowy względem dachu
Pogoda.ustaw('slonce',1);const y=gra.you;y.x=0;y.z=-60;K(3);HUD(false);const KIN=(ARG||'auto,miejski,sedan,kombi,suv,jeep,pickup,taxi,van,sport,policja,karetka').split(',');const out=[];
const P=[{skin:'#f1c39f',hair:'#5a3b28',top:'#e5483a',leg:'#7a4a34',style:'czapka',cap:'#ffc93c'},{skin:'#f1c39f',hair:'#c8862f',top:'#d05fa8',leg:'#3f6fd2',style:'kucyk'}];const kosz=[];
for(const k of KIN){for(const o of kosz.splice(0))gra.S.remove(o);const c=car(k,'#b9bec6','');gra.S.add(c);kosz.push(c);const u=c.userData;c.position.set(0,World.y(0,-22),-22);c.rotation.y=0;if(u.kierM){u.kierM.m.visible=false}
const m=human(P[0]),q=human(P[1]);const ok=mount(c,m);u.auto=1;let pas=0;if(!u.two&&!/koparka|heli|traktor/.test(k)){mount(c,q,1);pas=1}for(let i=0;i<24;i++){moveCar(u,1/30,0,0,0,0,0);if(pas)moveHuman(q.userData,1/30,0,'sit')}c.updateMatrixWorld(true);
const g=new THREE.Vector3();m.userData.bones[2].getWorldPosition(g);let top=-9;const sk=m.userData.lod?m.userData.lod.a:null;if(sk){const A=sk.geometry.attributes,v=new THREE.Vector3();for(let i=0;i<A.position.count;i+=3){v.fromBufferAttribute(A.position,i);sk.boneTransform(i,v);sk.localToWorld(v);if(v.y>top)top=v.y}}
out.push(k+' głowa '+(top-c.position.y).toFixed(2)+' dach '+(u.spec.wys||0).toFixed(2)+' skala '+m.scale.x.toFixed(2)+' '+(ok===false?'NIE USIADŁ':''));
const s=u.spec.seat||[0,1,0];Z(4.2,1.7,-22+s[2]+.3,0,1.15,-22+s[2]);await S(k+'_b');Z(1.9,2.1,-22+(u.spec.L||2.3)+2.2,0,1.1,-22+s[2]);await S(k+'_p');}
return out.join('\n');
