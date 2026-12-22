import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useUiStore } from '@/shared/model';
import { BottomSheet, Button, Input, Skeleton } from '@/shared/ui';
import { useCardsQuery } from '@/entities/card';
import { usePromoHistoryQuery } from '@/entities/promo-history';
import { TemplateCard, useServiceTemplatesQuery } from '@/entities/service-template';
import { CreateSubscriptionForm } from '@/features/subscription-create';
import {
  CreateTemplateForm,
  useCreateTemplateMutation,
  useDeleteTemplateMutation,
} from '@/features/template-manage';
import styles from './AddSubscriptionSheet.module.css';

export function AddSubscriptionSheet() {
  const addSheet = useUiStore((s) => s.addSheet);
  const selectAddTemplate = useUiStore((s) => s.selectAddTemplate);
  const openAddCustom = useUiStore((s) => s.openAddCustom);
  const openAddTemplateForm = useUiStore((s) => s.openAddTemplateForm);
  const backToAddStep1 = useUiStore((s) => s.backToAddStep1);
  const closeAddSheet = useUiStore((s) => s.closeAddSheet);

  const [search, setSearch] = useState('');
  const { data: templates = [], isLoading: templatesLoading } = useServiceTemplatesQuery(search);
  const { data: cards = [] } = useCardsQuery();
  const { data: promoHistory = [] } = usePromoHistoryQuery();
  const silentCreateTemplate = useCreateTemplateMutation({ showToastOnSuccess: false });
  const deleteTemplate = useDeleteTemplateMutation();

  const customTemplates = templates.filter((tpl) => tpl.isCustom);
  const builtInTemplates = templates.filter((tpl) => !tpl.isCustom);

  const handleClose = () => {
    setSearch('');
    closeAddSheet();
  };

  const sheetTitle =
    addSheet.step === 1
      ? 'Добавить подписку'
      : addSheet.step === 'template'
        ? 'Новый шаблон'
        : 'Параметры подписки';

  return (
    <BottomSheet
      open={addSheet.open}
      onClose={handleClose}
      title={sheetTitle}
      showBack={addSheet.step !== 1}
      onBack={backToAddStep1}
      tall
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {addSheet.step === 1 ? (
          <motion.div
            key="step-1"
            style={{ width: '100%' }}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.14 }}
          >
            <Input
              placeholder="Поиск сервиса или шаблона..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            {templatesLoading && templates.length === 0 ? (
              <div className={styles.grid} style={{ marginTop: 12 }}>
                {Array.from({ length: 6 }).map((_, idx) => (
                  <Skeleton key={idx} height={58} radius={11} />
                ))}
              </div>
            ) : templates.length === 0 ? (
              <div className={styles.emptySearch}>
                Подходящих шаблонов нет — создайте свой сервис или сохраните новый шаблон ниже.
              </div>
            ) : (
              <>
                {customTemplates.length > 0 && (
                  <>
                    <div className={styles.sectionTitle}>Мои шаблоны</div>
                    <div className={styles.grid}>
                      {customTemplates.map((tpl) => (
                        <TemplateCard
                          key={tpl.id}
                          template={tpl}
                          isDeleting={deleteTemplate.isPending}
                          onSelect={(item) => selectAddTemplate(item)}
                          onDelete={(item) =>
                            deleteTemplate.mutate({ id: item.id, name: item.name })
                          }
                        />
                      ))}
                    </div>
                  </>
                )}

                {builtInTemplates.length > 0 && (
                  <>
                    <div className={styles.sectionTitle}>
                      {customTemplates.length > 0 ? 'Популярные сервисы' : 'Сервисы'}
                    </div>
                    <div className={styles.grid}>
                      {builtInTemplates.map((tpl) => (
                        <TemplateCard
                          key={tpl.id}
                          template={tpl}
                          onSelect={(item) => selectAddTemplate(item)}
                        />
                      ))}
                    </div>
                  </>
                )}
              </>
            )}

            <div className={styles.stepActions}>
              <Button variant="secondary" onClick={openAddCustom}>
                + Свой сервис
              </Button>
              <Button variant="secondary" onClick={openAddTemplateForm}>
                + Новый шаблон
              </Button>
            </div>
          </motion.div>
        ) : addSheet.step === 'template' ? (
          <motion.div
            key="step-template"
            style={{ width: '100%' }}
            initial={{ opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 14 }}
            transition={{ duration: 0.14 }}
          >
            <CreateTemplateForm onSuccess={backToAddStep1} />
          </motion.div>
        ) : (
          <motion.div
            key={`step-2-${addSheet.template?.id || 'custom'}`}
            style={{ width: '100%' }}
            initial={{ opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 14 }}
            transition={{ duration: 0.14 }}
          >
            <CreateSubscriptionForm
              template={addSheet.template}
              isCustom={addSheet.isCustom}
              cards={cards}
              promoHistory={promoHistory}
              onSaveTemplate={(dto) => silentCreateTemplate.mutateAsync(dto)}
              onSuccess={handleClose}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </BottomSheet>
  );
}
