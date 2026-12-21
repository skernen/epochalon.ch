'use strict';
globalThis.EpochalonNetworks=(()=>{
 const directions=[[0,-1,1],[1,-1,2],[1,0,4],[1,1,8],[0,1,16],[-1,1,32],[-1,0,64],[-1,-1,128]];
 const at=(tiles,w,h,x,y,wrap)=>{if(wrap)x=((x%w)+w)%w;return x>=0&&x<w&&y>=0&&y<h?tiles[y*w+x]:null;};
 const has=(t,id)=>(t.improvements||[]).includes(id),water=t=>!!t&&(['water','shallow','ice'].includes(t.ground)||has(t,'B9-I1'));
 const pass=t=>t&&t.ground!=='unknown'&&(!water(t)||(has(t,'B9-I1')&&has(t,'bridge')&&!t.damaged));
 function present(t,kind,cities=[]){
  if(!t||t.ground==='unknown'||t.damaged||(['electric','power','data'].includes(kind)&&t.flood))return false;
  const city=cities.find(c=>c.x===t.x&&c.y===t.y),buildings=city?.buildings||[];
  switch(kind){
   case 'rail':case 'electric':return (has(t,'B10-I1')||has(t,'B13-I1'))&&pass(t)&&(!t.river||has(t,'bridge'))&&(kind!=='electric'||has(t,'B13-I1'));
   case 'power':return has(t,'B12-I1')||has(t,'B13-I1')||buildings.some(id=>['H12-B1','B12-B2','B15-B1'].includes(id));
   case 'data':return has(t,'W13-I1')||buildings.includes('W13-B2');
   case 'irrigation':return has(t,'L3-I1')||has(t,'L13-I1')||has(t,'B7-I1');
   case 'canal':return has(t,'B9-I1');
  }return false;
 }
 function mask(t,kind,tiles,w,h,cities=[],wrap=false){
  let result=0;if(!present(t,kind,cities))return result;
  for(const [dx,dy,bit] of directions){if(!['rail','electric'].includes(kind)&&dx&&dy)continue;const x=t.x+dx,y=t.y+dy;const n=at(tiles,w,h,x,y,wrap);if(!n)continue;if(!present(n,kind,cities)||t.owner!==n.owner)continue;
   if(dx&&dy&&(!pass(at(tiles,w,h,x,t.y,wrap))||!pass(at(tiles,w,h,t.x,y,wrap))))continue;result|=bit;
  }return result;
 }
 function edges(t,tiles,w,h,wrap=false){let sand=0,snow=0,corner=0;for(const [dx,dy,bit] of directions){const x=t.x+dx,y=t.y+dy;const n=at(tiles,w,h,x,y,wrap);if(!n)continue;if(!(dx&&dy)){if(!water(t)&&t.ground!=='unknown'){if(n.ground==='sand'&&t.ground!=='sand')sand|=bit;if(['snow','ice'].includes(n.ground)&&!['snow','ice'].includes(t.ground))snow|=bit;}}else if(['water','shallow'].includes(n.ground)&&!water(t)&&t.ground!=='unknown'&&!water(at(tiles,w,h,x,t.y,wrap))&&!water(at(tiles,w,h,t.x,y,wrap)))corner|=bit;}return {sand,snow,corner};}
 function coastVariant(t){return ((t.x*73+t.y*151+((t.x*t.y)%7)*19)%3+3)%3;}
 function coastKey(t,mask,corner=false){const variant=coastVariant(t);return (corner?'edge-coast-corner-':'coast-')+mask+(variant?'-v'+variant:'');}
 function coastRocks(t,tiles,w,h,wrap=false){
  if(!['water','shallow'].includes(t.ground))return [];const result=[];
  for(const [dx,dy,side] of [[0,-1,16],[1,0,64],[0,1,1],[-1,0,4]]){const land=at(tiles,w,h,t.x+dx,t.y+dy,wrap);if(land&&land.ground!=='unknown'&&!water(land))result.push('coast-rock-water-'+side+'-v'+coastVariant(land));}
  return result;
 }
 function landscape(t,h){
  const hash=(t.x*173+t.y*97)%11,latitude=Math.abs(t.y/(h-1)-.5)*2;
  const relief=t.relief?(['snow','ice'].includes(t.ground)?'mountain-snow':hash===0?'mountain':hash===1?'rocks':'hill'):null;
  const vegetation=t.vegetation?(t.ground==='sand'?'palms':latitude>.55?'conifer':latitude<.3&&t.ground==='marsh'?'rainforest':hash===2?'trees':'deciduous'):null;
  return {relief:relief?'landscape-'+relief:null,vegetation:vegetation?'landscape-'+vegetation:null};
 }
 function surfaceMask(t,kind,tiles,w,h,wrap=false){let result=0;for(const [dx,dy,bit] of directions){const x=t.x+dx,y=t.y+dy,n=at(tiles,w,h,x,y,wrap);if(!n)continue;const wet=['water','shallow'].includes(n.ground);if(kind==='road'?n.road:kind==='river'?(n.river||wet):wet)result|=bit;}return result;}
 return {directions,present,mask,edges,landscape,surfaceMask,coastVariant,coastKey,coastRocks};
})();
