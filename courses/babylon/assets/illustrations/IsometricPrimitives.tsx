import type {Bounds,Point3,Projection} from './isometricModel';
import {boxFaces,polygon,floorGrid} from './isometricModel';

export function Segment({p,a,b,color='#607d90',width=1,dash}:{p:Projection;a:Point3;b:Point3;color?:string;width?:number;dash?:string}){
 const [x1,y1]=p(a),[x2,y2]=p(b);
 return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={width} strokeDasharray={dash}/>;
}
export function Solid({p,bounds,colors=['#a9e5d6','#397f75','#255358'],edge='#91c9bc'}:{p:Projection;bounds:Bounds;colors?:readonly [string,string,string];edge?:string}){
 const {top,front,right}=boxFaces(bounds);
 return <g stroke={edge} strokeWidth=".85" strokeLinejoin="round">
  <polygon points={polygon(p,front)} fill={colors[1]}/>
  <polygon points={polygon(p,right)} fill={colors[2]}/>
  <polygon points={polygon(p,top)} fill={colors[0]}/>
 </g>;
}
export function Grid({p,x0,x1,z0,z1,y,step=1}:{p:Projection;x0:number;x1:number;z0:number;z1:number;y:number;step?:number}){
 return <g opacity=".65">{floorGrid(x0,x1,z0,z1,y,step).map(([a,b],i)=><Segment key={i} p={p} a={a} b={b} color="#526d80" width={.7}/>)}</g>;
}
export function Axis({p,end,label,color}:{p:Projection;end:Point3;label:string;color:string}){
 const [x,y]=p(end),[ox,oy]=p([0,0,0]);
 const length=Math.hypot(x-ox,y-oy),dx=(x-ox)/length,dy=(y-oy)/length;
 const head=[[x,y],[x-dx*8-dy*3.5,y-dy*8+dx*3.5],[x-dx*8+dy*3.5,y-dy*8-dx*3.5]].map(pt=>pt.join(',')).join(' ');
 return <g><Segment p={p} a={[0,0,0]} b={end} color={color} width={1.8}/><polygon points={head} fill={color}/><text x={x+dx*12} y={y+dy*12} fill={color} textAnchor="middle" dominantBaseline="central" fontSize="13" fontWeight="700">{label}</text></g>;
}
