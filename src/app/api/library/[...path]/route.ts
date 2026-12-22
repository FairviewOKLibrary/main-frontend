import {proxyLibrary} from '../../../../lib/library-api';
export const runtime='nodejs';export const dynamic='force-dynamic';
export async function GET(req:Request,{params}:{params:Promise<{path:string[]}>}){const p=(await params).path.join('/');if(!/^(navigation|staff|staff\/(?:[a-f0-9-]{36}|[a-z0-9]+(?:-[a-z0-9]+)*)|categories|documents|weather|alerts|quakes|inmate-search|content\/(page|post)|documents\/[a-f0-9-]{36}(?:\/pdf|\/pages\/\d+\/(?:image|text))?)$/.test(p))return new Response(null,{status:404});return proxyLibrary(req,'/api/library/'+p);}
