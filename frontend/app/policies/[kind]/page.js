import { notFound } from 'next/navigation';
import { PageTitle } from '@/components/ui';
import { getSite } from '@/lib/server-api';

const NAMES = { shipping: 'Shipping Policy', returns: 'Returns & Refunds', privacy: 'Privacy Policy', terms: 'Terms & Conditions' };

export async function generateMetadata({ params }) {
  const { kind } = await params;
  return { title: NAMES[kind] || 'Store Policies' };
}

export default async function PolicyPage({ params }) {
  const { kind } = await params;
  if (!NAMES[kind]) notFound();
  const text = (await getSite()).store?.[`policy_${kind}`] || '';
  const lines = text.split('\n');
  return (
    <div className="page-shell">
      <PageTitle title={NAMES[kind]} description="Store information published by Rooman Perfumes." crumb="Policies" />
      <section className="section-tight"><div className="container"><article className="legal-copy">
        {text
          ? lines.map((line, i) => line ? (i === 0 ? <h2 key={i}>{line}</h2> : <p key={i}>{line}</p>) : null)
          : <div className="legal-note">This policy has not been published yet. Rooman needs to provide the applicable terms before accepting customer orders. For now, checkout remains unavailable until the store’s delivery and payment details are configured.</div>}
      </article></div></section>
    </div>
  );
}
