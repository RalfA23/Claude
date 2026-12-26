import bpy,math,random,os,re
from mathutils import Vector,Matrix,Euler
bpy.ops.wm.read_factory_settings(use_empty=True)
C=bpy.context; S=C.scene; COL=C.collection; R=random.Random(11)
_as={}; _it={}; ziele={}
def _glas(m,klar=.93):
    m.use_nodes=True; n=m.node_tree; n.nodes.clear(); o=n.nodes.new('ShaderNodeOutputMaterial'); x=n.nodes.new('ShaderNodeMixShader'); t=n.nodes.new('ShaderNodeBsdfTransparent'); g=n.nodes.new('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value=.05
    l=n.nodes.new('ShaderNodeLayerWeight'); l.inputs['Blend'].default_value=.25; t.inputs[0].default_value=(klar,klar,klar*.97,1)
    n.links.new(l.outputs['Fresnel'],x.inputs[0]); n.links.new(t.outputs[0],x.inputs[1]); n.links.new(g.outputs[0],x.inputs[2]); n.links.new(x.outputs[0],o.inputs[0])
def asset(i):
    if i in _as: return _as[i]
    b=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'/tmp/s/m/{i}/a.gltf'); new=[o for o in bpy.data.objects if o not in b]; C.view_layer.update(); r=[]
    for o in new:
        if o.type=='MESH' and o.name!='Icosphere':
            me=o.data.copy(); me.transform(o.matrix_world); r.append((o.name,me))
            for m in me.materials:
                if m and re.search('glass|lens|crystal',m.name,re.I) and not m.get('g') and 'magnif' not in m.name: m['g']=1; _glas(m)
    for o in new: bpy.data.objects.remove(o)
    _as[i]=r; return r
def item(i,filt=None,ohne=None,rot=(0,0,0),move=None):
    """Ein Ding als ein Netz, Fußpunkt Mitte unten im Ursprung."""
    k=(i,filt,ohne,rot,str(move))
    if k in _it: return _it[k]
    os_=[]
    for n,me in asset(i):
        if filt and not re.search(filt,n): continue
        if ohne and re.search(ohne,n): continue
        me=me.copy()
        if move:
            for p,v in move.items():
                if re.search(p,n): me.transform(v if isinstance(v,Matrix) else Matrix.Translation(v))
        o=bpy.data.objects.new('t',me); COL.objects.link(o); os_.append(o)
    assert os_,(i,filt)
    with C.temp_override(active_object=os_[0],object=os_[0],selected_objects=os_,selected_editable_objects=os_):
        if len(os_)>1: bpy.ops.object.join()
    me=os_[0].data; bpy.data.objects.remove(os_[0]); me.transform(Euler([math.radians(a) for a in rot]).to_matrix().to_4x4()); _it[k]=norm(me); return _it[k]
def norm(me):
    P=[v.co for v in me.vertices]; lo=[min(p[a] for p in P) for a in range(3)]; hi=[max(p[a] for p in P) for a in range(3)]
    me.transform(Matrix.Translation((-(lo[0]+hi[0])/2,-(lo[1]+hi[1])/2,-lo[2]))); me['d']=[hi[a]-lo[a] for a in range(3)]; return me
def put(me,x,y,z,yaw=0,s=1,tilt=(0,0),ziel=None,top=False):
    o=bpy.data.objects.new(ziel or 'x',me); COL.objects.link(o); M=Euler((math.radians(tilt[0]),math.radians(tilt[1]),math.radians(yaw))).to_matrix()
    dz=0
    if tilt!=(0,0) or top:
        zs=[(M@v.co)[2]*s for v in me.vertices]; dz=-(max(zs) if top else min(zs))
    o.matrix_world=Matrix.Translation((x,y,z+dz))@M.to_4x4()@Matrix.Scale(s,4)
    if ziel: assert ziel not in ziele,ziel; ziele[ziel]=o
    return o
# ---- Material ----
def img(p,nc=False):
    i=bpy.data.images.load(p,check_existing=True)
    if nc: i.colorspace_settings.name='Non-Color'
    return i
def mat(name,tex=None,scale=1,tint=(1,1,1),rough=None,metal=0,color=None,emit=0,bump=1):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree; b=n.nodes['Principled BSDF']; b.inputs['Metallic'].default_value=metal
    if tex:
        tc=n.nodes.new('ShaderNodeTexCoord'); mp=n.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(scale,)*3 if not isinstance(scale,tuple) else scale; n.links.new(tc.outputs['UV'],mp.inputs[0])
        def t(f,nc):
            q=n.nodes.new('ShaderNodeTexImage'); q.image=img(f'/tmp/s/t/{tex}/{f}.jpg',nc); n.links.new(mp.outputs[0],q.inputs[0]); return q.outputs[0]
        mx=n.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; n.links.new(t('d',False),mx.inputs[6]); mx.inputs[7].default_value=(*tint,1); n.links.new(mx.outputs[2],b.inputs['Base Color'])
        if os.path.exists(f'/tmp/s/t/{tex}/n.jpg'):
            nm=n.nodes.new('ShaderNodeNormalMap'); nm.inputs[0].default_value=bump; n.links.new(t('n',True),nm.inputs[1]); n.links.new(nm.outputs[0],b.inputs['Normal'])
        if rough is None and os.path.exists(f'/tmp/s/t/{tex}/r.jpg'): n.links.new(t('r',True),b.inputs['Roughness'])
    if color: b.inputs['Base Color'].default_value=(*color,1)
    if rough is not None: b.inputs['Roughness'].default_value=rough
    if emit: b.inputs['Emission Color'].default_value=(*color,1); b.inputs['Emission Strength'].default_value=emit
    return m
def quader(a,b,m,bevel=.004,uvs=1,lang=None):
    """Quader von a nach b, Textur in Metern, Maserung längs der längsten Kante."""
    import bmesh
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); d=[b[i]-a[i] for i in range(3)]
    for v in bm.verts: v.co=Vector([a[i]+(v.co[i]+.5)*d[i] for i in range(3)])
    if bevel: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=min(bevel,min(d)*.3),segments=2,affect='EDGES')
    uv=bm.loops.layers.uv.new('u'); L=lang if lang is not None else max(range(3),key=lambda i:d[i]); off=R.random()*3,R.random()*3
    for f in bm.faces:
        n=max(range(3),key=lambda i:abs(f.normal[i])); ax=[i for i in range(3) if i!=n]
        if L in ax and ax[0]!=L: ax=ax[::-1]
        for l in f.loops: l[uv].uv=(l.vert.co[ax[0]]*uvs+off[0],l.vert.co[ax[1]]*uvs+off[1])
        f.smooth=False
    me=bpy.data.meshes.new('q'); bm.to_mesh(me); bm.free(); me.materials.append(m); o=bpy.data.objects.new('q',me); COL.objects.link(o); return o
def dreh(prof,m,seg=40):
    """Drehkörper aus (r,z)-Profil."""
    V=[];F=[]
    for r,z in prof:
        for k in range(seg): t=k/seg*2*math.pi; V.append((r*math.cos(t),r*math.sin(t),z))
    for i in range(len(prof)-1):
        for k in range(seg): a=i*seg+k; b=i*seg+(k+1)%seg; F.append((a,b,b+seg,a+seg))
    me=bpy.data.meshes.new('l'); me.from_pydata(V,[],F); me.materials.append(m)
    for p in me.polygons: p.use_smooth=True
    return me
def verbinde(teile):
    os_=[bpy.data.objects.new('t',t.copy()) for t in teile]
    for o in os_: COL.objects.link(o)
    with C.temp_override(active_object=os_[0],object=os_[0],selected_objects=os_,selected_editable_objects=os_): bpy.ops.object.join()
    me=os_[0].data; bpy.data.objects.remove(os_[0]); return norm(me)
def rohr(P,r,m,zu=False):
    c=bpy.data.curves.new('c','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=4; s=c.splines.new('POLY'); s.points.add(len(P)-1); s.use_cyclic_u=zu
    for p,q in zip(s.points,P): p.co=(*q,1)
    o=bpy.data.objects.new('c',c); COL.objects.link(o); C.view_layer.update(); me=bpy.data.meshes.new_from_object(o.evaluated_get(C.evaluated_depsgraph_get())); bpy.data.objects.remove(o); me.materials.clear(); me.materials.append(m)
    for p in me.polygons: p.use_smooth=True
    return me
# ---- Buchführung: was steht wo, was verdeckt welches Ziel ----
KAM=(0,-5.2,1.7); F=44/36
def schirm(P):
    X=[F*(p[0])/(p[1]+5.2) for p in P]; Y=[F*(p[2]-1.7)/(p[1]+5.2) for p in P]; return min(X),max(X),min(Y),max(Y)
steht=[]  # (x0,x1,y0,y1,z0,z1,schirm,zielname)
def merk(o,n=None):
    M=o.matrix_world; P=[M@Vector(c) for c in o.bound_box]; steht.append((min(p.x for p in P),max(p.x for p in P),min(p.y for p in P),max(p.y for p in P),min(p.z for p in P),max(p.z for p in P),schirm(P),n)); return steht[-1]
verdeckt={}
_put=put
def put(*a,**k):
    o=_put(*a,**k); C.view_layer.update(); merk(o,k.get('ziel')); return o
def frei(me,x,y,z,yaw,s,eng=.86,grenze=.28,unter=False):
    c,si=abs(math.cos(math.radians(yaw))),abs(math.sin(math.radians(yaw))); w,d,h=[v*s for v in me['d']]; W=(w*c+d*si)*eng/2; D=(w*si+d*c)*eng/2
    for t in steht:
        if t[0]<x+W and t[1]>x-W and t[2]<y+D and t[3]>y-D and t[4]<z+h*.97 and t[5]>z+.004 and (t[1]-t[0])<1.3 and not (unter and t[5]-t[4]>.33 and (t[1]-t[0])>.3): return False
    q=schirm([(x+a*W/eng,y+b*D/eng,z+e*h) for a in(-1,1) for b in(-1,1) for e in(0,1)]); neu=[]
    for t in steht:
        if t[7] and t[2]>y-D:
            r=t[6]; ov=max(0,min(r[1],q[1])-max(r[0],q[0]))*max(0,min(r[3],q[3])-max(r[2],q[2])); A=ov/((r[1]-r[0])*(r[3]-r[2]))
            if A>0:
                if verdeckt.get(t[7],0)+A>grenze: return False
                neu.append((t[7],A))
    for n,A in neu: verdeckt[n]=verdeckt.get(n,0)+A
    return True
def stopfen(pool,x0,x1,y0,y1,z,n,hmax=9,smin=.85,smax=1.1,yaw=180,versuche=14,tilt=None):
    k=0
    for _ in range(n):
        for _ in range(versuche):
            me=R.choice(pool); s=R.uniform(smin,smax); s=min(s,hmax/me['d'][2]); a=R.uniform(-yaw,yaw); x,y=R.uniform(x0,x1),R.uniform(y0,y1)
            if frei(me,x,y,z,a,s): put(me,x,y,z,a,s); k+=1; break
    return k
def fall(x,y,w,d,oben=2.2):
    """Wie hoch liegt hier die Oberfläche? Nur wenn sie unter der ganzen Standfläche eben ist."""
    dg=C.evaluated_depsgraph_get(); H=[]
    for a,b in((0,0),(-1,-1),(1,-1),(-1,1),(1,1)):
        ok,p,nr,_,_,_=S.ray_cast(dg,(x+a*w*.3,y+b*d*.3,oben),(0,0,-1))
        if not ok or nr[2]<.9: return None
        H.append(p[2])
    return max(H) if max(H)-min(H)<.012 else None
def streu(pool,x0,x1,y0,y1,oben,n,zmin=.03,zmax=.8,smin=.75,smax=1.05,versuche=12,grenze=.28,unter=False):
    k=0
    for _ in range(n):
        for _ in range(versuche):
            me=R.choice(pool); s=R.uniform(smin,smax); x,y=R.uniform(x0,x1),R.uniform(y0,y1); w,d,h=[v*s for v in me['d']]; z=fall(x,y,w,d,oben)
            if z is None or not zmin<=z<=zmax: continue
            a=R.uniform(-180,180)
            if h<oben-z and frei(me,x,y,z,a,s,.86,grenze,unter): put(me,x,y,z,a,s); k+=1; break
    return k
