// Two conservative poses per wall fitted inside the tracked tunnel.
// Coordinates: outer x, inner x, outer/inner top, outer/inner bottom.
const poses=[
 [[12,133,25,50,125,113],[12,114,25,73,119,106]],
 [[14,108,48,83,117,103],[14,130,31,82,128,108]]
]
function wallAt(i,t){
 const [a,b]=poses[i]
 const u=Math.min(1,Math.max(0,(t-(i?2.65:2.15))/(i?2.85:2.9)))
 if(u===0)return a
 if(u===1)return b
 const p=u*u*(3-2*u)
 return a.map((x,k)=>x+p*(b[k]-x))
}
