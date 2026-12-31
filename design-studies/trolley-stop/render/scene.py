import bpy, bmesh, math, os, sys, json
from mathutils import Vector, Euler, Quaternion, Matrix
V=Vector; pi=math.pi; R90=pi/2
# adapted from Felipe's own vinyl_scene.py (materials, tonearm proportions), new set, story and camera
bpy.ops.wm.read_factory_settings(use_empty=True)
scn=bpy.context.scene
FONT=bpy.data.fonts.load('/home/user/w/lg.ttf'); FONT2=bpy.data.fonts.load('/home/user/w/lf.ttf')
def newmat(n):
    m=bpy.data.materials.new(n); m.use_nodes=True; nt=m.node_tree
    p=next((x for x in nt.nodes if x.type=='BSDF_PRINCIPLED'),None)
    if p is None:
        p=nt.nodes.new('ShaderNodeBsdfPrincipled'); o=nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(p.outputs[0],o.inputs[0])
    return m,nt,p
def si(p,k,v):
    if k in p.inputs: p.inputs[k].default_value=v
def mat(n,c,metal=0,rough=.5,**k):
    m,nt,p=newmat(n); si(p,'Base Color',(*c,1)); si(p,'Metallic',metal); si(p,'Roughness',rough)
    for a,b in k.items(): si(p,a.replace('_',' '),b)
    return m
def M(nt,op,a,b=None,c=None):
    n=nt.nodes.new('ShaderNodeMath'); n.operation=op
    for i,v in enumerate((a,b,c)):
        if v is None: continue
        if isinstance(v,(int,float)): n.inputs[i].default_value=v
        else: nt.links.new(v,n.inputs[i])
    return n.outputs[0]
def noise(nt,s,d=4,vec=None):
    n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=s; n.inputs['Detail'].default_value=d
    if vec: nt.links.new(vec,n.inputs['Vector'])
    return n.outputs[0]
def ramp(nt,f,stops,const=False):
    r=nt.nodes.new('ShaderNodeValToRGB'); e=r.color_ramp.elements
    if const: r.color_ramp.interpolation='CONSTANT'
    stops=sorted(stops,key=lambda s:s[0]); e[0].position=stops[0][0]; e[0].color=(*stops[0][1],1); e[1].position=stops[-1][0]; e[1].color=(*stops[-1][1],1)
    for q,c in stops[1:-1]: x=e.new(q); x.color=(*c,1)
    nt.links.new(f,r.inputs[0]); return r.outputs[0]
def bump(nt,p,h,s,d):
    b=nt.nodes.new('ShaderNodeBump'); nt.links.new(h,b.inputs['Height'])
    if isinstance(s,(int,float)): b.inputs['Strength'].default_value=s
    else: nt.links.new(s,b.inputs['Strength'])
    b.inputs['Distance'].default_value=d; nt.links.new(b.outputs[0],p.inputs['Normal'])
def tangent(nt,p):
    t=nt.nodes.new('ShaderNodeTangent'); t.direction_type='RADIAL'; t.axis='Z'; nt.links.new(t.outputs[0],p.inputs['Tangent'])
def vinyl():
    m,nt,p=newmat('Vinyl'); tc=nt.nodes.new('ShaderNodeTexCoord'); vm=nt.nodes.new('ShaderNodeVectorMath'); vm.operation='MULTIPLY'; vm.inputs[1].default_value=(1,1,0)
    nt.links.new(tc.outputs['Object'],vm.inputs[0]); ln=nt.nodes.new('ShaderNodeVectorMath'); ln.operation='LENGTH'; nt.links.new(vm.outputs[0],ln.inputs[0]); r=ln.outputs['Value']
    st=[(0,(0,0,0)),(.335,(.12,)*3),(.40,(1,1,1)),(.972,(0,0,0))]
    for q in (.50,.585,.69,.80,.90): st+=[(q-.0045,(.0,)*3),(q+.0045,(1,1,1))]
    mask=ramp(nt,M(nt,'DIVIDE',r,.15),st,True)
    # band to band density: quiet and loud passages read as darker and lighter rings
    loud=noise(nt,150,3,None); rv=nt.nodes.new('ShaderNodeCombineXYZ'); nt.links.new(M(nt,'MULTIPLY',r,1.0),rv.inputs[0]); nn=nt.nodes.new('ShaderNodeTexNoise'); nn.inputs['Scale'].default_value=420; nn.inputs['Detail'].default_value=5; nt.links.new(rv.outputs[0],nn.inputs['Vector'])
    gph=M(nt,'MULTIPLY',r,2*pi/.00042); g=M(nt,'SINE',gph)
    bump(nt,p,g,M(nt,'MULTIPLY',mask,.16),.00004)
    si(p,'Base Color',(.0045,.0045,.005,1))
    rough=M(nt,'ADD',M(nt,'MULTIPLY',mask,M(nt,'MULTIPLY_ADD',nn.outputs[0],.22,.05)),.06)
    nt.links.new(rough,p.inputs['Roughness']); nt.links.new(M(nt,'MULTIPLY',mask,.82),p.inputs['Anisotropic']); tangent(nt,p); si(p,'Anisotropic Rotation',.25)
    si(p,'Coat Weight',.35); si(p,'Coat Roughness',.03); return m
def wood(n,d,mi,l,scale,rough,coat):
    m,nt,p=newmat(n); tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(.3,1,1); nt.links.new(tc.outputs['Object'],mp.inputs[0])
    w=nt.nodes.new('ShaderNodeTexWave'); w.bands_direction='Y'; w.inputs['Scale'].default_value=scale; w.inputs['Distortion'].default_value=9; w.inputs['Detail'].default_value=5; w.inputs['Detail Scale'].default_value=1.4; nt.links.new(mp.outputs[0],w.inputs[0])
    nt.links.new(ramp(nt,w.outputs['Fac'],[(.1,d),(.55,mi),(1,l)]),p.inputs['Base Color']); bump(nt,p,noise(nt,900,2,mp.outputs[0]),.06,.0005)
    nt.links.new(M(nt,'MULTIPLY_ADD',noise(nt,30,4,mp.outputs[0]),.25,rough-.12),p.inputs['Roughness']); si(p,'Coat Weight',coat); si(p,'Coat Roughness',.12); return m
def emis(n,c,s):
    m=bpy.data.materials.new(n); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); e=nt.nodes.new('ShaderNodeEmission'); o=nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(e.outputs[0],o.inputs[0]); e.inputs[0].default_value=(*c,1); e.inputs[1].default_value=s; return m,e
VIN=vinyl(); WAL=wood('Walnut',(.03,.012,.005),(.10,.043,.018),(.20,.09,.04),6,.36,.5)
TAB=wood('Stage',(.010,.006,.004),(.032,.018,.011),(.06,.036,.022),2.2,.42,.25)
ALU=mat('Alu',(.85,.85,.86),1,.24,Anisotropic=.7); FELT=mat('Felt',(.016,.016,.017),0,1,Sheen_Weight=.5)
CHR=mat('Chrome',(.9,.9,.9),1,.08); ANO=mat('Ano',(.022,.022,.024),.8,.32); RUB=mat('Rub',(.012,)*3,0,.8); CART=mat('Cart',(.014,)*3,0,.32); RED=mat('Red',(.42,.02,.015),0,.35)
STEEL=mat('Steel',(.55,.55,.56),1,.2,Anisotropic=.6); FRAME=mat('Frame',(.012,.011,.011),.3,.35,Coat_Weight=.4); BRASS=mat('Brass',(.6,.38,.14),1,.3)
YEL=mat('LabelYellow',(.66,.33,.014),0,.8,Specular_IOR_Level=.12); INK=mat('Ink',(.007,.006,.007),0,.9,Specular_IOR_Level=.05); LET=mat('Letter',(.008,.008,.009),0,.5); LETR=mat('LetterRed',(.45,.012,.01),0,.5)
def fin(n,bm,m=None,par=None,loc=(0,0,0),rot=(0,0,0),bev=None,sm=.6):
    me=bpy.data.meshes.new(n); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new(n,me); scn.collection.objects.link(o); o.parent=par; o.location=loc; o.rotation_euler=rot
    if m: me.materials.append(m)
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=3; b.limit_method='ANGLE'
    if sm: me.shade_smooth(); me.set_sharp_from_angle(angle=sm)
    return o
def cyl(n,r,h,seg=64,**k): bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=seg,radius1=r,radius2=r,depth=h); return fin(n,bm,**k)
def box(n,d,**k): bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); bmesh.ops.scale(bm,vec=d,verts=bm.verts); return fin(n,bm,**k)
def disc(n,r,seg=160,**k): bm=bmesh.new(); bmesh.ops.create_circle(bm,cap_ends=True,radius=r,segments=seg); return fin(n,bm,sm=0,**k)
def ringd(n,r0,r1,seg=200,**k):
    bm=bmesh.new(); a=[bm.verts.new((r0*math.cos(2*pi*i/seg),r0*math.sin(2*pi*i/seg),0)) for i in range(seg)]; b=[bm.verts.new((r1*math.cos(2*pi*i/seg),r1*math.sin(2*pi*i/seg),0)) for i in range(seg)]
    for i in range(seg): j=(i+1)%seg; bm.faces.new((a[i],b[i],b[j],a[j]))
    return fin(n,bm,sm=0,**k)
def emp(n,par=None,loc=(0,0,0)): e=bpy.data.objects.new(n,None); scn.collection.objects.link(e); e.parent=par; e.location=loc; return e
def text(b,size,m,par,loc,rot=(0,0,0),f=FONT,sp=1.0,ext=0,al='CENTER'):
    c=bpy.data.curves.new(b,'FONT'); c.body=b; c.size=size; c.font=f; c.align_x=al; c.align_y='CENTER'; c.space_character=sp; c.extrude=ext; c.materials.append(m); c.resolution_u=8
    o=bpy.data.objects.new(b,c); scn.collection.objects.link(o); o.parent=par; o.location=loc; o.rotation_euler=rot; return o
def textarc(s,r,size,m,par,z,a0,step,f=FONT2):
    for i,ch in enumerate(s):
        a=a0-(i-(len(s)-1)/2)*step
        if ch!=' ': text(ch,size,m,par,(r*math.cos(a),r*math.sin(a),z),(0,0,a-R90),f)
TZ=-.062
bm=bmesh.new(); bmesh.ops.create_grid(bm,x_segments=1,y_segments=1,size=3); fin('Stage',bm,TAB,loc=(0,.4,TZ),sm=0)
# ---- turntable, record centre at the origin
TT=emp('TT')
box('Plinth',(.50,.38,.05),m=WAL,par=TT,loc=(.03,0,-.025),bev=.003)
for x,y in ((-.19,-.155),(.25,-.155),(-.19,.155),(.25,.155)): cyl('Foot',.022,.012,m=RUB,par=TT,loc=(x,y,-.056),bev=.001)
cyl('SS',.014,.004,m=CHR,par=TT,loc=(-.165,-.15,.002),bev=.0006); cyl('S33',.008,.004,m=ANO,par=TT,loc=(-.13,-.157,.002),bev=.0006)
platter=emp('Platter',TT); cyl('PB',.158,.014,256,m=ALU,par=platter,loc=(0,0,.013),bev=.0008); cyl('Mat',.152,.002,256,m=FELT,par=platter,loc=(0,0,.021)); cyl('Spin',.0036,.014,32,m=CHR,par=platter,loc=(0,0,.027),bev=.001)
L,AZ,PV=.22,.037,V((.205,.115,0))
arm=emp('Arm',TT,PV); cyl('ABP',.026,.006,m=ANO,par=arm,loc=(0,0,.003),bev=.001); cyl('AP',.008,.033,m=CHR,par=arm,loc=(0,0,.0165),bev=.0005)
yaw=emp('Yaw',arm,(0,0,AZ)); cyl('Gim',.012,.014,m=ANO,par=yaw,bev=.001); tilt=emp('Tilt',yaw)
cyl('Tube',.0034,.25,32,m=CHR,par=tilt,loc=(0,-.065,0),rot=(R90,0,0)); cyl('CW',.015,.026,m=ANO,par=tilt,loc=(0,.048,0),rot=(R90,0,0),bev=.0012); cyl('CR',.0152,.003,m=CHR,par=tilt,loc=(0,.0345,0),rot=(R90,0,0),bev=.0004)
head=emp('Head',tilt,(0,-L,0)); head.rotation_euler=(0,0,-.38)
box('Shell',(.018,.042,.003),m=ANO,par=head,loc=(0,.014,-.002),bev=.0006); cyl('Col',.0055,.012,32,m=CHR,par=head,loc=(0,.036,-.001),rot=(R90,0,0),bev=.0005)
cyl('Lift',.0011,.02,16,m=CHR,par=head,loc=(.017,.022,.002),rot=(0,R90,.25)); box('Cart',(.012,.022,.0085),m=CART,par=head,loc=(0,.004,-.0078),bev=.0009); box('Str',(.0122,.0026,.0086),m=YEL,par=head,loc=(0,-.0068,-.0078),bev=.0003)
for x in (-.0045,.0045): cyl('Scr',.0012,.002,16,m=CHR,par=head,loc=(x,.008,.0002))
cyl('Cant',.00035,.0065,8,m=CHR,par=head,loc=(0,-.0035,-.0108),rot=(1.15,0,0),sm=0)
rest=emp('Rest',TT,PV+V((0,-.16,0))); cyl('RP',.0035,.034,24,m=CHR,par=rest,loc=(0,0,.017)); box('RC',(.012,.006,.004),m=RUB,par=rest,loc=(0,0,.0342),bev=.0008)
# ---- record
rec=emp('Rec'); rec.rotation_mode='QUATERNION'; spin=emp('RSpin',rec)
bm=bmesh.new(); prof=[(.0,-.0009),(.0495,-.0009),(.051,-.0007),(.146,-.0007),(.1485,-.0012),(.1502,-.0006),(.1502,.0006),(.1485,.0012),(.146,.0007),(.051,.0007),(.0495,.0009),(0,.0009)]
N=256; rings=[]
for r,z in prof: rings.append([bm.verts.new((0,0,z))]*N if r==0 else [bm.verts.new((r*math.cos(2*pi*i/N),r*math.sin(2*pi*i/N),z)) for i in range(N)])
for a,b in zip(rings,rings[1:]):
    for i in range(N):
        j=(i+1)%N; vs=[]; [vs.append(v) for v in (a[i],a[j],b[j],b[i]) if v not in vs]; bm.faces.new(vs)
DISC=fin('Disc',bm,VIN,par=spin,sm=.5)
LABEL=[]
def lab(o): LABEL.append(o); return o
for sgn in (1,-1):
    h=emp('LH',spin); h.rotation_euler=(0 if sgn>0 else pi,0,0); z=.00102
    n0=set(bpy.data.objects)
    ringd('Lab',.0037,.05,par=h,m=YEL,loc=(0,0,z)); ringd('Rule',.0465,.0469,par=h,m=INK,loc=(0,0,z+.00003)); ringd('Rule2',.0135,.0138,par=h,m=INK,loc=(0,0,z+.00003))
    text('TROLLEY STOP',.0205,INK,h,(0,.0262,z+.00004),sp=1.02); text('RECORD SHOP',.0098,INK,h,(0,.0148+.0012,z+.00004),sp=1.25) if False else None
    text('RECORD SHOP',.0125,INK,h,(0,-.0225,z+.00004),sp=1.08); text('PENN THEATER',.0042,INK,h,(0,-.0325,z+.00004),f=FONT2,sp=1.15); text('33 1/3',.0042,INK,h,(-.028,.0,z+.00004),f=FONT2); text('SIDE A',.0042,INK,h,(.028,0,z+.00004),f=FONT2)
    LABEL+= [o for o in bpy.data.objects if o not in n0]
# ---- steel rail in the stage floor, in front of the player
RY=-.30; RZ=TZ
for dy in (-.0045,.0045): box('Rail',(6,.0055,.006),m=STEEL,loc=(1.2,RY+dy,RZ+.0015),bev=.001)
box('Slot',(6,.0035,.001),m=RUB,loc=(1.2,RY,RZ+.0006))
# ---- marquee
SG=emp('Sign',None,(0,.62,.20)); W,H=.70,.36
box('Case',(W+.07,.09,H+.07),m=FRAME,par=SG,loc=(0,.05,0),bev=.006)
FACE,FE=emis('Face',(1,.86,.66),3.0)
bm=bmesh.new(); bmesh.ops.create_grid(bm,x_segments=1,y_segments=1,size=.5); bmesh.ops.scale(bm,vec=(W,H,1),verts=bm.verts); fin('FaceP',bm,FACE,par=SG,loc=(0,.0035,0),rot=(R90,0,0),sm=0)
for z in (.171,.006,-.006,-.171): box('Tr',(W,.004,.0028),m=FRAME,par=SG,loc=(0,-.0005,z),sm=0)
text('TROLLEY STOP',.186,LET,SG,(0,0,.0885),(R90,0,0),sp=1.05,ext=.0012); text('RECORD SHOP',.186,LET,SG,(0,0,-.0885),(R90,0,0),sp=1.05,ext=.0012)
BULB=[]; pts=[]; nx,nz=19,9; ex,ez=(W+.052)/2,(H+.052)/2
for i in range(nx): pts.append((-ex+2*ex*i/(nx-1),ez))
for i in range(1,nz): pts.append((ex,ez-2*ez*i/nz))
for i in range(nx): pts.append((ex-2*ex*i/(nx-1),-ez))
for i in range(1,nz): pts.append((-ex,-ez+2*ez*i/nz))
bmat,be=emis('Bulb',(1,.56,.20),1); nt=bmat.node_tree; oi=nt.nodes.new('ShaderNodeObjectInfo'); sp=nt.nodes.new('ShaderNodeSeparateColor'); nt.links.new(oi.outputs['Color'],sp.inputs[0]); nt.links.new(M(nt,'MULTIPLY',sp.outputs[0],46),be.inputs[1])
bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=20,v_segments=12,radius=.0085); b0=fin('B0',bm,bmat,par=SG); b0.hide_render=True
for x,z in pts:
    o=bpy.data.objects.new('Bu',b0.data); scn.collection.objects.link(o); o.parent=SG; o.location=(x,-.008,z); BULB.append(o); cyl('Sock',.0062,.012,20,m=BRASS,par=SG,loc=(x,.002,z),rot=(R90,0,0))
# ---- lights
def look(o,t): o.rotation_euler=(V(t)-o.location).to_track_quat('-Z','Y').to_euler()
def area(n,loc,t,sx,sy,w,c):
    d=bpy.data.lights.new(n,'AREA'); d.shape='RECTANGLE'; d.size=sx; d.size_y=sy; d.energy=w; d.color=c; o=bpy.data.objects.new(n,d); scn.collection.objects.link(o); o.location=loc; look(o,t); return o
KEY=area('Key',(-.75,-.75,.85),(0,-.05,0),.5,.35,9,(1,.86,.70)); RIM=area('Rim',(.9,.35,.55),(0,0,.02),.12,.9,7,(.62,.74,1)); TOP=area('Top',(.35,1.15,1.0),(0,0,0),.9,.5,5,(1,.93,.84))
FR=area('Front',(0,0,0),(0,1,0),.16,.16,0,(1,.9,.78)); FR2=area('Front2',(0,0,0),(0,1,0),.12,.12,0,(.75,.84,1))
w=bpy.data.worlds.new('W'); scn.world=w; w.use_nodes=True; bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND') if w.node_tree and any(n.type=='BACKGROUND' for n in w.node_tree.nodes) else None
if bg: bg.inputs[0].default_value=(.0045,.004,.004,1)
cd=bpy.data.cameras.new('C'); cam=bpy.data.objects.new('C',cd); scn.collection.objects.link(cam); scn.camera=cam; cd.clip_start=.004; cd.dof.use_dof=True
# ---------------- story: every value is a function of the frame number
def s01(t): t=max(0,min(1,t)); return t*t*t*(t*(t*6-15)+10)
def seg(f,a,b): return max(0,min(1,(f-a)/(b-a)))
def E(f,a,b): return s01(seg(f,a,b))
def yawfor(r):
    a=0
    while a>-1.6:
        if math.hypot(PV.x+L*math.sin(a),PV.y-L*math.cos(a))<=r: return a
        a-=.0004
YA,YB=yawfor(.143),yawfor(.137)
INTRO=36; NF=150; REST=V((0,0,.0232)); RR=.1502
ENDX=1.55; ROLL0=0.0
UPQ=Euler((R90,0,0)).to_quaternion()     # label faces the camera (-Y), text upright
def hermite(keys,f):
    # catmull-rom through camera keys, monotone in time
    n=len(keys)
    if f<=keys[0][0]: return keys[0][1]
    if f>=keys[-1][0]: return keys[-1][1]
    i=max(k for k in range(n-1) if keys[k][0]<=f); t0,p0=keys[i]; t1,p1=keys[i+1]; h=t1-t0; t=(f-t0)/h
    def tan(k):
        if k==0 or k==n-1: return p0*0
        return (keys[k+1][1]-keys[k-1][1])/(keys[k+1][0]-keys[k-1][0])
    m0,m1=tan(i)*h,tan(i+1)*h
    return p0*(2*t**3-3*t*t+1)+m0*(t**3-2*t*t+t)+p1*(-2*t**3+3*t*t)+m1*(t**3-t*t)
FACEZ=TZ+.0045+RR
def cams(port):
    d=1.0
    end=V((ENDX,RY-.92*d,FACEZ))
    if port:
        return [(0,V((.0,-.52,.115)),V((0,.62,.10)),71),(36,V((.0,-.47,.125)),V((0,.62,.095)),70),(58,V((-.02,-.40,.50)),V((0,.05,.03)),34),(78,V((0,-.13,.86)),V((0,.0,.0)),32),(100,V((.0,-.95,.42)),V((0,-.12,.10)),34),(116,V((.10,-1.35,.16)),V((.06,RY,.10)),34),(150-1,V((ENDX,RY-1.25,FACEZ)),V((ENDX,RY,FACEZ)),34)]
    return [(0,V((.0,-.32,.070)),V((0,.62,.118)),72),(36,V((.0,-.282,.076)),V((0,.62,.112)),72),(58,V((-.03,-.33,.38)),V((0,.03,.02)),50),(78,V((0,-.10,.56)),V((0,.005,.0)),40),(100,V((.0,-.98,.30)),V((0,-.12,.10)),38),(116,V((.10,-1.02,.13)),V((.06,RY,.10)),40),(150-1,V((ENDX,RY-.95,FACEZ)),V((ENDX,RY,FACEZ)),40)]
def state(f,port=False):
    k=None
    if f>=200: k=f-200; f=36
    # marquee: bulbs run round the frame, then the face strikes with a flicker
    n=len(BULB)
    for i,o in enumerate(BULB):
        on=E(f,2+i/n*14,4+i/n*14); base=on*(1.0 if (i+(int(f/2) if k is None else k*6//40))%3 else (.35 if f>20 else 1.0)); o.color=(base,0,0,1)
    fl=0 if f<15 else (1 if f in(15,16) else (.12 if f in(17,18) else (.8 if f==19 else (.3 if f==20 else E(f,18,27)))))
    FE.inputs[1].default_value=.02+1.35*fl
    KEY.data.energy=15*E(f,14,60); RIM.data.energy=1.5+5.5*E(f,10,50); TOP.data.energy=6*E(f,36,66)*(1-E(f,82,108))
    # needle: hovering, down by the end of the intro, up and home before the record leaves
    lift=-.052*(1-E(f,14,34))+(-.075)*E(f,69,77); 
    tilt.rotation_euler=(lift,0,0); yaw.rotation_euler=(0,0,(YA+(YB-YA)*seg(f,34,70))*(1-E(f,73,85)))
    a=-(seg(f,0,14)**2*.4+max(0,f-14)*.085) if f<84 else -(.4+70*.085)-.35*(1-(1-seg(f,84,96))**2)
    if k is not None: a-=2*pi*k/40
    platter.rotation_euler=(0,0,a)
    # record: rises, turns to face us, settles on the rail, rolls to its stop
    up=E(f,84,98); tn=E(f,88,106); fwd=E(f,88,108); dn=E(f,100,112)
    x0=0; roll=0
    if f>110:
        t=seg(f,110,NF-1); roll=(t*t*(3-2*t))*.55+.45*(1-(1-t)**2.2)*t**.6
    x=x0+(ENDX-x0)*roll
    z=REST.z+.17*up*(1-dn)+0*dn; z=z*(1-dn)+FACEZ*dn
    rec.location=(x,RY*fwd,z)
    rec.rotation_quaternion=Quaternion().slerp(UPQ,tn)
    ang=(x-ENDX)/RR   # exact rolling, upright label at the stop
    if f<84: sa=a
    else:
        a84=-(.4+70*.085); target=-(x0-ENDX)/RR*-1  # angle at start of the roll
        start=(x0-ENDX)/RR; # viewed from the front, rolling right = clockwise = negative
        start=-(start); start=start-2*pi*round((start-a84)/(2*pi)); sa=a84+(start-a84)*E(f,84,108)
        if f>108: sa=start-(x-x0)/RR
    spin.rotation_euler=(0,0,sa)
    ck=cams(port); p=hermite([(t,q) for t,q,_,_ in ck],f); tg=hermite([(t,q) for t,_,q,_ in ck],f); fv=hermite([(t,V((q,0,0))) for t,_,_,q in ck],f).x
    cam.location=p; cam.rotation_euler=(tg-p).to_track_quat('-Z','Y').to_euler(); cd.sensor_fit='VERTICAL' if port else 'HORIZONTAL'; cd.angle=math.radians(fv if not port else fv*1.0)
    # focus: record edge and needle first, sign still readable; then deep focus
    foc=V(rec.location) if f>84 else V((.05,-.09,.024)).lerp(V((0,0,.024)),E(f,40,70)); 
    cd.dof.focus_distance=max(.05,(foc-p).length); cd.dof.aperture_fstop=22+30*E(f,40,60) if f<100 else 22
    # front strips travel with the record and rake its grooves
    rx=rec.location.x; g=E(f,86,112); FR.location=(rx-.30,RY-1.25,.62); look(FR,(rx,RY,.09)); FR.data.energy=27*g; FR2.location=(rx+.46,RY-1.15,.02); look(FR2,(rx,RY,.09)); FR2.data.energy=10*g
def setup(w,h,spp):
    r=scn.render; r.engine='CYCLES'; c=scn.cycles; c.device='CPU'; c.samples=spp; c.use_adaptive_sampling=True; c.adaptive_threshold=.03; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'
    c.max_bounces=6; c.glossy_bounces=4; c.diffuse_bounces=2; c.transmission_bounces=2; c.caustics_reflective=False; c.caustics_refractive=False; c.sample_clamp_indirect=4; r.use_persistent_data=True; r.use_motion_blur=False
    r.resolution_x=w; r.resolution_y=h; r.image_settings.file_format='PNG'; scn.view_settings.view_transform='AgX'
    for l in ('AgX - Medium High Contrast','Medium High Contrast'):
        try: scn.view_settings.look=l; break
        except Exception: pass
if __name__=='__main__':
    a=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]
    port=a[0]=='p'; w,h,spp=int(a[1]),int(a[2]),int(a[3]); out=a[4]; os.makedirs(out,exist_ok=True); setup(w,h,spp)
    import time
    if a[5]=='sprite':
        scn.render.film_transparent=True; scn.render.image_settings.color_mode='RGBA'; cd2=None
        for nm,keep,rad in (('vinyl',[DISC],.1525),('label',LABEL,.0504)):
            state(149,port)
            for o in bpy.data.objects:
                if o.type in('MESH','FONT','CURVE'): o.visible_camera=o in keep
            cd.sensor_fit='HORIZONTAL'; cd.angle=2*math.atan(rad/.95); cd.dof.use_dof=False
            scn.render.filepath=f'{out}/{nm}.png'; bpy.ops.render.render(write_still=True)
        sys.exit()
    for f in [int(x) for x in a[5].split(',')] if ',' in a[5] or a[5].isdigit() else [y for part in a[5].split('+') for y in range(*[int(x) for x in part.split(':')])]:
        fn=f'{out}/{f:03d}.png'
        if os.path.exists(fn): continue
        t=time.time(); state(f,port); scn.render.filepath=fn; bpy.ops.render.render(write_still=True); print('FRAME',f,round(time.time()-t,1),flush=True)
