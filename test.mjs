import {tyreStep} from './dynamics.js'
import assert from 'node:assert/strict'
function run(grip,steer,brake,drive=0,frames=60){
 const s={u:14,v:0,r:0,ax:0,angle:0}
 for(let i=0;i<frames;i++)tyreStep(s,{grip,steer,brake,length:2.7,drive},1/60)
 assert(Object.values(s).every(Number.isFinite));return s
}
assert(run(1,0,true).u<run(.6,0,true).u)
assert.equal(run(1,0,true,0,180).u,0)
assert(run(1,.24,false).angle>0)
assert(run(1,-.24,false).angle<0)
assert(run(1,0,false,6).u>14)
console.log('tyres passed')
