import CollectionView from '@/components/CollectionView';

export const metadata = { title: 'Shop All', description: 'Browse Rooman Perfumes and attars.' };

export default async function ShopPage({ searchParams }) {
  return <CollectionView searchParams={await searchParams} />;
}
