// Budowanie z prawdziwych materiałów.
const Bud = (() => {
  const TH = window.THREE, PI = Math.PI;
  // klucz: nazwa, wymiary [x, y, z], cena, kolor
  const MAT = {
    pustak: ['Pustak', [1, .5, .5], 2, '#c9c3b8'], cegla: ['Cegła', [.5, .25, .25], 1, '#c4583c']
  };
  const kit = n => memo('bud' + n, () => { const k = new Kit(), [, s, , c] = MAT[n];
    if (n === 'pustak') { k.rb(c, .98, .48, .48, .02, 0, 0, 0); for (const x of [-.25, .25]) k.box('#8f897e', .34, .01, .3, x, .243, 0, { f: 1 }); for (const z of [1, -1]) for (const x of [-.33, 0, .33]) k.box('#b3ada1', .06, .44, .012, x, 0, z * .243, { f: 1 }); }
    else k.rb(c, s[0] - .02, s[1] - .02, s[2] - .02, .02, 0, 0, 0);
    return k; });
  return { MAT, kit };
})();
