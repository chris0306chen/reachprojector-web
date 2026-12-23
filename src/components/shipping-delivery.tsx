'use client';

import { useState, useEffect, useRef } from 'react';
import { useLocale } from 'next-intl';
import { getShippingVisualCopy } from '@/lib/shipping-visual-copy';

const shippingImages = [
  '/images/shipping/container-loading.jpg',
  '/images/shipping/warehouse-packing.jpg',
];

export default function ShippingDelivery() {
  const copy = getShippingVisualCopy(useLocale());
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="py-16 md:py-20 bg-gray-900"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div
          className={`text-center mb-12 transition-all duration-700 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
        >
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-2">
            {copy.title}
          </h2>
          <p className="max-w-2xl mx-auto text-gray-300">
            {copy.description}
          </p>
        </div>

        <div
          className={`grid gap-6 sm:grid-cols-2 transition-all duration-700 delay-300 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
        >
          {shippingImages.map((image, index) => (
            <div
              key={image}
              className="bg-gray-800 rounded-2xl border border-gray-700/50 overflow-hidden hover:border-gray-600 transition-all duration-300 group"
            >
              {/* Image Area */}
              <div className="relative aspect-[4/3] bg-gradient-to-br from-gray-800 to-gray-900 overflow-hidden">
                <img
                  src={image}
                  alt={copy.cards[index].title}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>

              {/* Content */}
              <div className="p-5">
                <h3 className="text-lg font-semibold text-white mb-1">
                  {copy.cards[index].title}
                </h3>
                <p className="text-sm text-gray-400">{copy.cards[index].subtitle}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Footer note */}
        <p className="text-center text-sm text-gray-500 mt-8">
          {copy.footer}
        </p>
      </div>
    </section>
  );
}
