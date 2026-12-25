// Standalone benchmark fixture. No seed is installed in a live game.
import {fresh,step,roads} from "../sim.ts"
let seed=47263
Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const s=fresh(true),network=roads(s)
for(let i=0;i<1000&&s.people.length<120;i++)step(s,network)
if(s.people.length!==120)throw Error("Could not populate a 120-guest park")
console.log(JSON.stringify(s))
