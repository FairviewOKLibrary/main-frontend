import {proxyLibrary} from '../../../../lib/library-api';
export const runtime='nodejs';
export const dynamic='force-dynamic';
type Ctx={params:Promise<{action:string[]}>};
const allowed=new Set(['login','logout','save','delete','media','delete-media','staff/save','staff/delete','staff/mine','staff/approve','staff/reject','documents/upload','documents/save','documents/delete','accounts/save','roles/save','roles/delete','navigation/save','navigation/delete','navigation/reorder','password']);
const sessionPath=/^documents\/uploads\/[a-f0-9-]{36}$/;
const chunkPath=/^documents\/uploads\/[a-f0-9-]{36}\/chunks\/(0|[1-9]\d*)$/;
const completePath=/^documents\/uploads\/[a-f0-9-]{36}\/complete$/;
const actionFrom=async(ctx:Ctx)=>(await ctx.params).action.join('/');
export async function GET(req:Request,ctx:Ctx){const a=await actionFrom(ctx);return (['content','me','accounts','roles','permissions','libki','navigation','staff/mine'].includes(a)||/^documents\/[a-f0-9-]{36}\/preview$/.test(a)||sessionPath.test(a))?proxyLibrary(req,'/api/cms/'+a):new Response(null,{status:404});}
export async function POST(req:Request,ctx:Ctx){const a=await actionFrom(ctx);return (allowed.has(a)||a==='documents/uploads/start'||completePath.test(a))?proxyLibrary(req,'/api/cms/'+a):new Response(null,{status:404});}
export async function PUT(req:Request,ctx:Ctx){const a=await actionFrom(ctx);return chunkPath.test(a)?proxyLibrary(req,'/api/cms/'+a):new Response(null,{status:404});}
export async function DELETE(req:Request,ctx:Ctx){const a=await actionFrom(ctx);return sessionPath.test(a)?proxyLibrary(req,'/api/cms/'+a):new Response(null,{status:404});}
