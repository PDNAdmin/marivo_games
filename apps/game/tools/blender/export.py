import re
names=['wedding_town','wedding_town_lod','board_ring','planet_marivo','fountain','hedge_garden','party_stage','fabric_market','stadium','quest_trail','balloon','trophy','jollof_pot']
BUDGET={'wedding_town':15000,'wedding_town_lod':2000,'board_ring':25000,'planet_marivo':33500,'balloon':1500,'trophy':1500,'jollof_pot':1500}
AO={'wedding_town':{'ao':.26},'wedding_town_lod':{'ao':.3},'planet_marivo':{'ao':0},'board_ring':{'ao':.5,'strength':.8}}
def export(n):
 "Checks the meshes, writes the GLB and adds its real numbers to manifest.json."
 b.context.window.scene=S
 for o in S.objects:
  if o.type!='MESH':continue
  me=o.data
  assert all(len(f.vertices)==3 for f in me.polygons),o.name
  thin=[f for f in me.polygons if f.area<1e-12]
  assert not thin,(o.name,len(thin))
 path=MODELS/(n+'.glb');S.name=n+'_scene'
 b.ops.export_scene.gltf(filepath=str(path),export_format='GLB',use_active_scene=True,export_cameras=False,export_lights=False,export_animations=False,export_yup=True,export_apply=True,export_vertex_color='ACTIVE',export_draco_mesh_compression_enable=True,export_draco_position_quantization=14,export_draco_color_quantization=10)
 S.name=n
 data=path.read_bytes();a=json.loads(data[20:20+int.from_bytes(data[12:16],'little')])
 nodes=[o['name'] for o in a['nodes']]
 bad=[x for x in nodes if not re.fullmatch('[a-z][a-z0-9_]*',x)];assert not bad,bad
 prims=[p for m in a['meshes'] for p in m['primitives']]
 tris=sum(a['accessors'][p['indices']]['count']//3 for p in prims)
 row={'triangles':tris,'budget':BUDGET.get(n,6000),'draw_calls':len(prims),'bytes':len(data),'materials':[m['name'] for m in a['materials']],'nodes':[x for x in nodes if not re.match('slot_|tile_',x)]}
 mf=ROOT/'apps/game/tools/blender/manifest.json';m=json.loads(mf.read_text()) if mf.exists() else {}
 m[n]=row;mf.write_text(json.dumps(m,indent=1))
 print('EXPORTED',n,tris,'of',row['budget'],'draws',len(prims),'bytes',len(data))
 b.data.libraries.write(str(ROOT/'apps/game/tools/blender/blend'/(n+'.blend')),{S},compress=True)
