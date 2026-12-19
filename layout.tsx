import './globals.css';
import type { Metadata } from 'next';
export const metadata: Metadata = { title: "Jenny's Signature | Curated Women's Thrift Fashion", description: "Discover carefully selected women's thrift fashion, unique finds and affordable statement pieces. Delivery across Nigeria." };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="en"><body>{children}</body></html>; }
