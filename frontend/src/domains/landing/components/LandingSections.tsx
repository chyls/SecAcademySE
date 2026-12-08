import { useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getLeaderboardApi } from '@/infrastructure/api/statsApi';
import type { LeaderboardItem } from '@/shared/types/dashboard';

gsap.registerPlugin(ScrollTrigger);

const roadmap = [
  { title: 'SQL Injection', desc: 'Understand injection primitives and database query risks.', status: 'Mastered' },
  { title: 'Cross-Site Scripting (XSS)', desc: 'Identify reflected and stored vectors in dynamic content.', status: 'In Progress' },
  { title: 'Buffer Overflow', desc: 'Explore memory boundaries and low-level exploitation.', status: 'Locked' },
] as const;

export function LandingSections() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardItem[]>([]);
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    void getLeaderboardApi()
      .then((response) => setLeaderboard(response.items.slice(0, 4)))
      .catch(() => setLeaderboard([]));
  }, []);

  useGSAP(
    () => {
      if (!sectionRef.current) return;

      const cards = sectionRef.current.querySelectorAll('.gsap-card');
      gsap.from(cards, {
        y: 40,
        opacity: 0,
        duration: 0.7,
        stagger: 0.1,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
          toggleActions: 'play none none none',
        },
      });
    },
    { scope: sectionRef }
  );

  return (
    <div ref={sectionRef}>
      <section id='academy' className='mx-auto max-w-[1280px] px-6 py-14'>
        <Card className='gsap-card bg-surface'>
          <CardHeader>
            <CardTitle className='font-heading text-3xl'>Fix Vulnerabilities in Real-Time</CardTitle>
          </CardHeader>
          <CardContent className='grid gap-6 md:grid-cols-2'>
            <pre className='rounded-xl border border-accent-orange/30 bg-black/70 p-4 font-mono text-xs leading-6 text-accent-orange'>
{`const query = "SELECT * FROM users WHERE username='" + userInput + "'";

db.execute(query); // Vulnerable to SQL injection`}
            </pre>
            <pre className='rounded-xl border border-accent-lime/30 bg-black/70 p-4 font-mono text-xs leading-6 text-accent-lime'>
{`const query = "SELECT * FROM users WHERE username = ?";

db.execute(query, [userInput]); // Parameterized & safe`}
            </pre>
            <div className='md:col-span-2 flex justify-center'>
              <Button variant='secondary' className='font-heading uppercase tracking-wide'>
                EXPLORE CODE EDITOR MODULES
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>

      <section id='terminal' className='mx-auto max-w-[1280px] px-6 py-8'>
        <div className='mb-6'>
          <h2 className='font-heading text-3xl font-bold text-text'>The Operative Roadmap</h2>
          <p className='mt-2 text-muted'>Progress through increasingly complex security domains to unlock your rank.</p>
        </div>
        <div className='grid gap-4 md:grid-cols-3'>
          {roadmap.map((item) => (
            <Card key={item.title} className='gsap-card bg-surface/90'>
              <CardHeader className='pb-2'>
                <Badge variant={item.status === 'Mastered' ? 'lime' : item.status === 'In Progress' ? 'default' : 'muted'}>
                  {item.status}
                </Badge>
                <CardTitle className='font-heading text-xl'>{item.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className='text-sm text-muted'>{item.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section id='ranking' className='bg-black/80 py-14'>
        <div className='mx-auto max-w-[1280px] px-6'>
          <div className='mb-5 flex items-end justify-between'>
            <div>
              <h2 className='font-heading text-2xl font-bold'>Top Operatives</h2>
              <p className='text-sm text-muted'>Global leaderboard for the current season.</p>
            </div>
          </div>

          <div className='grid gap-3 md:grid-cols-2 lg:grid-cols-4'>
            {leaderboard.length === 0 ? (
              <p className='col-span-full text-sm text-muted'>No ranking data available yet.</p>
            ) : (
              leaderboard.map((entry) => (
                <Card key={entry.userId} className='gsap-card bg-surface'>
                  <CardContent className='flex items-center gap-3 p-4'>
                    <span className='inline-flex h-8 w-8 items-center justify-center rounded-full bg-accent-lime/20 font-heading text-sm text-accent-lime'>
                      #{entry.rank}
                    </span>
                    <div>
                      <p className='font-semibold text-text'>{entry.name}</p>
                      <p className='font-heading text-xs text-accent-cyan'>{entry.xp.toLocaleString('en-US')} XP</p>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
