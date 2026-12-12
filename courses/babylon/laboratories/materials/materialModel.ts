export type Mode='material'|'standard'|'color'|'diffuse'|'specular'|'emissive'|'alpha'|'wireframe';
export type Parameters={diffuse:string;specular:string;emissive:string;power:number;alpha:number;wireframe:boolean;light:boolean;lightColor:string;azimuth:number;shared:boolean;background:string};
export function defaults(mode:Mode='material'):Parameters{
  return {diffuse:'#369f91',specular:mode==='diffuse'?'#000000':'#ffffff',emissive:mode==='emissive'?'#245080':mode==='wireframe'?'#608090':'#000000',power:32,alpha:mode==='alpha'?.5:1,wireframe:mode==='wireframe',light:mode!=='emissive',lightColor:'#ffffff',azimuth:-45,shared:false,background:'#142333'};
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

export type RGB=[number,number,number];
export function composite(front:RGB,back:RGB,alpha:number):RGB{
 return [blend(front[0],back[0],alpha),blend(front[1],back[1],alpha),blend(front[2],back[2],alpha)];
}
export function twoLayers(first:RGB,second:RGB,background:RGB,alpha:number,reverse:boolean):RGB{
 // Source-over an opaque background; round only for presentation.
 return reverse?composite(second,composite(first,background,alpha),alpha):composite(first,composite(second,background,alpha),alpha);
}

export const alphaSamples:{orange:RGB;blue:RGB;background:RGB}={orange:[240,110,60],blue:[40,110,210],background:[30,30,30]};
export function layerRegions(alpha:number,blueInFront:boolean){
 const {orange,blue,background}=alphaSamples;
 return {orangeOnly:composite(orange,background,alpha),blueOnly:composite(blue,background,alpha),
  overlap:twoLayers(orange,blue,background,alpha,blueInFront),background};
}
// Teaching models only, not the complete StandardMaterial shader.
export function diffuseChannels(material:string,light:string):RGB{
 const a=channels(material),b=channels(light);
 return [a[0]*b[0],a[1]*b[1],a[2]*b[2]];
}
export function specularProfile(degrees:number,power:number){
 return Math.pow(Math.max(0,Math.cos(degrees*Math.PI/180)),power);
}

// Fixed plot coordinates shared by both curves and axis ticks.
export function specularPlotPoint(degrees:number,power:number):[number,number]{
 return [34+248*degrees/90,118-100*specularProfile(degrees,power)];
}
