'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const pixi=fs.readFileSync(path.join(root,'spiel/assets/vendor/pixi.min.js'),'utf8');
const config=fs.readFileSync(path.join(root,'spiel/assets/pixi-config.js'),'utf8');
function environment(baseURI){
 const requests=[];
 const context=vm.createContext({URL,setTimeout,clearTimeout,navigator:{userAgent:'Epochalon path regression'},document:{baseURI},fetch:async url=>{
  requests.push(String(url));
  if(new URL(url).pathname.includes('.php/'))throw new SyntaxError("Unexpected token '<': HTML statt JSON");
  return {json:async()=>({checked:true})};
 }});
 vm.runInContext(pixi,context);
 return {context,requests,run:code=>vm.runInContext(code,context)};
}
(async()=>{
 const original=environment('http://localhost/epochalon/spiel/index.php');
 assert.equal(original.run('PIXI.path.toAbsolute("assets/networks.json")'),'http://localhost/epochalon/spiel/index.php/assets/networks.json');
 await assert.rejects(original.run('PIXI.Assets.loader.load("assets/networks.json")'),/HTML statt JSON/);
 const cases=[
  ['http://localhost/epochalon/spiel/index.php','http://localhost/epochalon/spiel/'],
  ['http://localhost/epochalon/spiel/index.php?game=7#map','http://localhost/epochalon/spiel/'],
  ['https://example.ch/anderer/unterordner/spiel/index.php','https://example.ch/anderer/unterordner/spiel/'],
  ['https://example.ch/spiel/','https://example.ch/spiel/'],
  ['http://localhost/epochalon/spiel/referenz.html','http://localhost/epochalon/spiel/'],
 ];
 for(const [page,dir] of cases){
  const e=environment(page);e.run(config);
  assert.equal(e.run('PIXI.path.toAbsolute("assets/networks.json")'),dir+'assets/networks.json');
  assert.equal(e.run('PIXI.path.toAbsolute("assets/resource-wood.svg")'),dir+'assets/resource-wood.svg');
  const result=await e.run('PIXI.Assets.loader.load("assets/networks.json")');
  assert.equal(result.checked,true);
  assert.deepEqual(e.requests,[dir+'assets/networks.json']);
  // The atlas image must stay next to its JSON, including nested installations.
  assert.equal(e.run('PIXI.path.toAbsolute("networks.png",PIXI.path.dirname(PIXI.path.toAbsolute("assets/networks.json")))'),dir+'assets/networks.png');
 }
 const based=environment('http://localhost/epochalon/spiel/');based.run(config);
 assert.equal(based.run('PIXI.path.toAbsolute("../tests/performance.js")'),'http://localhost/epochalon/tests/performance.js');
 console.log('Asset-Pfade: ursprünglicher JSON-Ladefehler reproduziert; echter Pixi-Lader mit PHP/Query/Unterordner/HTML/Verzeichnis korrigiert, Atlasbild korrekt aufgelöst.');
})().catch(error=>{console.error(error);process.exitCode=1;});
