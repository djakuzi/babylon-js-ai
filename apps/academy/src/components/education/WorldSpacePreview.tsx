import {project,polygon,heroCube} from './isometricModel';
import {Solid,Grid,Axis} from './IsometricPrimitives';

const p=project([240,220],34);
export default function WorldSpacePreview(){
 const corners=[[-1,0,-1],[1,0,-1],[1,0,1],[-1,2,-1],[1,2,-1],[1,2,1],[-1,2,1]] as const;
 return <figure className="academy-hero-art">
  <svg viewBox="0 0 480 360" role="img" aria-labelledby="hero-title" data-diagram="world-space">
   <title id="hero-title">Куб и мировые оси Babylon.js в изометрической проекции</title>
   <rect width="480" height="360" rx="16" fill="#111e2a"/>
   <text x="24" y="30" fill="#b9c9d6" fontSize="12" fontWeight="600" letterSpacing="1.5">OBJECT / WORLD SPACE</text>
   <polygon points={polygon(p,[[-3,0,-3],[3,0,-3],[3,0,3],[-3,0,3]])} fill="#172936" stroke="#526d80" strokeWidth="1"/>
   <Grid p={p} x0={-3} x1={3} z0={-3} z1={3} y={0}/>
   <Axis p={p} end={[3.7,0,0]} label="X" color="#ff6b61"/>
   <Axis p={p} end={[0,4.1,0]} label="Y" color="#61eb91"/>
   <Axis p={p} end={[0,0,3.7]} label="Z" color="#8bbaf5"/>
   <Solid p={p} bounds={heroCube}/>
   {corners.map((point,i)=>{const [cx,cy]=p(point);return <circle key={i} cx={cx} cy={cy} r="2.6" fill="#e0f6f1"/>;})}
   <g fontSize="11" fill="#b9c9d6"><text x="24" y="339">X / Y / Z</text><text x="456" y="339" textAnchor="end">ORTHOGRAPHIC · ISOMETRIC</text></g>
  </svg>
  <figcaption>Изометрическая схема мирового пространства. В лабораториях вы управляете настоящими сценами Babylon.js.</figcaption>
 </figure>;
}
