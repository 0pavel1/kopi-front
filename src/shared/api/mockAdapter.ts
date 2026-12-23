import { AxiosError, type AxiosAdapter, type InternalAxiosRequestConfig } from 'axios';
import { env } from '@/shared/config';
import { API_PATHS } from './contract';
import { mockDb } from './mockDb';

function delay(ms = env.MOCK_DELAY_MS): Promise<void> {
  if (ms <= 0) return Promise.resolve();
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function parseBody<T = Record<string, unknown>>(data: unknown): T {
  if (!data) return {} as T;
  if (typeof data === 'string') {
    try {
      return JSON.parse(data) as T;
    } catch {
      return {} as T;
    }
  }
  return data as T;
}

function ok<T>(config: InternalAxiosRequestConfig, data: T, status = 200) {
  return {
    data,
    status,
    statusText: 'OK',
    headers: {},
    config,
  };
}

function fail(config: InternalAxiosRequestConfig, status: number, code: string, message: string): never {
  throw new AxiosError(
    message,
    code,
    config,
    undefined,
    {
      status,
      statusText: message,
      headers: {},
      config,
      data: { code, message },
    }
  );
}

export const mockApiAdapter: AxiosAdapter = async (config) => {
  await delay();
  const method = (config.method || 'get').toUpperCase();
  const rawUrl = (config.url || '').split('?')[0];
  const path = rawUrl.startsWith('/') ? rawUrl : `/${rawUrl}`;
  const params = (config.params || {}) as Record<string, string | number | undefined>;
  const body = parseBody<Record<string, unknown>>(config.data);

  // AUTH
  if (method === 'POST' && path === API_PATHS.AUTH.REGISTER) {
    const name = String(body.name || '').trim() || 'Павел';
    const email = String(body.email || '').trim() || 'pavel@example.com';
    return ok(
      config,
      mockDb.authSession({ name, email, tgLinked: false, tgHandle: null }),
      201
    );
  }
  if (method === 'POST' && path === API_PATHS.AUTH.LOGIN) {
    const email = String(body.email || '').trim() || 'pavel@example.com';
    return ok(config, mockDb.authSession({ email }));
  }
  if (method === 'POST' && path === API_PATHS.AUTH.TELEGRAM) {
    const code = typeof body.code === 'string' ? body.code.trim() : '';
    if ('code' in body && code.length < 4) {
      fail(config, 400, 'VALIDATION_ERROR', 'Некорректный код входа');
    }
    return ok(
      config,
      mockDb.authSession({
        name: String(body.first_name || 'Павел'),
        email: 'Telegram ID · @pavel_user',
        tgLinked: true,
        tgHandle: body.username ? `@${String(body.username)}` : '@pavel_user',
      })
    );
  }
  if (method === 'POST' && path === API_PATHS.AUTH.DEMO) {
    return ok(
      config,
      mockDb.authSession({
        name: 'Павел',
        email: 'demo@kopi.app',
        tgLinked: true,
        tgHandle: '@pavel_demo',
      })
    );
  }
  if (method === 'POST' && path === API_PATHS.AUTH.LOGOUT) {
    return ok(config, null, 204);
  }

  // PROFILE
  if (method === 'GET' && path === API_PATHS.PROFILE.ME) {
    return ok(config, mockDb.getProfile());
  }
  if (method === 'PATCH' && path === API_PATHS.PROFILE.ME) {
    return ok(config, mockDb.updateProfile(body));
  }
  if (method === 'POST' && path === API_PATHS.PROFILE.PASSWORD) {
    const cur = String(body.currentPassword || '');
    const next = String(body.newPassword || '');
    if (!cur || next.length < 6) {
      fail(config, 400, 'VALIDATION_ERROR', 'Новый пароль должен быть не короче 6 символов');
    }
    return ok(config, null, 204);
  }
  if (method === 'POST' && path === API_PATHS.PROFILE.TG_LINK) {
    const user = mockDb.linkTelegram('@pavel_user');
    return ok(config, {
      botUrl: 'https://t.me/kopi_notify_bot?start=demo_token',
      expiresAt: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
      token: 'demo_token',
      user,
    });
  }
  if (method === 'PATCH' && path === API_PATHS.PROFILE.TG_NOTIFY) {
    return ok(config, mockDb.setTelegramNotify(Boolean(body.enabled)));
  }
  if (method === 'POST' && path === API_PATHS.PROFILE.TG_TEST) {
    return ok(config, { sent: true, sentAt: new Date().toISOString() });
  }

  // SUBSCRIPTIONS
  if (method === 'GET' && path === API_PATHS.SUBSCRIPTIONS.LIST) {
    return ok(
      config,
      mockDb.getSubscriptions(params.status ? String(params.status) : undefined)
    );
  }
  if (method === 'POST' && path === API_PATHS.SUBSCRIPTIONS.CREATE) {
    const created = mockDb.createSubscription(body as never);
    return ok(config, created, 201);
  }

  const subMatch = path.match(/^\/subscriptions\/([^/]+)(?:\/(archive|restore))?$/);
  if (subMatch) {
    const [, id, action] = subMatch;
    if (method === 'PATCH' && !action) {
      const updated = mockDb.updateSubscription(id, body as never);
      if (!updated) fail(config, 404, 'NOT_FOUND', 'Подписка не найдена');
      return ok(config, updated);
    }
    if (method === 'POST' && action === 'archive') {
      const updated = mockDb.setSubscriptionStatus(id, 'cancelled');
      if (!updated) fail(config, 404, 'NOT_FOUND', 'Подписка не найдена');
      return ok(config, updated);
    }
    if (method === 'POST' && action === 'restore') {
      const updated = mockDb.setSubscriptionStatus(id, 'active');
      if (!updated) fail(config, 404, 'NOT_FOUND', 'Подписка не найдена');
      return ok(config, updated);
    }
    if (method === 'DELETE' && !action) {
      const removed = mockDb.deleteSubscription(id);
      if (!removed) fail(config, 404, 'NOT_FOUND', 'Подписка не найдена');
      return ok(config, null, 204);
    }
  }

  const participantMatch = path.match(/^\/subscriptions\/([^/]+)\/participants\/([^/]+)$/);
  if (participantMatch && method === 'PATCH') {
    const [, subId, participantId] = participantMatch;
    const updated = mockDb.toggleParticipant(subId, participantId, Boolean(body.paid));
    if (!updated) fail(config, 404, 'NOT_FOUND', 'Участник или подписка не найдены');
    return ok(config, updated);
  }

  // CALENDAR
  if (method === 'GET' && path === API_PATHS.CALENDAR.MONTH) {
    const year = Number(params.year) || 2026;
    const month = Number(params.month) || 11;
    return ok(config, mockDb.getCalendarMonth(year, month));
  }

  // CARDS
  if (method === 'GET' && path === API_PATHS.CARDS.LIST) {
    return ok(config, mockDb.getCards());
  }
  if (method === 'POST' && path === API_PATHS.CARDS.CREATE) {
    return ok(config, mockDb.createCard(body as never), 201);
  }
  const cardMatch = path.match(/^\/cards\/([^/]+)$/);
  if (cardMatch && method === 'DELETE') {
    const removed = mockDb.deleteCard(cardMatch[1]);
    if (!removed) fail(config, 404, 'NOT_FOUND', 'Карта не найдена');
    return ok(config, null, 204);
  }

  // PROMO HISTORY
  if (method === 'GET' && path === API_PATHS.PROMO_HISTORY.LIST) {
    return ok(
      config,
      mockDb.getPromoHistory(params.serviceName ? String(params.serviceName) : undefined)
    );
  }
  if (method === 'POST' && path === API_PATHS.PROMO_HISTORY.MARK) {
    return ok(
      config,
      mockDb.markPromo(String(body.serviceName || ''), String(body.cardId || '')),
      201
    );
  }
  if (method === 'DELETE' && path === API_PATHS.PROMO_HISTORY.MARK) {
    mockDb.unmarkPromo(String(params.serviceName || ''), String(params.cardId || ''));
    return ok(config, null, 204);
  }

  // CATALOG & CURRENCIES
  if (method === 'GET' && path === API_PATHS.CATALOG.SERVICES) {
    return ok(config, mockDb.getTemplates(params.q ? String(params.q) : undefined));
  }
  if (method === 'POST' && path === API_PATHS.CATALOG.SERVICES) {
    const name = String(body.name || '').trim();
    if (!name) {
      fail(config, 400, 'VALIDATION_ERROR', 'Укажите название шаблона');
    }
    return ok(config, mockDb.createTemplate(body as never), 201);
  }
  const tplMatch = path.match(/^\/catalog\/services\/([^/]+)$/);
  if (tplMatch && method === 'DELETE') {
    const removed = mockDb.deleteTemplate(tplMatch[1]);
    if (!removed) fail(config, 404, 'NOT_FOUND', 'Шаблон не найден');
    return ok(config, null, 204);
  }
  if (method === 'GET' && path === API_PATHS.CURRENCIES.RATES) {
    return ok(config, mockDb.getRates());
  }

  fail(config, 404, 'MOCK_ROUTE_NOT_FOUND', `Неизвестный mock-маршрут: ${method} ${path}`);
};
