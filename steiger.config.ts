import { defineConfig } from 'steiger';
import fsd from '@feature-sliced/steiger-plugin';

export default defineConfig([
  ...fsd.configs.recommended,
  {
    rules: {
      // Виджеты и слайсы, разделённые ради декомпозиции экранов (OverviewHero, UrgentTrials и т.д.),
      // могут использоваться на одной странице/в одном виджете.
      'fsd/insignificant-slice': 'off',
    },
  },
]);
