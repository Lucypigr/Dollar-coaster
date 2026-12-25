"""Offline choreography of ten boarding paths. Input is a 10 Hz station trace."""
import numpy as np
from scipy.optimize import minimize
import sys, json

base=np.loadtxt(sys.argv[1]).reshape(31,10,2)
# Hold queue positions through the individual delays and keep the last
# three samples fixed so the live approach can take over at 2.9 seconds.
active=(np.arange(31)[:,None]*.1>=np.ceil(np.arange(10)*.8)*.1+.099)&(np.arange(31)[:,None]<28)
for i in range(10):base[:int(np.ceil(i*.8))+1,i]=base[0,i]
a,b=np.triu_indices(10,1)
def objective(x):
    p=base.copy()
    p[active]=x.reshape(-1,2)
    g=p-base
    cost=.5*(g*g).sum()
    v=np.diff(p,axis=0)
    accel=np.diff(v,axis=0)
    cost+=80*(accel**2).sum()+2*(v**2).sum()
    g[2:]+=160*accel
    g[1:-1]-=320*accel
    g[:-2]+=160*accel
    g[1:]+=4*v
    g[:-1]-=4*v
    def barrier(delta,limit,weight):
        nonlocal cost
        length=np.maximum(np.linalg.norm(delta,axis=-1),1e-7)
        gap=np.minimum(length-limit,0)
        cost+=.5*weight*(gap**2).sum()
        return (weight*gap/length)[...,None]*delta
    # A soft speed budget per tenth of a second keeps the far seats reachable.
    speed=np.linalg.norm(v,axis=-1)
    fast=np.maximum(speed-.466,0)
    cost+=5000*(fast**2).sum()
    dv=(10000*fast/np.maximum(speed,1e-7))[...,None]*v
    g[1:]+=dv
    g[:-1]-=dv
    g+=barrier(p,4.115,2000)
    for rail in [-1.46,0,1.46]:
        diff=p.copy()
        diff[:,:,0]-=rail
        diff[:,:,1]-=np.clip(diff[:,:,1],4.64,5.81)
        g+=barrier(diff,.421,50000)
    # Include midpoints to avoid walkers trading places between consecutive keys.
    for f in [0,.5]:
        q=p[:-1]*(1-f)+p[1:]*f
        d=barrier(q[:,a]-q[:,b],.591,weight)
        grad=np.zeros_like(q)
        np.add.at(grad,(slice(None),a),d)
        np.add.at(grad,(slice(None),b),-d)
        g[:-1]+=(1-f)*grad
        g[1:]+=f*grad
    return cost,g[active].ravel()
p=base.copy()
for weight in [5,30,160,1200,8000,20000]:
    res=minimize(objective,p[active].ravel(),jac=True,method="L-BFGS-B",options=dict(maxiter=420))
    p[active]=res.x.reshape(-1,2)
    print(weight,res.fun,res.nit,file=sys.stderr)
print('// Offline station paths in millimetres, one row per seat at 10 Hz.\nexport const boarding = [')
for path in p.transpose(1,0,2):
    print('  '+json.dumps(np.rint(path*1000).astype(int).ravel().tolist())+',')
print('];')
