import { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getMySubscriptionApi } from '@/infrastructure/api/subscriptionApi';
import { useAuth } from '@/hooks/useAuth';
import type { MySubscriptionResponse, SubscriptionPlan, SubscriptionStatus } from '@/shared/types/subscription';

function planLabel(plan: SubscriptionPlan): string {
  switch (plan) {
    case 'free':
      return 'Free';
    case 'starter':
      return 'Starter';
    case 'pro':
      return 'Pro';
    default:
      return 'Unknown';
  }
}

function statusBadgeVariant(status: SubscriptionStatus): 'default' | 'lime' | 'orange' | 'muted' {
  switch (status) {
    case 'active':
      return 'lime';
    case 'pending':
      return 'default';
    case 'cancelled':
      return 'orange';
    case 'expired':
      return 'muted';
    default:
      return 'muted';
  }
}

export function ProfileSubscription() {
  const { token } = useAuth();
  const [data, setData] = useState<MySubscriptionResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) return;

    let cancelled = false;

    getMySubscriptionApi(token)
      .then((response) => {
        if (!cancelled) {
          setData(response);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load subscription');
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  if (loading) {
    return (
      <Card className='border-white/10 bg-surface'>
        <CardContent className='p-5'>
          <p className='text-sm text-muted'>Loading subscription...</p>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className='border-accent-orange/40 bg-accent-orange/10'>
        <CardContent className='p-5'>
          <p className='text-sm text-accent-orange'>{error}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className='border-white/10 bg-surface'>
      <CardHeader>
        <CardTitle className='font-heading text-xl'>Subscription</CardTitle>
      </CardHeader>
      <CardContent className='space-y-5'>
        {data?.currentPlan ? (
          <div className='flex items-center gap-3'>
            <div className='inline-flex h-10 w-10 items-center justify-center rounded-full bg-accent-lime/20 font-heading text-sm text-accent-lime'>
              {planLabel(data.currentPlan.plan).charAt(0)}
            </div>
            <div>
              <p className='font-semibold text-text'>{planLabel(data.currentPlan.plan)} Plan</p>
              <Badge variant={statusBadgeVariant(data.currentPlan.status)}>{data.currentPlan.status}</Badge>
            </div>
          </div>
        ) : (
          <p className='text-sm text-muted'>No active subscription. You are on the Free plan.</p>
        )}

        <div>
          <h3 className='mb-2 text-sm font-semibold text-text'>Payment History</h3>
          {data?.history && data.history.length > 0 ? (
            <div className='space-y-2'>
              {data.history.map((item) => (
                <div
                  key={item.orderId}
                  className='flex items-center justify-between rounded-lg border border-white/10 bg-[#101924] p-3'
                >
                  <div>
                    <p className='text-sm font-semibold text-text'>{planLabel(item.plan)}</p>
                    <p className='text-xs text-muted'>{item.orderId}</p>
                  </div>
                  <div className='text-right'>
                    <p className='text-sm font-semibold text-text'>
                      Rp {item.grossAmount.toLocaleString('id-ID')}
                    </p>
                    <Badge variant={statusBadgeVariant(item.status)}>{item.status}</Badge>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className='text-sm text-muted'>No payment history yet.</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
