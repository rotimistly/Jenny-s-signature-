import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: "Jenny's Signature | Curated Women's Fashion", description: "Shop curated women's fashion at Jenny's Signature." };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="en"><body>{children}</body></html>; }
