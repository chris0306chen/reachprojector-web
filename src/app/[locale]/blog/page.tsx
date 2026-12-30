import { redirect } from 'next/navigation';

/**
 * Keep the public /blog entry point stable while the site's editorial content
 * remains organized under Buying Guides. This avoids a dead link without
 * inventing a second content system.
 */
export default async function BlogPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  redirect(`/${locale}/guides`);
}
