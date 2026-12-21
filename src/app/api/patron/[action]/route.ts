import {proxyLibrary} from '../../../../lib/library-api';
export const runtime='nodejs';export const dynamic='force-dynamic';
type Ctx={params:Promise<{action:string}>};
export async function GET(req:Request,ctx:Ctx){const {action}=await ctx.params;return ['me','status'].includes(action)?proxyLibrary(req,'/api/patron/'+action):new Response(null,{status:404});}
export async function POST(req:Request,ctx:Ctx){const {action}=await ctx.params;return ['login','logout'].includes(action)?proxyLibrary(req,'/api/patron/'+action):new Response(null,{status:404});}
