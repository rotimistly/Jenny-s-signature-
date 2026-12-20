import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata={title:"Jenny’s Signature | Private Admin",description:"Private store management dashboard"};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
