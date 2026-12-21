'use strict';
const fs=require('node:fs');
const ui='spiel/assets/interface.js';let s=fs.readFileSync(ui,'utf8');s=s.split('\n').filter(line=>!line.startsWith("  if(c.queue){text('p',c.queueReason||")&&!line.startsWith('  if(!c.queue&&c.queueReason)')&&!line.startsWith('  for(const [index,id] of (c.pendingBuilds')&&!line.startsWith('  if((c.queue?1:0)+(c.pendingBuilds')).join('\n');fs.writeFileSync(ui,s);
const game='spiel/assets/game.js';s=fs.readFileSync(game,'utf8');fs.writeFileSync(game,s.replace('assets/interface.js?v=bauinfo1','assets/interface.js?v=produktion1'));
for(const name of ['spiel/index.php','spiel/graphics.php']){s=fs.readFileSync(name,'utf8');fs.writeFileSync(name,s.replace('assets/game.js?v=bauinfo1','assets/game.js?v=produktion1').replace('assets/style.css?v=bauinfo1','assets/style.css?v=produktion1'));}
for(const name of ['tools/package.php','tools/manifest.php']){s=fs.readFileSync(name,'utf8');fs.writeFileSync(name,s.replaceAll('0.13.2-baumeldungen','0.14.0-stadtproduktion'));}
