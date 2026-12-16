import {proxyLibrary} from '../../../../lib/library-api';
export const runtime='nodejs';export const dynamic='force-dynamic';
type Ctx={params:Promise<{action:string[]}>};
const allowed=new Set(['login','logout','save','delete','media','delete-media','staff/save','staff/delete','documents/upload','documents/save','documents/delete','accounts/save','password']);
export async function GET(req:Request,ctx:Ctx){const action=(await ctx.params).action.join('/');return (['content','me','accounts'].includes(action)||/^documents\/[a-f0-9-]{36}\/preview$/.test(action))?proxyLibrary(req,'/api/cms/'+action):new Response(null,{status:404});}
export async function POST(req:Request,ctx:Ctx){const action=(await ctx.params).action.join('/');return allowed.has(action)?proxyLibrary(req,'/api/cms/'+action):new Response(null,{status:404});}
