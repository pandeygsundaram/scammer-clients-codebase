/** Resolve a service code when the API returns service: null on service_rates. */
export function resolveServiceRateCode(serviceRate: any): string | undefined {
  if (serviceRate?.service?.code) return serviceRate.service.code;

  for (const rate of serviceRate?.rates || []) {
    if (rate?.rate_type?.service_code) return rate.rate_type.service_code;
  }

  for (const variantEntry of serviceRate?.variant || []) {
    for (const rate of variantEntry?.rates || []) {
      if (rate?.rate_type?.service_code) return rate.rate_type.service_code;
    }
  }

  return undefined;
}

function scoreServiceRate(serviceRate: any, code: string): number {
  let score = 0;

  if (serviceRate?.service?.code === code) score += 100;

  const rates = serviceRate?.rates || [];
  if (
    rates.length > 0 &&
    rates.every((rate: any) => rate?.rate_type?.service_code === code)
  ) {
    score += 50;
  }

  score += rates.length;
  score += serviceRate?.service_deliverable?.length || 0;

  const variants = serviceRate?.variant || [];
  score += variants.length * 10;
  variants.forEach((variantEntry: any) => {
    score += variantEntry?.rates?.length || 0;
    score += variantEntry?.service_deliverable?.length || 0;
    if (variantEntry?.full_movie_price) score += 5;
  });

  return score;
}

/** Pick the best service_rate per service when the API returns duplicates. */
export function pickBestServiceRates(serviceRates: any[]): any[] {
  const grouped = new Map<string, { serviceRate: any; index: number }[]>();

  serviceRates.forEach((serviceRate, index) => {
    const code = resolveServiceRateCode(serviceRate);
    if (!code) return;

    if (!grouped.has(code)) grouped.set(code, []);
    grouped.get(code)!.push({ serviceRate, index });
  });

  return Array.from(grouped.entries()).map(([code, entries]) =>
    entries.reduce((best, current) => {
      const bestScore = scoreServiceRate(best.serviceRate, code);
      const currentScore = scoreServiceRate(current.serviceRate, code);

      if (currentScore > bestScore) return current;
      if (currentScore === bestScore && current.index > best.index) {
        return current;
      }
      return best;
    }).serviceRate,
  );
}

export function findServiceRate(
  serviceRates: any[] | undefined,
  code: string,
): any | undefined {
  if (!serviceRates?.length) return undefined;

  const matches = serviceRates.filter(
    (serviceRate) => resolveServiceRateCode(serviceRate) === code,
  );

  if (matches.length === 0) return undefined;
  if (matches.length === 1) return matches[0];

  return pickBestServiceRates(matches).find(
    (serviceRate) => resolveServiceRateCode(serviceRate) === code,
  );
}
