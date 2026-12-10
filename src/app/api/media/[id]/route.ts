import {proxyLibrary} from '../../../../lib/library-api';
export const runtime='nodejs';export async function GET(req:Request,{params}:{params:Promise<{id:string}>}){const {id}=await params;if(!/^[a-f0-9-]{36}\.(png|jpg|webp|gif)$/.test(id))return new Response(null,{status:404});return proxyLibrary(req,'/api/media/'+id);}
