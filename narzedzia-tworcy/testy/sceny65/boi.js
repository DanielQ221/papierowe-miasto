const G=gra,Y=G.you;HUD(0);G.set.help=false;Life.d.t=720;Pogoda.odRazu('slonce');const V=VENTURA,OX=5376,OZ=5376,o=[];
const q=V.kwartaly.find(q=>q.typ==='stadion');const px=(q[0]+q[2])/2+OX,pz=(q[1]+q[3])/2+OZ;o.push('stadion',[q[0],q[1],q[2],q[3]].map(v=>v|0).join(),px|0,pz|0);City.jumpTo(px,pz,0);K(30);
const y=World.y(px,pz);o.push('y',y,'wolne',G.api.free(px,pz,1));R();Z(px,y+34,pz+40,px,y,pz);await S('0');Z(px+14,y+2,pz,px-10,y+1,pz);await S('1');
let m='';for(let dz=-30;dz<=30;dz+=3){for(let dx=-42;dx<=42;dx+=3)m+=G.api.free(px+dx,pz+dz,.7)?'.':'#';m+='\n'}o.push('\n'+m);
let p='';for(let zz=11;zz<=56;zz+=3){for(let xx=-240;xx<=240;xx+=5)p+=World.wet(OX+xx,OZ+zz)?'~':G.api.free(OX+xx,OZ+zz,.9)?'.':'#';p+=' '+zz+'\n'}o.push('\n'+p);return o.join(' ')
