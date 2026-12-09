'use client';

import Link from 'next/link';
import { Mail, Phone, MapPin } from 'lucide-react';
import { useTranslations, useLocale } from 'next-intl';
import { usePathname } from 'next/navigation';

const brands = ['XGIMI', 'Hisense', 'JMGO', 'Formovie', 'AWOL Vision', 'Elite Screens', 'Screen Innovations'];

export function Footer() {
  const t = useTranslations('Footer');
  const tNav = useTranslations('nav');
  const locale = useLocale();
  const pathname = usePathname();
  const isOemPage = pathname.includes('/oem-modules') || pathname.includes('/oem-projection-modules');

  const footerLinks = {
    products: [
      { href: `/${locale}/products`, label: t('allProducts') },
      { href: `/${locale}/products?category=projection-screens`, label: t('projectionScreens') },
      { href: `/${locale}/products?category=projector-mounts`, label: t('mountsAccessories') },
    ],
    company: isOemPage ? [
      { href: `/${locale}/oem-modules`, label: 'OEM Modules' },
      { href: `/${locale}/oem-modules/embedded-display`, label: 'Embedded Display Modules' },
      { href: `/${locale}/oem-modules/3d-printing`, label: '3D Printing Projection' },
      { href: `/${locale}/oem-modules/industrial-work-guidance`, label: 'Industrial Work Guidance' },
      { href: `/${locale}/oem-modules/interactive-education`, label: 'Interactive Education Equipment' },
      { href: `/${locale}/oem-modules/logo-projection`, label: 'Logo Projection' },
      { href: `/${locale}/oem-modules#technical-rfq`, label: 'Request technical matching' },
    ] : [
      { href: `/${locale}/about`, label: tNav('about') },
      { href: `/${locale}/contact`, label: tNav('contact') },
      { href: `/${locale}/about`, label: t('whyChooseUs') },
      { href: `/${locale}/oem-modules`, label: 'OEM Modules' },
      { href: `/${locale}/professional-projection-mapping`, label: 'Professional AV & Mapping' },
      { href: `/${locale}/contact`, label: t('wholesaleInquiry') },
    ],
    support: isOemPage ? [
      { href: `/${locale}/contact`, label: t('technicalSupport') },
      { href: `/${locale}/contact`, label: tNav('contact') },
      { href: `/${locale}/privacy`, label: 'Privacy' },
      { href: `/${locale}/terms`, label: 'Terms' },
    ] : [
      { href: `/${locale}/guides`, label: tNav('buyingGuides') },
      { href: `/${locale}/order-lookup`, label: 'Track Order' },
      { href: `/${locale}/contact`, label: t('technicalSupport') },
      { href: `/${locale}/warranty`, label: t('warrantyPolicy') },
      { href: `/${locale}/shipping-policy`, label: t('shippingInfo') },
      { href: `/${locale}/returns-refunds`, label: t('returnsRefunds') },
    ],
  };

  const socialLinks = isOemPage ? [
    { href: 'https://www.facebook.com/profile.php?id=61593933420278', label: 'Facebook' },
    { href: 'https://www.instagram.com/reachprojector/', label: 'Instagram' },
    { href: 'https://www.linkedin.com/in/chris-chen-488993186/?locale=en', label: 'LinkedIn' },
  ] : [
    { href: 'https://facebook.com', label: 'Facebook' },
    { href: 'https://instagram.com', label: 'Instagram' },
    { href: 'https://linkedin.com', label: 'LinkedIn' },
  ];

  return (
    <footer className="bg-slate-900 text-slate-300">
      {/* Main Footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className={`grid grid-cols-1 md:grid-cols-2 ${isOemPage ? 'lg:grid-cols-3' : 'lg:grid-cols-5'} gap-8 lg:gap-12`}>
          {/* Brand Column */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <img src="/images/logo.png" alt="RC Logo" className="h-10 w-auto" />
              <div className="flex flex-col leading-tight">
                <span className="text-2xl font-extrabold tracking-wide">
                  <span className="text-orange-500">R</span>
                  <span className="text-white">E</span>
                  <span className="text-white">A</span>
                  <span className="text-orange-500">C</span>
                  <span className="text-white">H</span>
                </span>
                <span className="text-xs text-slate-300 tracking-widest">PROJECTOR</span>
              </div>
            </div>
            <p className="text-sm text-slate-400 mb-6 max-w-sm leading-relaxed">
              {isOemPage ? 'Projection modules, optical engines and driver boards for equipment manufacturers.' : t('description')}
            </p>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-slate-400 mb-3">
                <span className="font-medium text-white">Quanzhou Reach Technology Co., Ltd.</span>
              </div>
              <a href="mailto:sales@reachtronics.com" className="flex items-center gap-2 text-sm text-slate-400 hover:text-orange-400 transition-colors">
                <Mail className="w-4 h-4 shrink-0" />
                sales@reachtronics.com
              </a>
              <a href="tel:+8613655920080" className="flex items-center gap-2 text-sm text-slate-400 hover:text-orange-400 transition-colors">
                <Phone className="w-4 h-4 shrink-0" />
                +86-13655920080
              </a>
              <div className="flex items-start gap-2 text-sm text-slate-400">
                <MapPin className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{t('addressFujian')}</span>
              </div>
            </div>
          </div>

          {/* Products */}
          {!isOemPage && <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">{t('products')}</h3>
            <ul className="space-y-2.5">
              {footerLinks.products.map((link, idx) => (
                <li key={`product-${idx}`}>
                  <Link href={link.href} className="text-sm text-slate-400 hover:text-orange-400 transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>}

          {/* Company */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">{isOemPage ? 'OEM' : t('company')}</h3>
            <ul className="space-y-2.5">
              {footerLinks.company.map((link, idx) => (
                <li key={`company-${idx}`}>
                  <Link href={link.href} className="text-sm text-slate-400 hover:text-orange-400 transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">{isOemPage ? 'Company' : t('support')}</h3>
            <ul className="space-y-2.5">
              {footerLinks.support.map((link, idx) => (
                <li key={`support-${idx}`}>
                  <Link href={link.href} className="text-sm text-slate-400 hover:text-orange-400 transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Brands */}
        {!isOemPage && <div className="mt-12 pt-8 border-t border-slate-800">
          <p className="text-xs text-slate-500 uppercase tracking-wider mb-4">{t('authorizedDealer')}</p>
          <div className="flex flex-wrap gap-6">
            {brands.map((brand) => (
              <span key={brand} className="text-sm font-medium text-slate-500 hover:text-slate-300 transition-colors cursor-default">
                {brand}
              </span>
            ))}
          </div>
        </div>}
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-slate-500">
            &copy; 2026 Quanzhou Reach Technology Co., Ltd. {t('allRightsReserved')}
          </p>
          <div className="flex items-center gap-4">
            <Link href={`/${locale}/privacy`} className="text-xs text-slate-500 hover:text-orange-400 transition-colors">
              Privacy
            </Link>
            <Link href={`/${locale}/terms`} className="text-xs text-slate-500 hover:text-orange-400 transition-colors">
              Terms
            </Link>
            {socialLinks.map((link) => <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer" className="text-xs text-slate-500 hover:text-orange-400 transition-colors">{link.label}</a>)}
          </div>
        </div>
      </div>
    </footer>
  );
}
