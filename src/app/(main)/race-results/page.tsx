import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { raceResultsUrl } from '../../../lib/links';

export const metadata: Metadata = { title: 'Race Results' };
export default function RaceResults() {
  const destination = raceResultsUrl();
  if (destination) redirect(destination);
  return <main id="main" className="wrap article">
    <span className="kicker">COMMUNITY EVENTS</span>
    <h1>Race Results</h1>
    <p className="lede">The race results link is not available yet. Please check back for finish times and placements.</p>
    <a className="action" href="/">Return to the library website</a>
  </main>;
}
