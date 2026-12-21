import Image from 'next/image';
import logo from '../assets/fairview-logo.webp';
import { published } from '../lib/cms';
import { entryUrl } from '../lib/cms-types';
import { catalogUrl, raceResultsHref } from '../lib/links';
import { libraryGet } from '../lib/library-api';
import type {NavigationLink} from '../lib/cms-types';

export default async function Navigation() {
  const pages = (await published('page').catch(()=>[])).filter(e => e.nav);
  const defaults:Pick<NavigationLink,'href'|'label'|'newTab'>[] = [
    { href: '/', label: 'Home', newTab: false },
    { href: 'https://obits.fairviewoklibrary.org', label: 'Obituaries', newTab: true },
    { href: raceResultsHref(), label: 'Race Results', newTab: true },
    { href: '/blog', label: 'News & Updates', newTab: false },
    { href: '/meet-the-staff', label: 'Meet the Staff', newTab: false },
    { href: '/digital-archive', label: 'Digital Archive', newTab: false },
    { href: '/local-information', label: 'Local Information', newTab: false },
    { href: catalogUrl, label: 'Catalog', newTab: true },
  ];
  // Fall back to the existing menu only if the backend cannot be reached.
  const managed = await libraryGet<NavigationLink[]>('/api/library/navigation').catch(()=>defaults);
  const safe = (href:string) => /^\/(?![\/\\])[^\\\s]*$/.test(href) || (()=>{try{const url=new URL(href);return url.protocol==='https:'&&!url.username&&!url.password;}catch{return false;}})();
  const links = managed.filter(link=>safe(link.href)).map(link=>({href:link.href,label:link.label,newTab:link.newTab}));
  // Preserve page-editor navigation behavior without duplicating manually added menu entries.
  const existing = new Set(links.map(link=>link.href));
  for(const page of pages){const href=entryUrl(page);if(!existing.has(href)){links.push({href,label:page.title,newTab:false});existing.add(href);}}
  const renderLinks = () => links.map(({ href, label, newTab }, index) => (
    <a key={`${href}-${index}`} href={href} {...(newTab?{target:'_blank',rel:'noopener noreferrer'}:{})}>{label}</a>
  ));
  return (
    <header className="site-header">
      <a className="skip" href="#main">Skip to content</a>
      <div className="utility"><div className="wrap utility-inner">
        <span>Fairview, Oklahoma</span>
        <div><a href="https://www.facebook.com/fairviewoklibrary/">Facebook</a><a href={catalogUrl}>Library catalog ↗</a><a href="/account">My account</a></div>
      </div></div>
      <div className="wrap brand-row">
        <a className="brand" href="/"><Image src={logo} width={180} height={135} alt="Fairview City Library" /><span className="brand-tagline"><small>Discover. Connect. Learn.</small></span></a>
        <a className="action catalog-action" href={catalogUrl}>Search the catalog ↗</a>
      </div>
      <nav aria-label="Main navigation" className="nav-band">
        <div className="wrap nav-links desktop-nav">{renderLinks()}</div>
        <details className="wrap mobile-nav">
          <summary><span>Menu</span><span className="menu-indicator" aria-hidden="true"/></summary>
          <div className="nav-links">{renderLinks()}</div>
        </details>
      </nav>
    </header>
  );
}
