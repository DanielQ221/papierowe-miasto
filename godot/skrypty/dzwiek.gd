# Dźwięki: otoczenie miesza się według miejsca i pory, silnik według obrotów, głosy ludzi z polskich nagrań
class_name Dzwiek
extends Node3D

var gra: Node
var S := {}
var tla := {}
var sil := AudioStreamPlayer.new()
var opony := AudioStreamPlayer.new()
var klak := AudioStreamPlayer.new()
var pula: Array[AudioStreamPlayer3D] = []
var glosy: Array[AudioStreamPlayer3D] = []
var obce: Array[AudioStreamPlayer3D] = []
var spis: Array = []
var _g := {}
var _i := 0
var obr := .2
var bieg := 0
var _mew := 6.0
var _cisza := 0.0
var _n := 0
const STACJE := [["palma", "Palma FM"], ["fala", "Fala 88"], ["mewa", "Radio Mewa"]]
var rad := AudioStreamPlayer.new()
var _ra := -1        # co gra teraz
var _rn := -1        # co ma grać poza autem

func _ready() -> void:
	for n in ["silnik", "silnik_v8", "morze", "miasto", "ptaki", "swierszcze", "klakson", "pisk", "wiatr"]:
		var a: AudioStreamWAV = load("res://dzwieki/%s.wav" % n); a.loop_mode = AudioStreamWAV.LOOP_FORWARD; a.loop_begin = 0; a.loop_end = int(a.get_length() * a.mix_rate); S[n] = a
	for n in ["mewa1", "mewa2", "stuk", "stuk_maly", "drzwi", "plusk", "odkrycie", "klik", "rozrusznik", "krok_b0", "krok_b1", "krok_b2", "krok_p0", "krok_p1", "krok_p2", "krok_d0", "krok_d1", "krok_d2", "moneta", "wygrana", "pudlo", "ton", "zbierz", "dzwonek", "hau", "hau2", "miau", "muu", "bee", "ihaha", "kwa", "ko", "gru", "chrum", "skrzydla", "kup", "gwizdek", "tik", "krotkofalowka", "aparat", "klakson1", "grzmot"]: S[n] = load("res://dzwieki/%s.wav" % n)
	for n in ["Otoczenie", "Efekty", "Glosy", "Muzyka"]: AudioServer.add_bus(); AudioServer.set_bus_name(AudioServer.bus_count - 1, n)
	for n in ["morze", "miasto", "ptaki", "swierszcze", "wiatr"]: var a := AudioStreamPlayer.new(); a.stream = S[n]; a.volume_db = -80; a.bus = "Otoczenie"; add_child(a); a.play(randf() * 3); tla[n] = a
	for a: AudioStreamPlayer in [sil, opony, klak]: a.bus = "Efekty"; a.volume_db = -80; add_child(a)
	rad.bus = "Muzyka"; rad.volume_db = -9; add_child(rad); opony.stream = S.pisk; klak.stream = S.klakson
	for i in 10: var a := AudioStreamPlayer3D.new(); a.unit_size = 7; a.max_distance = 90; a.bus = "Efekty"; add_child(a); pula.append(a)
	for i in 3: var a := AudioStreamPlayer3D.new(); a.unit_size = 6; a.max_distance = 45; a.bus = "Glosy"; add_child(a); glosy.append(a)
	for i in 4: var a := AudioStreamPlayer3D.new(); a.stream = S.silnik; a.unit_size = 5; a.max_distance = 70; a.volume_db = -14; a.bus = "Efekty"; a.set_meta("au", false); add_child(a); obce.append(a)
	spis = JSON.parse_string(FileAccess.get_file_as_string("res://glosy/spis.json"))

func graj(n: String, gdzie = null, db := 0.0, ton := 1.0) -> void:
	_i = (_i + 1) % pula.size(); var a := pula[_i]; a.stream = S[n]; a.volume_db = db; a.pitch_scale = ton * randf_range(.95, 1.05); a.global_position = gdzie if gdzie != null else gra.srodek(); a.play()

func radio(n: int) -> void: _rn = n
func _radio() -> void:   # w aucie gra wybrana stacja, w środku magnetofon, a w kinie muzyka do filmu
	var c: int = gra.stacja if gra.auto and gra.zaj.film_.is_empty() else _rn
	if c == _ra: return
	_ra = c; if c < 0: rad.stop(); return
	var f := "res://radio/%s.ogg" % STACJE[c][0]; if not S.has(f): S[f] = load(f); (S[f] as AudioStreamOggVorbis).loop = true
	rad.stream = S[f]; rad.play(fposmod(gra.sw.czas, S[f].get_length()))

func krok(n: String, v: float) -> void: graj("krok_%s%d" % [n, randi() % 3], null, lerpf(-17, -8, v), randf_range(.94, 1.06))

# zdanie z danej grupy, zwraca tekst; postać dostaje na stałe jeden głos
func mow(kto: String, kat: String, gdzie: Vector3) -> String:
	var pw: Array = {B = ["m", "d"], G = ["k", "d"], M = ["m", "o"], W = ["k", "o"]}.get(kto[0], ["k", "d"] if kto in ["h0", "h2", "h8"] else (["k", "o"] if kto in ["h4", "h7", "h9"] else (["m", "d"] if kto in ["h1", "h3"] else ["m", "o"])))
	if not _g.has(kto):
		var L := []; for v: Dictionary in spis: if v.p == pw[0] and v.w == pw[1]: L.append(v)
		if L.is_empty(): return ""
		_g[kto] = L[absi(kto.hash()) % L.size()]
	var g: Dictionary = _g[kto]; if not g.k.has(kat): return ""
	var W: Array = g.k[kat].filter(func(q): return not ("łaś" in q[2] or "łeś" in q[2] or "zimno" in q[2] or "padać" in q[2])); if W.is_empty(): return ""
	var k: Array = W[randi() % W.size()]
	for a in glosy:
		if a.playing: continue
		var f := "res://glosy/%d.mp3" % int(g.f); if not S.has(f): S[f] = load(f)
		a.stream = S[f]; a.global_position = gdzie + Vector3(0, 1.5, 0); a.play(maxf(0, k[0] - .03)); get_tree().create_timer(k[1] + .1).timeout.connect(a.stop); return k[2]
	return ""

func db(a: AudioStreamPlayer, cel: float, dt: float) -> void: a.volume_db = linear_to_db(move_toward(db_to_linear(a.volume_db), cel, dt * .8) + .00001)

func _process(dt: float) -> void:
	if gra == null: return
	_n += 1; var p: Vector3 = gra.srodek(); var noc: float = gra.sw.noc; var mia := Teren.miasto(p.x, p.z); var mo := clampf(1.0 - (Teren.brzeg(p.x) - p.z) / 95.0, 0, 1) * (1.0 - smoothstep(12.0, 45.0, p.y)); _radio(); var wn: float = .12 if p.y > 700 else 1.0; if p.y > 700: noc = maxf(noc, .6); mo = 0.0
	db(tla.morze, mo * mo * .6, dt); db(tla.miasto, mia * lerpf(.3, .18, noc) * wn, dt); db(tla.ptaki, ((1.0 - mia) * (1.0 - noc) * .2 + .02 * (1.0 - noc)) * wn, dt); db(tla.swierszcze, noc * (.16 * (1.0 - mia) + .03) * wn, dt)
	_mew -= dt; if _mew < 0: _mew = randf_range(7, 19); if mo > .35 and noc < .5: var a := randf() * TAU; graj(["mewa1", "mewa2"][randi() % 2], p + Vector3(cos(a) * 24, 14, sin(a) * 24), -4)
	var au: Auto = gra.auto
	if au:
		var v := absf(au.v); var B: Array = [0.0, .2, .38, .58, .8, 1.05]; var vm: float = au.D[2]; var u := v / vm
		if u > B[mini(bieg + 1, 5)] and bieg < 4: bieg += 1
		elif bieg > 0 and u < B[bieg] - .05: bieg -= 1
		var ro := clampf((u - B[bieg] * .55) / (B[bieg + 1] - B[bieg] * .55), 0, 1); var cel := .22 + .7 * ro + (.12 * absf(au.gaz)); if au.poslizg > .4 and au.gaz > 0: cel += .15
		obr = lerpf(obr, cel, minf(1, dt * 7)); var st: AudioStream = S.silnik_v8 if au.rodz in ["sport", "pickup", "bus", "suv"] else S.silnik
		if sil.stream != st: sil.stream = st
		if not sil.playing: sil.play()
		sil.pitch_scale = lerpf(.55, 2.5, obr); db(sil, .16 + .2 * absf(au.gaz) + .08 * obr, dt * 3); if not opony.playing: opony.play()
		db(opony, clampf((au.poslizg - .2) * .5, 0, .35) if v > 4 else 0.0, dt * 5); opony.pitch_scale = clampf(.8 + v * .012, .8, 1.3); db(tla.wiatr, clampf((v - 14) / 40, 0, .4), dt)
	else: db(sil, 0, dt * 2); db(opony, 0, dt * 3); db(tla.wiatr, clampf((p.y - 45) / 160, 0, .2) if p.y < 700 else 0.0, dt)
	var kl: bool = gra.trabi and au != null; db(klak, .4 if kl else 0.0, dt * 14); if kl and not klak.playing: klak.play()
	if not kl and klak.playing and klak.volume_db < -60: klak.stop()
	if _n % 12 == 0:   # silniki najbliższych aut
		var L: Array = gra.ruch.auta.filter(func(a): return a.global_position.distance_squared_to(p) < 4900.0); L.sort_custom(func(a, b): return a.global_position.distance_squared_to(p) < b.global_position.distance_squared_to(p))
		for i in obce.size(): var a := obce[i]; a.set_meta("au", L[i] if i < L.size() else false); a.stream_paused = i >= L.size(); if i < L.size() and not a.playing: a.play(randf())
	for a in obce: var o = a.get_meta("au"); if typeof(o) == TYPE_OBJECT and is_instance_valid(o): a.global_position = o.global_position + Vector3(0, .6, 0); a.pitch_scale = lerpf(a.pitch_scale, .6 + fposmod(o.v, 8.0) * .07 + o.v * .02, dt * 4)
