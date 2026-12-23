import { useEffect, useState } from 'react';
import clsx from 'clsx';
import type { SubReminderRule, TelegramLinkDto, TrialReminderRule } from '@/shared/api';
import { env } from '@/shared/config';
import { getInitialChar } from '@/shared/lib';
import {
  Badge,
  Button,
  Collapsible,
  SectionHeader,
  SegmentedControl,
  SelectDropdown,
  Skeleton,
} from '@/shared/ui';
import { useProfileQuery } from '@/entities/session';
import { useLogoutMutation } from '@/features/auth';
import {
  ChangePasswordForm,
  EditProfileNameForm,
  useBrowserPushToggle,
  useLinkTelegramMutation,
  useTestTelegramMutation,
  useToggleTelegramNotifyMutation,
  useUpdateProfileMutation,
} from '@/features/profile-settings';
import styles from './ProfileOverview.module.css';

export function ProfileOverview() {
  const { data: user, isLoading, refetch: refetchProfile, isFetching: isProfileFetching } = useProfileQuery();
  const [showNameEdit, setShowNameEdit] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [pendingRemindField, setPendingRemindField] = useState<'trial' | 'sub' | null>(null);
  const [pushPending, setPushPending] = useState(false);
  const [pendingTgLink, setPendingTgLink] = useState<TelegramLinkDto | null>(null);

  const updateProfile = useUpdateProfileMutation('Настройка уведомлений обновлена');
  const toggleBrowserPush = useBrowserPushToggle();
  const linkTg = useLinkTelegramMutation();
  const toggleTgNotify = useToggleTelegramNotifyMutation();
  const testTg = useTestTelegramMutation();
  const logout = useLogoutMutation();

  useEffect(() => {
    if (!pendingTgLink || user?.tgLinked) return;
    const timer = window.setInterval(() => {
      void refetchProfile();
    }, 3000);
    return () => window.clearInterval(timer);
  }, [pendingTgLink, user?.tgLinked, refetchProfile]);

  if (isLoading || !user) {
    return (
      <>
        <SectionHeader title="Профиль" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Skeleton height={78} radius={18} />
          <Skeleton height={180} radius={18} />
          <Skeleton height={92} radius={14} />
        </div>
      </>
    );
  }

  const initial = getInitialChar(user.name);

  return (
    <>
      <SectionHeader title="Профиль" />

      <div className={styles.hero}>
        <div className={styles.avatar}>{initial}</div>
        <div>
          <div className={styles.heroName}>{user.name}</div>
          <div className={styles.heroEmail}>{user.email}</div>
        </div>
      </div>

      <div className={styles.grid}>
        <div>
          <div className={styles.settingsCard}>
        <div className={styles.settingsHeader}>
          <div>
            <div className={styles.settingsTitle}>Уведомления</div>
            <div className={styles.settingsSubtitle}>Настройки напоминаний на сайте</div>
          </div>
          <Badge variant={user.browserPushEnabled ? 'green' : 'neutral'}>
            {user.browserPushEnabled ? 'Включены' : 'Выкл'}
          </Badge>
        </div>

        <div className={styles.settingRow} style={{ paddingTop: 0 }}>
          <div>
            <div style={{ fontWeight: 500 }}>Пуши в браузере</div>
            <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
              Если не хотите подключать Telegram
            </div>
          </div>
          <button
            type="button"
            className={styles.actionBtn}
            disabled={pushPending}
            onClick={async () => {
              setPushPending(true);
              try {
                await toggleBrowserPush(user.browserPushEnabled);
              } finally {
                setPushPending(false);
              }
            }}
          >
            {pushPending ? 'Сохранение...' : user.browserPushEnabled ? 'Отключить' : 'Включить'}
          </button>
        </div>

        <div className={styles.settingRow}>
          <span>Триалы и промо</span>
          <SelectDropdown<TrialReminderRule>
            variant="compact"
            align="right"
            ariaLabel="Напоминания о триалах и промо"
            loading={updateProfile.isPending && pendingRemindField === 'trial'}
            value={user.trialRemind}
            onChange={async (val) => {
              setPendingRemindField('trial');
              try {
                await updateProfile.mutateAsync({ trialRemind: val });
              } finally {
                setPendingRemindField(null);
              }
            }}
            options={[
              { value: '3-1', label: 'За 3 дня и за 1 день' },
              { value: '3', label: 'За 3 дня' },
              { value: '1', label: 'За 1 день' },
            ]}
          />
        </div>

        <div className={styles.settingRow} style={{ paddingBottom: 0 }}>
          <span>Обычные подписки</span>
          <SelectDropdown<SubReminderRule>
            variant="compact"
            align="right"
            ariaLabel="Напоминания об обычных подписках"
            loading={updateProfile.isPending && pendingRemindField === 'sub'}
            value={user.subRemind}
            onChange={async (val) => {
              setPendingRemindField('sub');
              try {
                await updateProfile.mutateAsync({ subRemind: val });
              } finally {
                setPendingRemindField(null);
              }
            }}
            options={[
              { value: '1', label: 'За 1 день' },
              { value: '3', label: 'За 3 дня' },
              { value: '0', label: 'В день списания' },
            ]}
          />
        </div>
          </div>
        </div>

        <div>
          <div className={clsx(styles.groupLabel, styles.groupLabelFirst)}>Telegram-бот</div>
      <div className={styles.group}>
        <div className={styles.row}>
          <div>
            <div className={styles.rowTitle}>@{env.TG_BOT_USERNAME}</div>
            <div className={styles.rowSub}>
              {user.tgLinked ? `${user.tgHandle} · привязан` : 'Не привязан'}
            </div>
          </div>

          {user.tgLinked ? (
            <SegmentedControl<'on' | 'pause'>
              layoutId="profile-tg-notify"
              variant="compact"
              loading={toggleTgNotify.isPending}
              value={user.tgNotifyEnabled ? 'on' : 'pause'}
              onChange={(next) => {
                const wantOn = next === 'on';
                if (wantOn !== user.tgNotifyEnabled) {
                  toggleTgNotify.mutate(wantOn);
                }
              }}
              options={[
                { value: 'on', label: 'Вкл' },
                { value: 'pause', label: 'Пауза' },
              ]}
            />
          ) : (
            <button
              type="button"
              className={styles.actionBtn}
              disabled={linkTg.isPending}
              onClick={async () => {
                const res = await linkTg.mutateAsync();
                if (!res.user.tgLinked) {
                  setPendingTgLink(res);
                } else {
                  setPendingTgLink(null);
                }
              }}
            >
              {linkTg.isPending
                ? 'Подготовка...'
                : pendingTgLink
                  ? 'Обновить ссылку'
                  : 'Привязать'}
            </button>
          )}
        </div>

        {!user.tgLinked && pendingTgLink && (
          <div className={styles.tgPendingBox}>
            <div className={styles.tgPendingText}>
              Перейдите в <strong>@{env.TG_BOT_USERNAME}</strong> и нажмите <strong>Start</strong>.
              Статус обновится автоматически.
            </div>
            <div className={styles.tgPendingActions}>
              <a
                href={pendingTgLink.botUrl}
                target="_blank"
                rel="noreferrer"
                className={styles.tgOpenLink}
              >
                Открыть @{env.TG_BOT_USERNAME}
              </a>
              <button
                type="button"
                className={styles.actionBtn}
                disabled={isProfileFetching}
                onClick={() => void refetchProfile()}
              >
                {isProfileFetching ? 'Проверка...' : 'Проверить'}
              </button>
            </div>
          </div>
        )}

        {user.tgLinked && (
          <button
            type="button"
            className={clsx(styles.row, styles.rowBtn)}
            disabled={testTg.isPending}
            onClick={() => testTg.mutate()}
          >
            <span>{testTg.isPending ? 'Отправка тест-пуша...' : 'Отправить тест-пуш'}</span>
            <span style={{ color: 'var(--text-secondary)' }}>→</span>
          </button>
        )}
      </div>

      <div className={styles.groupLabel}>Аккаунт</div>
      <div className={styles.group}>
        <button
          type="button"
          className={clsx(styles.row, styles.rowBtn)}
          onClick={() => setShowNameEdit((v) => !v)}
        >
          <span>Имя профиля</span>
          {showNameEdit ? (
            <span style={{ color: 'var(--text-secondary)' }}>Скрыть</span>
          ) : (
            <span className={styles.accountNameVal}>{user.name} →</span>
          )}
        </button>

        <Collapsible open={showNameEdit}>
          <EditProfileNameForm currentName={user.name} onDone={() => setShowNameEdit(false)} />
        </Collapsible>

        <button
          type="button"
          className={clsx(styles.row, styles.rowBtn)}
          onClick={() => setShowPasswordForm((v) => !v)}
        >
          <span>Сменить пароль</span>
          <span style={{ color: 'var(--text-secondary)' }}>
            {showPasswordForm ? 'Скрыть' : 'Изменить →'}
          </span>
        </button>

        <Collapsible open={showPasswordForm}>
          <ChangePasswordForm onDone={() => setShowPasswordForm(false)} />
        </Collapsible>
      </div>

      <Button
        variant="secondary"
        fullWidth
        style={{ marginTop: 14 }}
        disabled={logout.isPending}
        onClick={() => logout.mutate()}
      >
        {logout.isPending ? 'Выход...' : 'Выйти из аккаунта'}
      </Button>
        </div>
      </div>
    </>
  );
}
