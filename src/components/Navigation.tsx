import Image from 'next/image';
import logo from '../assets/cityoffairview.png';
import { published } from '../lib/cms';
import { entryUrl } from '../lib/cms-types';
import { catalogUrl } from '../lib/links';
export default function Navigation(){const pages=published('page').filter(e=>e.nav);return <header className="site-header"><a className="skip" href="#main">Skip to content</a><div className="utility"><div className="wrap utility-inner"><span>Fairview, Oklahoma</span><div><a href="https://www.facebook.com/fairviewoklibrary/">Facebook</a><a href={catalogUrl}>Library catalog ↗</a></div></div></div><div className="wrap brand-row"><a className="brand" href="/"><Image src={logo} width={65} height={65} alt=""/><span><strong>Fairview City Library</strong><small>Discover. Connect. Learn.</small></span></a><a className="action catalog-action" href={catalogUrl}>Search the catalog ↗</a></div><nav aria-label="Main navigation" className="nav-band"><div className="wrap nav-links"><a href="/">Home</a><a href="/obituaries">Obituaries</a><a href="/blog">News &amp; Updates</a>{pages.map(e=><a key={e.id} href={entryUrl(e)}>{e.title}</a>)}<a href={catalogUrl}>Catalog ↗</a></div></nav></header>}
