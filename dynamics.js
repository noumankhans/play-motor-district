// Single-track tyre model. SI units, longitudinal/lateral body velocity and yaw.
export function tyreStep(s,input,dt){
 const {length,drive,brake,steer,grip}=input
 const count=Math.max(1,Math.ceil(dt*120)),h=dt/count
 for(let i=0;i<count;i++){
  const u=s.u, v=s.v, r=s.r, a=.46*length,b=length-a
  const front= Math.atan2(v+a*r,Math.max(2,Math.abs(u)))-steer*Math.sign(u)
  const rear= Math.atan2(v-b*r,Math.max(2,Math.abs(u)))
  const load=Math.max(.25,Math.min(.78,.54-s.ax*.52/(9.81*length)))
  const force=(weight,slip,bias)=>{
   const cap=9.81*weight*grip
   const x=cap*Math.tanh((drive-(brake?15*Math.sign(u):0))*bias/cap)
   const y=-Math.sqrt(Math.max(0,cap*cap-x*x))*Math.tanh(6*slip)
   return {x,y}
  }
  const f=force(load,front,brake?.66:.38),z=force(1-load,rear,brake?.34:.62)
  s.ax=f.x+z.x-.14*u-.015*u*Math.abs(u)
  s.u=Math.max(-5,Math.min(24,u+(s.ax+v*r)*h))
  if(brake&&u*s.u<=0||!drive&&Math.abs(s.u)<.075)s.u=0
  const blend=Math.min(1,Math.abs(u)/3.5)
  s.v=(v+h*(f.y+z.y-u*r))*blend
  s.r=blend*(r+h*(a*f.y-b*z.y)/(.24*length*length))+(1-blend)*s.u*Math.tan(steer)/length
  s.slip=Math.max(Math.abs(front),Math.abs(rear))*blend
  s.angle+=s.r*h
 }
 return s
}
