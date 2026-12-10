import { notFound } from 'next/navigation';
import { published } from '../../../lib/cms';
import ContentBlocks from '../../../components/ContentBlocks';
export default async function Page({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const e=(await published('page')).find(p=>p.slug===slug&&slug!=='home');if(!e)notFound();return <main id="main" className="wrap article"><span className="kicker">FAIRVIEW CITY LIBRARY</span><h1>{e.title}</h1>{e.summary&&<p className="lede">{e.summary}</p>}<ContentBlocks blocks={e.blocks}/></main>}
