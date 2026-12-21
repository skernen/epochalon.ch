'use strict';
// Die Produktivinitialisierung darf hier ausschliesslich eine leere Partieliste laden.

let measurement=null,measuring=false;
const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const saveFile=(blob,name)=>{const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);};
function centerTest(z){zoom=z;origin={x:app.screen.width/2-16*128*z,y:app.screen.height/2-10*128*z};render();}
function textureBytes(){const sources=new Set(Object.values(textures).map(t=>t.source).filter(Boolean));return [...sources].reduce((sum,s)=>sum+s.width*s.height*4,0);}
function summary(values){const sorted=[...values].sort((a,b)=>a-b);return {frames:values.length,meanMs:values.reduce((a,b)=>a+b,0)/values.length,p50Ms:sorted[Math.floor(sorted.length*.5)],p95Ms:sorted[Math.floor(sorted.length*.95)],maxMs:sorted.at(-1),over33ms:values.filter(v=>v>1000/30).length,over50ms:values.filter(v=>v>50).length};}
async function measure(){
 if(measuring)return;measuring=true;$('measure').disabled=true;$('capture').disabled=true;$('testZoom').disabled=true;$('download').disabled=true;
 measurement=null;const phases=[],resources=performance.getEntriesByType('resource').length;
 try{
  const gl=app.renderer.gl;if(!gl)throw Error('WebGL-Kontext ist nicht verfügbar.');
  const debug=gl.getExtension('WEBGL_debug_renderer_info');const environment={fixtureServer:state.graphicsTest,gpu:debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):'Nicht freigegeben',date:new Date().toISOString(),device:$('device').value||'Nicht angegeben',browser:navigator.userAgent,hardwareConcurrency:navigator.hardwareConcurrency,deviceMemoryGiB:navigator.deviceMemory??null,screen:[screen.width,screen.height],viewport:[innerWidth,innerHeight],canvas:[app.canvas.width,app.canvas.height],pixelRatio:devicePixelRatio,webgl:gl.getParameter(gl.VERSION),renderer:gl.getParameter(gl.RENDERER)};
  for(const base of [.25,1,2]){
   $('result').textContent=`Messung bei ${base*128} Pixeln je Feld läuft …`;
   centerTest(base);for(let i=0;i<30;i++)await frame();
   const timings=[];let previous=await frame();
   for(let i=0;i<180;i++){
    if(document.hidden)throw Error('Messung abgebrochen: Tab war im Hintergrund.');
    const ratio=i/179,z=base*(1+.12*Math.sin(ratio*Math.PI*4));
    zoom=z;origin={x:app.screen.width/2-(16+ratio*160)*128*z,y:app.screen.height/2-(10+ratio*95)*128*z};cameraChanged();
    const now=await frame();timings.push(now-previous);previous=now;
   }
   phases.push({basePixelsPerTile:base*128,...summary(timings),drawnObjects:world.children.length,jsHeapBytes:performance.memory?.usedJSHeapSize??null,rgbaTextureEstimateBytes:textureBytes()});
  }
  measurement={environment,world:[200,120],fixture:'Wiederholte seedgenerierte Landschaft mit beispielhaften Ortsbauten, vollständig sichtbar; keine Spiel-/KI-Leistungsmessung.',method:'Je Zoomstufe 30 Aufwärmframes, 180 requestAnimationFrame-Abstände bei diagonaler Fahrt und sinusförmigem Zoom. Blockaufbau enthalten. Langsame Frames über 33.33/50 ms. JavaScript-Heap nur falls Browser unterstützt; Texturwert RGBA-Schätzung ohne Treiber-/Mipmapspeicher.',phases,resourceRequestsDuringMeasurement:performance.getEntriesByType('resource').length-resources};
  $('metrics').textContent=JSON.stringify(measurement,null,2);$('download').disabled=false;$('result').textContent='Messung abgeschlossen. Bericht speichern; Ziel sind ungefähr 16,7 ms pro Frame.';
 }catch(e){$('result').textContent=e.message;}
 finally{measuring=false;centerTest(Number($('testZoom').value));$('measure').disabled=false;$('capture').disabled=false;$('testZoom').disabled=false;}
}
$('measure').onclick=measure;
$('testZoom').onchange=()=>centerTest(Number($('testZoom').value));
$('download').onclick=()=>{if(measurement)saveFile(new Blob([JSON.stringify(measurement,null,2)],{type:'application/json'}),'epochalon-leistungsbericht.json');};
$('capture').onclick=async()=>{try{const canvas=app.renderer.extract.canvas({target:app.stage});canvas.toBlob(blob=>{if(blob)saveFile(blob,`epochalon-belastungswelt-${zoom*128}px.png`);});}catch(e){$('result').textContent=e.message;}};
(async()=>{
 try{
  const deadline=performance.now()+20000;
  while(!app?.renderer||!document.querySelector('select[aria-label="Schwierigkeit"]')){if(performance.now()>deadline)throw Error('Grafikstart nicht abgeschlossen. Meldung unten prüfen.');await pause(50);}
  await list();for(const key of ['landscape-hill','landscape-rocks','landscape-mountain','landscape-mountain-snow','landscape-conifer','landscape-deciduous','landscape-rainforest','landscape-palms','landscape-trees','city-future','content-L2-Z2'])if(!textures[key])textures[key]=await PIXI.Assets.load('assets/'+key+'.png');const response=await fetch('graphics.php?world=1');const data=await response.json();if(!response.ok)throw Error(data.error||'Belastungswelt konnte nicht geladen werden.');state=data;
  reducedMotion=true;centerTest(1);
  // Asset-Nachladen vor der Messung abschliessen; Fehler sichtbar melden.
  const keys=new Set(state.tiles.flatMap(t=>[t.river?'river-'+(connections(t,'river')&85):null,!['water','shallow','ice'].includes(t.ground)?'coast-'+(connections(t,'coast')&85):null]).filter(Boolean));
  for(const k of keys)if(!textures[k])textures[k]=await PIXI.Assets.load('assets/'+k+'.png');
  centerTest(1);$('measure').disabled=false;$('capture').disabled=false;$('result').textContent='Bereit. Gerät eintragen, Messung starten und diesen Tab im Vordergrund lassen.';
 }catch(e){$('result').textContent=e.message;}
})();
