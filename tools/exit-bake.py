"""Solve turn clearance between the stationary footboards and the straight exit."""
import sys, json
import numpy as np
from scipy.optimize import minimize

def solve(ref, offset):
    first = {-4: 8, 0: 0, 4: 1}[offset]
    bay = (np.arange(10)-first) % 10
    rank = np.where((bay>0)&(bay<=5),bay-1,(-bay)%10)
    # Keep several samples of the straight gate approach fixed at both ends.
    arrive = 5-(2.91+.71*(4-rank))/3.6
    time = np.arange(51)[:,None]/10
    release = 5-.65*(5-.08*np.arange(10))
    active = (time > release+.1) & (time < arrive-.095)
    anchor = ref.copy()
    for i in range(10):
        hold = (time[:,0] >= 1.6) & (time[:,0] <= release[i]+.1)
        anchor[hold,i] = ref[16,i]
    straight = (time >= arrive-.095)&(time <= arrive+.1)
    anchor[:,:,0][straight] = np.broadcast_to((offset or .73)+np.where((bay>0)&(bay<=5),.308,-.308),straight.shape)[straight]
    anchor[:,:,1][straight] = (4.35+3.6*(time-arrive))[straight]
    i,j = np.triu_indices(10,1)

    def energy(x):
        p = anchor.copy()
        p[active] = x.reshape(-1,2)
        g = p-anchor
        cost = .5*(g*g).sum()
        v = np.diff(p,axis=0)
        a = np.diff(v,axis=0)
        cost += 60*(a*a).sum()+3*(v*v).sum()
        g[2:] += 120*a
        g[1:-1] -= 240*a
        g[:-2] += 120*a
        g[1:] += 6*v
        g[:-1] -= 6*v
        def push(d, radius, stiffness):
            nonlocal cost
            length = np.maximum(np.linalg.norm(d,axis=-1),1e-7)
            gap = np.minimum(length-radius,0)
            cost += .5*stiffness*(gap*gap).sum()
            return (stiffness*gap/length)[...,None]*d
        speed = np.maximum(np.linalg.norm(v,axis=-1),1e-7)
        excess = np.maximum(speed-.55,0)
        cost += 1000*(excess**2).sum()
        fast = (2000*excess/speed)[...,None]*v
        g[1:] += fast
        g[:-1] -= fast
        g += push(p,4.115,5000)
        rails = [-1.46,0,1.46]+([offset-.75,offset+.75] if offset else [])
        for rail in rails:
            diff = p.copy()
            diff[:,:,0] -= rail
            diff[:,:,1] -= np.clip(p[:,:,1],4.64,5.81)
            g += push(diff,.416,6000)
        for f in (0,.5):
            q = p[:-1]*(1-f)+p[1:]*f
            d = push(q[:,i]-q[:,j],.605,weight)
            grad = np.zeros_like(q)
            np.add.at(grad,(slice(None),i),d)
            np.add.at(grad,(slice(None),j),-d)
            g[:-1] += (1-f)*grad
            g[1:] += f*grad
        return cost,g[active].ravel()
    p=anchor.copy()
    for weight in (20,400,8000):
        result=minimize(energy,p[active].ravel(),jac=True,method="L-BFGS-B",options=dict(maxiter=360))
        p[active]=result.x.reshape(-1,2)
    return p

print('// Offline dismount curves, millimetres at 10 Hz from 1.5 seconds.\nexport const exits = [')
for ref,offset in zip(np.loadtxt(sys.argv[1]).reshape(3,51,10,2),[-4,0,4]):
    paths=solve(ref,offset)
    print('  [')
    for path in paths[15:45].transpose(1,0,2):
        print('    '+json.dumps(np.rint(path*1000).astype(int).ravel().tolist())+',')
    print('  ],')
print('];')
