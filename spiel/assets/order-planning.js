'use strict';
// Lokale Absichten, keine Spielstandänderungen. Ausführung nur über normale Serverbefehle.
globalThis.EpochalonOrderPlanning={create(config){
 const plans=new Map();let serial=0,running=false,lastCompletion=null;
 const supported=new Set(['move','route','work','cancel','wait','pauseUnit','standbyUnit','wakeUnit','found','upgrade','embark','disembark','boardTrain','alightTrain','supplyPulse','setWorkList','setObservation','stopObservation','airRecon','settleScholar','settleDoctor','trade','seaTrade','ferry','cross','offerEmbassy','disband']);
 const state=()=>config.state(),game=()=>config.game(),current=()=>plans.get(game());
 const changed=()=>config.changed?.();
 const wrap=(x,s)=>s.wrapX?((x%s.w)+s.w)%s.w:x;
 const unit=id=>state()?.units.find(u=>u.owner===0&&u.id===id);
 const position=u=>({x:u.x,y:u.y,type:u.type,aboard:u.aboard??null,group:u.group??null});
 function projected(id){let result=unit(id)&&position(unit(id));for(const entry of current()?.entries||[])if(entry.target){if(entry.unit===id)result={...result,...entry.target};else if(result?.aboard===entry.unit)result={...result,x:entry.target.x,y:entry.target.y};else if(result?.group&&unit(entry.unit)?.group===result.group){const formation=state().groups?.find(g=>g.id===result.group)?.formation;result={...result,x:formation?wrap(result.x+entry.target.x-entry.from.x,state()):entry.target.x,y:formation?result.y+entry.target.y-entry.from.y:entry.target.y};}}return result;}
 function enqueue(action,params={},afterRound=false){
  const s=state(),u=unit(params.unit);
  let plan=current();const targetTurn=s?.phase==='ai'?s.turn+1:s?.turn;
  if(!(s?.phase==='ai'||afterRound&&s?.phase==='orders'&&plan?.turn===s.turn&&!running)||!supported.has(action)||!u){config.message('Dieser Befehl ist nach dem Rundenabschluss wieder verfügbar.');return false;}
  if(plan&&plan.turn!==targetTurn&&plan.entries.length){config.message('Ältere Vormerkungen zuerst entfernen.');return false;}
  if(!plan||plan.turn!==targetTurn){plan={turn:targetTurn,entries:[],paused:false,reason:'',waiting:null};plans.set(game(),plan);}
  if(plan.entries.length>=32){config.message('Höchstens 32 Befehle vormerken.');return false;}
  const from=projected(u.id);let copy=JSON.parse(JSON.stringify(params)),target=null;const mapped=globalThis.EpochalonAutoLanding?.change(action,copy,s,from);if(mapped){action=mapped.action;copy=mapped.params;if(action==='chooseEmbark')return globalThis.EpochalonAutoLanding.choose(copy);}
  if(action==='move'){
   if(!Number.isInteger(copy.dx)||!Number.isInteger(copy.dy)||Math.abs(copy.dx)>1||Math.abs(copy.dy)>1||(!copy.dx&&!copy.dy)){config.message('Für entfernte Ziele einen Weg vormerken.');return false;}
   target={x:wrap(from.x+copy.dx,s),y:from.y+copy.dy};
  }else if(action==='route')target={x:wrap(copy.x,s),y:copy.y};
  else if(action==='disembark'){copy.x=wrap(copy.x,s);target={x:copy.x,y:copy.y,aboard:null};}
  else if(action==='embark'){const carrier=projected(copy.ship);if(!carrier)return false;target={x:carrier.x,y:carrier.y,aboard:copy.ship};}
  if(target&&(!Number.isInteger(target.x)||!Number.isInteger(target.y)||target.x<0||target.x>=s.w||target.y<0||target.y>=s.h||s.tiles?.[target.y*s.w+target.x]?.ground==='unknown')){config.message('Dieses Ziel kann noch nicht vorgemerkt werden.');return false;}
  if(action==='route'){copy.x=target.x;copy.y=target.y;}
  plan.entries.push({id:++serial,unit:u.id,action,params:copy,from,target});plan.reason='';plan.paused=false;changed();return {queued:true};
 }
 function mapTarget(id,x,y){
  const s=state(),from=projected(id);if(!from)return false;
  x=wrap(x,s);let dx=x-from.x;if(s.wrapX){if(dx>s.w/2)dx-=s.w;if(dx< -s.w/2)dx+=s.w;}
  const dy=y-from.y;return Math.max(Math.abs(dx),Math.abs(dy))===1?enqueue('move',{unit:id,dx,dy}):enqueue('route',{unit:id,x,y});
 }
 function stop(reason){const plan=current();if(plan){plan.paused=true;plan.reason=reason;changed();}}
 async function drain(manual=false){
  const id=game(),plan=current(),s=state();if(running||!plan?.entries.length)return false;
  if(s?.phase!=='orders')return false;
  if(plan.turn!==s.turn){stop('Die vorgesehene Runde hat sich geändert. Vormerkungen prüfen und neu planen.');return false;}
  if(plan.paused&&!manual)return false;
  const blocked=config.blocked?.(manual);if(blocked){stop(blocked);return false;}
  plan.paused=false;plan.reason='';running=true;lastCompletion=null;changed();
  try{
   while(game()===id&&plan.entries.length&&!plan.paused){
    const blocked=config.blocked?.(manual);if(blocked){stop(blocked);break;}
    const entry=plan.entries[0],u=unit(entry.unit);
    if(!u){stop('Einheit #'+entry.unit+' ist nicht mehr verfügbar. Befehl entfernen.');break;}
    if(u.type!==entry.from.type||u.x!==entry.from.x||u.y!==entry.from.y||(u.aboard??null)!==entry.from.aboard||(u.group??null)!==entry.from.group){stop('Einheit #'+u.id+' hat sich verändert oder steht anders. Befehl entfernen und neu planen.');break;}
    const result=await config.send(entry.action,entry.params);if(game()!==id)return false;
    if(result!==true){stop('Befehl nicht bestätigt: '+(config.error?.()||'Aktuellen Stand prüfen.'));break;}
    // Der Server kann einen Kampf bestätigen, ohne die Einheit aufs Zielfeld zu setzen.
    if(entry.target){const moved=unit(entry.unit);if(!moved||moved.x!==entry.target.x||moved.y!==entry.target.y||entry.target.aboard!==undefined&&(moved.aboard??null)!==entry.target.aboard){plan.entries.shift();stop(entry.action==='route'&&(moved?.route?.length||moved?.group&&state().groups?.find(g=>g.id===moved.group)?.route?.length)?'Der Wegauftrag läuft über weitere Runden. Weitere Vormerkungen nach Ankunft neu planen.':'Das Bewegungsziel wurde nicht erreicht. Weitere Vormerkungen prüfen.');break;}}
    plan.entries.shift();manual=false;changed();
   }
  }catch(e){if(game()===id)stop(e.message||'Vormerkung unterbrochen.');}
  finally{running=false;changed();if(game()===id&&!plan.entries.length){plan.reason='';plan.waiting=null;config.completed?.(lastCompletion);}}
  return !plan.entries.length;
 }
 function notify(action,params,previous){
  if(running)lastCompletion=[action,params,previous];
 }
 return {enqueue,mapTarget,drain,notify,projected,get current(){return current();},get running(){return running;},get pending(){return !!current()?.entries.length;},
  pause(){stop('Ausführung angehalten.');},remove(id){const plan=current();if(!plan||running&&plan.entries[0]?.id===id)return;plan.entries=plan.entries.filter(e=>e.id!==id);plan.waiting=null;plan.reason='';changed();},
  clear(){const plan=current();if(!plan)return;if(running){plan.entries=plan.entries.slice(0,1);stop('Weitere Befehle entfernt; der laufende Befehl wird noch bestätigt.');}else{plans.delete(game());changed();}}
 };
}};
