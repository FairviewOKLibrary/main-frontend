import { NextRequest, NextResponse } from 'next/server';
import { authenticated, configured, passwordMatches, setSession, validOrigin } from '../../../../lib/cms-auth';
import { readStore, saveEntry, deleteEntry, addMedia, deleteMedia } from '../../../../lib/cms';
export const runtime='nodejs';
export const dynamic='force-dynamic';
type Context={params:Promise<{action:string[]}>};
const json=(body:unknown,status=200)=>NextResponse.json(body,{status,headers:{'Cache-Control':'no-store'}});
let failures=0, reset=0;
export async function GET(req:NextRequest,ctx:Context){const {action}=await ctx.params;if(action.join('/')!=='content')return json({error:'Not found'},404);if(!configured())return json({error:'CMS is not configured on the server.'},503);if(!authenticated(req))return json({error:'Sign in required.'},401);try{return json(readStore());}catch{return json({error:'Cannot read CMS storage.'},500);}}
export async function POST(req:NextRequest,ctx:Context){const {action}=await ctx.params;const key=action.join('/');if(!validOrigin(req))return json({error:'Origin not allowed.'},403);if(!configured())return json({error:'Set CMS_ADMIN_PASSWORD and CMS_SESSION_SECRET on the server.'},503);
 if(key==='login'){if(Date.now()>reset){failures=0;reset=Date.now()+60000;}if(failures>=10)return json({error:'Too many attempts. Try again in one minute.'},429);try{const body=await req.json();if(typeof body.password!=='string'||body.password.length>1024||!passwordMatches(body.password)){failures++;return json({error:'Invalid password.'},401);}failures=0;return setSession(json({ok:true}),true);}catch{return json({error:'Invalid request.'},400);}}
 if(!authenticated(req))return json({error:'Sign in required.'},401);if(key==='logout')return setSession(json({ok:true}),false);
 try{const length=Number(req.headers.get('content-length')||0);if(length>6*1024*1024)return json({error:'Request too large.'},413);if(key==='media'){const f=(await req.formData()).get('file');if(!(f instanceof File)||f.size>5*1024*1024)throw Error('Choose an image under 5 MB.');return json(addMedia(f.name,Buffer.from(await f.arrayBuffer())));}
 const body=await req.json();if(key==='save')return json(saveEntry(body));if(key==='delete'){deleteEntry(String(body.id));return json({ok:true});}if(key==='delete-media'){deleteMedia(String(body.id));return json({ok:true});}return json({error:'Not found'},404);
 }catch(e){const msg=e instanceof Error?e.message:'Invalid request.';return json({error:/ENOENT|EACCES|EROFS|ENOSPC|EPERM|EIO/.test(msg)?'CMS storage is unavailable. Check the persistent volume.':msg},400);}}
