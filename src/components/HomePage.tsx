'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';

const heroSlides = [
  {
    eyebrow: 'Fresh from trusted local stores',
    title: 'A little more green in every day.',
    description: 'Bring crisp vegetables and everyday favourites home with ease.',
    image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=1400&q=85',
    alt: 'A fresh assortment of leafy vegetables',
    href: '/shop',
    action: 'Shop Now',
  },
  {
    eyebrow: 'Bright, ripe and in season',
    title: 'Good days begin with good fruit.',
    description: 'Find seasonal fruit for breakfast, lunchboxes and sharing.',
    image: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=1400&q=85',
    alt: 'Colourful fresh seasonal fruit',
    href: '/shop?category=fruits',
    action: 'Shop Now',
  },
  {
    eyebrow: 'Make the most of the weekend',
    title: 'A market trip, made simple.',
    description: 'Explore this week’s special offers from GreenBasket stores.',
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1400&q=85',
    alt: 'Fresh produce at a local market',
    href: '#offers',
    action: 'Shop Now',
  },
];

function HeroSlider() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const slide = heroSlides[active];
  const move = (step: number) => setActive((current) => (current + step + heroSlides.length) % heroSlides.length);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => move(1), 6000);
    return () => window.clearInterval(timer);
  }, [paused]);

  return (
    <section
      aria-label="GreenBasket highlights"
      className="relative isolate overflow-hidden rounded-xl bg-forest-green text-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false); }}
    >
      <div className="grid min-h-[500px] md:min-h-[540px] md:grid-cols-2">
        <div className="relative z-10 flex flex-col items-start justify-center p-6 sm:p-10 md:p-12 lg:p-16">
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              className="max-w-xl"
            >
              <span className="inline-flex rounded-full bg-vivid-lime px-4 py-2 text-label-md text-on-vivid-lime">{slide.eyebrow}</span>
              <h1 className="mt-6 font-headline text-display-lg text-balance max-md:text-display-lg-mobile">{slide.title}</h1>
              <p className="mt-5 max-w-md text-body-lg text-dark-on-surface-variant">{slide.description}</p>
              <Link href={slide.href} className="mt-8 inline-flex items-center gap-2 rounded-full bg-vivid-lime px-6 py-4 text-label-lg text-on-vivid-lime transition-transform duration-200 hover:-translate-y-0.5 hover:brightness-95">
                {slide.action}<span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span>
              </Link>
            </motion.div>
          </AnimatePresence>

          <div className="mt-10 flex items-center gap-4">
            <div className="flex gap-2" aria-label="Choose a slide">
              {heroSlides.map((item, index) => (
                <button key={item.eyebrow} type="button" onClick={() => setActive(index)} aria-label={`Show slide ${index + 1}`} aria-current={active === index ? 'true' : undefined} className={`h-2.5 rounded-full transition-all ${active === index ? 'w-8 bg-vivid-lime' : 'w-2.5 bg-white/45 hover:bg-white/75'}`} />
              ))}
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => move(-1)} aria-label="Previous slide" className="grid size-10 place-items-center rounded-full border border-white/35 transition-colors hover:bg-white/10"><span className="material-symbols-outlined" aria-hidden="true">arrow_back</span></button>
              <button type="button" onClick={() => move(1)} aria-label="Next slide" className="grid size-10 place-items-center rounded-full border border-white/35 transition-colors hover:bg-white/10"><span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span></button>
            </div>
          </div>
        </div>

        <div className="relative min-h-64 md:min-h-full">
          <AnimatePresence mode="wait">
            <motion.img
              key={slide.image}
              src={slide.image}
              alt={slide.alt}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45 }}
              className="absolute inset-0 h-full w-full object-cover"
            />
          </AnimatePresence>
          <div className="absolute inset-0 bg-gradient-to-r from-forest-green via-forest-green/15 to-transparent md:bg-gradient-to-l md:from-transparent md:via-transparent md:to-forest-green/10" />
          <div className="absolute bottom-5 left-5 inline-flex items-center gap-3 rounded-xl border border-white/25 bg-white/15 px-4 py-3 text-white shadow-lg backdrop-blur-md md:bottom-8 md:left-8">
            <span className="grid size-10 place-items-center rounded-full bg-vivid-lime text-on-vivid-lime"><span className="material-symbols-outlined" aria-hidden="true">local_shipping</span></span>
            <span><span className="block text-label-lg">Fast home delivery</span><span className="block text-label-md text-white/75">From your local stores</span></span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  return <main className="mx-auto max-w-[1280px] space-y-16 px-4 py-6 md:space-y-24 md:px-8 md:py-10"><HeroSlider /></main>;
}
