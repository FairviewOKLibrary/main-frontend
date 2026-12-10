import { notFound } from 'next/navigation';
import { published } from '../../../../lib/cms';
import ContentBlocks from '../../../../components/ContentBlocks';
export default async function Post({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const e=(await published('post')).find(p=>p.slug===slug);if(!e)notFound();return <main id="main" className="wrap article"><a className="text-link" href="/blog">← All news</a><h1>{e.title}</h1><p className="muted">{new Date(e.publishedAt||e.updated).toLocaleDateString('en-US',{timeZone:'America/Chicago'})}</p>{e.summary&&<p className="lede">{e.summary}</p>}<ContentBlocks blocks={e.blocks}/></main>}
