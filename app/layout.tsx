import type { Metadata } from 'next';
import './globals.css';

const siteUrl = 'https://jenny-s-signature-8uii.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Jenny's Signature | Women's Fashion & Thrift Store in Nigeria",
    template: "%s | Jenny's Signature",
  },
  description:
    "Shop women's clothes and curated thrift fashion at Jenny's Signature. Discover stylish tops, crop tops, dresses, skirts, jeans, trousers, bum shorts, jackets, shoes, bags and accessories. Find your next signature look.",
  applicationName: "Jenny's Signature",
  keywords: [
    "Jenny's Signature",
    "Jennys Signature",
    "Jenny Signature fashion",
    "Jenny's fashion store",
    "thrift store Nigeria",
    "thrift clothes Nigeria",
    "online thrift store",
    "women's thrift fashion",
    "second hand clothes for women",
    "ladies clothes online",
    "women's clothing store",
    "buy clothes online Nigeria",
    "shop clothes online",
    "female fashion Nigeria",
    "affordable women's fashion",
    "ladies wear",
    "women's wear",
    "tops and crop tops",
    "women's dresses and skirts",
    "jeans and trousers for women",
    "bum shorts",
    "women's jackets",
    "hoodies and sweaters",
    "women's shoes",
    "bags and accessories",
  ],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: siteUrl,
    siteName: "Jenny's Signature",
    title: "Jenny's Signature | Women's Fashion & Thrift Store",
    description:
      "Explore curated women's fashion, thrift finds, clothes, shoes, bags and accessories at Jenny's Signature.",
    locale: 'en_NG',
  },
  twitter: {
    card: 'summary_large_image',
    title: "Jenny's Signature | Women's Fashion & Thrift Store",
    description:
      "Shop curated women's fashion and thrift finds. Find your next signature look.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
};

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'OnlineStore',
      '@id': siteUrl + '/#store',
      name: "Jenny's Signature",
      alternateName: ["Jennys Signature", "Jenny Signature"],
      url: siteUrl,
      description:
        "An online women's fashion store offering curated clothing, thrift fashion, shoes, bags and accessories.",
      areaServed: { '@type': 'Country', name: 'Nigeria' },
      knowsAbout: [
        "Women's fashion",
        'Thrift clothing',
        'Ladies wear',
        'Online clothing shopping',
        'Dresses',
        'Tops',
        'Jeans',
        'Shoes',
        'Bags and accessories',
      ],
    },
    {
      '@type': 'WebSite',
      '@id': siteUrl + '/#website',
      url: siteUrl,
      name: "Jenny's Signature",
      publisher: { '@id': siteUrl + '/#store' },
      inLanguage: 'en-NG',
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NG">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }}
        />
        {children}
      </body>
    </html>
  );
}
