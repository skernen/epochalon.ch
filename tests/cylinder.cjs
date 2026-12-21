'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),ctx={};let checks=0;
vm.createContext(ctx);for(const file of ['camera','network-topology'])vm.runInContext(fs.readFileSync('spiel/assets/'+file+'.js','utf8'),ctx);
const C=ctx.EpochalonCamera,N=ctx.EpochalonNetworks,ok=(value,label)=>{assert.ok(value,label);checks++;};
const tiles=Array.from({length:640},(_,i)=>({x:i%32,y:Math.floor(i/32),ground:'grass',road:false,owner:0,improvements:[]})),at=(x,y)=>tiles[y*32+x],t=at(0,10);
at(31,10).ground='shallow';ok(N.surfaceMask(t,'coast',tiles,32,20,true)===64,'Küste verbindet West und Ost');ok(N.surfaceMask(t,'coast',tiles,32,20,false)===0,'Begrenzte Karte bleibt begrenzt');
at(31,10).ground='grass';at(31,9).ground='water';ok(N.edges(t,tiles,32,20,true).corner===128,'Diagonale Buchten über Naht');
at(31,9).ground='grass';t.road=at(31,10).road=true;ok(N.surfaceMask(t,'road',tiles,32,20,true)===64,'Strassenanschluss über Naht');
for(const kind of ['rail','electric','power','data','irrigation','canal']){
 const id={rail:'B10-I1',electric:'B13-I1',power:'B12-I1',data:'W13-I1',irrigation:'L3-I1',canal:'B9-I1'}[kind];t.improvements=[id];at(31,10).improvements=[id];
 ok(N.mask(t,kind,tiles,32,20,[],true)===64&&N.mask(at(31,10),kind,tiles,32,20,[],true)===4,kind+' verbindet gegenseitig über Naht');
}
t.improvements=at(31,9).improvements=['B10-I1'];at(31,10).ground='water';ok(!(N.mask(t,'rail',tiles,32,20,[],true)&128),'Gleise kürzen keine Wasserecke ab');
ok(C.x(-1,160,true)===159&&C.x(160,160,true)===0&&C.x(-1,160,false)===-1,'Mauskoordinaten werden nur im Zylinder normalisiert');
ok(C.deltaX(0,159,160,true)===-1&&C.deltaX(159,0,160,true)===1,'Mausbewegung nutzt kurzen Nahtschritt');
const b=C.bounds({x:256,y:-800},1,1000,800,160,100,true);ok(b.left<0&&b.right>0&&b.top>=0,'Sichtblöcke überschreiten horizontale Naht');
const copies=C.copies([{id:1,x:159,y:10}],{left:-16,right:176,top:0,bottom:20},160,true);ok(copies.length===2&&copies[0].x===-1&&copies[1].x===159&&copies.every(c=>c.id===1&&c.worldX===159),'Sichtbare Kopien behalten dieselbe Einheiten-/Orts-ID');
for(const originX of [-50000,-2000,0,1000,50000])for(const zoom of [.125,1,2]){
 const bounds=C.bounds({x:originX,y:-100},zoom,1200,800,160,100,true);let covered=true;
 for(const x of [0,400,1199]){const tile=Math.floor((x-originX)/(128*zoom));if(tile<bounds.left||tile>=bounds.right)covered=false;}
 ok(covered,'Wiederholte Welt deckt Sichtfenster bei Verschiebung/Zoom ab');
}
// Produktive Basiskarte ausführen und sichtbare Kopien mit kanonischen Daten abgleichen.
class G{rect(){return this;}fill(){return this;}ellipse(){return this;}stroke(){return this;}poly(){return this;}moveTo(){return this;}lineTo(){return this;}destroy(){}}
class Text{constructor(o){this.options=o;this.position={set(){}};}}
const calls=[],nodes=[],elements={grid:{checked:false},stats:{},research:{replaceChildren(){}},report:{replaceChildren(){}}};
const scope={...ctx,PIXI:{Graphics:G,Text},app:{screen:{width:800,height:600}},state:{w:32,h:20,wrapX:true,tiles,units:[{id:1,x:31,y:10,type:'settler',owner:0}],cities:[{id:1,x:31,y:10,name:'Randstadt',population:1}],civs:[{era:0,money:0,culture:0,visible:Array(640).fill(true),active:null}],choices:[],report:[]},world:{children:nodes,removeChildren(){return[];},position:{set(){}},scale:{set(){}},addChild(node){nodes.push(node);}},origin:{x:100,y:-1000},zoom:1,drawnBounds:null,drawnDetail:null,$:id=>elements[id],sprite:(...args)=>calls.push(args),text(){},btn(){},selection(){}};
scope.selected={unit:1};vm.createContext(scope);const source=fs.readFileSync('spiel/assets/game.js','utf8');
const a=source.indexOf('function render(){'),z=source.indexOf('\nfunction selection()',a);
vm.runInContext(source.slice(source.indexOf('function cameraBounds()'),source.indexOf('function cameraChanged()'))+source.slice(source.indexOf('function connections('),a)+source.slice(a,z),scope);scope.render();
ok(calls.some(([key,x])=>key==='village'&&x===-128),'Stadt erscheint auf gegenüberliegender sichtbarer Kartenkopie');
ok(calls.some(([key,x])=>key==='settler'&&x===-128),'Einheit erscheint auf gegenüberliegender sichtbarer Kartenkopie');
ok(scope.state.units[0].x===31&&scope.state.cities[0].x===31,'Zeichnen verändert keine kanonischen Koordinaten');
console.log(checks+' Zylinder-Kamera-/Anschluss-/Renderprüfungen bestanden.');
