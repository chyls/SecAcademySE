import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

gsap.registerPlugin(ScrollTrigger);

const heroImage = 'https://www.figma.com/api/mcp/asset/776a7de4-6997-4789-9227-9102a79116d2';

export function LandingHero() {
  const navigate = useNavigate();
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!sectionRef.current) return;
      const elements = sectionRef.current.querySelectorAll('.hero-animate');
      gsap.from(elements, {
        y: 30,
        opacity: 0,
        duration: 0.8,
        stagger: 0.12,
        ease: 'power2.out',
      });
    },
    { scope: sectionRef }
  );

  return (
    <section ref={sectionRef} id='missions' className='mx-auto grid max-w-[1280px] gap-8 px-6 py-16 lg:grid-cols-[1fr_1.05fr] lg:py-20'>
      <div className='flex flex-col justify-center gap-6'>
        <Badge variant='default' className='hero-animate w-fit'>
          SYSTEM ONLINE
        </Badge>

        <h1 className='hero-animate font-heading text-4xl leading-[1.05] font-bold tracking-tight text-text md:text-6xl'>
          BECOME THE <span className='text-accent-lime'>SENTINEL</span> OF THE DIGITAL FRONTIER
        </h1>

        <p className='hero-animate max-w-xl text-base text-muted md:text-lg'>
          Master cybersecurity through gamified missions, real-world code fixing, and proof of skill progression.
        </p>

        <div className='hero-animate flex flex-wrap gap-3'>
          <Button size='lg' className='font-heading tracking-wide uppercase' onClick={() => navigate('/dashboard')}>
            START YOUR MISSION - FREE
          </Button>
          <Button
            variant='outline'
            size='lg'
            className='font-heading tracking-wide uppercase'
            onClick={() => navigate('/dashboard/courses/introduction')}
          >
            VIEW MODULES
          </Button>
        </div>
      </div>

      <Card className='hero-animate overflow-hidden border-white/15 bg-gradient-to-b from-[#131a24] to-[#0f141a]'>
        <CardContent className='p-0'>
          <img src={heroImage} alt='Cyber dashboard preview' className='h-full w-full object-cover' />
        </CardContent>
      </Card>
    </section>
  );
}
