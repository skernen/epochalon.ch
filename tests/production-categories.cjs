'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),cp=require('node:child_process');
const source=fs.readFileSync('tools/status-ui-source.js','utf8'),start=source.indexOf('const cityProductionCategories='),end=source.indexOf('function statusRow(',start),ctx={};
vm.createContext(ctx);vm.runInContext(source.slice(start,end)+'\nglobalThis.groups=cityProductionCategories;globalThis.category=cityProductionCategory;',ctx);
const rules=JSON.parse(cp.execFileSync(process.env.PHP_BINARY||'C:/xampp/php/php.exe',['tools/production-rules.php'],{encoding:'utf8'}));let checks=0;
const ok=(v,msg)=>{assert.ok(v,msg);checks++;};const labels=new Map(ctx.groups.map(([key,name,family])=>[key,{name,family}]));
for(const r of rules){const key=ctx.category(r);if(r.type==='I')ok(key===null,'Feldinfrastruktur gehört nicht in Stadtbau: '+r.id);else ok(labels.has(key)&&labels.get(key).family===(r.type==='B'?'Gebäude':'Einheiten'),'Jede gültige Stadtproduktion hat eine passende Kategorie: '+r.id);}
for(const [id,key] of [['F-B1','food'],['L16-B1','food'],['H15-B1','industry'],['B16-B1','housing'],['V16-B2','transport'],['W16-B1','knowledge'],['G16-B1','culture'],['M16-B2','defense'],['K16-B1','health'],['L2-Z2','settlers'],['T-Z1','workers'],['W4-Z1','workers'],['W7-Z2','scouts'],['G7-Z1','trade'],['K1-Z1','healers'],['M12-M2','military'],['M7-M1','ships'],['V16-Z1','ships'],['B13-Z2','trains'],['M15-M1','air']])ok(ctx.category(rules.find(r=>r.id===id))===key,'Konkrete Zuordnung: '+id);
ok(ctx.category({type:'Z',op:'futureUnit'})==='other-units','Neue zivile Typen haben Auffangkategorie');ok(ctx.category({type:'B',id:'X1-B1'})==='other-buildings','Neue Bauzweige haben Auffangkategorie');ok(new Set(ctx.groups.map(g=>g[0])).size===ctx.groups.length,'Kategoriekennungen sind eindeutig');
console.log(checks+' Produktionskategorien-Prüfungen bestanden.');
