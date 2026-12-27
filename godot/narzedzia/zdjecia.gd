# Zdjęcia kontrolne: godot --path godot -s narzedzia/zdjecia.gd -- <folder> <nazwa:godz:x,y,z:tx,ty,tz[:fov]> …
extends SceneTree
var S: Node3D
func _initialize() -> void:
	S = (load("res://skrypty/swiat.gd") as GDScript).new(); root.add_child(S); var c := Camera3D.new(); c.far = 6000; c.near = .1; root.add_child(c); c.make_current(); _idz(c)
func _idz(c: Camera3D) -> void:
	var A := OS.get_cmdline_user_args(); S.tempo = 0.0; await process_frame
	for i in range(1, A.size()):
		var q := A[i].split(":"); var p := q[2].split_floats(","); var t := q[3].split_floats(","); S.mokro = 1.0 if q.size() > 5 else 0.0; S.ustaw(float(q[1]), true); c.fov = float(q[4]) if q.size() > 4 else 60.0; c.position = Vector3(p[0], p[1], p[2]); c.look_at(Vector3(t[0], t[1], t[2])); S._lampy(c.position - c.basis.z * 9)
		for k in 10: await process_frame
		var t0 := Time.get_ticks_msec(); await RenderingServer.frame_post_draw; root.get_texture().get_image().save_jpg(A[0] + "/" + q[0] + ".jpg", .9); print(q[0], " tr ", RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_PRIMITIVES_IN_FRAME), " wywolan ", RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME))
	quit()
