import { useEffect, useState, type ComponentType } from 'react';
import type { CourseCardProgressProps } from './CourseCardProgress';

// Keep the public directory available during SSR, hydration and chunk failure.
// Load the curriculum and local progress only on the client.
export default function CourseProgressSlot(props:CourseCardProgressProps){
 const [View,setView]=useState<ComponentType<CourseCardProgressProps>|null>(null);
 const [failed,setFailed]=useState(false);
 useEffect(()=>{
  let active=true;
  import('./CourseCardProgress').then(module=>{if(active)setView(()=>module.default);})
   .catch(()=>{if(active)setFailed(true);});
  return ()=>{active=false;};
 },[]);
 if(View)return <View {...props}/>;
 return <div className="academy-course-progress" data-loaded={false}>
  <p className="academy-kicker">ВАШЕ ОБУЧЕНИЕ</p>
  <p className="academy-note" role="status">{failed?'Не удалось загрузить прогресс. Откройте курс.':'Загрузка прогресса…'}</p>
 </div>;
}
