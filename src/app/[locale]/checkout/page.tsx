import { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { CheckoutPage } from './checkout-client';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'checkout' });
  return { title: `${t('title')} | REACH PROJECTOR`, description: t('subtitle'), robots: { index: false } };
}

export default async function Checkout({ params, searchParams }: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ productId?: string | string[] }>;
}) {
  const { productId } = await searchParams;
  if (typeof productId !== 'string' || !productId.trim()) {
    return redirect(`/${(await params).locale}/products`);
  }
  return <CheckoutPage />;
}
