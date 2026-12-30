import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { defaultLocale, locales, rtlLocales } from '@/i18n/config';
import './[locale]/globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://www.reachprojector.com'),
  title: 'REACH Projector',
  description: 'Professional projector and electronics supplier',
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const requested = (await headers()).get('x-next-intl-locale');
  const locale = locales.find(value => value === requested) ?? defaultLocale;
  const lang = requested === 'zh-CN' ? 'zh-CN' : locale;
  return (
    <html lang={lang} dir={rtlLocales.includes(locale) ? 'rtl' : 'ltr'}>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
