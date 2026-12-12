export type Phase = 'empty' | 'engine' | 'scene' | 'running' | 'stopped' | 'scene-disposed';
export type Action = 'engine' | 'scene' | 'start' | 'stop' | 'dispose-scene' | 'dispose-engine';
export type Model = { phase: Phase; message: string; completed: boolean };
const allowed: Record<Phase, Partial<Record<Action, Phase>>> = {
  empty: {engine:'engine'},
  engine: {scene:'scene','dispose-engine':'empty'},
  scene: {start:'running','dispose-scene':'scene-disposed'},
  running: {stop:'stopped'},
  stopped: {start:'running','dispose-scene':'scene-disposed'},
  'scene-disposed': {'dispose-engine':'empty',scene:'scene'},
};
export function initial(): Model { return {phase:'empty',message:'Ресурсы ещё не созданы.',completed:false}; }
export function transition(state: Model, action: Action): Model {
  const next=allowed[state.phase][action];
  if (!next) return {...state,message:'Нарушен учебный контракт владения: '+action+' из '+state.phase+'. Состояние не изменилось.'};
  return {phase:next,message:action+' → '+next,completed:state.phase==='scene-disposed'&&action==='dispose-engine'};
}
export function resources(phase: Phase) {
  return {engine:Number(phase!=='empty'),scene:Number(['scene','running','stopped'].includes(phase)),loop:Number(phase==='running'),listener:Number(['scene','running','stopped'].includes(phase))};
}
