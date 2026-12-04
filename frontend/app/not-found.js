import { EmptyState } from '@/components/ui';

export const metadata = { title: 'Page Not Found' };

export default function NotFound() {
  return (
    <section className="section"><div className="container">
      <EmptyState title="That page is not here." description="The page may have moved. Continue exploring Rooman’s fragrance collections." link="/shop" label="GO TO SHOP" />
    </div></section>
  );
}
