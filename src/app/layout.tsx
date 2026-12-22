import type { Metadata } from 'next';
import '../styles/globals.scss';
export const metadata:Metadata={title:{default:'Fairview City Library',template:'%s | Fairview City Library'},description:'Explore library resources, community news and local history in Fairview, Oklahoma.',icons:{icon:[{url:'/favicon.ico',sizes:'any',type:'image/x-icon'},{url:'/icon.png',sizes:'192x192',type:'image/png'}],apple:'/apple-touch-icon.png',shortcut:'/favicon.ico'}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
