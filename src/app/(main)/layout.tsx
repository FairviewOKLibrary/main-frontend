import Navigation from '../../components/Navigation';
import Footer from '../../components/Footer';
export const dynamic='force-dynamic';
export default function Layout({children}:{children:React.ReactNode}){return <><Navigation/>{children}<Footer/></>}
