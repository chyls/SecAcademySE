import { requestJson } from '@/infrastructure/api/httpClient';
import type { MySubscriptionResponse } from '@/shared/types/subscription';

export async function getMySubscriptionApi(token: string): Promise<MySubscriptionResponse> {
  return requestJson<MySubscriptionResponse>('/api/payment/my-subscription', { token });
}
