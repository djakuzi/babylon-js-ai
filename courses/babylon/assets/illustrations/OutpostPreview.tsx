// Schematic illustration of the assignment, not a reference solution.
import {project,polygon,station,at} from './isometricModel';
import {Solid,Grid,Segment} from './IsometricPrimitives';
const p=project([240,179],14);
const blue=['#628fc7','#31527c','#203b5d'] as const;
export default function OutpostPreview(){
 const panel=station.solarPanel;
 const [ax,ay]=p([6,4.4,3]);
 return <figure className="academy-outpost-preview">
  <svg viewBox="0 0 480 330" role="img" aria-labelledby="outpost-preview-title" data-diagram="lunar-outpost">
   <title id="outpost-preview-title">Изометрическая схема лунной станции: жилой модуль, лаборатория, соединение, шлюз, солнечная панель, антенна и транспорт</title>
   <rect width="480" height="330" rx="16" fill="#111e2a"/>
   <text x="24" y="29" fill="#b9c9d6" fontSize="16" fontWeight="600" letterSpacing=".8">LUNAR OUTPOST / CONCEPT</text>
   <Solid p={p} bounds={station.platform} colors={['#263e4d','#192c39','#1c3240']} edge="#718aa0"/>
   <Grid p={p} x0={-9} x1={9} z0={-6} z1={6} y={.4} step={2}/>
   <Solid p={p} bounds={station.habitat}/>
   <Solid p={p} bounds={station.connector} colors={['#86bfb5','#386760','#254b4d']}/>
   <Solid p={p} bounds={station.lab}/>
   {/* Facade is -Z; the door plane is exactly on the front face. */}
   <polygon points={polygon(p,[[-3.45,.4,-1.5],[-2.55,.4,-1.5],[-2.55,2.2,-1.5],[-3.45,2.2,-1.5]])} fill="#e1a35a" stroke="#f8cb91" strokeWidth=".9"/>
   <Solid p={p} bounds={at(-5,.4,-3.7,.28,.8,.28)} colors={['#9aaeb9','#748d99','#4b6677']}/>
   <Solid p={p} bounds={panel} colors={blue} edge="#8bbaf5"/>
   <g stroke="#b1d1fa" strokeWidth=".8" fill="none">
    {[ -6,-5,-4 ].map(x=><Segment key={x} p={p} a={[x,1.3,-4.7]} b={[x,1.3,-2.7]} color="#b1d1fa" width={.8}/>)}
    <Segment p={p} a={[-7,1.3,-3.7]} b={[-3,1.3,-3.7]} color="#b1d1fa" width={.8}/>
   </g>
   <Solid p={p} bounds={station.antenna} colors={['#c2d5dd','#8ea8b4','#526f82']} edge="#d7e8ef"/>
   <Segment p={p} a={[5,3.8,3]} b={[6,4.4,3]} color="#d7e8ef" width={1.4}/>
   <Segment p={p} a={[7,3.8,3]} b={[6,4.4,3]} color="#d7e8ef" width={1.4}/>
   <circle cx={ax} cy={ay} r="3.5" fill="#ffc16b"/>
   {/* Compact rover, with four schematic wheels resting on the platform. */}
   {[3.3,4.7].flatMap(x=>[-4.5,-3.5].map(z=><Solid key={x+':'+z} p={p} bounds={at(x,.4,z,.45,.55,.42)} colors={['#627581','#394c59','#283943']} edge="#718aa0"/>))}
   <Solid p={p} bounds={at(4,.85,-4,2,.65,1.2)} colors={['#e1bd83','#b28650','#805e39']} edge="#f2d5a5"/>
   <Solid p={p} bounds={at(2.8,3,.65,.22,.35,.22)} colors={['#ffe2a0','#ffc16b','#b87834']} edge="#ffe2a0"/>
   <g fontSize="13" fontWeight="700" fill="#d7e8ef">
    {([{at:[-3,3,0],label:'01',dx:-23,dy:-21},{at:[2,3,0],label:'02',dx:7,dy:-23},{at:[6,4.4,3],label:'03',dx:16,dy:-13},{at:[-5,1.3,-3.7],label:'04',dx:-22,dy:24}] as const).map(item=>{const [x,y]=p(item.at);return <g key={item.label}><path d={'M'+x+' '+y+' L'+(x+item.dx)+' '+(y+item.dy)} stroke="#9eb4c2" strokeWidth=".8" fill="none"/><circle cx={x+item.dx} cy={y+item.dy} r="12" fill="#172936" stroke="#718aa0"/><text x={x+item.dx} y={y+item.dy} textAnchor="middle" dominantBaseline="central">{item.label}</text></g>;})}
   </g>
  </svg>
  <figcaption>
   <span>Изометрическая схема задания Lunar Outpost. Не рендер эталона и не готовое решение.</span>
   <ol className="academy-diagram-legend">{['Жилой модуль','Лаборатория','Антенна','Солнечная панель'].map((name,i)=><li key={name}><span aria-hidden="true">{String(i+1).padStart(2,'0')}</span>{name}</li>)}</ol>
  </figcaption>
 </figure>;
}
