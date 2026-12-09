export default function MiniObits({fullUrl}:{fullUrl:string}) {
  const destination = new URL(fullUrl);
  destination.hash = 'search';
  return <div className="mini-obits">
    <form action={destination.href} method="get" role="search" aria-label="Obituary collection">
      <label htmlFor="obit-q">Search by name or keyword</label>
      <div className="search-row">
        <input id="obit-q" name="q" type="search" required maxLength={120} placeholder="Enter a name or keyword"/>
        <button className="action" type="submit">Search</button>
      </div>
    </form>
    <p className="muted">Search results open in the library’s obituary collection.</p>
    <a className="text-link" href={destination.href}>Open full obituary collection →</a>
  </div>;
}
