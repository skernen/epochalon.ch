'use strict';
(async()=>{
 const host=document.getElementById('scene'),app=new PIXI.Application();await app.init({width:Math.min(innerWidth,1536),height:Math.min(innerHeight-100,1024),background:0x14212b,preference:'webgl',antialias:true});host.append(app.canvas);
 const world=new PIXI.Container();app.stage.addChild(world);let z=Math.min(app.screen.width/1536,app.screen.height/1024);world.scale.set(z);const textures={};
 for(const key of ['terrain-grass','terrain-sand','terrain-water','terrain-shallow','landscape-mountain-snow','landscape-conifer','content-V3-B2','content-B5-I1','village','content-H3-I1','content-L2-Z2','content-T-Z1','boat','content-L2-I1'])textures[key]=await PIXI.Assets.load('assets/'+key+'.png');
 const sheet=await PIXI.Assets.load('assets/networks.json');Object.assign(textures,sheet.textures);const corners=await PIXI.Assets.load('assets/connections-2.json');Object.assign(textures,corners.textures);
 const coastDetails=await PIXI.Assets.load('assets/coastal-details.json');Object.assign(textures,coastDetails.textures);
 const sprite=(key,x,y)=>{const s=new PIXI.Sprite(textures[key]);s.position.set(x*128,y*128);s.width=128;s.height=128;world.addChild(s);};
 const tiles=Array.from({length:96},(_,i)=>({x:i%12,y:Math.floor(i/12),ground:i%12<2?'water':i%12===2?'shallow':'grass',river:false,road:false}));
 for(const [x,y] of [[6,0],[6,1],[5,1],[5,2],[5,3],[5,4],[5,5],[4,5],[4,6],[3,6],[3,7]])tiles[y*12+x].river=true;
 for(let x=3;x<=10;x++)tiles[4*12+x].road=true;
 for(const t of tiles){sprite('terrain-'+t.ground,t.x,t.y);if(!['water','shallow'].includes(t.ground)){const coast=EpochalonNetworks.surfaceMask(t,'coast',tiles,12,8)&85;if(coast)sprite(EpochalonNetworks.coastKey(t,coast),t.x,t.y);const edge=EpochalonNetworks.edges(t,tiles,12,8);if(edge.corner)sprite(EpochalonNetworks.coastKey(t,edge.corner,true),t.x,t.y);}for(const key of EpochalonNetworks.coastRocks(t,tiles,12,8))sprite(key,t.x,t.y);if(t.river)sprite('river-'+(EpochalonNetworks.surfaceMask(t,'river',tiles,12,8)&85),t.x,t.y);}
 for(let y=0;y<2;y++)for(let x=5;x<12;x++)sprite('landscape-mountain-snow',x,y);
 for(const [x,y] of [[3,0],[3,1],[3,2],[10,5],[11,5],[10,6],[11,6],[11,7]])sprite('landscape-conifer',x,y);
 for(let y=5;y<7;y++)for(let x=6;x<9;x++)sprite('content-L2-I1',x,y);
 for(const t of tiles)if(t.road)sprite('road-'+EpochalonNetworks.surfaceMask(t,'road',tiles,12,8),t.x,t.y);
 sprite('content-B5-I1',5,4);sprite('content-V3-B2',3,4);sprite('village',7,3);sprite('content-H3-I1',10,2);
 for(const [key,x,y,selected] of [['boat',1,4,false],['content-L2-Z2',4,3,true],['content-T-Z1',7,6,false]]){world.addChild(new PIXI.Graphics().ellipse(x*128+64,y*128+106,40,15).fill({color:0x49a5ef,alpha:.18}).stroke({color:selected?0xffffff:0x49a5ef,alpha:.75,width:3}));sprite(key,x,y);}
 const setZoom=(next,px=app.screen.width/2,py=app.screen.height/2)=>{world.position.set(px-(px-world.x)*next/z,py-(py-world.y)*next/z);z=next;world.scale.set(z);};
 document.getElementById('in').onclick=()=>setZoom(Math.min(2,z*1.25));document.getElementById('out').onclick=()=>setZoom(Math.max(.125,z/1.25));
 document.getElementById('sceneZoom').onchange=e=>{const value=Number(e.target.value);if([.25,1,2].includes(value))setZoom(value);};
 let drag=null;app.canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,ox:world.x,oy:world.y};app.canvas.setPointerCapture(e.pointerId);});app.canvas.addEventListener('pointermove',e=>{if(drag)world.position.set(drag.ox+e.clientX-drag.x,drag.oy+e.clientY-drag.y);});app.canvas.addEventListener('pointerup',()=>{drag=null;});app.canvas.addEventListener('pointercancel',()=>{drag=null;});
 app.canvas.addEventListener('wheel',e=>{e.preventDefault();const r=app.canvas.getBoundingClientRect();setZoom(Math.max(.125,Math.min(2,z*Math.exp(-e.deltaY*.001))),e.clientX-r.left,e.clientY-r.top);},{passive:false});
 document.getElementById('captureScene').onclick=()=>{try{const canvas=app.renderer.extract.canvas({target:app.stage});canvas.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='epochalon-referenz-'+Math.round(z*128)+'px.png';link.click();setTimeout(()=>URL.revokeObjectURL(url),10000);});}catch(e){host.textContent='Bild konnte nicht gespeichert werden: '+e.message;}};
})().catch(e=>{document.getElementById('scene').textContent='Grafikstart fehlgeschlagen. Vollständiges Paket und WebGL-Unterstützung prüfen. Technische Meldung: '+e.message;});
