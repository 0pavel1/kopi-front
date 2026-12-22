import { describe, expect, it } from 'vitest';
import { mockDb } from './mockDb';

describe('mockDb calendar', () => {
  it('includes cancelled subscription on day 8 in November 2026', () => {
    const nov = mockDb.getCalendarMonth(2026, 11);
    const day8 = nov.days.find((d) => d.day === 8);
    const ended = nov.charges.find((c) => c.chargeDate === '2026-11-08');
    expect(day8?.hasCancelled).toBe(true);
    expect(ended?.subscription.name).toBe('Кинопоиск');
    expect(ended?.isCancelledOccurrence).toBe(true);
  });

  it('creates, updates by name, and deletes custom service templates', () => {
    const created = mockDb.createTemplate({
      name: 'Netflix Test',
      price: 15,
      currency: 'USD',
      cycle: 'month',
      cancelUrl: 'https://netflix.com/cancel',
      guide: 'Account → Cancel',
    });
    expect(created.isCustom).toBe(true);
    expect(mockDb.getTemplates('Netflix Test')).toHaveLength(1);

    const updated = mockDb.createTemplate({
      name: 'netflix test',
      price: 19,
      currency: 'EUR',
      cycle: 'year',
    });
    expect(updated.id).toBe(created.id);
    expect(updated.price).toBe(19);
    expect(updated.cycle).toBe('year');

    expect(mockDb.deleteTemplate(created.id)).toBe(true);
    expect(mockDb.getTemplates('Netflix Test')).toHaveLength(0);
  });

  it('creates subscription with custom participant names and edits shared list', () => {
    const created = mockDb.createSubscription({
      name: 'Family Test',
      price: 400,
      currency: 'RUB',
      cycle: 'month',
      nextDate: '2026-11-25',
      isTrial: false,
      cardId: 'c1',
      isShared: true,
      participantsCount: 3,
      participantNames: ['Ира', 'Олег'],
    });
    expect(created.shared?.totalPeople).toBe(3);
    expect(created.shared?.participants.map((p) => p.name)).toEqual(['Ира', 'Олег']);

    const updated = mockDb.updateSubscription(created.id, {
      shared: {
        totalPeople: 2,
        participants: [{ id: created.shared!.participants[0].id, name: 'Ирина', paid: true }],
      },
    });
    expect(updated?.shared?.totalPeople).toBe(2);
    expect(updated?.shared?.participants).toHaveLength(1);
    expect(updated?.shared?.participants[0].name).toBe('Ирина');

    const cleared = mockDb.updateSubscription(created.id, { shared: null });
    expect(cleared?.shared).toBeNull();
    expect(mockDb.deleteSubscription(created.id)).toBe(true);
  });
});
