import { API_ENDPOINTS } from '@/api/endpoints';
import { mockPayloads } from './data';

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function getMockResponse(
  method: 'GET' | 'POST',
  path: string,
  payload?: unknown
): Promise<unknown> {
  await delay(180);

  if (method === 'POST' && path === API_ENDPOINTS.AUTH_LOGIN) {
    const body = (payload ?? {}) as { username?: string; email?: string; password?: string };
    const identity = (body.username ?? body.email ?? '').trim();
    if (!identity || !body.password || body.password.length < 4) {
      throw new Error('Invalid credentials.');
    }
    return {
      access: `mock-access-${Date.now()}`,
      refresh: `mock-refresh-${Date.now()}`,
      user: {
        id: 'owner-01',
        name: 'Owner',
        username: identity,
        role: 'Owner / Admin',
      },
    };
  }

  if (method === 'POST' && path === API_ENDPOINTS.AUTH_REFRESH) {
    return { access: `mock-refreshed-${Date.now()}`, refresh: `mock-refresh-${Date.now()}` };
  }

  if (method === 'POST' && path === API_ENDPOINTS.AUTH_LOGOUT) {
    return { success: true };
  }

  if (method === 'POST' && path === API_ENDPOINTS.TRANSACTION_SALE_ORDERS_UPDATE_STATUS) {
    const body = (payload ?? {}) as { order_ids?: number[] };
    return (body.order_ids ?? []).map((id) => ({ id, status: 'Shipped' }));
  }

  if (method === 'POST' && path === API_ENDPOINTS.TRANSACTION_SALE_RETURN_APPROVE) {
    const body = (payload ?? {}) as { request_id?: number };
    return {
      message: 'Sale return approved successfully',
      data: { id: body.request_id ?? 8, status: 'approved', refunded: true },
    };
  }

  if (method === 'POST' && path === API_ENDPOINTS.TRANSACTION_SALE_RETURN_REJECT) {
    return { message: 'Sale return request rejected' };
  }

  if (path.startsWith(`${API_ENDPOINTS.REPORT_SALE_BY_CUSTOMER}/`)) {
    const customerId = Number(path.split('/').pop() ?? 12);
    return {
      customer_id: customerId,
      customer_name: 'Rahul Menon',
      sales: [{ id: 104, invoice: 104, date: '2026-11-20', amount: 700.0, status: 'Completed' }],
    };
  }

  return mockPayloads[path] ?? [];
}
