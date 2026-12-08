import { requestJson } from '@/infrastructure/api/httpClient';

export interface CreateTransactionResponse {
  token: string;
  redirectUrl?: string;
}

export async function createTransactionApi(
  token: string,
  planId: string,
  amount: number
): Promise<CreateTransactionResponse> {
  return requestJson<CreateTransactionResponse>('/api/payment/create-transaction', {
    method: 'POST',
    token,
    body: { planId, amount },
  });
}
