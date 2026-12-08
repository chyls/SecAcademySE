export type SubscriptionPlan = 'free' | 'starter' | 'pro';
export type SubscriptionStatus = 'active' | 'pending' | 'cancelled' | 'expired';

export interface CurrentPlan {
  plan: SubscriptionPlan;
  status: SubscriptionStatus;
  orderId: string;
  grossAmount: number;
}

export interface SubscriptionHistoryItem {
  orderId: string;
  plan: SubscriptionPlan;
  status: SubscriptionStatus;
  grossAmount: number;
  transactionStatus?: string | null;
  createdAt: string;
}

export interface MySubscriptionResponse {
  currentPlan: CurrentPlan | null;
  history: SubscriptionHistoryItem[];
}
