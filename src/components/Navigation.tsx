import Image from 'next/image';
import logo from '../assets/fairview-logo.webp';
import { published } from '../lib/cms';
import { entryUrl } from '../lib/cms-types';
import { catalogUrl, raceResultsHref } from '../lib/links';

export default async function Navigation() {
  const pages = (await published('page').catch(()=>[])).filter(e => e.nav);
  const links = [
    { href: '/', label: 'Home' },
    { href: 'https://obits.fairviewoklibrary.org', label: 'Obituaries' },
    { href: raceResultsHref(), label: 'Race Results' },
    { href: '/blog', label: 'News & Updates' },
    { href: '/meet-the-staff', label: 'Meet the Staff' },
    { href: '/digital-archive', label: 'Digital Archive' },
    { href: '/local-information', label: 'Local Information' },
    ...pages.map(e => ({ href: entryUrl(e), label: e.title })),
    { href: catalogUrl, label: 'Catalog ↗' },
  ];
  const renderLinks = () => links.map(({ href, label }, index) => (
    <a key={`${href}-${index}`} href={href}>{label}</a>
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
