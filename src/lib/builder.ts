export const blockTypes = ['heading','text','image','link','richtext','columns','gallery','callout','divider','widget'] as const;
export type BlockType = typeof blockTypes[number];
export const widgetLabels = {weather:'Local weather',alerts:'Severe weather alerts',quakes:'Recent earthquakes',staff:'Staff directory',archive:'Digital archive search',obituaries:'Obituary search','race-results':'Race results',news:'Latest news',catalog:'Library catalog'} as const;
export type Widget = keyof typeof widgetLabels;
export type Block = {type:BlockType;text:string;url?:string;secondary?:string;images?:{url:string;alt:string}[];tone?:'cream'|'charcoal'|'white';widget?:Widget};
export const blockLabels:Record<BlockType,string>={heading:'Heading',text:'Paragraph',image:'Image',link:'Button',richtext:'Formatted text',columns:'Two columns',gallery:'Gallery',callout:'Callout',divider:'Divider',widget:'Library widget'};
export function makeBlock(type:BlockType):Block {
  switch(type){
    case 'heading':return {type,text:'New heading'};
    case 'text':case 'richtext':return {type,text:'Add your text here.'};
    case 'image':return {type,text:'',url:''};
    case 'link':return {type,text:'Learn more',url:'/'};
    case 'columns':return {type,text:'Left column',secondary:'Right column'};
    case 'gallery':return {type,text:'',images:[]};
    case 'callout':return {type,text:'Your announcement here.',tone:'cream'};
    case 'widget':return {type,text:'',widget:'weather'};
    default:return {type,text:''};
  }
}
export function moveBlock<T>(items:T[],from:number,to:number):T[]{
  if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||to<0||from>=items.length||to>=items.length||from===to)return items;
  const copy=items.slice();const [item]=copy.splice(from,1);copy.splice(to,0,item);return copy;
}
export const imageUrl=(url?:string)=>!!url&&/^\/api\/media\/[a-f0-9-]{36}\.(png|jpg|webp|gif)$/.test(url);
// This format is deliberately not HTML. React escapes every token.
export function inlineTokens(value:string){return value.split(/(\*\*[^*\n]+\*\*|\*[^*\n]+\*)/g).filter(Boolean).map(s=>s.startsWith('**')&&s.endsWith('**')&&s.length>4?{kind:'bold',text:s.slice(2,-2)}:s.startsWith('*')&&s.endsWith('*')&&s.length>2?{kind:'italic',text:s.slice(1,-1)}:{kind:'plain',text:s});}
