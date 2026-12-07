export type Mode='material'|'standard'|'color'|'diffuse'|'specular'|'emissive'|'alpha'|'wireframe';
export type Parameters={diffuse:string;specular:string;emissive:string;power:number;alpha:number;wireframe:boolean;light:boolean;lightColor:string;azimuth:number;shared:boolean;background:string};
export function defaults(mode:Mode='material'):Parameters{
  return {diffuse:'#369f91',specular:mode==='diffuse'?'#000000':'#ffffff',emissive:mode==='emissive'?'#245080':'#000000',power:32,alpha:mode==='alpha'?.5:1,wireframe:mode==='wireframe',light:mode!=='emissive',lightColor:'#ffffff',azimuth:-45,shared:false,background:'#142333'};
}
export function channels(hex:string):[number,number,number]{return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255) as [number,number,number];}
export function blend(front:number,back:number,alpha:number){return front*alpha+back*(1-alpha);}
export function code(p:Parameters){return [
  'const material = new StandardMaterial("surface", scene);',
  'material.diffuseColor = Color3.FromHexString("'+p.diffuse+'");',
  'material.specularColor = Color3.FromHexString("'+p.specular+'");',
  'material.specularPower = '+p.power+';',
  'material.emissiveColor = Color3.FromHexString("'+p.emissive+'");',
  'material.alpha = '+p.alpha+';',
  'material.useSpecularOverAlpha = false;',
  'material.wireframe = '+p.wireframe+';',
  'sphere.material = material;',
  'box.material = '+(p.shared?'material':'referenceMaterial')+';',
  'light.diffuse = Color3.FromHexString("'+p.lightColor+'");',
  'light.setEnabled('+p.light+');',
  'const angle = '+p.azimuth+' * Math.PI / 180;',
  'light.position.set(4 * Math.sin(angle), 4, -4 * Math.cos(angle));',
  'scene.clearColor = new Color4('+channels(p.background).map(v=>v.toFixed(5)).join(', ')+', 1);',
].join('\n');}
