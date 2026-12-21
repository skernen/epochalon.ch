'use strict';
const fs=require('node:fs');let file='spiel/assets/testing.js',s=fs.readFileSync(file,'utf8');
s=s.replace("Array.from({length:3},(_,i)=>", "Array.from({length:state?.test?.civilizations?.length||3},(_,i)=>");
s=s.replace("action(economy,'Werte setzen'", "slot.onchange=()=>{const c=state.test.civilizations?.find(c=>c.slot===number(slot));if(c){money.value=String(c.money);knowledge.value=String(c.knowledge);culture.value=String(c.culture);}};\n  action(economy,'Werte setzen'");
s=s.replace("action(citySection,'Ortswerte setzen'", "const updateCity=()=>{const c=cities.find(c=>c.id===number(city));if(c){population.value=String(c.population);food.value=String(c.food);}};city.onchange=updateCity;updateCity();\n   action(citySection,'Ortswerte setzen'");
s=s.replace("action(citySection,'Neuen Bau bis kurz vor Abschluss vorbereiten'", "action(citySection,'Gebäude entfernen','removeBuilding',()=>({city:number(city),id:building.value}));action(citySection,'Neuen Bau bis kurz vor Abschluss vorbereiten'");
s=s.replace("damaged=check(tiles,'Infrastruktur beschädigt');", "damaged=check(tiles,'Infrastruktur beschädigt'),clear=check(tiles,'Vorhandene Infrastruktur entfernen');\n  const currentTile=state.tiles[number(y)*state.w+number(x)];if(currentTile&&currentTile.ground!=='unknown'){ground.value=currentTile.ground;resource.value=currentTile.resource||'';damaged.checked=!!currentTile.damaged;}");
s=s.replace('improvement:improvement.value,damaged:damaged.checked','improvement:improvement.value,damaged:damaged.checked,clear:clear.checked');
fs.writeFileSync(file,s);
