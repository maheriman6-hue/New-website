import type { Metadata } from 'next';
import { AppShell } from '@/components/AppShell';
import { ViewProducts } from '@/components/ViewProducts';

export const metadata: Metadata = {
  title: 'VIEW PRODUCTS | ZATEEF INTERNATIONAL',
  description: 'Explore Zateef International sportswear, streetwear, production, and packaging.',
};

export default function ViewProductsPage() {
  return (
    <AppShell>
      <ViewProducts />
    </AppShell>
  );
}
