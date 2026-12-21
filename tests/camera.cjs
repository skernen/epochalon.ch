'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..'),events={},frames=[];
let redraws=0,requests=0,modalOpen=false;
const map={clientWidth:1200,clientHeight:800,append(){}};
const canvas={addEventListener(name,fn){events[name]=fn;},setPointerCapture(){},getBoundingClientRect(){return {left:0,top:0};}};
const vector=()=>({set(){}});
const context=vm.createContext({
 document:{getElementById:()=>map,querySelector:s=>s==='dialog[open]'?(modalOpen?{}:null):({content:'test'})},
 PIXI:{Application:class{screen={width:1200,height:800};canvas=canvas;stage={addChild(){}};async init(){}},Container:class{position=vector();scale=vector();},Assets:{async load(){return {};}}},
 ResizeObserver:class{constructor(fn){this.callback=fn;}observe(){}},
 requestAnimationFrame(fn){frames.push(fn);return frames.length;},
 recordRender(){redraws++;},recordRequest(){requests++;}
});
const run=source=>vm.runInContext(source,context);
run(fs.readFileSync(path.join(root,'spiel/assets/camera.js'),'utf8'));
const game=fs.readFileSync(path.join(root,'spiel/assets/game.js'),'utf8');
run(game.slice(0,game.indexOf("$('new').onclick=")));
run("list=async()=>{};render=()=>{drawnBounds=cameraBounds();drawnDetail=cameraDetail();recordRender();};api=async()=>{recordRequest();throw Error('Kamerabewegung darf keine API verwenden');};");
function flush(){while(frames.length)frames.shift()();}
(async()=>{
 await run('init()');
 run('state={w:200,h:120};origin={x:0,y:0};render();');
 const first=redraws;
 events.pointerdown({clientX:500,clientY:400,pointerId:1});
 events.pointermove({clientX:480,clientY:400});flush();assert.equal(redraws,first,'kleine Bewegung innerhalb des Blocks baut keine Objekte neu');
 events.pointermove({clientX:-2000,clientY:400});flush();assert.equal(redraws,first+1,'Blockwechsel zeichnet während des Ziehens ohne pointerup');
 assert(run('drawnBounds.right>=Math.ceil((1200-origin.x)/128)'),'neu sichtbare Felder sind enthalten');
 events.pointermove({clientX:-4100,clientY:400});events.pointermove({clientX:-4200,clientY:400});assert.equal(frames.length,1,'mehrere Bewegungen zu einem Frame zusammengefasst');flush();
 run('origin={x:-512,y:-384};zoom=1;render();');
 const anchor=run('({x:(600-origin.x)/zoom,y:(400-origin.y)/zoom})');
 events.wheel({preventDefault(){},clientX:600,clientY:400,deltaY:2000});flush();
 assert(Math.abs(run('(600-origin.x)/zoom')-anchor.x)<1e-8,'Zoom hält Feld unter Mauszeiger in X');
 assert(Math.abs(run('(400-origin.y)/zoom')-anchor.y)<1e-8,'Zoom hält Feld unter Mauszeiger in Y');
 assert.equal(run('drawnDetail'),false,'Übersicht schaltet Detailzeichnung aus');
 for(const z of [.125,.25,1,2])for(const x of [-30000,-2048,0,5000])for(const y of [-20000,-2048,0,3000]){
  const b=run(`EpochalonCamera.bounds({x:${x},y:${y}},${z},1200,800,200,120)`);
  assert(b.left>=0&&b.right<=200&&b.top>=0&&b.bottom<=120&&b.left<=b.right&&b.top<=b.bottom);
  for(const [px,py] of [[0,0],[1199,0],[0,799],[1199,799]]){
   const tx=Math.floor((px-x)/(128*z)),ty=Math.floor((py-y)/(128*z));
   if(tx>=0&&tx<200&&ty>=0&&ty<120)assert(tx>=b.left&&tx<b.right&&ty>=b.top&&ty<b.bottom,'sichtbare Ecken werden nie abgeschnitten');
  }
 }
 assert.equal(requests,0,'Kamera benötigt keine Serveranfrage');
 run("state={w:160,h:100,wrapX:true,units:[{id:7,owner:0,x:159,y:10}],cities:[]};origin={x:256,y:-1024};zoom=1;selected=null;send=(action,params)=>{globalThis.lastCommand={action,params};};");
 events.pointerdown({clientX:192,clientY:256,pointerId:1});events.pointerup({clientX:192,clientY:256});assert.equal(run('selected.unit'),7,'Maus wählt Einheit auf gegenüberliegender Kartenkopie');
 events.pointerdown({clientX:320,clientY:256,pointerId:1});events.pointerup({clientX:320,clientY:256});assert.equal(run('lastCommand.action'),'move');assert.equal(run('lastCommand.params.dx'),1,'Maus sendet kurzen Ostschritt über Naht');
 run("state.phase='orders';state.cities=[{id:9,owner:0,x:159,y:10}];city=c=>{globalThis.openedCity=c.id;globalThis.cityOpenCount=(globalThis.cityOpenCount||0)+1;};");
 const tap=(x=192,y=256)=>{events.pointerdown({clientX:x,clientY:y,pointerId:1,button:0});events.pointerup({clientX:x,clientY:y});};
 const double=(x=192,y=256)=>events.dblclick({clientX:x,clientY:y,button:0,preventDefault(){}});
 tap();assert.equal(run('selected.unit'),7,'Einzelklick behält Einheitenpriorität im Ort');double();assert.equal(run('openedCity'),9,'Doppelklick öffnet Ort trotz stationierter Einheit über Zylindernaht');assert.equal(run('selected.city'),9,'Geöffneter Ort ist ausgewählt');
 const opened=run('cityOpenCount');tap(320);double(320);assert.equal(run('cityOpenCount'),opened,'Doppelklick auf freies Feld öffnet keine Ortsansicht');
 run('state.cities[0].owner=1;');tap();double();assert.equal(run('cityOpenCount'),opened,'Fremder Ort erhält keine eigene Verwaltung');run('state.cities[0].owner=0;');
 run('busy=true;');tap();double();assert.equal(run('cityOpenCount'),opened,'Laufender Einzelbefehl sperrt Doppelklick');run('busy=false;state.phase="ai";');tap();double();assert.equal(run('cityOpenCount'),opened+1,'Hintergrundphase erlaubt lesende Ortsansicht');run('state.phase="orders";cityOpenCount--;');
 modalOpen=true;tap();double();assert.equal(run('cityOpenCount'),opened,'Offener Dialog wird nicht überschrieben');modalOpen=false;
 events.pointerdown({clientX:182,clientY:256,pointerId:1});events.pointerup({clientX:192,clientY:256});double();assert.equal(run('cityOpenCount'),opened,'Ziehen löst keine Ortsansicht aus');
 tap();events.pointercancel();double();assert.equal(run('cityOpenCount'),opened,'Abgebrochene Geste öffnet keine Ortsansicht');
 run('state.victory={paused:true};');tap();double();assert.equal(run('cityOpenCount'),opened,'Siegentscheidung wird nicht übergangen');run('delete state.victory;state.wrapX=false;state.cities[0].x=3;origin={x:0,y:0};zoom=.5;');
 tap(224,672);double(224,672);assert.equal(run('cityOpenCount'),opened+1,'Doppelklick öffnet Ort auch in begrenzter Karte bei verändertem Zoom');
 console.log('Kamera: Drag, Mausanker, Zoom, Kartenkopien, Auswahl, Doppelklick auf Orte und Eingabesperren bestanden.');
})().catch(e=>{console.error(e);process.exitCode=1;});
