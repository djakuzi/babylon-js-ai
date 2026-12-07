export type Mode='composition'|'architecture'|'presentation'|'reproduce';
export type Parameters={baseWidth:number;towerHeight:number;towerX:number;roofWidth:number;roofY:number;alpha:number;beta:number;radius:number;key:number;fill:number;azimuth:number;bodyColor:string;beacon:boolean};
export const reference:Parameters={baseWidth:6,towerHeight:2.5,towerX:1.75,roofWidth:2.8,roofY:2.55,alpha:-60,beta:55,radius:12,key:1,fill:.35,azimuth:-45,bodyColor:'#527f96',beacon:true};
export function defaults(mode:Mode):Parameters{
  if(mode==='composition')return {...reference,baseWidth:4,towerX:2.5,towerHeight:1};
  if(mode==='architecture')return {...reference,roofWidth:1.8,roofY:2.8};
  if(mode==='presentation')return {...reference,alpha:0,beta:85,radius:6,key:0,fill:0};
  return {...reference,baseWidth:4,towerHeight:1.5,towerX:-1.5,roofWidth:2,roofY:2.8,alpha:-90,beta:75,radius:9,key:.5,fill:0,azimuth:45,bodyColor:'#bb7555',beacon:false};
}
export function geometry(p:Parameters){
  return {baseTop:.4,bodyY:1.4,bodyTop:2.4,roofBottom:p.roofY-.15,roofTop:p.roofY+.15,roofClearance:Math.abs(p.towerX)-p.roofWidth/2-.3,towerY:.4+p.towerHeight/2,towerTop:.4+p.towerHeight,beaconY:.4+p.towerHeight+.2,towerClearance:Math.abs(p.towerX)-1.2-.3,edgeClearance:p.baseWidth/2-Math.abs(p.towerX)-.3};
}
export type Criterion={id:string;label:string;pass:boolean};
const equal=(a:number,b:number)=>Math.abs(a-b)<1e-6;
export function criteria(mode:Mode,p:Parameters):Criterion[]{
  const g=geometry(p);
  const composition=[{id:'support',label:'Мачта полностью на платформе',pass:g.edgeClearance>=-1e-6},{id:'separation',label:'Зазор до корпуса не менее 0,2',pass:g.towerClearance>=.2-1e-6},{id:'height',label:'Высота мачты 2,5',pass:equal(p.towerHeight,2.5)},{id:'base',label:'Ширина платформы 6',pass:equal(p.baseWidth,6)}];
  const architecture=[{id:'roof-contact',label:'Нижняя грань крыши на Y = 2,4',pass:equal(g.roofBottom,g.bodyTop)},{id:'overhang',label:'Квадратная крыша 2,8 × 2,8',pass:equal(p.roofWidth,2.8)},{id:'roof-clearance',label:'Зазор мачты до края крыши не менее 0,05',pass:g.roofClearance>=.05-1e-6}];
  const presentation=[{id:'angle',label:'Ракурс: alpha −60°, beta 55°',pass:equal(p.alpha,-60)&&equal(p.beta,55)},{id:'radius',label:'Радиус 12',pass:equal(p.radius,12)},{id:'light',label:'Основной свет 1, fill 0,35',pass:equal(p.key,1)&&equal(p.fill,.35)},{id:'direction',label:'Азимут света −45°',pass:equal(p.azimuth,-45)}];
  if(mode==='composition')return composition;
  if(mode==='architecture')return [...composition,...architecture];
  if(mode==='presentation')return presentation;
  return [...composition,...architecture,...presentation,{id:'side',label:'Мачта справа: X = 1,75',pass:equal(p.towerX,1.75)},{id:'color',label:'Цвет корпуса #527f96',pass:p.bodyColor.toLowerCase()===reference.bodyColor},{id:'beacon',label:'Маяк включён',pass:p.beacon}];
}
export function code(p:Parameters){
 const g=geometry(p);
 return [
   'base.scaling.x = '+p.baseWidth+' / 6;',
   'body.position.y = '+g.bodyY+';',
   'roof.scaling.x = roof.scaling.z = '+p.roofWidth+' / 2.8;',
   'roof.position.y = '+p.roofY+';',
   'tower.scaling.y = '+p.towerHeight+' / 2.5;',
   'tower.position.set('+p.towerX+', '+g.towerY+', 0);',
   'beacon.position.set('+p.towerX+', '+g.beaconY+', 0);',
   'beacon.setEnabled('+p.beacon+');',
   'bodyMaterial.diffuseColor = Color3.FromHexString("'+p.bodyColor+'");',
   'camera.alpha = '+p.alpha+' * Math.PI / 180;',
   'camera.beta = '+p.beta+' * Math.PI / 180;',
   'camera.radius = '+p.radius+';',
   'key.intensity = '+p.key+';',
   'fill.intensity = '+p.fill+';',
   'const azimuth = '+p.azimuth+' * Math.PI / 180;',
   'key.direction.set(Math.sin(azimuth), -1, Math.cos(azimuth)).normalize();',
 ].join('\n');
}
