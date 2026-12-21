'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const game=fs.readFileSync('spiel/assets/game.js','utf8'),begin=game.indexOf("document.addEventListener('keydown',"),end=game.indexOf(';const uiScript=',begin),actions=[];
let handler,checks=0;const dialog={open:false},panelDialog={open:false};
const context={document:{querySelector:()=>dialog.open?dialog:panelDialog.open?panelDialog:null,addEventListener:(name,fn)=>{assert.equal(name,'keydown');handler=fn;}},$:()=>dialog,selected:{unit:17},send:(action,params)=>actions.push([action,params])};
vm.createContext(context);vm.runInContext(game.slice(begin,end),context);
function press(key,code='',extra={}){actions.length=0;let prevented=false;handler({key,code,target:{tagName:'CANVAS',closest:()=>null,isContentEditable:false},preventDefault:()=>{prevented=true;},...extra});return {actions:JSON.parse(JSON.stringify(actions)),prevented};}
function expectMove(key,code,dx,dy){assert.deepEqual(press(key,code),{actions:[['move',{unit:17,dx,dy}]],prevented:true},key+' '+code);checks++;}
for(const [key,dx,dy] of [['w',0,-1],['a',-1,0],['s',0,1],['d',1,0],['q',-1,-1],['e',1,-1],['y',-1,1],['z',-1,1],['c',1,1]]){
 expectMove(key,'Key'+key.toUpperCase(),dx,dy);expectMove(key.toUpperCase(),'Key'+key.toUpperCase(),dx,dy);
}
// Layouts report different physical codes for the same printed letter.
expectMove('y','KeyZ',-1,1);expectMove('z','KeyY',-1,1);
for(const [key,dx,dy] of [['ArrowUp',0,-1],['ArrowLeft',-1,0],['ArrowDown',0,1],['ArrowRight',1,0]])expectMove(key,key,dx,dy);
for(const [code,dx,dy] of [['Numpad7',-1,-1],['Numpad8',0,-1],['Numpad9',1,-1],['Numpad4',-1,0],['Numpad6',1,0],['Numpad1',-1,1],['Numpad2',0,1],['Numpad3',1,1]])expectMove('Unidentified',code,dx,dy);
for(const [key,code] of [['x','KeyX'],['X','KeyX'],['5','Numpad5'],['Clear','Numpad5']]){assert.deepEqual(press(key,code),{actions:[['wait',{unit:17}]],prevented:true});checks++;}
assert.deepEqual(press('Enter','Enter'),{actions:[['turn',null]],prevented:true});checks++;
assert.deepEqual(press('Escape','Escape'),{actions:[['pauseUnit',{unit:17}]],prevented:true});checks++;
function expectIgnored(key='q',extra={}){assert.deepEqual(press(key,'',extra),{actions:[],prevented:false});checks++;}
for(const field of ['repeat','ctrlKey','altKey','metaKey','isComposing','defaultPrevented'])for(const key of ['q','x','ArrowUp','Enter','Escape'])expectIgnored(key,{[field]:true});
for(const tagName of ['INPUT','TEXTAREA','SELECT'])for(const key of ['q','x','Enter','Escape'])expectIgnored(key,{target:{tagName,closest:()=>null}});
for(const key of ['q','x','Enter','Escape']){
 expectIgnored(key,{target:{tagName:'DIV',isContentEditable:true,closest:()=>null}});
 for(const tagName of ['BUTTON','A']){const extra={target:{tagName:'SPAN',closest:()=>({tagName})}};if(key==='Escape'){assert.deepEqual(press(key,'',extra),{actions:[['pauseUnit',{unit:17}]],prevented:true});checks++;}else expectIgnored(key,extra);}
}
dialog.open=true;for(const key of ['q','x','Enter','ArrowUp','Escape'])expectIgnored(key);dialog.open=false;
panelDialog.open=true;for(const key of ['q','x','Enter','ArrowUp','Escape'])expectIgnored(key);panelDialog.open=false;
context.selected=null;for(const key of ['q','x','ArrowUp','Escape'])expectIgnored(key);
context.selected={city:5};for(const key of ['q','x','ArrowUp','Escape'])expectIgnored(key);
context.selected={unit:17};for(const key of ['f','5','1',' '])expectIgnored(key);
const ui=fs.readFileSync('spiel/assets/interface.js','utf8');assert.ok(!ui.includes("document.addEventListener('keydown'"),'Nur ein Tastaturhandler: Num 5 sendet keinen doppelten Befehl');checks++;
console.log(checks+' Tastaturprüfungen bestanden.');
