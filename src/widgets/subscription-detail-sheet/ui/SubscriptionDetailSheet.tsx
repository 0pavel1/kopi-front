import { useState } from 'react';
import clsx from 'clsx';
import { BookmarkCheck, BookmarkPlus, Check, Plus, Trash2 } from 'lucide-react';
import { motion } from 'motion/react';
import type { ParticipantDto } from '@/shared/api';
import {
  formatDayMonthLong,
  formatMoney,
  formatRub,
  getUserShare,
  normalizeServiceName,
  toRub,
} from '@/shared/lib';
import { useUiStore } from '@/shared/model';
import {
  Badge,
  BottomSheet,
  Button,
  CardLabelText,
  Collapsible,
  InlineNumText,
  Input,
  ServiceAvatar,
} from '@/shared/ui';
import { useCardsQuery } from '@/entities/card';
import { useCurrencyRatesQuery } from '@/entities/currency';
import { getUsedPromoCardIds, usePromoHistoryQuery } from '@/entities/promo-history';
import { useServiceTemplatesQuery } from '@/entities/service-template';
import { useSubscriptionsQuery } from '@/entities/subscription';
import {
  useArchiveSubscriptionMutation,
  useRestoreSubscriptionMutation,
  useToggleParticipantMutation,
  useTogglePromoHistoryMutation,
  useUpdateSubscriptionCardMutation,
  useUpdateSubscriptionSharedMutation,
} from '@/features/subscription-detail';
import { useCreateTemplateMutation } from '@/features/template-manage';
import styles from './SubscriptionDetailSheet.module.css';

let participantSeq = 0;

function createDraftParticipant(name: string): ParticipantDto {
  participantSeq += 1;
  return {
    id: `p_${Date.now()}_${participantSeq}`,
    name,
    paid: false,
  };
}

export function SubscriptionDetailSheet() {
  const detailSession = useUiStore((s) => s.detailSession);
  const selectDetailCard = useUiStore((s) => s.selectDetailCard);
  const closeDetail = useUiStore((s) => s.closeDetail);

  const { data: subsData } = useSubscriptionsQuery();
  const { data: cards = [] } = useCardsQuery();
  const { data: promoHistory = [] } = usePromoHistoryQuery();
  const { data: ratesData } = useCurrencyRatesQuery();
  const { data: templates = [] } = useServiceTemplatesQuery();

  const archiveMut = useArchiveSubscriptionMutation();
  const restoreMut = useRestoreSubscriptionMutation();
  const updateCardMut = useUpdateSubscriptionCardMutation();
  const updateSharedMut = useUpdateSubscriptionSharedMutation();
  const toggleParticipantMut = useToggleParticipantMutation();
  const togglePromoMut = useTogglePromoHistoryMutation();
  const createTemplateMut = useCreateTemplateMutation();

  const [editingParticipantsSubId, setEditingParticipantsSubId] = useState<string | null>(null);
  const [draftParticipants, setDraftParticipants] = useState<ParticipantDto[]>([]);
  const [newParticipantName, setNewParticipantName] = useState('');

  const sub = (subsData?.items ?? []).find((item) => item.id === detailSession?.subId) ?? null;
  const usedPromoIds = sub ? getUsedPromoCardIds(promoHistory, sub.name) : new Set<string>();
  const currentCard = sub?.cardId ? cards.find((c) => c.id === sub.cardId) ?? null : null;
  const focusedCard = detailSession?.selectedCardForAction
    ? cards.find((c) => c.id === detailSession.selectedCardForAction) ?? null
    : null;

  const [cachedCard, setCachedCard] = useState<{ subId: string; cardId: string } | null>(null);
  if (sub && focusedCard && (cachedCard?.subId !== sub.id || cachedCard.cardId !== focusedCard.id)) {
    setCachedCard({ subId: sub.id, cardId: focusedCard.id });
  }
  const activeBarCard =
    focusedCard ??
    (sub && cachedCard?.subId === sub.id
      ? cards.find((c) => c.id === cachedCard.cardId) ?? null
      : null);
  const isBarOpen = Boolean(focusedCard && activeBarCard);

  const isArchived = sub?.status === 'cancelled';
  const hasCustomTemplate = Boolean(
    sub &&
      templates.some(
        (t) => t.isCustom && normalizeServiceName(t.name) === normalizeServiceName(sub.name)
      )
  );
  const share = sub ? getUserShare(sub) : 0;
  const rubVal = sub && ratesData?.rates ? toRub(share, sub.currency, ratesData.rates) : null;
  const dateFormatted = sub ? formatDayMonthLong(sub.nextDate) : '';
  const rubHint =
    sub && sub.currency !== 'RUB' && rubVal !== null ? ` (~${formatRub(rubVal)})` : '';
  const hasCancelUrl = Boolean(sub?.cancelUrl && sub.cancelUrl !== '#');

  const formatCardPlain = (name: string, last4: string) =>
    last4 ? `${name} · ${last4}` : name;

  const isCardMutPending = updateCardMut.isPending || togglePromoMut.isPending;
  const editingParticipants = Boolean(sub && editingParticipantsSubId === sub.id);

  const toggleParticipantsEditor = () => {
    if (!sub) return;
    if (editingParticipants) {
      setEditingParticipantsSubId(null);
      setNewParticipantName('');
      return;
    }
    setDraftParticipants(sub.shared?.participants.map((p) => ({ ...p })) ?? []);
    setNewParticipantName('');
    setEditingParticipantsSubId(sub.id);
  };

  const handleAddDraftParticipant = () => {
    const clean = newParticipantName.trim();
    if (!clean) return;
    setDraftParticipants((prev) => [...prev, createDraftParticipant(clean)]);
    setNewParticipantName('');
  };

  const handleSaveParticipants = async () => {
    if (!sub) return;
    const nextList = [...draftParticipants];
    const pendingName = newParticipantName.trim();
    if (pendingName) {
      nextList.push(createDraftParticipant(pendingName));
    }
    const sanitized = nextList.map((p, idx) => ({
      ...p,
      name: p.name.trim() || `Участник ${idx + 1}`,
    }));
    await updateSharedMut.mutateAsync({ subId: sub.id, participants: sanitized });
    setEditingParticipantsSubId(null);
    setNewParticipantName('');
  };

  const effectiveDraftCount =
    draftParticipants.length + (newParticipantName.trim() ? 1 : 0);

  return (
    <BottomSheet open={Boolean(detailSession && sub)} onClose={closeDetail}>
      {sub && (
        <>
          <div className={styles.hero}>
            <div className={styles.heroTop}>
              <div>
                <div className={styles.heroNameRow}>
                  <span className={styles.heroName}>{sub.name}</span>
                  {isArchived && <Badge variant="neutral">В архиве</Badge>}
                </div>
                <div className={styles.heroCard}>
                  <CardLabelText name={currentCard?.name ?? ''} last4={currentCard?.last4} />
                </div>
              </div>
              <ServiceAvatar short={sub.short} tone="dark" />
            </div>

            <div className={styles.heroBottom}>
              <div className={styles.heroPrice}>
                {formatMoney(share, sub.currency)}
                {rubHint && <span className={styles.heroRubHint}>{rubHint}</span>}
              </div>
              <div className={styles.heroDate}>
                {isArchived ? 'Завершена · ' : ''}
                <InlineNumText text={dateFormatted} mode="same" />
              </div>
            </div>
          </div>

          <div className={styles.participantsBlock}>
            <div className={styles.participantsHeader}>
              <span className={styles.sectionHeadingMuted}>
                {sub.shared
                  ? 'Кто скинулся (нажмите для отметки):'
                  : 'Совместная оплата'}
              </span>
              <button
                type="button"
                className={styles.inlineEditBtn}
                onClick={toggleParticipantsEditor}
              >
                {editingParticipants
                  ? 'Скрыть'
                  : sub.shared
                    ? 'Изменить'
                    : '+ Разделить'}
              </button>
            </div>

            {sub.shared && (
              <div className={styles.chips}>
                {sub.shared.participants.map((p) => (
                  <motion.button
                    key={p.id}
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    className={clsx(styles.chip, p.paid && styles.chipPaid)}
                    onClick={() =>
                      toggleParticipantMut.mutate({
                        subId: sub.id,
                        participantId: p.id,
                        paid: !p.paid,
                      })
                    }
                  >
                    <span>{p.name}</span>
                    {p.paid ? (
                      <Check size={12} strokeWidth={2.6} />
                    ) : (
                      <span style={{ opacity: 0.45 }}>·</span>
                    )}
                  </motion.button>
                ))}
              </div>
            )}

            <Collapsible open={editingParticipants}>
              <div className={styles.participantsEditorSlot}>
                <div className={styles.participantsEditorBox}>
                  {draftParticipants.length > 0 && (
                    <div className={styles.participantList}>
                      {draftParticipants.map((p, idx) => (
                        <div key={p.id} className={styles.participantEditRow}>
                          <Input
                            placeholder={`Участник ${idx + 1}`}
                            value={p.name}
                            onChange={(e) => {
                              const val = e.target.value;
                              setDraftParticipants((prev) =>
                                prev.map((item) =>
                                  item.id === p.id ? { ...item, name: val } : item
                                )
                              );
                            }}
                          />
                          <button
                            type="button"
                            className={styles.removeParticipantBtn}
                            aria-label={`Удалить участника ${p.name}`}
                            onClick={() =>
                              setDraftParticipants((prev) =>
                                prev.filter((item) => item.id !== p.id)
                              )
                            }
                          >
                            <Trash2 size={14} strokeWidth={2} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div
                    className={styles.addParticipantRow}
                    style={draftParticipants.length === 0 ? { marginTop: 0 } : undefined}
                  >
                    <Input
                      placeholder="Имя нового участника..."
                      value={newParticipantName}
                      onChange={(e) => setNewParticipantName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddDraftParticipant();
                        }
                      }}
                    />
                    <button
                      type="button"
                      className={styles.addParticipantBtn}
                      onClick={handleAddDraftParticipant}
                    >
                      <Plus size={14} strokeWidth={2.3} />
                      <span>Добавить</span>
                    </button>
                  </div>

                  <div className={styles.shareHint}>
                    {effectiveDraftCount > 0 ? (
                      <>
                        Твоя доля:{' '}
                        <strong>
                          {formatMoney(sub.price / (effectiveDraftCount + 1), sub.currency)}
                        </strong>{' '}
                        (всего {effectiveDraftCount + 1} чел.)
                      </>
                    ) : (
                      <>
                        Участников нет — подписка будет личной (
                        <strong>{formatMoney(sub.price, sub.currency)}</strong>)
                      </>
                    )}
                  </div>

                  <div className={styles.editorActions}>
                    <Button
                      type="button"
                      variant="secondary"
                      disabled={updateSharedMut.isPending}
                      onClick={() => {
                        setEditingParticipantsSubId(null);
                        setNewParticipantName('');
                      }}
                    >
                      Отмена
                    </Button>
                    <Button
                      type="button"
                      variant="accent"
                      disabled={updateSharedMut.isPending}
                      onClick={handleSaveParticipants}
                    >
                      {updateSharedMut.isPending ? 'Сохранение...' : 'Сохранить'}
                    </Button>
                  </div>
                </div>
              </div>
            </Collapsible>
          </div>

          {cards.length > 0 && (
            <div className={styles.cardsBlock}>
              <div className={styles.sectionHeading}>Карта оплаты и промо</div>
              <div className={styles.sectionSubheading}>
                Нажмите на карту, чтобы выбрать её или отметить промо
              </div>
              <div className={styles.chips}>
                {cards.map((c) => {
                  const isCurrent = sub.cardId === c.id;
                  const isUsed = usedPromoIds.has(c.id);
                  const isFocused = detailSession?.selectedCardForAction === c.id;

                  return (
                    <motion.button
                      key={c.id}
                      type="button"
                      whileTap={{ scale: 0.95 }}
                      className={clsx(
                        styles.chip,
                        isCurrent ? styles.chipCurrent : isUsed && styles.chipPromoUsed,
                        isFocused && styles.chipFocused
                      )}
                      onClick={() => selectDetailCard(c.id)}
                    >
                      <span>
                        <CardLabelText name={c.name} last4={c.last4} />
                      </span>
                      {isCurrent && isUsed ? (
                        <span className={styles.promoBadge}>оплата · была</span>
                      ) : isCurrent ? (
                        <span className={styles.promoBadge}>оплата</span>
                      ) : isUsed ? (
                        <span className={styles.promoBadge}>была</span>
                      ) : null}
                    </motion.button>
                  );
                })}
              </div>

              <div
                className={clsx(
                  styles.actionBarCollapse,
                  isBarOpen && styles.actionBarCollapseOpen
                )}
                aria-hidden={!isBarOpen}
                inert={!isBarOpen ? true : undefined}
              >
                <div className={styles.actionBarCollapseInner}>
                  {activeBarCard && (
                    <div className={styles.actionBarSlot}>
                      <div
                        className={clsx(
                          styles.actionBar,
                          usedPromoIds.has(activeBarCard.id) &&
                            sub.cardId !== activeBarCard.id &&
                            styles.actionBarWarn
                        )}
                      >
                        {usedPromoIds.has(activeBarCard.id) && sub.cardId !== activeBarCard.id ? (
                          <>
                            <div className={styles.actionText}>
                              На «{formatCardPlain(activeBarCard.name, activeBarCard.last4)}» уже был
                              триал/промо «{sub.name}». Точно выбрать её?
                            </div>
                            <div className={styles.actionBtns}>
                              <button
                                type="button"
                                className={styles.actPrimary}
                                disabled={!isBarOpen || isCardMutPending}
                                onClick={async () => {
                                  await updateCardMut.mutateAsync({
                                    subId: sub.id,
                                    cardId: activeBarCard.id,
                                    cardLabel: formatCardPlain(activeBarCard.name, activeBarCard.last4),
                                    confirmUseUsedCard: true,
                                  });
                                  selectDetailCard(null);
                                }}
                              >
                                {updateCardMut.isPending ? 'Сохранение...' : 'Да, выбрать'}
                              </button>
                              <button
                                type="button"
                                className={styles.actSecondary}
                                disabled={!isBarOpen || isCardMutPending}
                                onClick={async () => {
                                  await togglePromoMut.mutateAsync({
                                    serviceName: sub.name,
                                    cardId: activeBarCard.id,
                                    cardLabel: formatCardPlain(activeBarCard.name, activeBarCard.last4),
                                    isCurrentlyMarked: true,
                                  });
                                  selectDetailCard(null);
                                }}
                              >
                                {togglePromoMut.isPending ? 'Обновление...' : 'Снять «была»'}
                              </button>
                            </div>
                          </>
                        ) : sub.cardId === activeBarCard.id ? (
                          <>
                            <div className={styles.actionText}>
                              «{formatCardPlain(activeBarCard.name, activeBarCard.last4)}» — текущая
                              карта оплаты
                            </div>
                            <div className={styles.actionBtns}>
                              <button
                                type="button"
                                className={styles.actSecondary}
                                disabled={!isBarOpen || isCardMutPending}
                                onClick={async () => {
                                  await togglePromoMut.mutateAsync({
                                    serviceName: sub.name,
                                    cardId: activeBarCard.id,
                                    cardLabel: formatCardPlain(activeBarCard.name, activeBarCard.last4),
                                    isCurrentlyMarked: usedPromoIds.has(activeBarCard.id),
                                  });
                                  selectDetailCard(null);
                                }}
                              >
                                {togglePromoMut.isPending
                                  ? 'Обновление...'
                                  : usedPromoIds.has(activeBarCard.id)
                                    ? 'Снять «была»'
                                    : 'Отметить «была»'}
                              </button>
                            </div>
                          </>
                        ) : (
                          <>
                            <div className={styles.actionText}>
                              «{formatCardPlain(activeBarCard.name, activeBarCard.last4)}» — свободна для
                              промо
                            </div>
                            <div className={styles.actionBtns}>
                              <button
                                type="button"
                                className={styles.actPrimary}
                                disabled={!isBarOpen || isCardMutPending}
                                onClick={async () => {
                                  await updateCardMut.mutateAsync({
                                    subId: sub.id,
                                    cardId: activeBarCard.id,
                                    cardLabel: formatCardPlain(activeBarCard.name, activeBarCard.last4),
                                  });
                                  selectDetailCard(null);
                                }}
                              >
                                {updateCardMut.isPending ? 'Сохранение...' : 'Выбрать для оплаты'}
                              </button>
                              <button
                                type="button"
                                className={styles.actSecondary}
                                disabled={!isBarOpen || isCardMutPending}
                                onClick={async () => {
                                  await togglePromoMut.mutateAsync({
                                    serviceName: sub.name,
                                    cardId: activeBarCard.id,
                                    cardLabel: formatCardPlain(activeBarCard.name, activeBarCard.last4),
                                    isCurrentlyMarked: false,
                                  });
                                  selectDetailCard(null);
                                }}
                              >
                                {togglePromoMut.isPending ? 'Обновление...' : 'Отметить «была»'}
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {sub.guide && (
            <div className={styles.guide}>
              <strong>Памятка:</strong> {sub.guide}
            </div>
          )}

          <div className={clsx(styles.footerGrid, !hasCancelUrl && styles.footerGridSingle)}>
            {hasCancelUrl && (
              <a
                href={sub.cancelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.cancelLink}
              >
                Отменить ↗
              </a>
            )}
            {isArchived ? (
              <Button
                variant="secondary"
                disabled={restoreMut.isPending}
                onClick={async () => {
                  await restoreMut.mutateAsync({ id: sub.id, name: sub.name });
                  closeDetail();
                }}
              >
                {restoreMut.isPending ? 'Возврат...' : 'Вернуть из архива'}
              </Button>
            ) : (
              <Button
                variant="secondary"
                disabled={archiveMut.isPending}
                onClick={async () => {
                  await archiveMut.mutateAsync({ id: sub.id, name: sub.name });
                  closeDetail();
                }}
              >
                {archiveMut.isPending ? 'Архивация...' : 'В архив'}
              </Button>
            )}
          </div>

          <button
            type="button"
            className={clsx(
              styles.templateSaveBtn,
              hasCustomTemplate && styles.templateSaveBtnSaved
            )}
            disabled={createTemplateMut.isPending}
            onClick={() =>
              createTemplateMut.mutate({
                name: sub.name,
                short: sub.short,
                color: sub.color,
                price: sub.price,
                currency: sub.currency,
                cycle: sub.cycle,
                cancelUrl: sub.cancelUrl === '#' ? '' : sub.cancelUrl,
                guide: sub.guide,
              })
            }
          >
            {hasCustomTemplate ? (
              <BookmarkCheck size={15} strokeWidth={2} />
            ) : (
              <BookmarkPlus size={15} strokeWidth={2} />
            )}
            <span>
              {createTemplateMut.isPending
                ? 'Сохранение шаблона...'
                : hasCustomTemplate
                  ? 'В моих шаблонах · обновить'
                  : 'Сохранить в мои шаблоны'}
            </span>
          </button>
        </>
      )}
    </BottomSheet>
  );
}
