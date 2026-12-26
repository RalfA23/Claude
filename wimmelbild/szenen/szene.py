import sys; sys.path.insert(0,'/tmp/s')
from lib import *
# ---------- Materialien ----------
holz=mat('holz','wood_cabinet_worn_long',1.1,(.62,.42,.30)); dunkel=mat('dunkel','dark_wood',1.2,(.62,.56,.48)); boden=mat('boden','old_wood_floor',.55,(.8,.62,.48)); wand=mat('wand','decrepit_wallpaper',.6,(.62,.55,.42)); balken=mat('balken','medieval_wood',.8,(.6,.45,.35))
messing=mat('messing',color=(.62,.40,.14),metal=1,rough=.28); eisen=mat('eisen',color=(.09,.08,.075),metal=.9,rough=.5); seil=mat('seil',color=(.27,.17,.085),rough=.95); papier=mat('papier',color=(.72,.62,.44),rough=.9); gold=mat('gold',color=(.75,.5,.17),metal=1,rough=.35); knochen=mat('knochen',color=(.8,.74,.6),rough=.35); schwarz=mat('schwarz',color=(.02,.02,.02),rough=.4)
leder=[]
for i,c in enumerate([(.30,.035,.03),(.24,.10,.035),(.05,.11,.05),(.035,.07,.16),(.42,.26,.10),(.13,.05,.03),(.34,.17,.05),(.19,.02,.04),(.05,.045,.05),(.14,.16,.09),(.45,.36,.22),(.26,.05,.10),(.06,.14,.15)]):
    m=mat(f'l{i}','brown_leather',2.2,(1,1,1),rough=.55); n=m.node_tree; mx=[q for q in n.nodes if q.type=='MIX'][0]; mx.blend_type='OVERLAY'; mx.inputs[0].default_value=.55
    l=n.links; src=mx.inputs[6].links[0].from_socket; l.remove(mx.inputs[6].links[0]); bw=n.nodes.new('ShaderNodeRGBToBW'); l.new(src,bw.inputs[0]); mr=n.nodes.new('ShaderNodeMapRange'); mr.inputs[2].default_value=.25; mr.inputs[3].default_value=.35; mr.inputs[4].default_value=.75; l.new(bw.outputs[0],mr.inputs[0]); mx.inputs[6].default_value=(*c,1); l.new(mr.outputs[0],mx.inputs[7]); leder.append(m)
glas=bpy.data.materials.new('glas'); from lib import _glas; _glas(glas)
# ---------- Raum ----------
quader((-2.6,0,-.1),(2.6,.1,3),wand,0); quader((-2.6,-3.2,-.06),(2.6,.05,0),boden,0,lang=0)
quader((-2.6,-.03,.0),(2.6,0,.16),dunkel)
for x in(-1.35,.15,1.6): quader((x-.07,-3,2.42),(x+.07,0,2.56),balken,.01)
quader((-2.6,-.98,2.30),(2.6,-.84,2.44),balken,.012)
quader((-2.6,-3,2.56),(2.6,.0,2.6),balken,0)
# Teppich
tep=mat('tep','quatrefoil_jacquard_fabric',1.1,(.42,.13,.10)); quader((-1.15,-2.1,0),(1.0,-.82,.012),tep,.004)
# Fenster links
fx0,fx1,fz0,fz1=-2.02,-1.10,1.12,2.28
w=bpy.data.materials.new('aussicht'); w.use_nodes=True; n=w.node_tree; n.nodes.clear(); e=n.nodes.new('ShaderNodeEmission'); t=n.nodes.new('ShaderNodeTexImage'); t.image=img('/tmp/s/win.png'); n.links.new(t.outputs[0],e.inputs[0]); e.inputs[1].default_value=1.5; o=n.nodes.new('ShaderNodeOutputMaterial'); n.links.new(e.outputs[0],o.inputs[0])
me=bpy.data.meshes.new('f'); me.from_pydata([(fx0,-.012,fz0),(fx1,-.012,fz0),(fx1,-.012,fz1),(fx0,-.012,fz1)],[],[(0,1,2,3)]); u=me.uv_layers.new()
for i,c in enumerate([(0,0),(1,0),(1,1),(0,1)]): u.data[i].uv=c
me.materials.append(w); COL.objects.link(bpy.data.objects.new('f',me))
for a,b in(((fx0-.07,-.07,fz0-.02),(fx0,0,fz1+.07)),((fx1,-.07,fz0-.02),(fx1+.07,0,fz1+.07)),((fx0-.07,-.07,fz1),(fx1+.07,0,fz1+.08)),((-1.575,-.05,fz0),(-1.545,-.01,fz1)),((fx0,-.05,1.72),(fx1,-.01,1.75)),((fx0,-.045,1.42),(fx1,-.012,1.435)),((fx0,-.045,2.0),(fx1,-.012,2.015)),((fx0-.1,-.17,fz0-.05),(fx1+.1,0,fz0))): quader(a,b,holz)
# Vorhang
stoff=mat('stoff','quatrefoil_jacquard_fabric',1.5,(.55,.12,.1)); V=[];F=[];N=90
for j in range(2):
    for i in range(N+1): V.append((-1.18+.22*i/N,-.12-.03*math.sin(i/N*30)-(.0 if j else .01),2.33 if j else 1.18))
for i in range(N): F.append((i,i+1,i+N+2,i+N+1))
me=bpy.data.meshes.new('v'); me.from_pydata(V,[],F); u=me.uv_layers.new()
for p in me.polygons:
    p.use_smooth=True
    for l in p.loop_indices: v=me.vertices[me.loops[l].vertex_index].co; u.data[l].uv=(v.x*2,v.z)
me.materials.append(stoff); COL.objects.link(bpy.data.objects.new('v',me))
# ---------- Bücher ----------
def buch(h=None,d=None,t=None):
    h=h or R.uniform(.17,.27); d=d or R.uniform(.13,.18); t=t or R.uniform(.018,.05); m=R.choice(leder); P=[]
    def q(a,b,mm,bev=.002): o=quader(a,b,mm,bev); me=o.data; bpy.data.objects.remove(o); P.append(me)
    q((-t/2,-d/2,0),(t/2,-d/2+.006,h),m,.004); q((-t/2,-d/2,0),(-t/2+.003,d/2,h),m,.001); q((t/2-.003,-d/2,0),(t/2,d/2,h),m,.001); q((-t/2+.003,-d/2+.005,.004),(t/2-.003,d/2-.005,h-.005),papier,0)
    for z in R.choice([(.12,.16,.8,.84),(.15,.5,.85),(.1,.3,.5,.7,.9),(.72,.88)]): q((-t/2-.0006,-d/2-.0012,h*z),(t/2+.0006,-d/2+.004,h*z+.004),gold,0)
    return verbinde(P)
buecher=[buch() for _ in range(46)]
def reihe(x,x1,y,z,hmax,n=99):
    k=0; fehl=0
    while x<x1 and k<n and fehl<12:
        b=R.choice(buecher); w,d,h=b['d']; s=min(1.08,hmax/h)
        if x+w*s>x1: fehl+=1; continue
        if R.random()<.07 and k>2 and x+.09<x1: a=-R.uniform(8,16); put(b,x+w*s/2+.03,y,z,0,s,(0,a)); x+=w*s+.07
        else: put(b,x+w*s/2,y+R.uniform(-.012,.012),z,R.uniform(-2,2),s); x+=w*s+.0015
        k+=1
    return x
def stapel(x,y,z,n,yaw=0):
    for i in range(n):
        b=R.choice(buecher); w,d,h=b['d']; put(b,x+R.uniform(-.012,.012),y+R.uniform(-.01,.01),z,yaw+90+R.uniform(-9,9),1,(90,0) if False else (0,90)); z+=w+.001
    return z
# ---------- Füllzeug ----------
gl0=lambda n:item('wine_bottles_01',n)
A=lambda *a,**k:item(*a,**k)
kl=[A('brass_vase_03'),A('brass_vase_04'),A('oil_tin'),A('can_rusted'),A('brass_goblets','01'),A('wooden_candlestick'),A('chemistry_set','bottle_clear_c'),A('ceramic_vase_01'),A('brass_blowtorch'),A('wicker_basket_02','base'),A('jug_01'),A('brass_pot_01'),A('ceramic_vase_02'),A('wine_bottles_01','burgundy'),A('Lantern_01'),A('metal_jug'),A('ceramic_vase_04'),A('brass_goblets','03'),A('wooden_crate_02',rot=(0,0,90)),A('chemistry_set','beaker_large'),A('antique_ceramic_vase_01'),A('wooden_lantern_01'),A('brass_vase_01'),A('ceramic_pot')]
mini=[A('chemistry_set','bottle_clear_[ab]$|bottle_content_a'),A('stationery_supplies','pencilcup|pencil_new_b'),A('tea_set_01','cup_small_01'),A('brass_goblets','02'),A('can_rusted'),A('wooden_bowl_01'),A('office_notepads','note_stack'),A('brass_vase_03'),A('tea_set_01','sugar_cup'),A('brass_pan_01',rot=(0,0,70))]
def fuell(x,x1,y,z,hmax,pool=None,vorn=None,dichte=1):
    """Hintere Reihe aus Füllzeug, davor kleine Dinge."""
    X=x
    while X<x1:
        i=R.choice(pool or kl); w,d,h=i['d']; s=min(R.uniform(.85,1.05),hmax*.97/h,.26/max(w,d))
        if X+w*s>x1: break
        put(i,X+w*s/2,y,z,R.uniform(-25,25),s); X+=w*s*.96+R.uniform(0,.015)
    if vorn is not None:
        X=x+R.uniform(0,.05)
        while X<x1:
            i=R.choice(mini); w,d,h=i['d']; s=min(.8,.1/max(w,d,h)*1.0)
            if X+w*s>x1: break
            if R.random()<dichte: put(i,X+w*s/2,vorn,z,R.uniform(-40,40),s)
            X+=w*s+R.uniform(.02,.09)
Z=lambda n,me,x,y,z,yaw=0,s=1,tilt=(0,0),**k: put(me,x,y,z,yaw,s,tilt,ziel=n,**k)
# ---------- Werkbank mit Schubladen und Aufsatz ----------
bx,bs=-.17,.92
bank=A('vintage_wooden_drawer_01',move={'drawer02':(0,-.24,0),'drawer06':(0,-.17,0),'drawer04':(0,-.08,0)})
raw=A('vintage_wooden_drawer_01',ohne='drawer0'); BH=raw['d'][2]*bs; BD=raw['d'][1]*bs; BW=raw['d'][0]*bs
b=put(bank,bx,-.02-BD/2-(bank['d'][1]*bs-BD)/2,0,0,bs); BY=-.02-BD
hx0,hx1=bx-BW/2+.03,bx+BW/2-.03; brett=[BH,1.36,1.70,2.02,2.33]; hd=.35
for x in(hx0,hx1,bx-.17): quader((x-.014,-hd,BH),(x+.014,-.004,2.35),dunkel)
quader((hx0,-.012,BH),(hx1,-.003,2.35),dunkel,0)
for z in brett[1:]: quader((hx0-.02,-hd-.01,z-.024),(hx1+.02,-.004,z),holz)
m=bx-.17
# ---------- Regal rechts ----------
rx0,rx1=1.33,2.12; rz=[.10,.48,.84,1.18,1.50,1.82,2.12]
for x in(rx0,rx1): quader((x-.016,-.36,0),(x+.016,-.003,2.4),dunkel)
quader((rx0,-.012,0),(rx1,-.003,2.4),dunkel,0)
for z in rz: quader((rx0,-.36,z-.026),(rx1,-.004,z),holz)
# ---------- Kommode links, Standuhr ----------
kz=1.01; put(A('GothicCommode_01',move={'door01':(0,-.12,0),'door02':(0,-.05,0)}),-1.52,-.40,0,0,.82)
KT=A('GothicCommode_01',ohne='door')['d'][2]*.82
Z('Standuhr',A('vintage_grandfather_clock_01'),.98,-.27,0,0,1.0)
# ===== Aufsatz füllen =====
g=.31
# Fach 1 (über der Bank)
reihe(hx0+.02,m-.32,-.115,BH,.30); Z('Mikroskop',A('vintage_microscope'),m-.2,-.17,BH,40,.82); fuell(m+.02,m+.42,-.17,BH,.3); Z('Marmorbüste',A('marble_bust_01'),hx1-.16,-.16,BH,-15,.62); fuell(m+.44,hx1-.28,-.16,BH,.3)
# Fach 2
x=reihe(hx0+.02,hx0+.27,-.115,1.36,.29); Z('Wecker',A('alarm_clock_01'),hx0+.36,-.20,1.36,-14,1); fuell(hx0+.44,m-.02,-.16,1.36,.29); x=reihe(m+.02,m+.36,-.115,1.36,.29); Z('Pferd',A('horse_statue_01'),m+.47,-.18,1.36,10,1.05); fuell(m+.57,hx1-.02,-.16,1.36,.29,vorn=None)
Z('Apfel',A('food_apple_01'),m+.2,-.265,1.36,0,.85); Z('Zitrone',A('lemon'),hx1-.13,-.27,1.36,0,.85,(80,20))
# Fach 3
fuell(hx0+.02,hx0+.34,-.16,1.70,.27); Z('Kaminuhr',A('mantel_clock_01'),hx0+.50,-.18,1.70,6,.85); reihe(hx0+.66,m-.02,-.115,1.70,.28); Z('Elefant',A('carved_wooden_elephant'),m+.13,-.2,1.70,-12,1.35); fuell(m+.23,m+.48,-.16,1.70,.27); reihe(m+.5,hx1-.02,-.115,1.70,.27)
Z('Glühbirne',A('lightbulb_01'),hx0+.12,-.27,1.70,0,1,(0,78)); 
# Fach 4
reihe(hx0+.02,hx0+.3,-.115,2.02,.27); Z('Hase',A('concrete_cat_statue'),0,9,0) if False else Z('Katze',A('concrete_cat_statue'),hx0+.42,-.17,2.02,12,.92); fuell(hx0+.52,m-.02,-.16,2.02,.27); fuell(m+.02,m+.3,-.16,2.02,.27); Z('Muschel',A('lambis_shell'),m+.36,-.2,2.02,20,1.15); reihe(m+.44,hx1-.02,-.115,2.02,.27)
# ganz oben
Z('Segelschiff',A('dutch_ship_large_01'),hx1-.35,-.2,2.33,0,.0125) if False else None
fuell(hx0,hx1,-.2,2.33,.14,pool=[A('wicker_basket_01'),A('brass_pot_02'),A('wooden_bowl_01'),A('wicker_basket_02','base')])
# ===== Arbeitsplatte =====
y=BY+.02
put(A('vintage_oil_lamp'),-.60,-.42,BH,0,.72); 
Z('Kamera',A('Camera_01',ohne='strap'),-.28,-.52,BH,-18,1.15); Z('Fernglas',A('vintage_binocular'),.05,-.60,BH,160,.95)
zb=stapel(-.80,-.62,BH,3,8); Z('Brille',A('round_spectacles'),-.80,-.66,zb,20,1.0)
put(A('office_notepads','a4_a'),-.38,-.72,BH,14); put(A('office_notepads','yellow_pad'),-.12,-.74,BH+.002,-20,.9); Z('Lupe',A('magnifying_glass_01',rot=(90,0,0)),-.32,-.72,BH+.004,55,.85)
Z('Taschenuhr',A('vintage_pocket_watch',rot=(-62,0,0)),-.52,-.72,BH+.002,-15,1.35); Z('Kompass',A('seadogs_compass'),.22,-.73,BH,-25,1.15); Z('Feuerzeug',A('vintage_lighter'),.36,-.76,BH,18,1.0)
Z('Schraubstock',A('bench_vice_01'),.5,-.6,BH,-60,.85); Z('Teekanne',A('tea_set_01','teapot'),.27,-.45,BH,-50,1.05); put(A('chemistry_set','bottle_clear_c|bottle_clear_d'),.0,-.4,BH); Z('Hobel',A('hand_plane_no4'),-.14,-.40,BH,12,.8)
Z('Croissant',A('croissant'),.08,-.76,BH,10,.8); put(A('brass_candleholders','01'),.42,-.40,BH,0,.8)
# in den Schubladen
dz=BH-.17
fuell(bx-.24,bx+.24,BY-.12,BH-.32,.3,pool=[A('oil_tin'),A('can_rusted'),A('brass_goblets','01'),A('chemistry_set','bottle_clear_c')]); 
# ===== Kommode und Fensterbank =====
Z('Registrierkasse',A('CashRegister_01'),-1.72,-.38,KT,14,.62); Z('Telefon',A('vintage_telephone_wall_clock'),1.0,9,0) if False else None
Z('Löwenkopf',A('lion_head'),-1.27,-.33,KT,-12,.68); Z('Gummiente',A('rubber_duck_toy'),-1.47,-.56,KT,35,.36); put(A('brass_vase_02'),-1.47,-.28,KT,0,.8); Z('Topfpflanze',A('potted_plant_04'),-1.92,-.13,1.12,0,1.0)
fuell(-1.84,-1.2,-.09,1.12,.2,pool=[A('chemistry_set','bottle_clear_c'),A('brass_vase_03'),A('brass_goblets','02'),A('ceramic_vase_01')]); Z('Granatapfel',A('food_pomegranate_01'),-1.36,-.60,KT,0,.72); put(A('brass_candleholders','02'),-1.14,-.5,KT,20,.85)
Z('Zigarettenetui',A('cigarette_case','case$|cover|clip'),-1.6,-.63,KT,-12,1.0)
# ===== Regal rechts füllen =====
a,b=rx0+.02,rx1-.02
Z('Stierkopf',A('bull_head'),a+.17,-.2,2.12,-20,.62); fuell(a+.32,b,-.18,2.12,.27)
reihe(a,b-.28,-.17,1.82,.26); Z('Filmkamera',A('vintage_video_camera'),b-.2,-.2,1.82,-30,1.35)
fuell(a,a+.3,-.18,1.50,.27); reihe(a+.31,b,-.17,1.50,.27); Z('Baseball',A('baseball_01'),a+.42,-.31,1.50,30,.95)
reihe(a,a+.33,-.17,1.18,.27); Z('Pokal',A('brass_vase_01'),0,9,0) if False else fuell(a+.34,b,-.18,1.18,.27)
fuell(a,a+.22,-.18,.84,.3); reihe(a+.23,b,-.17,.84,.29); fuell(a,b,-.2,.48,.3); reihe(a,b,-.17,.10,.3)
# ===== Boden =====
dk=Matrix.Translation((0,.24,.42))@Matrix.Rotation(math.radians(-72),4,'X')@Matrix.Translation((0,-.24,-.42))
put(A('treasure_chest'),0,9,0) if False else put(A('treasure_chest',move={'lid|lock':dk}),-1.18,-1.18,.0,16,.82)
Z('Gartenzwerg',A('garden_gnome'),-1.33,-1.16,.14,10,.62); Z('Megafon',A('Megaphone_01'),-1.06,-1.15,.2,-25,.75,(0,20)); put(A('throw_pillows_01','01'),-1.2,-1.05,.12,0,.6)
put(A('Rockingchair_01'),.86,-1.02,0,-28,.92); Z('Ukulele',A('Ukulele_01'),.86,-1.10,.40,-20,1.0,(-14,8)); Z('Fischerhut',A('fishermans_hat'),.62,-.72,.95,0,.8) if False else None
put(A('wooden_barrels_01','barrel01'),1.62,-.85,0,30,.62); Z('Kuchen',A('carrot_cake'),1.62,-.88,.575,0,.8) ; Z('Mausefalle',A('mousetrap'),.42,-1.28,.012,70,1.5); Z('Ratte',A('street_rat'),.18,-1.18,.012,115,1.5)
put(A('vintage_suitcase','_01_'),-.62,-1.12,0,8,.8,(-7,0)); zc=.0; put(A('wooden_crate_01'),.12,-1.02,0,-6,.62); Z('Handbohrer',A('vintage_hand_drill'),.1,-1.03,.21,20,.8,(75,0)); Z('Gasmaske',A('old_gas_mask'),1.35,-1.28,0,30,.42) if False else None
put(A('wooden_bucket_01'),-.12,-1.32,0,25,.62); Z('Hammer',A('wooden_hammer_01'),-.12,-1.32,.08,20,1.0,(12,14)); Z('Axt',A('wooden_axe'),1.36,-1.0,0,60,1.0,(-14,0)); Z('Gummistiefel',A('rubber_boots','_[lr]$',ohne='dirt'),0,9,0) if False else None
stapel(-.78,-1.42,.0,5,30); stapel(1.22,-1.38,0,4,-20); Z('Banane',A('bananas','_a'),1.22,-1.38,.16,30,1.0); Z('Ölkanne',A('small_oil_can_01'),.45,-1.05,0,-20,.8)
# ===== Größeres vor Schubladen und Uhr, weitere Suchdinge =====
put(A('fancy_picture_frame_01'),-.05,BY-.15,.0,-4,.95,(-12,0)); put(A('fancy_picture_frame_02'),1.2,-.60,0,-10,.85,(-9,0)); Z('Dartscheibe',A('dartboard'),.42,BY-.12,0,8,.95,(-12,0))
Z('Kanone',A('cannon_01',ohne='ball|pusher',rot=(0,0,55)),hx1-.27,-.24,1.36,0,.075); Z('Thermoskanne',A('modified_thermos'),b-.10,-.2,.48,-30,.9); Z('Gießkanne',A('watering_can_metal_01',rot=(0,0,90)),-1.62,-1.02,0,-20,.75) if False else None
Z('Fußball',A('dirty_football'),.80,-.92,.012,40,.85); Z('Fischerhut',A('fishermans_hat'),.63,-.80,.86,0,.75,(8,-14)); Z('Gummistiefel',A('rubber_boots','boots_l$'),1.30,-1.22,0,-35,.8); Z('Rohrzange',A('pipe_wrench',rot=(88,0,0)),.62,-1.30,.012,70,.8)
Z('Ritterfigur',A('gothic_statue'),b-.36,-.2,1.82,0,.14); Z('Wal',A('bronze_whale_statue'),bx+.03,-.27,BH,30,.17); Z('Zwiebel',A('yellow_onion'),-.98,-.62,KT,20,.8); Z('Birnen',A('food_pears_asian_01','_a|_b'),m+.13,-.27,2.02,10,.8)
Z('Gasmaske',A('old_gas_mask'),1.02,-.62,.0,20,.6) if False else None
put(A('potted_plant_01'),-1.93,-.86,0,20,.72); put(A('wooden_broom'),1.27,-.52,0,60,1.0,(-9,0)); put(A('vintage_crutches_01','crutch01'),.70,-.50,0,20,.95,(-8,0))
Z('Samuraischwert',A('antique_katana_01',rot=(0,0,75)),-1.0,-.765,.05,0,1.0,(-4,7)); Z('Sichel',A('trowel_01'),0,9,0) if False else None
put(A('spinning_wheel_01',rot=(0,0,90)),.42,-1.12,.012,8,.72)
zs=.448; stapel(-.76,-1.12,zs,3,10); put(A('wicker_basket_02','base'),-.50,-1.10,zs,20,.75); Z('Kaktus',A('potted_plant_04'),-.50,-1.10,zs+.05,0,.55) if False else None
put(A('throw_pillows_01','02'),.98,-1.05,.40,-30,.62); stapel(.74,-1.16,.40,3,-28); put(A('brass_goblets','01'),-1.46,-1.24,.16,0,.8); stapel(-1.18,-1.22,.20,2,-30); Z('Baseballschläger',A('baseball_bat'),-.44,-1.27,.012,0,.72,(-9,-10))
put(A('wooden_ladder_02'),1.95,-.75,0,60,.9) if False else None
put(A('wicker_basket_01'),-.36,-1.38,.012,12,.7); Z('Handschuhe',A('garden_gloves_01'),-.36,-1.38,.05,30,.75)
# ===== hängt =====
def haengt(n,me,x,y,ztop,yaw=0,s=1,tilt=(0,0),von=2.31):
    o=put(me,x,y,ztop,yaw,s,tilt,ziel=n,top=True); mr=rohr([(x,y,ztop-.01),(x,y,von)],.004,seil); COL.objects.link(bpy.data.objects.new('s',mr)); return o
haengt('Rettungsring',A('lifebuoy'),1.05,-.92,2.24,8,.42); haengt(None,A('Lantern_01'),-.98,-.93,2.16,20,1.1); haengt(None,A('wooden_lantern_01'),.62,-.93,2.2,30,.7); haengt(None,A('wicker_basket_01'),-1.5,-.95,2.05,10,.8)
haengt('Segelschiff',A('dutch_ship_large_01'),-.35,-.95,2.25,6,.0135); haengt('Dolch',A('ornate_medieval_dagger','dagger$'),1.55,-.92,2.2,60,1.0); haengt('Banjo',A('brass_pan_01',rot=(0,0,0)),0,9,1) if False else haengt(None,A('brass_pan_01',rot=(90,0,0)),1.4,-.93,2.18,10,.9)
put(A('hanging_picture_frame_03'),.0,9,0) if False else None
# ===== selbst gebaute Kleinteile =====
def schluessel():
    P=[rohr([(.018*math.cos(t/16*6.283),0,.1+.018*math.sin(t/16*6.283)) for t in range(16)],.0042,messing,True),rohr([(0,0,.083),(0,0,0)],.004,messing)]
    for z in(.004,.018): P.append(rohr([(0,0,z),(.018,0,z)],.004,messing))
    return verbinde(P)
def wuerfel():
    P=[]; o=quader((-.01,-.01,-.01),(.01,.01,.01),knochen,.002); P.append(o.data); bpy.data.objects.remove(o)
    def auge(p): 
        me=dreh([(0,-.0022),(.0016,-.0016),(.0022,0),(.0016,.0016),(0,.0022)],schwarz,10); me.transform(Matrix.Translation(p)); P.append(me)
    k=.0052
    for a in((-k,-k),(k,k),(0,0),(-k,k),(k,-k)): auge((a[0],-.0098,a[1]))
    for a in((-k,-k),(k,k),(0,0)): auge((a[0],a[1],.0098))
    for a in((-k,k),(k,-k)): auge((.0098,a[0],a[1]))
    return verbinde(P)
def sanduhr():
    sand=mat('sand',color=(.75,.5,.25),rough=1); k=.045
    gl=dreh([(.004,0),(.022,.012),(.026,.03),(.014,.052),(.004,.062),(.014,.072),(.026,.094),(.022,.112),(.004,.124)],glas); s1=dreh([(0,.004),(.02,.013),(.022,.024),(0,.036)],sand); s2=dreh([(0,.066),(.012,.076),(.02,.088),(0,.088)],sand)
    P=[gl,s1,s2,dreh([(0,-.008),(.034,-.008),(.036,-.004),(.034,0),(0,0)],messing),dreh([(0,.124),(.034,.124),(.036,.128),(.034,.132),(0,.132)],messing)]
    for t in range(3): a=t*2.094+.5; P.append(rohr([(.031*math.cos(a),.031*math.sin(a),0),(.031*math.cos(a),.031*math.sin(a),.124)],.0025,messing))
    return verbinde(P)
def hufeisen():
    P=[rohr([(.052*math.sin(t),0,.06-.058*math.cos(t)) for t in [(-2.5+5*i/24) for i in range(25)]],.008,eisen)]; me=verbinde(P); me.transform(Matrix.Scale(.5,4,(0,1,0))); return me
def karte():
    m=bpy.data.materials.new('karte'); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; q=m.node_tree.nodes.new('ShaderNodeTexImage'); q.image=img('/tmp/s/karte.png'); m.node_tree.links.new(q.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.6
    me=bpy.data.meshes.new('k'); me.from_pydata([(-.0315,0,0),(.0315,0,0),(.0315,0,.088),(-.0315,0,.088)],[],[(0,1,2,3)]); u=me.uv_layers.new()
    for i,c in enumerate([(0,0),(1,0),(1,1),(0,1)]): u.data[i].uv=c
    me.materials.append(m); return norm(me)
Z('Schlüssel',schluessel(),1.33,-.385,1.36,0,1.25); Z('Würfel',wuerfel(),-.02,-.80,BH,25,1.6); Z('Sanduhr',sanduhr(),hx1-.42,-.26,1.70,0,1.15); Z('Hufeisen',hufeisen(),rx0,-.375,1.63,0,.95); Z('Spielkarte',karte(),b-.22,-.345,1.18,0,1.1,(-14,6))
Z('Springer',A('chess_set','knight_white_01'),-.62,-.55,BH,60,1.35)

# ===== Vollstopfen: überall, wo Platz ist, ohne die gesuchten Dinge zuzustellen =====
gl=lambda n:A('wine_bottles_01',n)
mittel=kl+[gl('alsace'),gl('bordeaux'),A('ceramic_pot'),A('vintage_electric_kettle'),A('wooden_lantern_01'),A('pot_enamel_01'),A('planter_pot_clay'),A('brass_vase_02'),A('gothic_statue') if False else A('brass_vase_01'),A('chemistry_set','beaker_large'),A('cleaner_tin_01') if False else A('oil_tin'),A('wooden_bucket_01')]
klein=[A('chemistry_set','bottle_clear_[ab]$|bottle_content_a'),A('chemistry_set','bottle_clear_[cd]'),A('chemistry_set','beaker_small'),A('stationery_supplies','pencilcup|pencil_new_b'),A('tea_set_01','cup_small_01'),A('tea_set_01','sugar_cup'),A('brass_goblets','02'),A('brass_goblets','03'),A('brass_vase_03'),A('can_rusted'),A('wooden_bowl_01'),A('wooden_bowl_02'),A('CheeseBox_01'),A('wooden_candlestick'),A('brass_candleholders','01'),A('brass_diya_lantern',ohne='chain'),A('tea_set_01','plate_large_c|saucer_circular_03',rot=(78,0,0)),A('sungka_board',rot=(0,0,90)),A('trowel_01',rot=(0,0,90)),A('wooden_spoon',rot=(0,0,80)),A('bunsen_burner') if False else A('brass_goblets','01'),A('potted_plant_04') if False else A('brass_pot_02')]
liegend=[]
for b0 in buecher[:14]: q=b0.copy(); q.transform(Matrix.Rotation(math.pi/2,4,'Y')); liegend.append(norm(q))
rolle=[]
for k in range(5):
    L=R.uniform(.35,.7); r0=R.uniform(.014,.024); P=[(r0*(1-.0035*i)*math.cos(i*.42),r0*(1-.0035*i)*math.sin(i*.42)) for i in range(60)]; me=bpy.data.meshes.new('rolle'); me.from_pydata([(-L/2,a,b0) for a,b0 in P]+[(L/2,a,b0) for a,b0 in P],[],[(i,i+1,i+61,i+60) for i in range(59)]); me.materials.append(papier); rolle.append(norm(me))
def tau(r,n):
    P=[]
    for i in range(n*28): t=i/28*6.283; q=i/28; P.append(((r-.012*(int(q)%2))*math.cos(t),(r-.012*(int(q)%2))*math.sin(t),.012+.018*(q*.6)))
    return norm(rohr(P,.011,seil))
taue=[tau(.13,5),tau(.10,7),tau(.16,4)]
hr=.30
# Aufsatz und Regal: hinten hoch, vorn klein
for z,hm in((BH,.34),(1.36,.30),(1.70,.28),(2.02,.27)):
    for a0,b0 in((hx0+.02,m-.02),(m+.02,hx1-.02)):
        stopfen(mittel,a0+.02,b0-.02,-.19,-.08,z,16,hm,.7,1.0,25,60); stopfen(klein+liegend[:6],a0+.02,b0-.02,-.31,-.22,z,30,.15,.75,1.05,60,40)
for z,hm in zip(rz,(.33,.31,.29,.27,.27,.25,.25)):
    stopfen(mittel,a+.03,b-.03,-.20,-.10,z,14,hm,.7,1.0,25,60); stopfen(klein+liegend[:6],a+.02,b-.02,-.33,-.24,z,20,.14,.75,1.05,60,40)
# Bücher und Dinge quer oben auf den Reihen, ganz oben auf dem Aufsatz
stopfen(mittel+[A('wicker_basket_01'),A('wooden_crate_02')],hx0,hx1,-.24,-.1,2.33,14,.22,.8,1,25)
# Kommode, Fensterbank
stopfen(mittel,-1.95,-1.08,-.42,-.12,KT,14,.26,.7,.95,30,40); stopfen(klein+liegend,-1.95,-1.06,-.62,-.40,KT,36,.12,.7,1,90,40); stopfen(klein,-2.0,-1.15,-.13,-.05,1.12,12,.2,.7,1,60)
# Arbeitsplatte
stopfen(mittel,bx-.7,bx+.7,-.48,-.36,BH,10,.24,.7,.95,60); stopfen(klein+liegend,bx-.72,bx+.72,BY+.03,-.38,BH,50,.12,.7,1,180,50)
# Boden: erst Großes hinten, dann immer kleiner nach vorn
gross=[A('wooden_crate_01'),A('wooden_crate_02'),A('wooden_barrels_01','barrel02'),A('painted_wooden_stool'),A('wicker_basket_02','base'),A('ceramic_pot'),A('metal_jug'),A('wooden_bucket_02'),A('wooden_military_crate'),A('metal_jerrycan_green'),A('planter_pot_clay'),A('metal_trash_can','~|01$') if False else A('wicker_basket_01')]
stopfen(gross,-1.75,1.9,-1.12,-.95,.0,20,.42,.55,.8,40,25)
stopfen(mittel+taue,-1.6,1.6,-1.36,-1.0,.012,60,.24,.8,1.05,180,50)
stopfen(klein+liegend+rolle+taue,-1.5,1.5,-1.46,-1.1,.012,130,.15,.85,1.15,180,40)
# auf Kisten, Truhenrand, Fass, Stuhl: alles, was eine flache Oberseite hat
streu(klein+liegend+mittel[:8],-1.75,1.95,-1.42,-.82,1.0,110,.004,.8,.75,1.05,25)
boden=klein+liegend+liegend+rolle+taue+[A('jug_01'),A('metal_jug'),A('oil_tin'),A('wine_bottles_01','burgundy'),A('Lantern_01'),A('ceramic_pot'),A('wooden_lantern_01'),A('brass_pot_01')]
streu(boden,-1.45,1.55,-1.43,-1.22,.32,60,-.01,.03,.75,1.05,40,.25,True)
streu(boden,-1.7,1.9,-1.2,-.72,.36,60,-.01,.03,.8,1.1,40,.25,True)
# an den Schubladen: Postkarten und Hängendes
pk=[A('postcard_set_01',f'postcard_{i:02d}',rot=(0,0,0)) for i in(1,3,5,8,12)]
for i,(x,z,yv) in enumerate([(-.80,.60,0),(.52,.62,0),(-.23,.56,-.24)]): put(pk[i],x,BY-.012+yv,z,0,.95,(6,R.uniform(-9,9)))
# Decke: mehr hängt am Balken
haengt(None,A('brass_pot_02',rot=(90,0,0)),-1.22,-.93,2.20,5,.7); haengt(None,A('metal_jug'),-.72,-.93,2.16,0,.6); haengt(None,A('wooden_bucket_01'),.28,-.93,2.27,20,.55); haengt(None,A('rusted_hacksaw',rot=(0,90,0)),.12,-.93,2.27,0,.7); haengt(None,A('brass_diya_lantern'),.44,-.95,2.29,0,.75); haengt(None,A('wicker_basket_02','base'),1.86,-.93,2.2,0,.8); haengt(None,A('cross_pein_hammer',rot=(180,0,0)),-1.80,-.93,2.27,20,.9); haengt(None,A('wooden_spoon',rot=(90,0,0)),1.28,-.93,2.26,0,1)
for x in(-1.68,-.1,.8,1.7): 
    q=norm(rohr([((.075+.006*math.sin(t*.11))*math.cos(t/24*6.283)+.007*math.sin(t*.05),.016*math.sin(t*.037)+.012*math.cos(t*.021),(.13+.008*math.cos(t*.07))*math.sin(t/24*6.283)) for t in range(24*11)],.0075,seil)); haengt(None,q,x,-.94,2.30,R.uniform(-20,20),R.uniform(.8,1.1),von=2.31)
# Bilder an Wand und Uhr gelehnt
put(A('fancy_picture_frame_02'),.72,-.9,0,-14,.62,(-12,0)) if False else None
# ---------- Licht ----------
def licht(art,p,e,c,gr=.05,rot=None,sy=None):
    l=bpy.data.lights.new('l',art); l.energy=e; l.color=c
    if art=='AREA': l.size=gr; l.shape='RECTANGLE'; l.size_y=sy or gr
    else: l.shadow_soft_size=gr
    o=bpy.data.objects.new('l',l); o.location=p; COL.objects.link(o)
    if rot: o.rotation_euler=[math.radians(a) for a in rot]
    return o
W=(1,.62,.30)
licht('POINT',(-.52,-.50,BH+.36),9,W,.05); licht('POINT',(-.98,-1.02,2.0),9,W,.05); licht('POINT',(.62,-1.05,2.02),9,W,.05); licht('POINT',(1.05,-1.9,1.5),7,(1,.7,.42),.2)
licht('AREA',(-.6,-4.6,2.6),150,(1,.80,.58),2.6,(62,0,-6),1.4)
licht('AREA',(-1.56,-.2,1.75),9,(.45,.62,1),.9,(-90,0,0),1.1).data.use_shadow=True
wo=bpy.data.worlds.new('w'); S.world=wo; wo.use_nodes=True; wo.node_tree.nodes['Background'].inputs[0].default_value=(.9,.75,.6,1); wo.node_tree.nodes['Background'].inputs[1].default_value=.16
# ---------- Kamera ----------
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); COL.objects.link(co); co.location=(0,-5.2,1.7); co.rotation_euler=(math.pi/2,0,0); cam.lens=44; cam.shift_y=-.185; S.camera=co
