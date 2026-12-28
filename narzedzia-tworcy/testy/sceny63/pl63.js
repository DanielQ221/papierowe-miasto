// pl63: piasek w San Venturze: gdzie jest plaża
const o=[];const x0=5376;for(let z=-60;z<=60;z+=4){let s=String(z).padStart(4)+' ';for(let x=-760;x<=760;x+=16){const X=x+x0,Z=z+x0;s+=World.wet(X,Z)?'~':Ventura.tu(X,Z)?({sand:'s',grass:'g',road:'='}[World.surf(X,Z)]||String(World.surf(X,Z))[0]):' '}o.push(s)}return o.join('\n')
