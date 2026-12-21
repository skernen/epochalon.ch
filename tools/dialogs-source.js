// Einheitliche Ingame-Hinweise und asynchrone Bestätigungen.
globalThis.EpochalonDialogs=(()=>{
 let pending=null,dialog=null,body=null,note=null,accept=null,cancel=null;
 function same(request){return request.game===gameId&&(request.notice||request.version===state?.version&&request.turn===state?.turn&&request.phase===state?.phase&&(!request.unit||selected?.unit===request.unit&&state?.units.some(u=>u.owner===0&&u.id===request.unit)));}
 function finish(value){
  const request=pending;if(!request)return;if(value&&!same(request)){refresh();return;}pending=null;if(dialog.open)dialog.close();
  if(request.opener&&document.body.contains(request.opener))request.opener.focus();else if(!document.querySelector('dialog[open]'))app?.canvas?.focus();
  request.resolve(value);Promise.resolve().then(()=>globalThis.EpochalonAfterModalCommand?.());
 }
 function ensure(){
  if(dialog)return;dialog=document.createElement('dialog');dialog.id='gamePrompt';dialog.className='epochalon-prompt';dialog.setAttribute('aria-labelledby','gamePromptTitle');dialog.setAttribute('aria-describedby','gamePromptText');dialog.setAttribute('aria-modal','true');
  const top=document.createElement('div');top.className='epochalon-prompt-heading';dialog.append(top);const icon=text('span','?',top);icon.id='gamePromptIcon';icon.className='epochalon-prompt-icon';icon.setAttribute('aria-hidden','true');text('h2','',top).id='gamePromptTitle';
  body=text('p','',dialog);body.id='gamePromptText';note=text('p','',dialog);note.id='gamePromptStatus';note.setAttribute('role','alert');
  const actions=document.createElement('div');actions.className='epochalon-prompt-actions';dialog.append(actions);cancel=btn('Abbrechen',()=>finish(false),actions);cancel.id='gamePromptCancel';accept=btn('Bestätigen',()=>finish(true),actions);accept.id='gamePromptAccept';
  dialog.addEventListener('cancel',event=>{event.preventDefault();finish(false);});dialog.addEventListener('close',()=>{if(!dialog.open)finish(false);});document.body.append(dialog);
 }
 function refresh(){if(!pending)return;if(pending.game!==gameId){finish(false);return;}if(!same(pending)){accept.disabled=true;note.textContent='Der Spielstand oder die Auswahl hat sich geändert. Bitte abbrechen und die Aktion erneut wählen.';}}
 function show(message,options={},notice=false){
  if(pending||busy||modalSaving())return Promise.resolve(false);ensure();
  const snapshot={game:gameId,version:state?.version,turn:state?.turn,phase:state?.phase,unit:options.unit,opener:document.activeElement,notice};
  $('gamePromptTitle').textContent=options.title||(notice?'Hinweis':'Bitte bestätigen');$('gamePromptIcon').textContent=options.danger?'!':notice?'i':'?';body.textContent=String(message);note.textContent='';accept.textContent=options.accept||(notice?'Verstanden':'Bestätigen');accept.disabled=false;accept.className=options.danger?'epochalon-prompt-danger':'epochalon-prompt-primary';cancel.hidden=notice;cancel.textContent=options.cancel||'Abbrechen';dialog.classList.toggle('is-danger',!!options.danger);
  return new Promise(resolve=>{pending={...snapshot,resolve};dialog.showModal();(notice?accept:cancel).focus();});
 }
 return {ask:show,notice:(message,options)=>show(message,options,true),refresh,cancel:()=>finish(false),get open(){return !!pending;}};
})();
async function confirmGameAction(body,execute,options={}){
 if(!state||busy||modalSaving())return false;
 const snapshot={game:gameId,version:state.version,phase:state.phase,turn:state.turn,unit:options.unit};
 if(!await EpochalonDialogs.ask(body,options))return false;
 if(snapshot.game!==gameId||snapshot.version!==state?.version||snapshot.phase!==state?.phase||snapshot.turn!==state?.turn||snapshot.unit&&(selected?.unit!==snapshot.unit||!state.units.some(u=>u.owner===0&&u.id===snapshot.unit))||busy||modalSaving()){message('Die Auswahl hat sich geändert. Bitte die Aktion erneut wählen.');return false;}
 try{return await execute();}catch(error){message(error);return false;}
}
