import { readFile } from 'node:fs/promises';
import { mediaPath,readStore } from '../../../../lib/cms';
export const runtime='nodejs';
export async function GET(_req:Request,{params}:{params:Promise<{id:string}>}){try{const {id}=await params;const m=readStore().media.find(i=>i.id===id);if(!m)return new Response('Not found',{status:404});const bytes=await readFile(mediaPath(id));return new Response(new Uint8Array(bytes),{headers:{'Content-Type':m.type,'X-Content-Type-Options':'nosniff','Cache-Control':'public,max-age=3600','Content-Security-Policy':"default-src 'none'; sandbox"}});}catch{return new Response('Not found',{status:404});}}
