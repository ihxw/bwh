import {readdir,readFile,writeFile} from 'node:fs/promises';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import TurndownService from 'turndown';

// Convert the same rendered article, including native <details>. Keep links to
// the public HTML pages, without interactive controls or site navigation.
export function asMarkdown(html,canonical){
  const body=html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1];
  if(!body) throw Error('Missing <main> on '+canonical);
  const md=new TurndownService({headingStyle:'atx',bulletListMarker:'-',emDelimiter:'*'});
  md.addRule('ui',{
    filter:n=>n.hasAttribute('data-no-markdown') || ['DIALOG','FORM','SCRIPT','SVG','STYLE','NOSCRIPT','BUTTON','LABEL','INPUT','SELECT'].includes(n.nodeName.toUpperCase()),
    replacement:()=>''
  });
  md.addRule('summary',{
    filter:'summary',
    replacement:(s,n)=>n.parentNode.id==='results'?'':n.parentNode.classList.contains('evidence')?' **'+s.trim().replace(/^查看/,'')+'** ':'\n\n### '+s.trim()+'\n\n'
  });
  md.addRule('cells',{
    filter:['th','td'],
    replacement:s=>s.replace(/\s+/g,' ').trim().replace(/\|/g,'\\|')+' | '
  });
  md.addRule('rows',{
    filter:'tr',
    replacement:(s,n)=>{
      const header=n.parentNode.nodeName==='THEAD';
      const border=header?'\n|'+ ' --- |'.repeat(n.querySelectorAll('th,td').length):'';
      return '\n| '+s.trim()+border+'\n';
    }
  });
  md.addRule('tables',{
    filter:'table',
    replacement:s=>'\n\n'+s.trim().replace(/\n\s*\n(?=\|)/g,'\n')+'\n\n'
  });
  md.addRule('captions',{filter:'caption',replacement:s=>'\n\n**'+s.trim()+'**\n\n'});
  md.addRule('linebreak',{filter:'br',replacement:()=> ' '});
  md.addRule('inlineMeta',{
    filter:n=>['SPAN','SMALL','TIME'].includes(n.nodeName),
    replacement:s=>s.trim()?' '+s.trim()+' ':''
  });
  md.addRule('links',{
    filter:n=>n.nodeName==='A'&&n.hasAttribute('href')&&!n.hasAttribute('data-no-markdown'),
    replacement:(s,n)=>{
      const url=new URL(n.getAttribute('href'),canonical);
      const heading=n.querySelector('h2,h3');
      if(heading){
        const tag=n.querySelector('small')?.textContent;
        const desc=n.querySelector('p')?.textContent;
        const prefix=heading.nodeName==='H2'?'##':'###';
        return '\n\n'+prefix+' ['+heading.textContent+']('+url.href+')\n\n'+(tag?tag+' · ':'')+(desc||'')+'\n\n';
      }
      if(!s.trim())return '';
      const sponsored=n.getAttribute('rel')?.split(' ').includes('sponsored');
      return '['+s.replace(/\s+/g,' ').trim()+(sponsored?'（推广）':'')+']('+url.href+')';
    }
  });
  const converted=md.turndown(body).replace(/ +\n/g,'\n').replace(/\n{3,}/g,'\n\n').replace(/\\_/g,'_');
  return converted.trim().replace(/\)\[/g,') · [').replace(/(\*\*)\n\|/g,'$1\n\n|')+'\n\n---\n\n[BWH VPS 指南 · 查看原网页]('+canonical+') · 独立选购指南，推广链接可能产生佣金。\n';
}

export default function markdown(){
  return {name:'bwh-markdown',hooks:{
    'astro:build:done':async({dir,logger})=>{
      const root=fileURLToPath(dir);
      const paths=(await readdir(root,{recursive:true})).filter(f=>f==='index.html'||f.endsWith('/index.html'));
      for(const path of paths){
        const html=await readFile(join(root,path),'utf8');
        const canonical=html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
        if(!canonical)throw Error('Missing canonical for '+path);
        await writeFile(join(root,dirname(path),'index.md'),asMarkdown(html,canonical));
      }
      logger.info('Published '+paths.length+' Markdown pages');
    }
  }};
}
