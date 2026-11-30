import { BASE_URL } from './venueService';

/**
 * Fetch active, sorted FAQs for a service type from GET /api/open/faqs.
 * @param {'weekly_class'|'birthday_party'|'holiday_camp'|'one_to_one'|'franchise'|'single_venue'} serviceType
 * @param {{ signal?: AbortSignal }} [options]
 * @returns {Promise<Array<{ id: number|string, q: string, a: string }>>}
 */
export async function fetchFaqsByServiceType(serviceType, { signal } = {}) {
  const cleanBase = BASE_URL.replace(/\/+$/, '');
  const url = `${cleanBase}/api/open/faqs?serviceType=${encodeURIComponent(serviceType)}`;

  const response = await fetch(url, {
    method: 'GET',
    redirect: 'follow',
    signal,
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch FAQs (${serviceType}): ${response.status} ${response.statusText}`);
  }

  const result = await response.json();
  const list =
    result?.data?.faqs ||
    result?.data ||
    result?.faqs ||
    (Array.isArray(result) ? result : []);

  if (!Array.isArray(list)) return [];

  return list
    .filter((item) => !item?.status || String(item.status).toLowerCase() === 'active')
    .sort((a, b) => (Number(a?.sortOrder) || 0) - (Number(b?.sortOrder) || 0))
    .map((item, idx) => ({
      id: item?.id ?? idx,
      q: item?.question || item?.q || item?.title || '',
      a: item?.answer || item?.a || item?.description || '',
    }))
    .filter((item) => item.q);
}
