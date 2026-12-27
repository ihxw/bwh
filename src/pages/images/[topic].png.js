import sharp from 'sharp';

const themes={
 routes:['#204ebb','#457aff','#76f0ff','<circle r="34"/><ellipse rx="15" ry="34"/><path d="M-34 0H34M-28-19H28M-28 19H28"/>'],
 store:['#16489c','#2171ed','#63f7df','<path d="M-34-28h11l9 43h38l9-30h-51M-11-3h37"/><circle cx="-9" cy="28" r="4"/><circle cx="19" cy="28" r="4"/>'],
 backup:['#3752ad','#6555d9','#b6f9ff','<path d="M0-36q15 12 29 12V-4Q29 20 0 36Q-29 20-29-4V-24Q-15-24 0-36ZM-13 0l9 10L15-11"/>'],
 server:['#155596','#237798','#7bffe6','<rect x="-25" y="-25" height="50" width="50" rx="6"/><rect x="-11" y="-11" height="22" width="22"/><path d="M-36-12h11m-11 12h11m-11 12h11M36-12H25m11 12H25m11 12H25M-12-36v11M0-36v11M12-36v11M-12 36V25M0 36V25M12 36V25"/>']
};
export const getStaticPaths=()=>Object.keys(themes).map(topic=>({params:{topic}}));
function render([dark,blue,accent,glyph]){
 const layer=y=>`<g transform="translate(539 ${y})">
  <path fill="url(#left)" d="M-201 0 0 96V168L-201 72Z"/>
  <path fill="${dark}" d="M0 96 201 0V72L0 168Z"/>
  <path fill="url(#top)" stroke="#fff" stroke-width="4" d="M-201 0 0-96 201 0 0 96Z"/>
  <g transform="matrix(1 .48 0 1 -164 50)" fill="${accent}">
    <rect width="57" height="10" rx="5"/><rect x="67" width="13" height="10" rx="5"/>
    <path d="M102-6v21M114-6v21M126-6v21M138-6v21" stroke="#09266d" stroke-width="6"/>
  </g>
  <g fill="${accent}"><circle cx="32" cy="119" r="5"/><circle cx="50" cy="110" r="5"/><circle cx="68" cy="101" r="5"/></g>
 </g>`;
 const point=(x,y)=>`<g transform="translate(${x} ${y})"><ellipse rx="34" ry="17" fill="${blue}" opacity=".15"/><ellipse rx="18" ry="9" fill="${blue}"/><path d="M0 0V-51" stroke="${blue}" stroke-width="3" stroke-dasharray="6 4"/><circle cy="-53" r="12" fill="${blue}" stroke="#fff" stroke-width="4"/></g>`;
 return `<svg width="1200" height="675" viewBox="0 0 1200 675" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0" x2="1" y2="1"><stop stop-color="#fafcff"/><stop offset="1" stop-color="#d4e6ff"/></linearGradient>
    <linearGradient id="left"><stop stop-color="${blue}"/><stop offset="1" stop-color="${dark}"/></linearGradient>
    <linearGradient id="top" x2=".78" y2="1"><stop stop-color="white"/><stop offset="1" stop-color="#a6c7ff"/></linearGradient>
    <pattern id="mesh" width="120" height="60" patternUnits="userSpaceOnUse"><path d="M0 0L120 60M120 0 0 60" stroke="#a7c8f8" stroke-width="1.4"/></pattern>
  </defs>
  <rect width="1200" height="675" fill="url(#bg)"/><rect width="1200" height="675" fill="url(#mesh)" opacity=".47"/>
  <path d="M170 222 411 342M111 465l123 62 235-117M632 421l287-143 138 69M863 560 603 430" fill="none" stroke="${blue}" stroke-width="5" stroke-dasharray="10 10"/>
  ${point(170,222)}${point(111,465)}${point(1057,347)}${point(863,560)}
  <g transform="translate(539 454)"><path fill="#a0bce9" opacity=".46" d="M-258 26 0-99 258 26 0 153Z"/><path fill="#9bbcf3" d="M-237 0 0-114 237 0V20L0 134-237 20Z"/><path fill="#e5f4ff" stroke="white" stroke-width="5" d="M-237 0 0-114 237 0 0 114Z"/></g>
  ${[362,268,174].map(layer).join('')}
  <g transform="translate(539 174) scale(1 .48) rotate(45)">
    <rect x="-60" y="-60" width="120" height="120" fill="${blue}" rx="20"/>
    <path d="M-33-20H33M-33 0H33M-33 20H33" stroke="white" stroke-width="10"/>
  </g>
  <g transform="translate(882 206)">
    <circle cy="10" r="94" fill="${dark}" opacity=".16"/><circle r="94" fill="white"/>
    <circle r="78" fill="url(#left)"/><g fill="none" stroke="white" stroke-linejoin="round" stroke-linecap="round" stroke-width="4.2" transform="scale(1.26)">${glyph}</g>
  </g>
 </svg>`;
}
export async function GET({params}){
 const data=await sharp(Buffer.from(render(themes[params.topic]))).png({palette:true,quality:95}).toBuffer();
 return new Response(data,{headers:{'Content-Type':'image/png'}});
}
