// Nation wird pro neuer Partie gewählt; Namensregeln und Zuweisung bleiben serverseitig.
globalThis.EpochalonNations=(()=>{
 let choices=null,loading=null,select=null,note=null,preview=null;
 function ready(){return !!choices?.some(n=>n.id===select?.value);}
 function render(){
  if(!select)return;const n=choices?.find(n=>n.id===select.value);preview.replaceChildren();
  if(n){text('strong',n.style,preview);text('p',n.description,preview);text('p','Mögliche Siedlungsnamen: '+n.examples.join(' · '),preview);}else text('p','Wähle die Nation für deine neue Partie. Jede Nation verwendet eigene Namensregeln.',preview);
  $('new').disabled=busy||!ready();
 }
 async function load(){
  if(choices){render();return;}if(loading)return loading;note.textContent='Nationen laden …';
  loading=(async()=>{try{const result=await api('?nations=1');if(!Array.isArray(result)||!result.length||result.some(n=>typeof n.id!=='string'||typeof n.name!=='string'||!Array.isArray(n.examples)))throw Error('Nationen konnten nicht geladen werden.');choices=result;for(const n of choices){const option=text('option',n.name,select);option.value=n.id;}note.textContent='Die Wahl bestimmt Namen und Identität deiner Nation. Alle Nationen spielen mit denselben Grundwerten.';render();}catch(error){note.textContent=error.message||'Nationen konnten nicht geladen werden. Bitte erneut versuchen.';render();}finally{loading=null;}})();return loading;
 }
 function install(parent){
  const section=text('section','',parent);section.id='nationSetup';text('h3','Deine Nation',section);const label=text('label','Nation',section);select=document.createElement('select');select.id='nationChoice';select.required=true;select.setAttribute('aria-describedby','nationNote');label.append(select);const placeholder=text('option','Bitte Nation wählen',select);placeholder.value='';select.value='';
  note=text('p','',section);note.id='nationNote';note.setAttribute('role','status');preview=text('div','',section);preview.id='nationPreview';preview.setAttribute('aria-live','polite');btn('Nationen erneut laden',()=>load(),section);select.onchange=render;render();
 }
 function identity(slot){const own=state?.civs?.[0];if(!own)return 'Zivilisation '+(slot+1);const id=slot===(own.slot??0)?own.nation:own.nationContacts?.[slot];if(!id||id==='legacy')return 'Zivilisation '+(slot+1);return own.nationNames?.[id]||(slot===(own.slot??0)&&own.nationName)||'Zivilisation '+(slot+1);}
 return {install,load,ready,refresh:render,value:()=>ready()?select.value:null,identity};
})();
