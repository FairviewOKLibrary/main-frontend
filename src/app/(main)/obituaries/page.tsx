import MiniObits from '../../../components/MiniObits';
import { obitsUrl } from '../../../lib/links';
export default function Obituaries(){return <main id="main" className="wrap article"><span className="kicker">LOCAL HISTORY</span><h1>Major County obituaries</h1><p className="lede">Search the library’s obituary collection or visit the full archive for advanced filters and individual records.</p><MiniObits fullUrl={obitsUrl()}/></main>}
