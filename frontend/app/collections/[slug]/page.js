import CollectionView from '@/components/CollectionView';
import { getSite } from '@/lib/server-api';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const cat = (await getSite()).categories?.find(c => c.slug === slug);
  return { title: cat?.name || 'Collection', description: cat?.description || undefined };
}

export default async function CollectionPage({ params, searchParams }) {
  const { slug } = await params;
  return <CollectionView slug={slug} searchParams={await searchParams} />;
}
