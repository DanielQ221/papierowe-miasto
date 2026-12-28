// Kierowcy aut na ulicach. Zamiast żywego szkieletu w każdym aucie jest zwykła postać usadzona raz za kierownicą
// i zapisana jako jedna nieruchoma siatka. Wygląda jak przechodzień, a kosztuje tyle co kawałek karoserii.
const Kier = (() => {
  const TH = window.THREE, BEZ = /^(bus|koparka|heli|rower|motor|motocykl|policjamoto)$/, gotowe = new Map(), nr = {};
  const COP = { skin: '#eebb95', hair: '#5a3b28', top: '#1e3566', leg: '#1d2c4d', shoe: '#26242b', style: 'czapka', cap: '#1e3566', badge: 1, vest: 1 };
  const MED = { skin: '#f1c39f', hair: '#5a3b28', top: '#e5483a', leg: '#2f3a55', style: 'krotkie', vest: 1 }, STRAZ = { skin: '#f1c39f', hair: '#5a3b28', top: '#d8322a', leg: '#38333a', style: 'kask', cap: '#ffd23f', vest: 1 }, ROB = { skin: '#e9b48c', hair: '#5a3b28', top: '#f08a24', leg: '#3a4a63', style: 'krotkie', vest: 1 };
  const ma = kind => REAL && !BEZ.test(kind) && !Zas.ma(kind);
  // zwykłe auta prowadzą dorośli z ulicy, a wozy służb ich załogi
  function osoby(kind) {
    if (/^policja/.test(kind)) return [COP, { ...COP, skin: '#c98d5b', hair: '#2f2320' }]; if (kind === 'karetka') return [MED]; if (kind === 'straz') return [STRAZ]; if (/^(wywrotka|gruszka)$/.test(kind)) return [ROB];
    const M = FOLK.M.filter(p => !p.hat && !p.cane), W = FOLK.W.filter(p => !p.hat && !p.cane && !/^(afro|kok|loki)$/.test(p.style)); return [M[0], W[1], M[2], W[3], M[5], W[4]].filter(Boolean);
  }
  // pozy kości są już policzone: punkty modelu przechodzą do układu nadwozia, a podudzia schowane pod deską odpadają
  const mA = new TH.Matrix4(), mB = new TH.Matrix4(), mN = new TH.Matrix3(), v = new TH.Vector3();
  function wypiecz(m, geo, rodzic, nogi) {
    const sk = m.userData.lod.a, S = sk.skeleton, A = geo.attributes, n = A.position.count, P = new Float32Array(n * 3), N = new Float32Array(n * 3), M = [], K = [], si = A.skinIndex, sw = A.skinWeight; mB.copy(rodzic.matrixWorld).invert();
    for (let i = 0; i < S.bones.length; i++) { M[i] = mA.multiplyMatrices(mB, S.bones[i].matrixWorld).multiply(S.boneInverses[i]).multiply(sk.bindMatrix).clone(); K[i] = mN.setFromMatrix4(M[i]).clone(); }
    const gl = new Uint8Array(n), waga = (i, k) => k ? k === 1 ? sw.getY(i) : k === 2 ? sw.getZ(i) : sw.getW(i) : sw.getX(i), kosc = (i, k) => k ? k === 1 ? si.getY(i) : k === 2 ? si.getZ(i) : si.getW(i) : si.getX(i);
    for (let i = 0; i < n; i++) {
      let x = 0, y = 0, z = 0, a = 0, b = 0, c = 0, naj = 0; for (let k = 0; k < 4; k++) { const w = waga(i, k); if (!w) continue; const j = kosc(i, k); if (w > naj) { naj = w; gl[i] = j; } v.fromBufferAttribute(A.position, i).applyMatrix4(M[j]); x += v.x * w; y += v.y * w; z += v.z * w; v.fromBufferAttribute(A.normal, i).applyMatrix3(K[j]); a += v.x * w; b += v.y * w; c += v.z * w; }
      const l = Math.hypot(a, b, c) || 1; P.set([x, y, z], i * 3); N.set([a / l, b / l, c / l], i * 3);
    }
    const G = new TH.BufferGeometry(), I = geo.index.array, O = [], nr2 = new Int32Array(n).fill(-1), L = []; for (let i = 0; i < I.length; i += 3) { if (!nogi && [0, 1, 2].every(q => gl[I[i + q]] === 8 || gl[I[i + q]] === 10)) continue; for (let q = 0; q < 3; q++) { const j = I[i + q]; if (nr2[j] < 0) { nr2[j] = L.length; L.push(j); } O.push(nr2[j]); } }
    const wez = (Z, s, Typ, norm) => { const R = new Typ(L.length * s); L.forEach((j, i) => { for (let q = 0; q < s; q++) R[i * s + q] = Z[j * s + q]; }); return new TH.BufferAttribute(R, s, norm); };
    G.setAttribute('position', wez(P, 3, Float32Array)); G.setAttribute('normal', wez(N, 3, Float32Array)); G.setAttribute('sn', G.attributes.normal); for (const k of ['color', 'tp', 'tn']) if (A[k]) G.setAttribute(k, wez(A[k].array, A[k].itemSize, A[k].array.constructor, A[k].normalized)); G.setIndex(O); G.computeBoundingSphere(); return G;
  }
  function model(g, kind, i, p) {
    const kl = kind + i; if (gotowe.has(kl)) return gotowe.get(kl); const u = g.userData, m = human(p), au = u.auto; let R = null;
    if (mount(g, m)) { u.auto = 1; for (let q = 0; q < 24; q++) moveCar(u, 1 / 30, 0, 0, 0, 0, 0); const r = m.parent; g.updateMatrixWorld(true); const k = m.userData.lod.k, nogi = kind === 'traktor'; R = [wypiecz(m, k.dal(1), r, nogi), wypiecz(m, k.dal(2), r, nogi)]; dismount(g); r.remove(m); u.auto = au; }
    gotowe.set(kl, R); return R;
  }
  // kto: konkretna osoba (kierowca wraca do swojego auta), bez niej kolejna z listy
  function daj(g, kind, kto) {
    const u = g.userData, L = osoby(kind); let i = kto ? Math.max(0, L.findIndex(p => p.top === kto.top && p.hair === kto.hair && p.style === kto.style)) : nr[kind] = ((nr[kind] ?? -1) + 1) % L.length;
    // nowa osoba nie powstaje w trakcie jazdy: na razie siada ktoś gotowy, a nowa czeka na wolną chwilę
    if (!kto && !gotowe.has(kind + i)) for (let q = 1; q < L.length; q++) { const j = (i + L.length - q) % L.length; if (!gotowe.get(kind + j)) continue; if (!czeka.some(c => c[0] === kind && c[1] === i)) czeka.push([kind, i]); i = j; break; }
    const R = model(g, kind, i, L[i]); if (!R) return; if (u.kierM) u.bones[0].remove(u.kierM.m); const m = new TH.Mesh(R[1], Mat.toon); m.castShadow = false; m.receiveShadow = true; m.frustumCulled = false; u.bones[0].add(m); u.kier = L[i]; u.kierM = { m, R, l: 1 };
  }
  // z bliska dokładniejszy, daleko niewidoczny
  function odleglosc(u, d) { const q = u.kierM, l = d < 11 && Jakosc.q.zasieg > .6 ? 0 : d < 75 ? 1 : 2; if (l === q.l) return; q.l = l; q.m.visible = l < 2; if (l < 2) q.m.geometry = q.R[l]; }
  // pierwsza postać dla każdego rodzaju auta powstaje jeszcze przy wczytywaniu
  const DO_GRZANIA = ['auto', 'miejski', 'sedan', 'kombi', 'suv', 'jeep', 'pickup', 'taxi', 'van', 'sport', 'policja', 'policjasuv', 'karetka', 'maluch', 'lanek', 'polon', 'zuczek'];
  function grzej() { const k = REAL && DO_GRZANIA.shift(); if (!k) return false; car(k, k === 'taxi' ? '#f2b632' : '#b9bec6', '', 1); return true; }
  // w wolnej chwili: jedna osoba z kolejki, sadzana na próbę w osobnym aucie
  const czeka = [], wzor = {}; function dorob() { const c = czeka.shift(); if (!c) return false; const g = wzor[c[0]] ??= car(c[0], '#b9bec6', '', 0); model(g, c[0], c[1], osoby(c[0])[c[1]]); return true; }
  return { wypiecz, grzej, dorob, ma, daj, odleglosc, osoby, model };
})();
