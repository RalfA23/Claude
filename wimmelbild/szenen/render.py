import sys,json; sys.path.insert(0,'/tmp/s')
exec(open('/tmp/s/szene.py').read())
import time
w,spp,out=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]
r=S.render; r.engine='CYCLES'; cy=S.cycles; cy.samples=spp; cy.use_denoising=True; cy.max_bounces=6; cy.transparent_max_bounces=12; cy.sample_clamp_indirect=4; cy.caustics_reflective=False; cy.caustics_refractive=False; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.02
r.resolution_x=w; r.resolution_y=w*3//4; r.use_persistent_data=True; r.image_settings.file_format='PNG'
S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'; S.view_settings.exposure=.55
if 'nurmaske' not in sys.argv: r.filepath=out; bpy.ops.render.render(write_still=True)
# Maske: jedes Ziel leuchtet in eigener Farbe, alles andere schwarz, ohne Kantenglättung
if 'maske' in sys.argv or 'nurmaske' in sys.argv:
    S.world.node_tree.nodes['Background'].inputs[1].default_value=0
    def flach(c):
        m=bpy.data.materials.new('f'); m.use_nodes=True; n=m.node_tree; n.nodes.clear(); e=n.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value=(*c,1); o=n.nodes.new('ShaderNodeOutputMaterial'); n.links.new(e.outputs[0],o.inputs[0]); return m
    sw=flach((0,0,0)); namen=list(ziele); inv={ziele[k]:i+1 for i,k in enumerate(namen)}
    dg=bpy.data.materials.new('d'); dg.use_nodes=True; q=dg.node_tree; q.nodes.clear(); a1=q.nodes.new('ShaderNodeBsdfTransparent'); a2=q.nodes.new('ShaderNodeOutputMaterial'); q.links.new(a1.outputs[0],a2.inputs[0]); cy.transparent_max_bounces=60; r.dither_intensity=0
    for o in list(COL.objects):
        if o.type=='LIGHT': o.hide_render=True
        if o.type!='MESH': continue
        # Scheiben sind durchsichtig und verdecken nichts
        o.data=o.data.copy(); ms=o.data.materials; i=inv.get(o); m=flach((((i>>4)&15)/15,(i&15)/15,1)) if i else sw
        for k in range(len(ms)):
            if i is None and ms[k] and (ms[k].get('g') or ms[k].name=='glas'): ms[k]=dg; continue
            ms[k]=m
    S.view_settings.view_transform='Raw'; S.view_settings.look='None'; S.view_settings.exposure=0; cy.samples=1; cy.use_denoising=False; cy.use_adaptive_sampling=False; cy.pixel_filter_type='BOX'; r.resolution_x=1600; r.resolution_y=1200; r.filepath=out.replace('.png','-maske.png'); bpy.ops.render.render(write_still=True); json.dump(namen,open(out.replace('.png','-namen.json'),'w'))
