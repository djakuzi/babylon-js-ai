// Pure pre-implementation geometry checks. No Babylon or reference implementation imports.
export function bounds(part){
 return {min:part.center.map((v,i)=>v-part.size[i]/2),max:part.center.map((v,i)=>v+part.size[i]/2)};
}
export function overlap(a,b,eps=1e-5){
 return a.min.every((v,i)=>Math.min(a.max[i],b.max[i])-Math.max(v,b.min[i])>eps);
}
export function doorBounds(part,pivot,angle){
 const theta=angle*Math.PI/180,c=Math.cos(theta),s=Math.sin(theta);
 const hinge=part.center.map((v,i)=>v+pivot[i]);
 const corners=[];
 for(const x of [-part.size[0]/2,part.size[0]/2])
 for(const y of [-part.size[1]/2,part.size[1]/2])
 for(const z of [-part.size[2]/2,part.size[2]/2]){
  const dx=x-pivot[0],dz=z-pivot[2];
  corners.push([hinge[0]+dx*c+dz*s,hinge[1]+y-pivot[1],hinge[2]-dx*s+dz*c]);
 }
 return {min:[0,1,2].map(i=>Math.min(...corners.map(p=>p[i]))),max:[0,1,2].map(i=>Math.max(...corners.map(p=>p[i]))),hinge};
}
export function doorSweep(part,pivot){
 const hinge=part.center.map((v,i)=>v+pivot[i]),far=part.size[0]/2-pivot[0],half=part.size[2]/2,r=Math.hypot(far,half);
 return {min:[hinge[0]-half,part.center[1]-part.size[1]/2,hinge[2]-r],max:[hinge[0]+r,part.center[1]+part.size[1]/2,hinge[2]+half]};
}
export function inspectPlan(plan){
 const b=Object.fromEntries(plan.parts.map(p=>[p.name,bounds(p)])),deck=b.platform,e=plan.epsilon;
 const outside=plan.parts.filter(p=>p.name!=='platform'&&[0,2].some(i=>b[p.name].min[i]<deck.min[i]-e||b[p.name].max[i]>deck.max[i]+e)).map(p=>p.name);
 const allowed=new Set(plan.allowedOverlap.map(pair=>pair.slice().sort().join('|')));
 const intersections=[],unexpected=[];
 for(let i=0;i<plan.parts.length;i++)for(let j=i+1;j<plan.parts.length;j++){
  const a=plan.parts[i].name,z=plan.parts[j].name;
  if(overlap(b[a],b[z],e)){const key=[a,z].sort().join('|');intersections.push(key);if(!allowed.has(key))unexpected.push(key);}
 }
 const door=plan.parts.find(p=>p.name==='door'),sweep=doorSweep(door,plan.door.localPivot);
 const sweepObstacles=plan.parts.filter(p=>p.name!=='door'&&overlap(sweep,b[p.name],e)).map(p=>p.name);
 return {bounds:b,outside,intersections,unexpected,sweep,sweepObstacles,doorStates:plan.door.angles.map(angle=>({angle,...doorBounds(door,plan.door.localPivot,angle)}))};
}
