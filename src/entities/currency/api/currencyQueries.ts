import { useQuery } from '@tanstack/react-query';
import { API_PATHS, apiClient, type CurrencyRatesDto } from '@/shared/api';
import { env } from '@/shared/config';
import { CURRENCY_CATALOG, DEFAULT_RATES_TO_RUB } from '@/shared/lib';

export const currencyQueryKeys = {
  rates: ['currencies', 'rates'] as const,
};

export async function fetchCurrencyRates(): Promise<CurrencyRatesDto> {
  const { data } = await apiClient.get<CurrencyRatesDto>(API_PATHS.CURRENCIES.RATES);
  return data;
}

export function useCurrencyRatesQuery() {
  return useQuery({
    queryKey: currencyQueryKeys.rates,
    queryFn: fetchCurrencyRates,
    staleTime: 1000 * 60 * 15,
    placeholderData: env.USE_MOCK_API
      ? {
          base: 'RUB',
          updatedAt: '',
          rates: DEFAULT_RATES_TO_RUB,
          currencies: CURRENCY_CATALOG.map((c) => ({
            ...c,
            rateToRub: DEFAULT_RATES_TO_RUB[c.code],
          })),
        }
      : undefined,
  });
}
