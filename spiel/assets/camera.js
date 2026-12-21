'use strict';
// Halb offene Feldgrenzen, auf 16er-Blöcke gerundet, mit einem Feld Motivreserve.
globalThis.EpochalonCamera = Object.freeze({
 x(x,columns,wrap=false){return wrap?((x%columns)+columns)%columns:x;},
 deltaX(from,to,columns,wrap=false){let d=to-from;if(wrap){d=((d%columns)+columns)%columns;if(d>columns/2)d-=columns;}return d;},
 copies(objects,bounds,columns,wrap=false){
  if(!wrap)return objects;
  const result=[];for(const object of objects){if(object.y<bounds.top||object.y>=bounds.bottom)continue;
   for(let n=Math.ceil((bounds.left-object.x)/columns);object.x+n*columns<bounds.right;n++)result.push({...object,x:object.x+n*columns,worldX:object.x});
  }return result;
 },
 bounds(origin, zoom, width, height, columns, rows, wrap=false) {
  const edge=(pixel, offset)=> (pixel-offset)/(128*zoom);
  const clamp=(n,max)=>Math.max(0,Math.min(max,n));
  return {
   left:wrap?Math.floor((edge(0,origin.x)-1)/16)*16:clamp(Math.floor((edge(0,origin.x)-1)/16)*16,columns),
   top:clamp(Math.floor((edge(0,origin.y)-1)/16)*16,rows),
   right:wrap?Math.ceil((edge(width,origin.x)+1)/16)*16:clamp(Math.ceil((edge(width,origin.x)+1)/16)*16,columns),
   bottom:clamp(Math.ceil((edge(height,origin.y)+1)/16)*16,rows)
  };
 },
 contains(bounds,x,y) {return x>=bounds.left&&x<bounds.right&&y>=bounds.top&&y<bounds.bottom;},
 same(a,b) {return !!a&&!!b&&['left','top','right','bottom'].every(k=>a[k]===b[k]);}
});
