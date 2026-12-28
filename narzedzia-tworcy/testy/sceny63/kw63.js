const V=Ventura.V;const o=V.kwartaly.map((k,i)=>[i,V.typy[i],...(k.map?k.map(v=>typeof v==='number'?Math.round(v):v):[JSON.stringify(k)])].join(','));return o.join(' ; ')
