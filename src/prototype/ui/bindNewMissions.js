import { filterBoard, memoryBoard } from './recordInstruments.js';
import { bookBoard, identityBoard, shooterBoard } from './directControls.js';
import { eraLabel } from '../minigames/wiring.js';
import { EXTRA_TYPES } from '../minigames/extraMissions.js';
import { renderExtraMission, showExtraWrong } from './renderExtraMission.js';
import { showHint, showWrong } from './hintLine.js';
// Three short data-recovery tasks; all answers are checked again by GameState/server.
export function bindNewMissions(state) {
 const $=q=>document.querySelector(q);
const panels={memory:$('#memory-panel'),shooter:$('#shooter-panel'),identity:$('#identity-panel'),filter:$('#filter-panel'),chronology:$('#chronology-panel')};
 let signature='',timer=null;
 const WRONG={memory:['#memory-hint','순서가 다르다. 첫 낱말부터 다시 눌러라.'],shooter:['#shooter-hint','정상 신호를 쐈다. 목록에 없는 낱말을 쏴라.'],identity:['.badge-hint','이 작가의 작품이 아니다. 다시 골라라.'],filter:['#filter-hint','분류가 틀렸다. 작품이 나온 시대를 다시 확인하라.'],chronology:['#chronology-hint','순서가 다르다. 첫 권부터 다시 꽂아라.']};
 const wrong=()=>{
  const round=state.snapshot.round;
  if(EXTRA_TYPES.includes(round?.type))showExtraWrong($('#extra-content'),round);
  else if(WRONG[round?.type]){const [line,text]=WRONG[round.type];showWrong($(line),text);}
 };
 // Solo play answers at once; online the server's verdict comes later as an event.
 const judge=result=>{if(result==='incorrect')wrong();};
 state.events.addEventListener('wrong',wrong);
 const render=round=>{
  if(!round||round.complete)return;
  if(EXTRA_TYPES.includes(round.type)){
   renderExtraMission($('#extra-content'),round,(value,stage)=>judge(state.submitExtra(value,stage)));
   return;
  }
  if(!panels[round.type])return;
  if(round.type==='memory'){
   const showing=Date.now()<round.revealUntil;
   $('#memory-board').replaceChildren(memoryBoard(round,showing,word=>judge(state.recall(word))));
   showHint($('#memory-hint'),showing?'곧 사라진다. 위에서부터 외워라.':'1번부터 차례로 채워라.');
   if(showing){clearTimeout(timer);timer=setTimeout(()=>render(state.snapshot.round),Math.max(0,round.revealUntil-Date.now())+30);}
  } else if(round.type==='shooter'){
   $('#shooter-board').replaceChildren(shooterBoard(round,word=>judge(state.shoot(word))));
   showHint($('#shooter-hint'),round.hit.length?`격추 성공 · ${round.wrong.length-round.hit.length}개 남음`:'');
  } else if(round.type==='identity') {
   $('#identity-board').replaceChildren(...identityBoard(round,(...args)=>judge(state.verifyIdentity(...args))));
  } else if(round.type==='filter') {
   $('#filter-board').replaceChildren(filterBoard(round,eraLabel(round.era),(id,bucket)=>judge(state.classify(id,bucket))));
   showHint($('#filter-hint'));
  } else if(round.type==='chronology') {
   $('#chronology-board').replaceChildren(bookBoard(round,id=>judge(state.shelve(id))));
   showHint($('#chronology-hint'));
  }
 };
 let last='';
 state.subscribe(({round})=>{
  $('#extra-panel').hidden=!round||!EXTRA_TYPES.includes(round.type)||round.complete;
  for(const [type,panel] of Object.entries(panels))panel.hidden=round?.type!==type || round.complete;
  if(!round||(!panels[round.type]&&!EXTRA_TYPES.includes(round.type))){last='';clearTimeout(timer);return;}
  const key=`${round.type}:${round.era}:${round.revealUntil??''}:${round.order?.join(',')??round.targets?.join(',')??round.pieces?.map(p=>p.id).join(',')}:${round.stage??round.hit?.join(',')??round.caught?.join(',')}:${round.picked?.join(',')??''}:${round.complete}`;
  if(key!==last){last=key;render(round);}
 });
}
