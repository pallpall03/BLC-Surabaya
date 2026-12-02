/**
 * Shared cache invalidation untuk admin pages
 * Dipanggil setelah mutasi (create/update/delete) agar kedua halaman
 * Tim BLC & User Manager selalu sinkron tanpa reload manual
 */

const CACHE_KEYS = {
  TIM_BLC: 'blc-tim-admin',
  USER_MANAGER: 'blc-user-manager-admin',
} as const;

type CacheKey = (typeof CACHE_KEYS)[keyof typeof CACHE_KEYS];

export function invalidateAdminCache(keys?: CacheKey[]): void {
  if (typeof window === 'undefined') return;

  const targets = keys ?? Object.values(CACHE_KEYS);

  for (const key of targets) {
    try {
      localStorage.removeItem(key);
    } catch {
      // abaikan error storage
    }
  }
}

export function invalidateTimBlcCache(): void {
  invalidateAdminCache([CACHE_KEYS.TIM_BLC]);
}

export function invalidateUserManagerCache(): void {
  invalidateAdminCache([CACHE_KEYS.USER_MANAGER]);
}

export function invalidateBothAdminCaches(): void {
  invalidateAdminCache();
}