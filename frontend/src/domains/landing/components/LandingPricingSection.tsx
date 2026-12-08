import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/useAuth';
import { createTransactionApi } from '@/infrastructure/api/paymentApi';
import { getMySubscriptionApi } from '@/infrastructure/api/subscriptionApi';
import type { CurrentPlan } from '@/shared/types/subscription';

interface PricingPlan {
  id: string;
  name: string;
  price: string;
  priceIdr: number;
  description: string;
  features: readonly string[];
  highlighted?: boolean;
}

const plans: PricingPlan[] = [
  {
    id: 'free',
    name: 'Free',
    price: 'Rp 0',
    priceIdr: 0,
    description: 'Get started with core security fundamentals.',
    features: ['Access to Introduction module', 'Basic code runner', 'Limited AI fixer usage'],
  },
  {
    id: 'starter',
    name: 'Starter',
    price: 'Rp 25.000',
    priceIdr: 25000,
    description: 'Unlock guided labs and advanced modules.',
    features: ['All Free features', 'SQL Injection & XSS modules', 'Practice mode with validation', 'Leaderboard rankings'],
    highlighted: true,
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 'Rp 100.000',
    priceIdr: 100000,
    description: 'Full red-team/blue-team platform access.',
    features: ['All Starter features', 'Buffer Overflow & Final Mission', 'Unlimited AI assistant', 'Priority support'],
  },
] as const;

function loadSnapScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined') {
      reject(new Error('Window not available'));
      return;
    }

    const existing = document.getElementById('midtrans-snap-script') as HTMLScriptElement | null;
    if (existing && window.snap) {
      resolve();
      return;
    }

    const script = document.createElement('script');
    script.id = 'midtrans-snap-script';
    script.src = import.meta.env.VITE_MIDTRANS_SNAP_URL ?? 'https://app.sandbox.midtrans.com/snap/snap.js';
    script.setAttribute('data-client-key', import.meta.env.VITE_MIDTRANS_CLIENT_KEY ?? '');
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Midtrans Snap'));
    document.body.appendChild(script);
  });
}

export function LandingPricingSection({ onOpenAuth }: { onOpenAuth: () => void }) {
  const { token } = useAuth();
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [currentPlan, setCurrentPlan] = useState<CurrentPlan | null>(null);

  useEffect(() => {
    if (!token) return;

    let cancelled = false;
    getMySubscriptionApi(token)
      .then((data) => {
        if (!cancelled) setCurrentPlan(data.currentPlan);
      })
      .catch(() => {
        if (!cancelled) setCurrentPlan(null);
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  async function handleSubscribe(plan: PricingPlan): Promise<void> {
    if (!token) {
      onOpenAuth();
      return;
    }

    if (plan.priceIdr === 0) {
      return;
    }

    setLoadingPlan(plan.id);
    setError('');

    try {
      const response = await createTransactionApi(token, plan.id, plan.priceIdr);
      await loadSnapScript();

      window.snap.pay(response.token, {
        onSuccess: () => {
          setError('');
        },
        onPending: () => {
          setError('Payment is pending. Please complete the payment.');
        },
        onError: () => {
          setError('Payment failed. Please try again.');
        },
        onClose: () => {
          setLoadingPlan(null);
        },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create transaction');
      setLoadingPlan(null);
    }
  }

  const isPlanActive = (planId: string): boolean =>
    currentPlan?.status === 'active' && currentPlan.plan === planId;

  return (
    <section id='pricing' className='mx-auto max-w-[1280px] px-6 py-14'>
      <div className='mb-8 text-center'>
        <h2 className='font-heading text-3xl font-bold text-text'>Choose Your Plan</h2>
        <p className='mt-2 text-muted'>Unlock full potential with the right subscription tier.</p>
      </div>
      <div className='grid gap-6 md:grid-cols-3 items-stretch'>
        {plans.map((plan) => {
          const active = isPlanActive(plan.id);

          return (
            <Card
              key={plan.id}
              className={`relative flex h-full flex-col border-white/10 ${plan.highlighted ? 'bg-[#15202f] ring-1 ring-accent-lime/40' : 'bg-surface'}`}
            >
              {plan.highlighted ? (
                <Badge variant='lime' className='absolute -top-3 left-1/2 -translate-x-1/2'>
                  Most Popular
                </Badge>
              ) : null}
              <CardHeader>
                <CardTitle className='font-heading text-2xl'>{plan.name}</CardTitle>
                <div className='font-heading text-3xl font-bold text-text'>
                  {plan.price}
                  <span className='text-sm font-normal text-muted'>/mo</span>
                </div>
                <p className='text-sm text-muted'>{plan.description}</p>
              </CardHeader>
              <CardContent className='flex flex-1 flex-col gap-4'>
                <ul className='flex-1 space-y-2'>
                  {plan.features.map((feature) => (
                    <li key={feature} className='flex items-center gap-2 text-sm text-muted'>
                      <span className='inline-block h-1.5 w-1.5 rounded-full bg-accent-lime' />
                      {feature}
                    </li>
                  ))}
                </ul>
                {active ? (
                  <Badge variant='lime' className='w-full justify-center py-2'>Current Plan</Badge>
                ) : (
                  <Button
                    className='w-full'
                    variant={plan.highlighted ? 'default' : 'outline'}
                    disabled={loadingPlan === plan.id || (currentPlan?.status === 'active' && plan.id !== 'free')}
                    onClick={() => void handleSubscribe(plan)}
                  >
                    {loadingPlan === plan.id ? 'Loading...' : plan.priceIdr === 0 ? 'Get Started' : 'Subscribe'}
                  </Button>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
      {error ? <p className='mt-4 text-center text-sm text-accent-orange'>{error}</p> : null}
    </section>
  );
}
