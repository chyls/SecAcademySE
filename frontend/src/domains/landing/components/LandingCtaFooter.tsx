import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Button } from '@/components/ui/button';

gsap.registerPlugin(ScrollTrigger);

export function LandingCtaFooter() {
  const navigate = useNavigate();
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!sectionRef.current) return;
      const elements = sectionRef.current.querySelectorAll('.cta-animate');
      gsap.from(elements, {
        y: 30,
        opacity: 0,
        duration: 0.8,
        stagger: 0.12,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 85%',
          toggleActions: 'play none none none',
        },
      });
    },
    { scope: sectionRef }
  );

  return (
    <>
      <section ref={sectionRef} className='relative overflow-hidden border-y border-white/10 bg-gradient-to-b from-[#0a0e14] to-[#0f141a] py-24'>
        <div className='mx-auto flex max-w-[1280px] flex-col items-center px-6 text-center'>
          <h2 className='cta-animate font-heading text-5xl font-extrabold tracking-tight text-text md:text-7xl'>
            READY TO DEPLOY?
          </h2>
          <p className='cta-animate mt-4 max-w-2xl text-muted'>
            Join thousands of operatives securing the web. Your terminal is waiting.
          </p>
          <Button
            size='lg'
            className='cta-animate mt-10 font-heading text-sm tracking-[0.08em] uppercase'
            onClick={() => navigate('/dashboard')}
          >
            CREATE FREE ACCOUNT
          </Button>
          <p className='cta-animate mt-4 font-mono text-[11px] uppercase tracking-widest text-muted2'>
            NO CREDIT CARD REQUIRED. INSTANT ACCESS.
          </p>
        </div>
      </section>

      <footer className='mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-6 py-8 text-xs text-muted2'>
        <span className='font-heading text-accent-lime'>SecAcademy</span>
        <div className='flex gap-5 uppercase tracking-wider'>
          <span>Security Policy</span>
          <span>Terminal Access</span>
          <span>Agent Support</span>
          <span>API</span>
        </div>
        <span>© 2026 Mission Protocol. All rights reserved.</span>
      </footer>
    </>
  );
}
