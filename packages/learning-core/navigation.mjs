// Course-neutral context and navigation; URL policy is injected by the platform.
export function lessonContext(catalog,id){
 const lesson=catalog.byId.get(id);
 const level=lesson&&catalog.levels.get(lesson.level);
 if(!lesson||!level)return null;
 const moduleIndex=level.modules.findIndex(module=>module.id===lesson.module);
 const module=level.modules[moduleIndex];
 if(!module)return null;
 return {lesson,level,module,moduleIndex:moduleIndex+1,index:level.lessons.findIndex(item=>item.id===id)+1,
  withinModule:module.lessons.findIndex(item=>item.id===id)+1,
  prerequisites:lesson.prerequisites.map(id=>({id,lesson:catalog.byId.get(id)}))};
}
export function lessonNavigation(catalog,id,routes){
 const context=lessonContext(catalog,id);
 if(!context)return null;
 const {level,index}=context;
 const ordinal=level.availableLessons.findIndex(lesson=>lesson.id===id);
 if(ordinal<0)return null;
 const previous=level.availableLessons[ordinal-1],next=level.availableLessons[ordinal+1];
 return {level,index,previous:previous?{lesson:previous,href:routes.lesson(previous)}:{lesson:null,href:routes.level(level.id)},
  next:next?{lesson:next,href:routes.lesson(next)}:{lesson:null,href:routes.roadmap}};
}
