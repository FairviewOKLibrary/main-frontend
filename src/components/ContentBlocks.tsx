import { safeLink, type Block } from '../lib/cms-types';
import { imageUrl, inlineTokens } from '../lib/builder';
import LibraryWidget from './LibraryWidget';
import {obitsUrl} from '../lib/links';
function Inline({value}:{value:string}){return <>{inlineTokens(value).map((t,i)=>t.kind==='bold'?<strong key={i}>{t.text}</strong>:t.kind==='italic'?<em key={i}>{t.text}</em>:t.text)}</>}
function Formatted({value}:{value:string}){
  const groups:{list:boolean;lines:string[]}[]=[];
  for(const line of value.split('\n')){if(!line.trim())continue;const list=line.startsWith('- ');const prev=groups.at(-1);if(list&&prev?.list)prev.lines.push(line.slice(2));else groups.push({list,lines:[list?line.slice(2):line]});}
  return <>{groups.map((g,i)=>g.list?<ul key={i}>{g.lines.map((line,j)=><li key={j}><Inline value={line}/></li>)}</ul>:<p key={i}><Inline value={g.lines[0]}/></p>)}</>;
}
export function RenderBlock({block:b,preview=false}:{block:Block;preview?:boolean}){
  switch(b.type){
    case 'heading':return <h2>{b.text|| (preview?'New heading':'')}</h2>;
    case 'text':return <p>{b.text}</p>;
    case 'richtext':return <Formatted value={b.text}/>;
    case 'image':return <figure>{imageUrl(b.url)?<img src={b.url} alt={b.text} loading="lazy"/>:preview?<span>Choose an image</span>:null}</figure>;
    case 'link':return <p>{b.url&&safeLink(b.url)?<a className="action" href={b.url}>{b.text} →</a>:preview?<span>Add a valid link</span>:null}</p>;
    case 'columns':return <div className="builder-columns"><div><Formatted value={b.text}/></div><div><Formatted value={b.secondary||''}/></div></div>;
    case 'gallery':return <section className="builder-gallery-wrap">{b.text&&<h2>{b.text}</h2>}<div className="builder-gallery">{(b.images||[]).filter(i=>imageUrl(i.url)).map((item,i)=><figure key={i}><img src={item.url} alt={item.alt} loading="lazy"/></figure>)}</div>{preview&&!b.images?.length&&<p>Choose gallery images in the inspector.</p>}</section>;
    case 'callout':return <aside className={'builder-callout tone-'+(['cream','charcoal','white'].includes(b.tone||'')?b.tone:'cream')}><Formatted value={b.text}/></aside>;
    case 'divider':return <hr className="builder-divider"/>;
    case 'widget':return b.widget?<LibraryWidget widget={b.widget} title={b.text} preview={preview} obituaryOrigin={obitsUrl()}/>:null;
    default:return null;
  }
}
export default function ContentBlocks({blocks,preview=false}:{blocks:Block[];preview?:boolean}){return <div className="content-blocks">{blocks.map((b,i)=><div className="builder-rendered" key={i}><RenderBlock block={b} preview={preview}/></div>)}</div>}
