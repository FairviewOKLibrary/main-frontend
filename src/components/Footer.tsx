import { catalogUrl, raceResultsHref } from '../lib/links';

const mapUrl = 'https://www.google.com/maps/search/?api=1&query=115%20S.%206th%20Ave%2C%20Fairview%2C%20Oklahoma%2073737';

export default function Footer() {
  return <footer className="site-footer">
    <div className="wrap footer-inner">
      <div className="footer-contact">
        <strong>Fairview City Library</strong>
        <address>
          <a href={mapUrl} target="_blank" rel="noopener noreferrer" aria-label="Get directions to Fairview City Library on Google Maps">
            115 S. 6th Ave<br />Fairview, Oklahoma 73737
          </a>
        </address>
        <p>Phone: <a href="tel:+15802272190">580-227-2190</a></p>
        <p>Fax: (580) 209-4696</p>
      </div>
      <div className="footer-links">
        <a href={catalogUrl}>Library catalog</a>
        <a href="/obituaries">Obituary collection</a>
        <a href={raceResultsHref()}>Race Results</a>
        <a href="https://www.facebook.com/fairviewoklibrary/">Facebook</a>
        <a href="/account">My account</a>
        <a href="/admin">Staff CMS</a>
      </div>
    </div>
  </footer>;
}
