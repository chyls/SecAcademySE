import { useState } from 'react';
import { AuthModal } from '@/domains/landing/components/AuthModal';
import { LandingCtaFooter } from '@/domains/landing/components/LandingCtaFooter';
import { LandingHero } from '@/domains/landing/components/LandingHero';
import { LandingPricingSection } from '@/domains/landing/components/LandingPricingSection';
import { LandingSections } from '@/domains/landing/components/LandingSections';
import { LandingTopNav } from '@/domains/landing/components/LandingTopNav';

export function LandingPage() {
  const [authOpen, setAuthOpen] = useState(false);

  return (
    <main className='min-h-screen bg-[linear-gradient(90deg,#0a0e14_0%,#0a0e14_100%)]'>
      <div className='pointer-events-none fixed inset-0 -z-10'>
        <div className='absolute -top-52 -left-36 h-[40rem] w-[40rem] rounded-full bg-accent-cyan/5 blur-[90px]' />
        <div className='absolute -right-36 bottom-[-12rem] h-[32rem] w-[32rem] rounded-full bg-accent-lime/5 blur-[90px]' />
      </div>

      <LandingTopNav onOpenAuth={() => setAuthOpen(true)} />
      <LandingHero />
      <LandingSections />
      <LandingPricingSection onOpenAuth={() => setAuthOpen(true)} />
      <LandingCtaFooter />

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </main>
  );
}
