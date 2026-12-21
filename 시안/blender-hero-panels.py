# 홈 소개 뒤에 띄울 유리 패널 9장을 만들어 glb로 내보내고, 정렬된 모습을 정지 이미지로 렌더한다.
import bpy, math, sys, os
argv = sys.argv[sys.argv.index("--") + 1:]
OUT_GLB, OUT_PNG = argv[0], argv[1]

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# 유리 재질: 아주 옅은 푸른 기, 약간 거친 표면
mat = bpy.data.materials.new("glass")
mat.use_nodes = True
bsdf = mat.node_tree.nodes["Principled BSDF"]
bsdf.inputs["Base Color"].default_value = (0.86, 0.92, 1.0, 1)
bsdf.inputs["Roughness"].default_value = 0.12
bsdf.inputs["IOR"].default_value = 1.45
bsdf.inputs["Transmission Weight"].default_value = 1.0
try:
    mat.surface_render_method = "BLENDED"
except Exception:
    pass

sizes = [(2.4, 1.5), (1.9, 1.2), (2.2, 1.35), (1.6, 1.05), (2.6, 1.6), (1.8, 1.15), (2.0, 1.25), (1.5, 1.0), (2.3, 1.4)]
objs = []
for i, (w, h) in enumerate(sizes):
    bpy.ops.mesh.primitive_cube_add(size=1)
    o = bpy.context.active_object
    o.name = f"panel_{i}"
    o.scale = (w, h, 0.07)
    bpy.ops.object.transform_apply(scale=True)
    bev = o.modifiers.new("bevel", "BEVEL")
    bev.width = 0.12
    bev.segments = 6
    bev.limit_method = "NONE"
    bpy.ops.object.modifier_apply(modifier="bevel")
    bpy.ops.object.shade_smooth()
    o.data.materials.append(mat)
    objs.append(o)

# 정렬된 모습(포스터용): 오른쪽으로 기울어진 한 묶음
for i, o in enumerate(objs):
    o.location = (0.0, 0.0, 0.0)
    o.rotation_euler = (0, 0, 0)

bpy.ops.export_scene.gltf(filepath=OUT_GLB, export_format="GLB", export_apply=True, export_yup=True)

# 포스터 렌더: 정렬된 묶음
for i, o in enumerate(objs):
    o.location = (0.18 * i, -0.08 * i, -0.42 * i)
    o.rotation_euler = (math.radians(8), math.radians(-28), math.radians(3))
cam_data = bpy.data.cameras.new("cam")
cam_data.lens = 50
cam = bpy.data.objects.new("cam", cam_data)
scene.collection.objects.link(cam)
cam.location = (1.6, 0.6, 9.5)
cam.rotation_euler = (math.radians(-4), math.radians(6), 0)
scene.camera = cam
for name, loc, energy in [("key", (4, 5, 6), 900), ("fill", (-5, 2, 4), 350), ("rim", (2, -4, -6), 600)]:
    ld = bpy.data.lights.new(name, "AREA"); ld.energy = energy; ld.size = 4
    lo = bpy.data.objects.new(name, ld); lo.location = loc; scene.collection.objects.link(lo)
    lo.rotation_euler = (math.atan2(math.hypot(loc[0], loc[1]), loc[2]), 0, math.atan2(loc[1], loc[0]) + math.pi / 2)
world = bpy.data.worlds.new("w"); scene.world = world; world.use_nodes = True
world.node_tree.nodes["Background"].inputs["Color"].default_value = (1, 1, 1, 1)
world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.9
scene.render.engine = "CYCLES"
scene.cycles.samples = 96
scene.cycles.use_denoising = True
scene.render.film_transparent = True
scene.render.resolution_x, scene.render.resolution_y = 1400, 1200
scene.render.filepath = OUT_PNG
bpy.ops.render.render(write_still=True)
print("DONE", os.path.getsize(OUT_GLB))
