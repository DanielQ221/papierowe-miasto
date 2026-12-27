# klikanie w menu myszą i palcem: każda strona, każdy przycisk
extends SceneTree
var G: Node
func guziki() -> Array: return G.menu.find_children("*", "Button", true, false).filter(func(b): return b.is_visible_in_tree())
func traf(b: Button, palcem: bool) -> void:
	var p: Vector2 = root.get_final_transform() * b.get_global_rect().get_center()
	for on: bool in [true, false]:
		if palcem: var e := InputEventScreenTouch.new(); e.index = 0; e.position = p; e.pressed = on; Input.parse_input_event(e)
		else:
			var m := InputEventMouseMotion.new(); m.position = p; m.global_position = p; Input.parse_input_event(m); await process_frame
			var e := InputEventMouseButton.new(); e.button_index = MOUSE_BUTTON_LEFT; e.position = p; e.global_position = p; e.pressed = on; Input.parse_input_event(e)
		await process_frame; await process_frame
func _initialize() -> void:
	RenderingServer.render_loop_enabled = false; G = (load("res://sceny/gra.tscn") as PackedScene).instantiate(); root.add_child(G); while G.miejsca.is_empty(): await process_frame
	for i in 10: await process_frame
	for palcem: bool in [false, true]:
		var co := "palec" if palcem else "mysz"; G.menu.otworz("start"); for i in 4: await process_frame
		for n: String in ["Postać", "Ustawienia", "Graj"]:
			var L := guziki().filter(func(b): return b.text.to_lower().begins_with(n.to_lower())); if L.is_empty(): print("BLAD brak ", n, " ", guziki().map(func(b): return b.text)); continue
			await traf(L[0], palcem); print("KLIK ", co, " ", n, " -> stan '", G.stan, "' gramy ", G.gramy)
			if G.stan != "start" and G.stan != "":
				var W := guziki().filter(func(b): return b.text.to_lower() in ["gotowe", "wróć", "wybieram", "ok"]); print("     strona: ", guziki().slice(0, 8).map(func(b): return b.text))
				if W.size() > 0: await traf(W[0], palcem); print("     powrot -> '", G.stan, "'")
	quit()
