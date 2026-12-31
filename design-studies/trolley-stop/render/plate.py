import sys; sys.argv=[sys.argv[0]]+sys.argv[1:]
import importlib.util
src=open('/home/user/w/scene.py').read().split("if __name__=='__main__':")[0]
exec(compile(src,'scene','exec'))
k,w,h,o=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
setup(w,h,24); state(149,k=='p')
for x in [DISC]+LABEL: x.hide_render=True
scn.render.filepath=o; bpy.ops.render.render(write_still=True)
