import sharp from 'sharp';
import {readFile} from 'node:fs/promises';
export const getStaticPaths=()=>['48','180','192'].map(size=>({params:{size}}));
export async function GET({params}){
 const svg=await readFile('public/favicon.svg');
 const icon=await sharp(svg,{density:384}).resize(+params.size,+params.size).png().toBuffer();
 return new Response(icon,{headers:{'Content-Type':'image/png'}});
}
