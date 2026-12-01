import { useState, useEffect, useRef } from 'react';
import { fetchFaqsByServiceType } from '../services/faqService';

/**
 * Fetch dynamic FAQs by serviceType with optional override and static fallback.
 * @param {'weekly_class'|'birthday_party'|'holiday_camp'|'one_to_one'|'franchise'|'single_venue'} serviceType
 * @param {Array<{ q: string, a: string }>} [fallbackFaqs]
 * @param {Array<{ id?: number|string, q: string, a: string }>|null} [overrideFaqs]
 */
export function useServiceFaqs(serviceType, fallbackFaqs = [], overrideFaqs = null) {
  const hasOverride = Array.isArray(overrideFaqs) && overrideFaqs.length > 0;
  const fallbackRef = useRef(fallbackFaqs);
  fallbackRef.current = fallbackFaqs;

  const [fetchedFaqs, setFetchedFaqs] = useState(null);
  const [loading, setLoading] = useState(!hasOverride);

  useEffect(() => {
    if (hasOverride) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    let isMounted = true;
    setLoading(true);

    fetchFaqsByServiceType(serviceType, { signal: controller.signal })
      .then((list) => {
        if (!isMounted) return;
        setFetchedFaqs(list.length > 0 ? list : null);
      })
      .catch((err) => {
        if (!isMounted || err?.name === 'AbortError') return;
        console.warn(`FAQ API failed for ${serviceType}, using fallback FAQs:`, err);
        setFetchedFaqs(null);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [serviceType, hasOverride]);

  const faqs = hasOverride
    ? overrideFaqs
    : fetchedFaqs && fetchedFaqs.length > 0
      ? fetchedFaqs
      : fallbackRef.current;

  return { faqs, loading };
}
