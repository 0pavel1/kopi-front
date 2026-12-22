# Контракт бэкенд-API для kopi (`API_CONTRACT.md`)

> Базовый префикс всех маршрутов: **`/api/v1`**
> Типизированный TypeScript-контракт на фронтенде: [`src/shared/api/contract.ts`](./src/shared/api/contract.ts)

## Общие соглашения

- **Аутентификация:** `Authorization: Bearer <accessToken>`. При `401 Unauthorized` клиент вызывает `POST /auth/refresh` и повторяет исходный запрос; при повторном `401` сессия сбрасывается.
- **Формат дат:** `YYYY-MM-DD` (ISO date без часового пояса для `nextDate`) и ISO-8601 UTC (`2026-11-12T12:00:00Z`) для меток времени.
- **Валюты:** ISO 4217 + `USDT` (`RUB | USD | EUR | TRY | KZT | BYN | GBP | CNY | GEL | AMD | AED | USDT`).
- **Единый формат ошибки (`4xx` / `5xx`):**

```json
{
  "code": "VALIDATION_ERROR",
  "message": "Некорректные данные",
  "details": {
    "password": ["Минимум 6 символов"]
  }
}
```

---

## 1. Авторизация и сессия (`/auth`)

| Метод и путь | Авторизация | Назначение | Тело запроса / Query | Ответ (`2xx`) |
| :--- | :--- | :--- | :--- | :--- |
| `POST /auth/register` | Публичный | Регистрация по email | `{ name: string, email: string, password: string }` | `201 AuthSessionDto` |
| `POST /auth/login` | Публичный | Вход по email и паролю | `{ email: string, password: string }` | `200 AuthSessionDto` |
| `POST /auth/telegram` | Публичный | Вход через Telegram Login Widget | `{ id, first_name, username?, auth_date, hash }` | `200 AuthSessionDto` |
| `POST /auth/demo` | Публичный | Создание/вход в демо-кабинет с сидами | — | `200 AuthSessionDto` |
| `POST /auth/refresh` | Refresh token | Обновление access/refresh токенов | `{ refreshToken: string }` | `200 AuthTokensDto` |
| `POST /auth/logout` | Bearer | Инвалидация текущей сессии | `{ refreshToken?: string }` | `204 No Content` |

---

## 2. Профиль и уведомления (`/profile`)

| Метод и путь | Назначение | Тело запроса | Ответ (`2xx`) |
| :--- | :--- | :--- | :--- |
| `GET /profile` | Текущий профиль и настройки уведомлений | — | `200 UserProfileDto` |
| `PATCH /profile` | Обновление имени, сроков напоминаний и статуса браузер-пушей | `{ name?, trialRemind?: '3-1' \| '3' \| '1', subRemind?: '1' \| '3' \| '0', browserPushEnabled? }` | `200 UserProfileDto` |
| `POST /profile/password` | Смена пароля аккаунта | `{ currentPassword: string, newPassword: string }` | `204 No Content` |
| `POST /profile/telegram/link` | Привязка Telegram-аккаунта / генерация deep-link `@kopi_notify_bot` | `{ tgHandle?: string }` *(или polling по `token`)* | `200 TelegramLinkDto` |
| `PATCH /profile/telegram/notify` | Вкл / Пауза уведомлений в боте | `{ enabled: boolean }` | `200 UserProfileDto` |
| `POST /profile/telegram/test` | Отправка тестового пуша в `@kopi_notify_bot` | — | `200 { sent: true, sentAt: string }` |

---

## 3. Подписки (`/subscriptions`)

| Метод и путь | Назначение | Query / Body | Ответ (`2xx`) |
| :--- | :--- | :--- | :--- |
| `GET /subscriptions` | Список подписок + агрегаты для Hero | `?status=active\|cancelled` *(опц.)* | `200 SubscriptionsListResponseDto` (`items`, `summary`) |
| `POST /subscriptions` | Создание подписки (+ поддержка `trialDurationDays` для 30/45/60-дневных триалов); если `isTrial && cardId`, фиксирует карту в `promo-history` | `CreateSubscriptionDto` | `201 SubscriptionDto` |
| `PATCH /subscriptions/:id` | Обновление карты оплаты, цены, даты, участников и т.п. При смене `cardId` старая карта при необходимости фиксируется в промо-истории | `UpdateSubscriptionDto` | `200 SubscriptionDto` |
| `POST /subscriptions/:id/archive` | Перевод подписки в статус `cancelled` | — | `200 SubscriptionDto` |
| `POST /subscriptions/:id/restore` | Возврат подписки из архива (`active`) | — | `200 SubscriptionDto` |
| `PATCH /subscriptions/:id/participants/:participantId` | Переключение отметки оплаты участника («Делим») | `{ paid: boolean }` | `200 SubscriptionDto` |
| `DELETE /subscriptions/:id` | Полное удаление подписки | — | `204 No Content` |

---

## 4. Календарь (`/calendar`)

| Метод и путь | Назначение | Query | Ответ (`2xx`) |
| :--- | :--- | :--- | :--- |
| `GET /calendar` | Проекция списаний на выбранный месяц (разовые триалы не дублируются; возвращаются `hasCancelled` / `cancelledCount` для дней, где были завершены подписки) | `?year=2026&month=11` *(1–12)* | `200 CalendarMonthDto` (`year`, `month`, `days`, `summary`, `charges`) |

---

## 5. Карты и история триалов/промо (`/cards`, `/promo-history`)

| Метод и путь | Назначение | Query / Body | Ответ (`2xx`) |
| :--- | :--- | :--- | :--- |
| `GET /cards` | Все карты и счета с количеством привязанных подписок и суммой ₽/мес | — | `200 CardSummaryDto[]` |
| `POST /cards` | Добавление новой карты/счёта | `{ name: string, last4?: string }` | `201 CardSummaryDto` |
| `DELETE /cards/:id` | Удаление карты и обнуление `cardId` у её подписок | — | `204 No Content` |
| `GET /promo-history` | Список отметок, где уже использовались триал/промо | `?serviceName=` *(опц.)* | `200 PromoHistoryEntryDto[]` |
| `POST /promo-history` | Поставить отметку «была» для пары сервис + карта | `{ serviceName: string, cardId: string }` | `201 PromoHistoryEntryDto` |
| `DELETE /promo-history` | Снять отметку «была» | `?serviceName=...&cardId=...` | `204 No Content` |

---

## 6. Справочники (`/catalog`, `/currencies`)

| Метод и путь | Назначение | Query | Ответ (`2xx`) |
| :--- | :--- | :--- | :--- |
| `GET /catalog/services` | Популярные и пользовательские шаблоны сервисов (`isCustom`) | `?q=` | `200 ServiceTemplateDto[]` |
| `POST /catalog/services` | Сохранить/обновить пользовательский шаблон подписки (`CreateServiceTemplateDto`) | — | `201 ServiceTemplateDto` |
| `DELETE /catalog/services/:id` | Удалить пользовательский шаблон | — | `204` |
| `GET /currencies/rates` | Актуальные курсы валют к `RUB` и метаданные валют | — | `200 CurrencyRatesDto` |
