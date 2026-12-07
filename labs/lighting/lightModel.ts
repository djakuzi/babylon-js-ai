export type Kind = 'hemispheric'|'directional'|'point'|'spot';
export type LightParameters = {kind:Kind;enabled:boolean;fill:boolean;intensity:number;azimuth:number;x:number;height:number;angle:number;range:number;color:string;ground:string};
export function defaults(kind:Kind='hemispheric',fill=false):LightParameters{
  return {kind,enabled:true,fill,intensity:1,azimuth:0,x:0,height:4,angle:55,range:10,color:'#ffffff',ground:'#303a50'};
}
export function ray(azimuth:number):[number,number,number]{
  const a=azimuth*Math.PI/180;return [Math.sin(a),-1,Math.cos(a)];
}
export function rgb(hex:string):[number,number,number]{
  return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255) as [number,number,number];
}
export function coneRadius(depth:number,angle:number){return depth*Math.tan(angle*Math.PI/360);}
export function lightCode(p:LightParameters){
  const direction=ray(p.azimuth).map(v=>Math.abs(v)<1e-10?0:Number(v.toFixed(5))).join(', ');
  const position='new Vector3('+p.x+', '+p.height+', -2)';
  const dir='new Vector3('+direction+').normalize()';
  const constructors:Record<Kind,string>={
    hemispheric:'new HemisphericLight("key", '+dir+'.negate(), scene)',
    directional:'new DirectionalLight("key", '+dir+', scene)',
    point:'new PointLight("key", '+position+', scene)',
    spot:'new SpotLight("key", '+position+', '+dir+', '+p.angle+' * Math.PI / 180, 2, scene)',
  };
  return ['const key = '+constructors[p.kind]+';','key.intensity = '+p.intensity+';','key.diffuse = Color3.FromHexString("'+p.color+'");','key.specular = Color3.Black();','key.setEnabled('+p.enabled+');',...(p.kind==='hemispheric'?['key.groundColor = Color3.FromHexString("'+p.ground+'");']:[]),...(p.kind==='point'||p.kind==='spot'?['key.range = '+p.range+';']:[]),'fill.setEnabled('+p.fill+');'].join('\n');
}
