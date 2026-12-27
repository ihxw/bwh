import sharp from 'sharp';
import {readFile} from 'node:fs/promises';
export async function GET(){
 const svg=await readFile('public/favicon.svg');
 const pixels=await sharp(svg,{density:144}).resize(48,48).png().toBuffer();
 const header=Buffer.from([0,0,1,0,1,0,48,48,0,0,1,0,32,0,0,0,0,0,22,0,0,0]);
 header.writeUInt32LE(pixels.length,14);
 return new Response(Buffer.concat([header,pixels]),{headers:{'Content-Type':'image/x-icon'}});
}
