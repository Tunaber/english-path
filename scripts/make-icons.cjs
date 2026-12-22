/* Tiny deterministic PNG renderer, using only Node built-ins. */
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const directory = path.join(__dirname, '..', 'icons');
fs.mkdirSync(directory, { recursive: true });
function crc32(buffer) {
  let c = 0xffffffff;
  for (const byte of buffer) { c ^= byte; for (let k=0;k<8;k++) c=(c>>>1)^((c&1)?0xedb88320:0); }
  return (c^0xffffffff)>>>0;
}
function chunk(type, data) {
  const name=Buffer.from(type), length=Buffer.alloc(4), crc=Buffer.alloc(4);
  length.writeUInt32BE(data.length);crc.writeUInt32BE(crc32(Buffer.concat([name,data])));
  return Buffer.concat([length,name,data,crc]);
}
function distance(x,y,a,b) {
  const vx=b[0]-a[0],vy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*vx+(y-a[1])*vy)/(vx*vx+vy*vy)));
  return Math.hypot(x-a[0]-t*vx,y-a[1]-t*vy);
}
function draw(size, file, maskable=false) {
  const rows=Buffer.alloc((size*4+1)*size), scale=maskable?.81:1;
  const segments=[[[.29,.72],[.29,.42]],[[.29,.42],[.32,.35]],[[.32,.35],[.39,.32]],[[.39,.32],[.46,.35]],[[.46,.35],[.49,.42]],[[.49,.42],[.49,.62]],[[.49,.62],[.53,.69]],[[.53,.69],[.6,.72]],[[.6,.72],[.67,.69]],[[.67,.69],[.71,.62]],[[.71,.62],[.71,.27]],[[.61,.37],[.71,.27]],[[.71,.27],[.81,.37]]];
  for(let y=0;y<size;y++)for(let x=0;x<size;x++) {
    let r=0,g=0,b=0;
    for(let sy=0;sy<3;sy++)for(let sx=0;sx<3;sx++) {
      const px=(x+(sx+.5)/3)/size,py=(y+(sy+.5)/3)/size;
      const xx=(px-.5)/scale+.5,yy=(py-.5)/scale+.5;
      let color=[Math.round(51-14*py),Math.round(112-35*py),Math.round(242-20*py)];
      if(Math.hypot(px-.88,py-.08)<.47)color=color.map((v,i)=>Math.min(255,v+[5,9,5][i]));
      if(segments.some(([a,b])=>distance(xx,yy,a,b)<.032)) color=[255,255,255];
      if(Math.hypot(xx-.29,yy-.76)<.042)color=[217,249,157];
      r+=color[0];g+=color[1];b+=color[2];
    }
    const offset=y*(size*4+1)+1+x*4;rows[offset]=Math.round(r/9);rows[offset+1]=Math.round(g/9);rows[offset+2]=Math.round(b/9);rows[offset+3]=255;
  }
  const header=Buffer.alloc(13);header.writeUInt32BE(size,0);header.writeUInt32BE(size,4);header[8]=8;header[9]=6;
  fs.writeFileSync(path.join(directory,file),Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',header),chunk('IDAT',zlib.deflateSync(rows)),chunk('IEND',Buffer.alloc(0))]));
  console.log(file, `${size}×${size}`);
}
draw(180,'apple-touch-icon.png');draw(192,'icon-192.png');draw(512,'icon-512.png');draw(512,'maskable-512.png',true);
