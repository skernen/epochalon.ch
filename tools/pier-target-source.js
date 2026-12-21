// Bauplatzwahl für Bootsstege: ausschliesslich vom Server angebotene Ziele.
globalThis.EpochalonPierTarget=(()=>{
 let mode=null,lastPlacement=null,hint=null;
 function targets(u){const s=state,seen=new Set();return (u?.actions||[]).filter(a=>{if(a.id!=='V3-I1'||!Number.isInteger(a.x)||!Number.isInteger(a.y)||a.x<0||a.x>=s.w||a.y<0||a.y>=s.h)return false;const key=a.x+','+a.y;if(seen.has(key))return false;seen.add(key);return true;}).map(a=>({x:a.x,y:a.y})).sort((a,b)=>a.y-b.y||a.x-b.x);}
 function valid(){const u=state?.units.find(u=>u.owner===0&&u.id===mode?.unit);return !!mode&&mode.game===gameId&&mode.version===state?.version&&selected?.unit===mode.unit&&!busy&&['orders','ai'].includes(state.phase)&&!state.victory?.paused&&u?.x===mode.x&&u?.y===mode.y&&JSON.stringify(targets(u))===mode.key;}
 function clear(){mode=null;hint?.remove();hint=null;}
 function cancel(){if(!mode)return false;clear();render();app?.canvas?.focus({preventScroll:true});return true;}
 function start(id){if(!state||busy||selected?.unit!==id||$('dialog').open||$('researchButton')?.disabled||modalSaving()||!['orders','ai'].includes(state.phase)||state.victory?.paused)return false;const u=state.units.find(u=>u.id===id&&u.owner===0),possible=targets(u);if(!u||!possible.length)return false;
  clear();mode={game:gameId,version:state.version,unit:id,x:u.x,y:u.y,targets:possible,key:JSON.stringify(possible)};lastPlacement=null;$('panelDialog')?.close();if($('dialog').open){clear();return false;}
  hint=document.createElement('section');hint.id='pierTargetHint';hint.setAttribute('role','status');text('strong','Bootssteg · Bauplatz wählen',hint);text('p','Markiertes Küstenfeld anklicken oder Ziffer 1–'+possible.length+' wählen. Esc bricht ab.',hint);text('small',possible.map((t,i)=>(i+1)+': '+EpochalonPlaces.label(t)).join(' · '),hint);const button=btn('Abbrechen · Esc',cancel,hint);button.type='button';
  if(!globalThis.EpochalonCenterActiveUnit?.())render();hint?.scrollIntoView?.({block:'nearest'});app?.canvas?.focus({preventScroll:true});return true;
 }
 function refresh(){if(mode&&!valid()){clear();message('Die Bauplatzauswahl wurde beendet, weil sich Einheit oder Spielstand geändert hat.');}else if(mode&&hint&&hint.parentElement!==$('selection').parentElement)$('selection').before(hint);}
 function pick(x,y){if(!mode)return !!lastPlacement&&lastPlacement.game===gameId&&lastPlacement.x===x&&lastPlacement.y===y&&Date.now()-lastPlacement.at<700;
  if(!valid()){clear();message('Bauplatzauswahl veraltet. Bootssteg bitte erneut wählen.');render();return true;}const target=mode.targets.find(t=>t.x===x&&t.y===y);if(!target){message('Wähle ein markiertes Küstenfeld oder beende die Bauplatzauswahl mit Esc.');return true;}
  const unit=mode.unit;lastPlacement={game:gameId,x,y,at:Date.now()};clear();render();void send('work',{unit,job:'V3-I1',x,y});return true;
 }
 function handleKey(e){if(!mode)return false;if(e.key==='Home'&&!e.code?.startsWith('Numpad'))return false;if(e.key==='Escape'){e.preventDefault();cancel();return true;}
  const number=/^[1-9]$/.test(e.key)?Number(e.key):/^Numpad[1-9]$/.test(e.code||'')?Number(e.code.slice(-1)):null;if(number&&mode.targets[number-1]){e.preventDefault();const target=mode.targets[number-1];pick(target.x,target.y);return true;}
  if(['Enter','Backspace','Delete',' '].includes(e.key)||e.key?.startsWith('Arrow')||/^[a-z0-9]$/i.test(e.key)||e.code?.startsWith('Numpad'))e.preventDefault();return true;
 }
 function draw(){if(!mode||!valid()||!app||!world)return 0;let count=0;for(const t of EpochalonCamera.copies(mode.targets.map((t,index)=>({...t,index})),drawnBounds,state.w,state.wrapX)){if(!EpochalonCamera.contains(drawnBounds,t.x,t.y))continue;const x=t.x*128,y=t.y*128,mark=new PIXI.Graphics().roundRect(x+6,y+6,116,116,14).fill({color:0x48d7bc,alpha:.24}).stroke({color:0xffe4a4,alpha:1,width:4}).circle(x+24,y+24,18).fill({color:0xffe4a4,alpha:.98});world.addChild(mark);const label=new PIXI.Text({text:String(t.index+1),style:{fontSize:26,fontWeight:'bold',fill:0x153c3c,fontFamily:'system-ui'}});label.anchor.set(.5);label.position.set(x+24,y+24);world.addChild(label);count++;}return count;}
 return {start,pick,cancel,refresh,draw,handleKey,active:()=>!!mode};
})();
