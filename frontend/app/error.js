'use client';

import { EmptyState } from '@/components/ui';

export default function Error({ error }) {
  return (
    <section className="section"><div className="container">
      <EmptyState title="This page could not be loaded." description={error?.message || 'Please try again in a moment.'} link="/" label="BACK TO ROOMAN" />
    </div></section>
  );
}
