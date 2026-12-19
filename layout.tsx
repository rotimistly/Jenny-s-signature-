import './style.css';
import type { Metadata } from 'next';
export const metadata:Metadata={title:"Jenny's Signature | Private Store Admin",robots:{index:false,follow:false}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
