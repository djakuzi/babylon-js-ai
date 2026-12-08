export type Values={enabled:boolean;alpha:number;near:number;y:number;scale:number;angle:number};
export type Fault='disabled'|'transparent'|'clipped'|'position'|'scale'|'radians';
export const baseline:Values={enabled:true,alpha:1,near:.1,y:1,scale:1,angle:Math.PI/2};
export const cases: {id:Fault;title:string;symptom:string;patch:Partial<Values>;hint:string}[]=[
 {id:'disabled',title:'01 / Пропавший контейнер',symptom:'Контейнер не виден, контрольный маяк виден.',patch:{enabled:false},hint:'Проверьте isEnabled(), а не только наличие Mesh.'},
 {id:'transparent',title:'02 / Невидимая поверхность',symptom:'Объект зарегистрирован, но не виден.',patch:{alpha:0},hint:'Сравните alpha материала с ожидаемой непрозрачностью.'},
 {id:'clipped',title:'03 / Пустой передний план',symptom:'Передний объект пропал, дальний маяк остался.',patch:{near:10},hint:'Сопоставьте minZ с глубиной объекта относительно камеры.'},
 {id:'position',title:'04 / Потерянная высота',symptom:'Контейнер далеко за верхней границей кадра.',patch:{y:12},hint:'Проверьте position.y. Центр должен быть на высоте 1.'},
 {id:'scale',title:'05 / Нулевая форма',symptom:'Контейнер существует, но его размеры исчезли.',patch:{scale:0},hint:'Коэффициенты масштабирования не должны быть нулевыми.'},
 {id:'radians',title:'06 / Неверная ориентация',symptom:'Ожидается поворот на 90° вокруг Y, но контейнер расположен иначе.',patch:{angle:90},hint:'rotation.y принимает радианы: 90° = π/2.'},
];
export function broken(id:Fault):Values{return {...baseline,...cases.find(c=>c.id===id)?.patch};}
export function matches(v:Values):boolean{return v.enabled===baseline.enabled&&(['alpha','near','y','scale','angle'] as const).every(k=>Math.abs(v[k]-baseline[k])<1e-5);}
export function validFps(fps:number):number|null{return Number.isFinite(fps)&&fps>0&&Number.isFinite(1000/fps)?fps:null;}
export function frameMs(fps:number):number|null{const value=validFps(fps);return value===null?null:1000/value;}
export function verticesForBoxes(n:number):number{return n*24;}

export type DepthState='outside-near'|'outside-far'|'intersects'|'inside-depth';
export function depthRange(depths:readonly number[],near:number,far:number){
 if(!depths.length||depths.some(d=>!Number.isFinite(d))||!Number.isFinite(near)||!Number.isFinite(far)||near>=far)throw Error('Invalid depth interval');
 const min=Math.min(...depths),max=Math.max(...depths);
 const state:DepthState=max<near?'outside-near':min>far?'outside-far':min<near||max>far?'intersects':'inside-depth';
 return {min,max,state};
}
export function geometryDelta(count:number){
 return {meshes:count,vertices:verticesForBoxes(count),indices:count*36};
}
