import bpy as b, math as m, os
base=os.getcwd()+'/public/'
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES'
s.cycles.samples=48
s.world=b.data.worlds.new('Sky')
s.world.use_nodes=True
s.world.node_tree.nodes['Background'].inputs[0].default_value=(.76,.88,1,1)
def block(x,z,w,h,d):
 b.ops.mesh.primitive_cube_add(size=1,location=(x,0,z))
 o=b.context.object
 o.dimensions=(w,d,h)
 b.ops.object.transform_apply(location=False,rotation=False,scale=True)
 mod=o.modifiers.new('Carve','BEVEL')
 mod.width=.055
 mod.segments=3
 b.ops.object.modifier_apply(modifier=mod.name)
for x in (-3,3):
 for z,w,h in [(2.5,.66,5),(.38,1.2,.76),(.85,.96,.16),(4.5,.98,.32),(4.8,1.22,.25)]:
  block(x,z,w,h,w)
block(0,5.15,7.6,.54,1.35)
block(0,5.47,8,.15,1.65)
# Paired reveal mouldings sit forward of the limestone face.
for x in (-3,3):
 for z,w,h in [(1.04,.84,.12),(4.28,.86,.14),(5.7,.76,.35),(5.94,.54,.16)]:
  block(x,z,w,h,w)
 for side in (-1,1):
  for offset in (-.22,.22):
   block(x+offset,2.65,.108,3.16,.16)
   b.context.object.location.y=side*.326
for i in range(21):
 a=m.pi*(i+.5)/21
 block(2.7*m.cos(a),2.18+2.7*m.sin(a),.59,.398,.7)
 b.context.object.rotation_euler.y=-a
 for side in (-1,1):
  block(2.92*m.cos(a),2.18+2.92*m.sin(a),.115,.428,.11)
  b.context.object.location.y=side*.352
  b.context.object.rotation_euler.y=-a
b.ops.object.select_all(action='SELECT')
b.ops.object.join()
o=b.context.object
b.ops.object.transform_apply(location=True,rotation=True,scale=True)
o.data.uv_layers.new(name='GI')
o.data.uv_layers.active_index=1
b.ops.object.mode_set(mode='EDIT')
b.ops.mesh.select_all(action='SELECT')
b.ops.uv.smart_project(island_margin=.003)
b.ops.object.mode_set(mode='OBJECT')
mat=b.data.materials.new('Cream')
mat.use_nodes=True
o.data.materials.append(mat)
im=b.data.images.new('Bounce',1024,1024)
n=mat.node_tree.nodes.new('ShaderNodeTexImage')
n.image=im
mat.node_tree.nodes.active=n
b.ops.object.light_add(type='SUN',rotation=(.5,.3,0))
b.context.object.data.energy=4
b.ops.object.select_all(action='DESELECT')
o.select_set(True)
b.context.view_layer.objects.active=o
b.ops.object.bake(type='DIFFUSE',pass_filter={'INDIRECT'},margin=4,uv_layer='GI')
im.filepath_raw=base+'gi.png'
im.file_format='PNG'
im.save()
b.ops.export_scene.gltf(filepath=base+'arc.glb',use_selection=True,export_materials='NONE')
sky=b.data.images.new('Lagoon',512,256,float_buffer=True)
p=[]
for y in range(256):
 t=m.sin((y/256-.5)*m.pi)
 for x in range(512):
  sun=14*m.exp(-((x-150)**2+(y-180)**2)/30)
  p.extend([sun+.8-.67*abs(t),sun+.87-.45*abs(t),sun+1-.24*abs(t) if t>=0 else .36,1])
sky.pixels=p
sky.file_format='HDR'
sky.filepath_raw=base+'lagoon.hdr'
sky.save()
