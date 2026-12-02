import { permanentRedirect } from 'next/navigation'

export default async function LegacyOemProjectionModulesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  permanentRedirect(`/${locale}/oem-modules`)
}

