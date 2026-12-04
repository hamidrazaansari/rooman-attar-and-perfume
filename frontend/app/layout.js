import './styles/styles.css';
import './styles/refinements.css';
import './styles/luxe.css';
import './styles/bottles.css';
import './styles/compact.css';
import './styles/categories.css';
import './styles/product.css';
import './styles/home.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import StoreProvider from '@/components/StoreProvider';
import { getSite } from '@/lib/server-api';
import { SITE_URL } from '@/lib/site-url';

const DESCRIPTION = 'Discover Rooman Perfumes and attars, based in Gorakhpur, Uttar Pradesh.';

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'ROOMAN PERFUMES — A Fragrance of Your Own', template: '%s | ROOMAN PERFUMES' },
  description: DESCRIPTION,
  icons: { icon: '/favicon.svg' },
  openGraph: {
    type: 'website', siteName: 'ROOMAN PERFUMES', title: 'ROOMAN PERFUMES — A Fragrance of Your Own',
    description: 'Explore perfumes and timeless attars from Rooman, Gorakhpur.',
  },
};

export const viewport = { themeColor: '#0b0a08' };

export default async function RootLayout({ children }) {
  const site = await getSite();
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&family=Jost:wght@300;400;500;600&display=swap" rel="stylesheet" />
      </head>
      <body>
        <StoreProvider site={site}>
          <div id="announcement" className="announcement" aria-label="Store announcement">{site.announcement || ''}</div>
          <Header />
          <main id="app" tabIndex={-1}>{children}</main>
          <Footer site={site} />
        </StoreProvider>
      </body>
    </html>
  );
}
