import { VENUES_DATA } from '../data/findAClassData.js';
import { parseClassAgeRange, ageToAgeId } from '../utils/classHelpers.js';

export const BASE_URL =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL) ||
  'https://api.grabbite.com';

export const PARENT_PORTAL_URL =
  ((typeof import.meta !== 'undefined' && import.meta.env?.VITE_PARENT_PORTAL_URL) ||
    'https://parent-dash.netlify.app').replace(/\/+$/, '');

export function getParentPortalLoginUrl(redirectPath = '') {
  if (redirectPath) {
    return `${PARENT_PORTAL_URL}/auth/login?redirect=${encodeURIComponent(redirectPath)}`;
  }
  return `${PARENT_PORTAL_URL}/auth/login`;
}

export const API_URL = `${BASE_URL}/api/open/find-class`;

let cachedRawVenues = null;
let cachedDynamicVenues = null;
let fetchPromise = null;

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const toTitleCase = (str = '') =>
  String(str)
    .trim()
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());

const capFirst = (s = '') => (s ? s.charAt(0).toUpperCase() + s.slice(1) : '');

/** "4-5 years", "4–5 Years", "6-8 Years", "10–12 Years" (or level fallback) -> '4-5' | '6-7' | '8-9' | '10-12' */
export const getAgeId = (name = '', level = '') => {
  const parsed = parseClassAgeRange(name, level);
  if (parsed?.id) return parsed.id;
  const nums = (String(name).match(/\d+/g) || []).map(Number);
  if (!nums.length) return '4-5';
  return ageToAgeId(nums[0], nums[1] ?? nums[0]);
};

/* ------------------------------------------------------------------ */
/* Venues API                                                          */
/* ------------------------------------------------------------------ */

/**
 * Fetch raw dynamic venues list: GET /api/open/find-class
 * @param {boolean} forceRefresh
 * @returns {Promise<Array>}
 */
export async function fetchVenues(forceRefresh = false) {
  if (cachedRawVenues && !forceRefresh) {
    return cachedRawVenues;
  }

  if (fetchPromise && !forceRefresh) {
    return fetchPromise;
  }

  fetchPromise = (async () => {
    try {
      const response = await fetch(API_URL, { method: 'GET', redirect: 'follow' });
      if (!response.ok) {
        throw new Error(`Failed to fetch venues: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();
      const venues = Array.isArray(result?.data) ? result.data : [];
      cachedRawVenues = venues;
      return venues;
    } catch (error) {
      console.error('Error fetching dynamic venues from', API_URL, error);
      throw error;
    } finally {
      fetchPromise = null;
    }
  })();

  return fetchPromise;
}

/**
 * Fetch a single class and its venue: GET /api/open/find-class/:id
 */
export async function fetchClassById(classId) {
  if (!classId) return null;

  try {
    const url = `${BASE_URL}/api/open/find-class/${classId}`;
    const response = await fetch(url, { method: 'GET', redirect: 'follow' });

    if (!response.ok) {
      throw new Error(`Failed to fetch class ${classId}: ${response.status} ${response.statusText}`);
    }

    const result = await response.json();
    return result?.data || null;
  } catch (error) {
    console.error(`Error fetching class by ID (${classId}) from ${BASE_URL}:`, error);
    throw error;
  }
}

/**
 * Normalize a payment plan's price into monthly and full-duration totals.
 * Handles both full-term prices (e.g. 623.88 for 12m) and already-monthly prices (e.g. 51.99 for 12m).
 */
export function resolvePlanAmounts(plan, fallbackDuration = 1) {
  if (!plan || plan.price == null) return { monthly: null, total: null };
  const rawPrice = Number(plan.price);
  if (!Number.isFinite(rawPrice) || rawPrice <= 0) return { monthly: null, total: null };
  const dur = Number(plan.duration) || fallbackDuration || 1;
  if (dur <= 1) return { monthly: rawPrice, total: rawPrice };
  const perMonthIfDivided = rawPrice / dur;
  const priceLesson = Number(plan.priceLesson);
  const isAlreadyMonthly =
    (Number.isFinite(priceLesson) && priceLesson > 0 && perMonthIfDivided < priceLesson) ||
    perMonthIfDivided < 20;
  const monthly = isAlreadyMonthly ? rawPrice : perMonthIfDivided;
  const total = isAlreadyMonthly ? rawPrice * dur : rawPrice;
  return { monthly, total };
}

/**
 * Transform an API venue into the format used by FindAClass UI components.
 */
export function transformApiVenue(raw) {
  if (!raw) return null;

  const rawId = raw.venueId != null ? raw.venueId : raw.id;
  const venueIdStr = String(rawId || 'venue');

  const formattedName = raw.venueName ? toTitleCase(raw.venueName) : raw.name || '-';
  const formattedArea = raw.area ? toTitleCase(raw.area) : '-';

  // Classes & days
  const scheduleClasses = [];
  let primaryDay = '-';

  if (raw.classes && typeof raw.classes === 'object') {
    const dayKeys = Object.keys(raw.classes);
    if (dayKeys.length > 0) primaryDay = capFirst(dayKeys[0]);

    dayKeys.forEach((dayKey) => {
      const capDay = capFirst(dayKey);
      const dayClasses = Array.isArray(raw.classes[dayKey]) ? raw.classes[dayKey] : [];

      dayClasses.forEach((c) => {
        const total = Number(c.totalCapacity) || 20;
        // In the API, `capacity` is the number of available spaces left (0 means fully booked)
        const spotsLeft = c.spacesLeft != null
          ? Math.max(0, Number(c.spacesLeft))
          : (c.spotsLeft != null
              ? Math.max(0, Number(c.spotsLeft))
              : (c.capacity != null
                  ? Math.max(0, Number(c.capacity))
                  : 0));

        let statusType = 'available';
        let statusText = 'Spaces available';
        if (spotsLeft === 0) {
          statusType = 'full';
          statusText = 'Fully booked';
        } else if (spotsLeft <= 5) {
          statusType = 'few_left';
          statusText = `Only ${spotsLeft} place${spotsLeft === 1 ? '' : 's'} left`;
        }

        const parsedRange = parseClassAgeRange(c);
        const ageId = parsedRange?.id || getAgeId(c.className, c.level);

        scheduleClasses.push({
          id: String(c.classId || `${venueIdStr}-${dayKey}-${scheduleClasses.length}`),
          classId: c.classId,
          className: c.className || '',
          time: c.time || '-',
          timeShort: `${capDay} ${c.time || ''}`.trim(),
          day: capDay,
          ageId,
          ageRange: parsedRange,
          ageGroup: c.className ? `${c.className} · ${c.level || 'Beginner'}` : (c.level || '-'),
          ageSimple: c.className || '-',
          level: c.level || '-',
          capacity: spotsLeft,
          totalCapacity: total,
          spacesLeft: spotsLeft,
          statusType,
          statusText,
          allowFreeTrial: c.allowFreeTrial === true,
          canBookTrial: c.allowFreeTrial === true && spotsLeft > 0,
          canBookMembership: true,
          rawClass: c
        });
      });
    });
  }

  // Pricing (1, 2, 3 children)
  const pricing = {};
  const paymentGroup = raw.paymentGroups?.[0] || null;
  const plans = paymentGroup?.paymentPlans || [];

  [1, 2, 3].forEach((studentCount) => {
    const p12 = plans.find((p) => p.students === studentCount && p.duration === 12);
    const p6 = plans.find((p) => p.students === studentCount && p.duration === 6);
    const p1 = plans.find((p) => p.students === studentCount && p.duration === 1);

    const { monthly: m12MonthlyNum, total: m12TotalPrice } = resolvePlanAmounts(p12, 12);
    const m12PerChild = m12MonthlyNum != null ? (m12MonthlyNum / studentCount).toFixed(2) : '-';
    const m12TotalMonthly = m12MonthlyNum != null ? m12MonthlyNum.toFixed(2) : '-';

    const { monthly: m6MonthlyNum, total: m6TotalPrice } = resolvePlanAmounts(p6, 6);
    const m6PerChild = m6MonthlyNum != null ? (m6MonthlyNum / studentCount).toFixed(2) : '-';
    const m6TotalMonthly = m6MonthlyNum != null ? m6MonthlyNum.toFixed(2) : '-';

    const { total: m1TotalPrice } = resolvePlanAmounts(p1, 1);
    const m1PerChild = m1TotalPrice != null ? (m1TotalPrice / studentCount).toFixed(2) : '-';

    const saveVal =
      m1TotalPrice != null && m12TotalPrice != null
        ? Math.round(m1TotalPrice * 12 - m12TotalPrice)
        : null;

    pricing[studentCount] = {
      m12: m12PerChild,
      m12PerChild,
      m12TotalMonthly,
      m12TotalPrice,
      m6: m6PerChild,
      m6PerChild,
      m6TotalMonthly,
      m6TotalPrice,
      m1TotalPrice,
      m1PerChild,
      save: saveVal != null && saveVal > 0 ? saveVal : null,
      plans: { p12, p6, p1 }
    };
  });

  // Starter pack (no hardcoded offer price; offerPrice only if API sends it)
  const starterPackItem = raw.starterPacks?.[0];
  let starterPack = null;
  if (starterPackItem) {
    const regularPrice = starterPackItem.price != null ? Number(starterPackItem.price) : 0;
    const offerPrice =
      starterPackItem.offerPrice != null ? Number(starterPackItem.offerPrice) : regularPrice;

    starterPack = {
      id: starterPackItem.id,
      title: starterPackItem.title || 'Starter Pack',
      price: regularPrice.toFixed(2),
      was: regularPrice.toFixed(2),
      now: offerPrice.toFixed(2),
      hasOffer: offerPrice < regularPrice,
      description: starterPackItem.description || '-',
      paymentRouting: starterPackItem.paymentRouting || '-',
      items: Array.isArray(starterPackItem.items) ? starterPackItem.items : []
    };
  }

  // Terms
  const terms = Array.isArray(raw.terms)
    ? raw.terms.map((t) => ({
        id: String(t.id != null ? t.id : (t.name || 'term').toLowerCase()),
        name: t.name ? (t.name.toLowerCase().includes('term') ? t.name : `${t.name} term`) : '-',
        day: t.day ? capFirst(t.day) : primaryDay,
        startDate: t.startDate || null,
        endDate: t.endDate || null,
        start: t.startDate || null,
        end: t.endDate || null,
        exclusionDates: Array.isArray(t.exclusionDates) ? t.exclusionDates : [],
        totalSessions: t.totalSessions != null ? t.totalSessions : (t.sessionsMap?.length || 0),
        sessionsMap: Array.isArray(t.sessionsMap) ? t.sessionsMap : []
      }))
    : [];

  const parkingInfo = {
    hasParking: Boolean(raw.hasParking),
    parkingNote: raw.parkingNote || '',
    isCongested: Boolean(raw.isCongested)
  };

  // Derive age range from classes: min age to max age (e.g. "4–5" or "4–12")
  const allAges = [];
  scheduleClasses.forEach((c) => {
    const r = c.ageRange || parseClassAgeRange(c);
    if (r) {
      allAges.push(r.min, r.max);
    }
  });
  const minAge = allAges.length ? Math.min(...allAges) : 4;
  const maxAge = allAges.length ? Math.max(...allAges) : 12;
  const ageRange = minAge === maxAge ? `${minAge}` : `${minAge}–${maxAge}`;

  // Day index: Sunday=0, Monday=1, Tuesday=2, Wednesday=3, Thursday=4, Friday=5, Saturday=6
  const DAY_NAME_TO_INDEX = {
    sunday: 0,
    monday: 1,
    tuesday: 2,
    wednesday: 3,
    thursday: 4,
    friday: 5,
    saturday: 6
  };
  const primaryDayLower = (primaryDay || '').toLowerCase();
  const dayIndex = DAY_NAME_TO_INDEX[primaryDayLower] != null ? DAY_NAME_TO_INDEX[primaryDayLower] : 6;

  const apiDistance =
    raw.distanceMiles != null && Number.isFinite(Number(raw.distanceMiles))
      ? Number(raw.distanceMiles)
      : null;
  const apiDistanceDisplay = apiDistance != null ? `${apiDistance.toFixed(1)} mi` : '-';

  return {
    id: venueIdStr,
    venueId: rawId,
    name: formattedName,
    venueName: formattedName,
    area: formattedArea,
    address: raw.address || '-',
    postcode: raw.postal_code || raw.postcode || '-',
    postal_code: raw.postal_code || raw.postcode || '-',
    lat: Number(raw.latitude) || null,
    lng: Number(raw.longitude) || null,
    latitude: Number(raw.latitude) || null,
    longitude: Number(raw.longitude) || null,
    facility: raw.facility || '-',
    howToEnterFacility: raw.howToEnterFacility || '',
    parkingNote: raw.parkingNote || '',
    hasParking: Boolean(raw.hasParking),
    isCongested: Boolean(raw.isCongested),
    hasStarterPack: raw.starterPack !== false,
    starterPackHoldHours: Number(starterPackItem?.offerPriceDuration) || 24,
    distanceMiles: apiDistance,
    distanceDisplay: apiDistanceDisplay,
    mapDistanceDisplay: apiDistanceDisplay,
    parkingInfo,
    schedule: {
      day: primaryDay,
      classes: scheduleClasses
    },
    primaryDay,
    dayIndex,
    ageRange,
    classes: raw.classes,
    classList: scheduleClasses,
    venueManager: raw.venueManager || null,
    coaches: raw.coaches || [],
    creator: raw.creator || null,
    managerName: raw.venueManager?.fullName || raw.venueManager?.firstName || null,
    managerFirstName: raw.venueManager?.firstName || (raw.venueManager?.fullName ? raw.venueManager.fullName.split(' ')[0] : null),
    managerImage: raw.venueManager?.profile || raw.venueManager?.image || null,
    ratingData: raw.rating || null,
    pricing,
    starterPack,
    starterPacks: raw.starterPacks || [],
    terms,
    termGroups: raw.termGroups || [],
    paymentGroups: raw.paymentGroups || [],
    raw
  };
}

/**
 * Fetch dynamic venues and transform them into FindAClass UI format.
 * Falls back to static VENUES_DATA only if the API fails / is empty.
 */
export async function fetchDynamicVenues(forceRefresh = false) {
  if (cachedDynamicVenues && !forceRefresh) {
    return cachedDynamicVenues;
  }

  try {
    const rawVenues = await fetchVenues(forceRefresh);
    if (Array.isArray(rawVenues) && rawVenues.length > 0) {
      const transformed = rawVenues.map(transformApiVenue).filter(Boolean);
      cachedDynamicVenues = transformed;
      return transformed;
    }
    console.warn('[venueService] API returned 0 venues -> using static VENUES_DATA');
  } catch (error) {
    console.error('[venueService] LIVE API FAILED -> using static VENUES_DATA:', error);
  }

  return VENUES_DATA;
}

/* ------------------------------------------------------------------ */
/* Grouping / search / distance                                        */
/* ------------------------------------------------------------------ */

/**
 * Group venues by area for accordion navigation
 */
export function groupVenuesByArea(venues = []) {
  const groups = {};

  venues.forEach((venue) => {
    const area = toTitleCase(venue.area && venue.area !== '-' ? venue.area : 'Other Locations');
    if (!groups[area]) groups[area] = [];
    groups[area].push(venue);
  });

  return Object.entries(groups)
    .map(([name, venueList]) => ({
      name,
      count: venueList.length,
      venues: venueList
    }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

/**
 * Search venues by keyword/postcode across name, area, address, postal_code
 * (postcode compare ignores spaces: "SW10 0AB" == "sw100ab")
 */
export function searchVenues(venues = [], query = '') {
  const q = query.trim().toLowerCase();
  if (!q) return venues;
  const qNoSpace = q.replace(/\s+/g, '');

  return venues.filter((venue) => {
    const name = (venue.venueName || venue.name || '').toLowerCase();
    const area = (venue.area || '').toLowerCase();
    const address = (venue.address || '').toLowerCase();
    const postal = (venue.postal_code || venue.postcode || '').toLowerCase();

    return (
      name.includes(q) ||
      area.includes(q) ||
      address.includes(q) ||
      postal.includes(q) ||
      postal.replace(/\s+/g, '').includes(qNoSpace)
    );
  });
}

/**
 * Haversine distance in miles
 */
export function getDistanceMiles(lat1, lon1, lat2, lon2) {
  const R = 3958.8;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Closest venue to a lat/lng
 */
export function findNearestVenue(venues = [], userLat, userLng) {
  let nearest = null;
  let minDistance = Infinity;

  venues.forEach((venue) => {
    const lat = venue.lat != null ? venue.lat : venue.latitude;
    const lng = venue.lng != null ? venue.lng : venue.longitude;
    if (lat && lng) {
      const dist = getDistanceMiles(userLat, userLng, Number(lat), Number(lng));
      if (dist < minDistance) {
        minDistance = dist;
        nearest = { ...venue, calculatedDistanceMiles: dist };
      }
    }
  });

  return nearest;
}

/* ------------------------------------------------------------------ */
/* Postcode helpers (postcodes.io - free, no key, UK only)             */
/* ------------------------------------------------------------------ */

/**
 * "SW10 0AB" (full) or "W3" (outcode only) -> { lat, lng } | null
 */
export async function postcodeToCoords(postcode = '') {
  const clean = postcode.trim().replace(/\s+/g, ' ');
  if (!clean) return null;

  const isFull = /\d[A-Za-z]{2}$/.test(clean.replace(/\s/g, ''));
  const endpoint = isFull ? 'postcodes' : 'outcodes';

  try {
    const res = await fetch(
      `https://api.postcodes.io/${endpoint}/${encodeURIComponent(clean.replace(/\s/g, ''))}`
    );
    if (!res.ok) return null;
    const { result } = await res.json();
    if (!result || result.latitude == null) return null;
    return { lat: result.latitude, lng: result.longitude };
  } catch (err) {
    console.error('postcodeToCoords failed:', err);
    return null;
  }
}

/**
 * Browser lat/lng -> user's real nearest postcode (string) | null
 */
export async function coordsToPostcode(lat, lng) {
  try {
    const res = await fetch(`https://api.postcodes.io/postcodes?lon=${lng}&lat=${lat}&limit=1`);
    if (!res.ok) return null;
    const { result } = await res.json();
    return result?.[0]?.postcode || null;
  } catch (err) {
    console.error('coordsToPostcode failed:', err);
    return null;
  }
}

/**
 * Attach real distance from user coords to each venue and sort nearest first.
 * If coords is null, venues are returned unchanged.
 */
export function withDistance(venues = [], coords) {
  if (!coords) return venues;

  return venues
    .map((v) => {
      const d =
        v.lat != null && v.lng != null
          ? getDistanceMiles(coords.lat, coords.lng, Number(v.lat), Number(v.lng))
          : null;
      const display = d != null ? `${d.toFixed(1)} mi` : '-';
      return {
        ...v,
        distanceMiles: d,
        distanceDisplay: display,
        mapDistanceDisplay: display
      };
    })
    .sort((a, b) => (a.distanceMiles ?? Infinity) - (b.distanceMiles ?? Infinity));
}

/* ------------------------------------------------------------------ */
/* Other endpoints                                                     */
/* ------------------------------------------------------------------ */

/**
 * Fetch venue by ID or fallback by name.
 */
export async function fetchVenueByIdOrName(venueId = null, venueName = '') {
  const targetId = venueId;

  if (targetId) {
    try {
      const response = await fetch(`${BASE_URL}/api/open/find-class/venue/${targetId}`, {
        method: 'GET',
        redirect: 'follow'
      });
      if (response.ok) {
        const json = await response.json();
        if (json?.status === true && json?.data) {
          return transformApiVenue(json.data);
        }
      }
    } catch (err) {
      // fallback below
    }
  }

  const venues = await fetchDynamicVenues();
  if (Array.isArray(venues) && venues.length > 0) {
    if (targetId) {
      const match = venues.find(
        (v) => String(v.venueId) === String(targetId) || String(v.id) === String(targetId)
      );
      if (match) return match;
    }
    if (venueName) {
      const nameLower = venueName.toLowerCase();
      const match = venues.find(
        (v) =>
          (v.venueName && v.venueName.toLowerCase().includes(nameLower)) ||
          (v.name && v.name.toLowerCase().includes(nameLower)) ||
          (v.area && v.area.toLowerCase().includes(nameLower))
      );
      if (match) return match;
    }
    return venues[0];
  }

  return null;
}

/**
 * Shared JSON POST helper
 */
async function postJson(path, body) {
  const cleanBase = BASE_URL.replace(/\/+$/, '');
  const url = `${cleanBase}${path}`;
  const headers = { 'Content-Type': 'application/json' };

  const token =
    (typeof localStorage !== 'undefined' &&
      (localStorage.getItem('token') || localStorage.getItem('parentToken'))) ||
    null;
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
    redirect: 'follow'
  });

  const text = await response.text();
  let result = null;
  try {
    result = JSON.parse(text);
  } catch (parseErr) {
    console.error(`Non-JSON response from ${path}:`, text);
    throw new Error(`Unexpected server response (${response.status}). Please try again.`);
  }

  return { response, result };
}

/**
 * Book a free trial: POST /api/open/book-free-trial/create
 */
export async function bookFreeTrial(payload) {
  const response = await fetch(`${BASE_URL}/api/open/book-free-trial/create`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    redirect: 'follow'
  });
  const result = await response.json();

  if (!response.ok || result?.status === false) {
    throw new Error(result?.message || `Booking failed with status ${response.status}`);
  }

  return result;
}

/**
 * Book a membership: POST /api/open/book-membership/create
 */
export async function bookMembership(payload) {
  const response = await fetch(`${BASE_URL}/api/open/book-membership/create`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    redirect: 'follow'
  });
  const result = await response.json();

  if (!response.ok || result?.status === false) {
    throw new Error(result?.message || `Membership booking failed with status ${response.status}`);
  }

  // Store auth token in localStorage on successful registration
  if (result?.token && typeof localStorage !== 'undefined') {
    localStorage.setItem('authToken', result.token);
    localStorage.setItem('parentToken', result.token);
  }

  return result;
}

/**
 * Register a new parent account + save a draft (weekly membership OR holiday camp)
 * for cross-domain handoff: POST /api/parent/auth/register-with-draft
 * @param {Object} payload
 * @returns {Promise<Object>}
 */
export async function registerWithDraft(payload) {
  const cleanBase = BASE_URL.replace(/\/+$/, '');
  const url = `${cleanBase}/api/parent/auth/register-with-draft`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    redirect: 'follow'
  });

  const text = await response.text();
  let result = null;
  try {
    result = JSON.parse(text);
  } catch (parseErr) {
    console.error('Non-JSON response from /api/parent/auth/register-with-draft:', text);
    throw new Error(`Unexpected server response (${response.status}). Please try again.`);
  }

  if (!response.ok || result?.status === false) {
    const err = new Error(
      result?.message || result?.error || `Registration failed with status ${response.status}`
    );
    err.status = response.status;
    err.data = result;
    throw err;
  }

  return result;
}

/**
 * Exchange a one-time handoff code for parent auth token & draft info:
 * POST /api/parent/auth/exchange-handoff
 * @param {string} code
 * @returns {Promise<Object>}
 */
export async function exchangeHandoff(code) {
  if (!code || !String(code).trim()) {
    throw new Error('Missing handoff code.');
  }

  try {
    const { response, result } = await postJson('/api/parent/auth/exchange-handoff', {
      code: String(code).trim(),
    });

    if (!response.ok || result?.status === false) {
      throw new Error(result?.message || result?.error || `Handoff exchange failed (${response.status}).`);
    }

    return result;
  } catch (error) {
    console.error('Error in exchangeHandoff:', error);
    throw error;
  }
}

/**
 * Fetch server-calculated payment preview (pro-rata, first payment, recurring):
 * POST /api/open/book-membership/payment-preview
 * @param {{ venueId: number, classId: number, paymentPlanId: number, startDate: string, students: number }} params
 * @returns {Promise<Object|null>}
 */
export async function fetchMembershipPaymentPreview({
  venueId,
  classId,
  paymentPlanId,
  startDate,
  students = 1
}) {
  if (!venueId || !classId || !paymentPlanId || !startDate) return null;

  const cleanBase = BASE_URL.replace(/\/+$/, '');
  const url = `${cleanBase}/api/open/book-membership/payment-preview`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      venueId: Number(venueId),
      classId: Number(classId),
      paymentPlanId: Number(paymentPlanId),
      startDate: String(startDate).split('T')[0],
      students: Number(students) || 1
    }),
    redirect: 'follow'
  });

  const text = await response.text();
  let result = null;
  try {
    result = JSON.parse(text);
  } catch (_) {
    return null;
  }

  if (!response.ok || result?.status === false) {
    throw new Error(result?.message || `Failed to fetch payment preview (${response.status})`);
  }

  return result?.data || result || null;
}

/**
 * Payment preview via phone + OTP (old Doc 2 version, renamed to avoid clash):
 * POST /api/open/book-membership/payment-preview
 * @param {string} phoneNumber
 * @param {string} otp
 */
export async function fetchMembershipPaymentPreviewWithOtp(phoneNumber, otp) {
  if (!phoneNumber || !String(phoneNumber).trim()) {
    throw new Error('Please enter your mobile number.');
  }
  if (!otp || !String(otp).trim()) {
    throw new Error('Please enter the OTP code.');
  }

  try {
    const { response, result } = await postJson('/api/open/book-membership/payment-preview', {
      phoneNumber: String(phoneNumber).trim(),
      otp: String(otp).trim()
    });

    if (!response.ok || result?.status === false) {
      throw new Error(result?.message || 'Failed to fetch payment preview.');
    }

    return result;
  } catch (error) {
    console.error('Error in fetchMembershipPaymentPreviewWithOtp:', error);
    throw error;
  }
}

/**
 * Apply discount code: POST /api/open/discount/apply
 * @param {Object} params { starterPack, code }
 * @returns {Promise<Object>}
 */
export async function applyDiscountCode({ starterPack, code }) {
  if (!code || !String(code).trim()) {
    throw new Error('Please enter a discount code.');
  }

  const cleanBase = BASE_URL.replace(/\/+$/, '');
  const url = `${cleanBase}/api/open/discount/apply`;

  const payload = {
    starterPack: Number(starterPack) || 89.99,
    code: String(code).trim()
  };

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      redirect: 'follow'
    });

    const result = await response.json().catch(() => null);

    if (!response.ok || result?.status === false) {
      throw new Error(result?.message || 'Invalid discount code');
    }

    return result;
  } catch (error) {
    console.error('Error in applyDiscountCode:', error);
    throw error;
  }
}

/**
 * Check whether a parent account exists: POST /api/check-parent-email/
 */
export async function checkParentEmail(email) {
  if (!email || !email.trim()) {
    throw new Error('Please enter an email address.');
  }

  try {
    const { response, result } = await postJson('/api/check-parent-email/', {
      email: email.trim().toLowerCase()
    });

    if (!response.ok && response.status !== 400 && response.status !== 404) {
      throw new Error(result?.message || `Failed to verify email (${response.status}).`);
    }

    if (result?.status === false && result?.message) {
      throw new Error(result.message);
    }

    return {
      exists: Boolean(result?.exists),
      message: result?.message || '',
      data: result?.data || null
    };
  } catch (error) {
    console.error('Error in checkParentEmail:', error);
    throw error;
  }
}

/**
 * Parent login: POST /api/parent/auth/login
 * (falls back to legacy /api/parent/login/ if the new route returns 404)
 */
export async function loginParent(email, password, offerToken = '') {
  if (!email || !email.trim()) throw new Error('Please enter your email address.');
  if (!password) throw new Error('Please enter your password.');

  const body = {
    email: email.trim().toLowerCase(),
    password,
    ...(offerToken && String(offerToken).trim() ? { offerToken: String(offerToken).trim() } : {})
  };

  try {
    let { response, result } = await postJson('/api/parent/auth/login', body);

    if (response.status === 404) {
      ({ response, result } = await postJson('/api/parent/login/', body));
    }

    if (!response.ok || result?.status === false) {
      throw new Error(result?.message || 'Login failed. Please check your credentials.');
    }

    const token = result?.token || result?.data?.token || result?.data?.accessToken;
    if (token && typeof localStorage !== 'undefined') {
      localStorage.setItem('token', token);
      localStorage.setItem('parentToken', token);
      localStorage.setItem('parent_token', token);
    }

    return result;
  } catch (error) {
    console.error('Error in loginParent:', error);
    throw error;
  }
}

/**
 * Send parent SMS login code: POST /api/parent/auth/send-login-code
 */
export async function sendParentLoginCode(phoneNumber) {
  if (!phoneNumber || !String(phoneNumber).trim()) {
    throw new Error('Please enter your mobile number.');
  }

  try {
    const { response, result } = await postJson('/api/parent/auth/send-login-code', {
      phoneNumber: String(phoneNumber).trim()
    });

    if (!response.ok || result?.status === false) {
      throw new Error(result?.message || 'Failed to send login code. Please try again.');
    }

    return result;
  } catch (error) {
    console.error('Error in sendParentLoginCode:', error);
    throw error;
  }
}

/**
 * Verify parent SMS login code: POST /api/parent/auth/verify-login-code
 */
export async function verifyParentLoginCode(phoneNumber, code) {
  if (!phoneNumber || !String(phoneNumber).trim()) {
    throw new Error('Please enter your mobile number.');
  }
  if (!code || String(code).trim().length < 6) {
    throw new Error('Please enter the 6-digit code.');
  }

  try {
    const { response, result } = await postJson('/api/parent/auth/verify-login-code', {
      phoneNumber: String(phoneNumber).trim(),
      code: String(code).trim()
    });

    if (!response.ok || result?.status === false) {
      throw new Error(result?.message || 'Invalid login code. Please check and try again.');
    }

    const token = result?.token || result?.data?.token;
    if (token && typeof localStorage !== 'undefined') {
      localStorage.setItem('token', token);
      localStorage.setItem('parentToken', token);
    }

    return result;
  } catch (error) {
    console.error('Error in verifyParentLoginCode:', error);
    throw error;
  }
}

/**
 * Request password reset link: POST /api/parent/auth/password/forget
 * @param {string} email
 */
export async function requestPasswordReset(email) {
  if (!email || !String(email).trim()) {
    throw new Error('Please enter your email address.');
  }

  try {
    const { response, result } = await postJson('/api/parent/auth/password/forget', {
      email: String(email).trim().toLowerCase()
    });

    if (!response.ok || result?.status === false) {
      throw new Error(result?.message || 'Failed to send reset link. Please try again.');
    }

    return result;
  } catch (error) {
    console.error('Error in requestPasswordReset:', error);
    throw error;
  }
}

/**
 * Reset parent password: POST /api/parent/auth/password/reset
 * @param {string} token
 * @param {string} newPassword
 * @param {string} confirmPassword
 */
export async function resetParentPassword(token, newPassword, confirmPassword) {
  if (!token || !String(token).trim()) {
    throw new Error('Reset token is required.');
  }
  if (!newPassword || newPassword.length < 6) {
    throw new Error('Password must be at least 6 characters.');
  }
  if (newPassword !== confirmPassword) {
    throw new Error('Passwords do not match.');
  }

  try {
    const { response, result } = await postJson('/api/parent/auth/password/reset', {
      token: String(token).trim(),
      newPassword,
      confirmPassword
    });

    if (!response.ok || result?.status === false) {
      throw new Error(result?.message || 'Password reset failed. The link may have expired.');
    }

    return result;
  } catch (error) {
    console.error('Error in resetParentPassword:', error);
    throw error;
  }
}

/**
 * Create waiting list entry: POST /api/open/waiting-list/create
 */
export async function createWaitingListBooking(payload) {
  try {
    const { response, result } = await postJson('/api/open/waiting-list/create', payload);

    if (!response.ok || result?.status === false) {
      throw new Error(result?.message || `Waiting list submission failed with status ${response.status}`);
    }

    return result;
  } catch (error) {
    console.error('Error in createWaitingListBooking:', error);
    throw error;
  }
}

/**
 * Directions: GET /api/open/find-class/directions?venueId=&postal_code=
 */
export async function fetchDirections(venueId, postalCode) {
  if (!venueId) throw new Error('venueId is required to fetch directions.');

  const cleanBase = BASE_URL.replace(/\/+$/, '');
  const pCode = postalCode ? encodeURIComponent(postalCode.trim()) : '';
  const url = `${cleanBase}/api/open/find-class/directions?venueId=${venueId}&postal_code=${pCode}`;

  try {
    const response = await fetch(url, { method: 'GET', redirect: 'follow' });
    if (!response.ok) {
      throw new Error(`Failed to fetch directions: ${response.status} ${response.statusText}`);
    }

    const result = await response.json();
    return result?.data || null;
  } catch (error) {
    console.error('Error fetching directions from', url, error);
    throw error;
  }
}

/* ------------------------------------------------------------------ */
/* Parent auth helper + Holiday Camps                                  */
/* ------------------------------------------------------------------ */

export function getParentAuth() {
  let parentData = null;
  try {
    const raw = localStorage.getItem('parentData');
    if (raw) parentData = JSON.parse(raw);
  } catch (e) {
    parentData = null;
  }
  const token = localStorage.getItem('parentToken') || localStorage.getItem('parent_token') || localStorage.getItem('token') || '';
  let parentId = parentData?.id || parentData?._id || parentData?.parentAdminId || null;
  if (!parentId && token) {
    try {
      const parts = token.split('.');
      if (parts.length === 3) {
        const decoded = JSON.parse(atob(parts[1]));
        parentId = decoded.id || decoded.userId || decoded.parentId || null;
      }
    } catch (_) {}
  }
  return { parentId, parentData, token };
}

/**
 * Fetch Holiday Camps list:
 * GET /api/open/find-a-camp
 * @returns {Promise<Array|Object>}
 */
export async function fetchHolidayCamps() {
  const cleanBase = BASE_URL.replace(/\/+$/, '');
  const url = `${cleanBase}/api/open/find-a-camp`;

  const requestOptions = {
    method: 'GET',
    redirect: 'follow',
  };

  console.log(`[fetchHolidayCamps] Calling GET: ${url}`);
  try {
    const response = await fetch(url, requestOptions);

    if (!response.ok) {
      let errJson = null; try { errJson = await response.json(); } catch (_) {}
      throw new Error(errJson?.message || errJson?.error || `Failed to fetch holiday camps: ${response.status}`);
    }

    const text = await response.text();
    let result = null;
    try {
      result = JSON.parse(text);
    } catch (_) {
      throw new Error(`Invalid JSON response (${response.status})`);
    }

    return result?.data ?? result;
  } catch (error) {
    console.error('Error fetching holiday camps:', error);
    throw error;
  }
}

/**
 * Fetch Holiday Camp Directions:
 * GET /api/parent/holiday/directions?venueId=:venueId
 * @param {string|number} venueId
 * @param {string} [postalCode]
 * @returns {Promise<Object>}
 */
export async function fetchHolidayDirections(venueId, postalCode) {
  if (!venueId) {
    throw new Error('venueId is required to fetch holiday directions.');
  }

  const { token } = getParentAuth();
  const cleanBase = BASE_URL.replace(/\/+$/, '');
  const pCode = postalCode ? `&postal_code=${encodeURIComponent(postalCode.trim())}` : '';
  const url = `${cleanBase}/api/parent/holiday/directions?venueId=${venueId}${pCode}`;

  const myHeaders = new Headers();
  if (token) {
    myHeaders.append('Authorization', `Bearer ${token}`);
  }

  const requestOptions = {
    method: 'GET',
    headers: myHeaders,
    redirect: 'follow',
  };

  console.log(`[fetchHolidayDirections] Calling GET: ${url}`);
  try {
    let response = await fetch(url, requestOptions);

    if (!response.ok && response.status === 404) {
      const localhostUrl = `https://api.grabbite.com/api/parent/holiday/directions?venueId=${venueId}${pCode}`;
      try {
        const localRes = await fetch(localhostUrl, requestOptions);
        if (localRes.ok) response = localRes;
      } catch (_) {}
    }

    if (!response.ok) {
      let errJson = null; try { errJson = await response.json(); } catch (_) {} throw new Error(errJson?.message || errJson?.error || `Failed to fetch holiday directions: ${response.status}`);
    }

    const text = await response.text();
    let result = null;
    try {
      result = JSON.parse(text);
    } catch (_) {
      throw new Error(`Invalid JSON response (${response.status})`);
    }

    return result?.data ?? result;
  } catch (error) {
    console.error('Error fetching holiday directions:', error);
    throw error;
  }
}

/**
 * Fetch Holiday Camp Details by ID:
 * GET /api/open/find-a-camp/:campId
 * @param {string|number} campId
 * @returns {Promise<Object>}
 */
export async function fetchHolidayCampById(campId) {
  if (!campId) {
    throw new Error('campId is required to fetch camp details.');
  }

  const cleanBase = BASE_URL.replace(/\/+$/, '');
  const url = `${cleanBase}/api/open/find-a-camp/${campId}`;

  const requestOptions = {
    method: 'GET',
    redirect: 'follow',
  };

  console.log(`[fetchHolidayCampById] Calling GET: ${url}`);
  try {
    const response = await fetch(url, requestOptions);

    if (!response.ok) {
      let errJson = null; try { errJson = await response.json(); } catch (_) {}
      throw new Error(errJson?.message || errJson?.error || `Failed to fetch holiday camp ${campId}: ${response.status}`);
    }

    const text = await response.text();
    let result = null;
    try {
      result = JSON.parse(text);
    } catch (_) {
      throw new Error(`Invalid JSON response (${response.status})`);
    }

    return result?.data ?? result;
  } catch (error) {
    console.error(`Error fetching holiday camp ${campId}:`, error);
    throw error;
  }
}

/**
 * Book a holiday camp: POST /api/parent/holiday/book-a-camp/:parentAdminId
 */
export async function bookHolidayCamp(payload, parentAdminIdParam = null) {
  const { token, parentId } = getParentAuth();
  const parentAdminId = parentAdminIdParam || parentId;
  const myHeaders = new Headers();
  myHeaders.append('Content-Type', 'application/json');
  if (token) {
    myHeaders.append('Authorization', `Bearer ${token}`);
  }

  const cleanBase = (BASE_URL || 'https://api.grabbite.com/').replace(/\/+$/, '');
  const endpointPath = parentAdminId
    ? `/api/parent/holiday/book-a-camp/${encodeURIComponent(parentAdminId)}`
    : '/api/parent/holiday/book-a-camp';
  const url = `${cleanBase}${endpointPath}`;

  const requestOptions = {
    method: 'POST',
    headers: myHeaders,
    body: JSON.stringify(payload),
    redirect: 'follow',
  };

  console.log(`[bookHolidayCamp] Calling POST: ${url}`, payload);
  let response;
  try {
    response = await fetch(url, requestOptions);
    if (!response.ok && response.status === 404 && !cleanBase.includes('localhost:5000')) {
      const localhostUrl = `https://api.grabbite.com${endpointPath}`;
      try {
        const localRes = await fetch(localhostUrl, requestOptions);
        if (localRes.ok) response = localRes;
      } catch (_) {}
    }
  } catch (netErr) {
    if (!cleanBase.includes('localhost:5000')) {
      try {
        response = await fetch(`https://api.grabbite.com${endpointPath}`, requestOptions);
      } catch (_) {
        throw netErr;
      }
    } else {
      throw netErr;
    }
  }

  const text = await response.text();
  let result = null;
  try {
    result = JSON.parse(text);
  } catch (_) {
    result = { message: text };
  }

  if (!response.ok || result?.status === false) {
    throw new Error(result?.message || result?.error || `Failed to book holiday camp: ${response.status}`);
  }

  return result;
}

/**
 * Apply discount code for Holiday Camp:
 * POST /api/open/discount/apply
 * Payload: { "starterPack": 89.99, "code": "HZWK5R" }
 * @param {{ code: string, price?: number, starterPack?: number }} params
 * @returns {Promise<Object>}
 */
export async function applyHolidayDiscount({ code, price, starterPack }) {
  const myHeaders = new Headers();
  myHeaders.append("Content-Type", "application/json");

  const amount = Number(starterPack ?? price) || 0;
  const raw = JSON.stringify({
    starterPack: amount,
    code: String(code || "").trim()
  });

  const cleanBase = (BASE_URL || 'https://api.grabbite.com/').replace(/\/+$/, "");
  const url = `${cleanBase}/api/open/discount/apply`;

  const requestOptions = {
    method: "POST",
    headers: myHeaders,
    body: raw,
    redirect: "follow"
  };

  const response = await fetch(url, requestOptions);
  const result = await response.json().catch(() => ({}));
  if (!response.ok || result?.status === false) {
    throw new Error(result?.message || result?.error || "Invalid discount code");
  }
  return result;
}

/**
 * Add to holiday camp waiting list:
 * POST /api/open/book-holiday-camp/waiting-list/create
 * @param {Object} payload
 * @returns {Promise<Object>}
 */
export async function createHolidayWaitingList(payload) {
  const myHeaders = new Headers();
  myHeaders.append('Content-Type', 'application/json');

  const cleanBase = (BASE_URL || 'https://api.grabbite.com/').replace(/\/+$/, '');
  const url = `${cleanBase}/api/open/book-holiday-camp/waiting-list/create`;

  const requestOptions = {
    method: 'POST',
    headers: myHeaders,
    body: JSON.stringify(payload),
    redirect: 'follow',
  };

  console.log(`[createHolidayWaitingList] Calling POST: ${url}`, payload);
  const response = await fetch(url, requestOptions);

  const text = await response.text();
  let result = null;
  try {
    result = JSON.parse(text);
  } catch (_) {
    result = { message: text };
  }

  if (!response.ok || result?.status === false) {
    throw new Error(result?.message || result?.error || `Failed to add to holiday waiting list: ${response.status}`);
  }

  return result;
}

/**
 * Fetch Holiday Camp Uniform Product:
 * GET /api/open/book-holiday-camp/uniform-product
 * @returns {Promise<Object>}
 */
export async function fetchHolidayUniformProduct() {
  const token = localStorage.getItem('parentToken') || localStorage.getItem('token');
  const myHeaders = new Headers();
  if (token) {
    myHeaders.append('Authorization', `Bearer ${token}`);
  }

  const cleanBase = (BASE_URL || 'https://api.grabbite.com/').replace(/\/+$/, '');
  const url = `${cleanBase}/api/open/book-holiday-camp/uniform-product`;

  const requestOptions = {
    method: 'GET',
    headers: myHeaders,
    redirect: 'follow',
  };

  console.log(`[fetchHolidayUniformProduct] Calling GET: ${url}`);
  let response;
  try {
    response = await fetch(url, requestOptions);
    if (!response.ok && response.status === 404 && !cleanBase.includes('localhost:5000')) {
      const localhostUrl = 'https://api.grabbite.com/api/open/book-holiday-camp/uniform-product';
      try {
        const localRes = await fetch(localhostUrl, requestOptions);
        if (localRes.ok) response = localRes;
      } catch (_) {}
    }
  } catch (netErr) {
    if (!cleanBase.includes('localhost:5000')) {
      try {
        response = await fetch('https://api.grabbite.com/api/open/book-holiday-camp/uniform-product', requestOptions);
      } catch (_) {
        throw netErr;
      }
    } else {
      throw netErr;
    }
  }

  const text = await response.text();
  let result = null;
  try {
    result = JSON.parse(text);
  } catch (_) {
    result = { message: text };
  }

  if (!response.ok || result?.status === false) {
    throw new Error(result?.message || result?.error || `Failed to fetch holiday uniform product: ${response.status}`);
  }

  const uniformData = result?.data ?? result;
  console.log('[fetchHolidayUniformProduct] Uniform product loaded successfully:', uniformData);
  return uniformData;
}

/**
 * Fetch public pre-login offer preview for 1-to-1 or Birthday Party:
 * GET /api/parent/offers/:offerToken
 */
export async function fetchPublicOfferPreview(offerToken) {
  if (!offerToken) {
    return { httpStatus: 404, ok: false, message: 'Offer token is missing.', data: null };
  }

  const cleanBase = BASE_URL.replace(/\/+$/, '');
  const url = `${cleanBase}/api/parent/offers/${encodeURIComponent(String(offerToken).trim())}`;

  const response = await fetch(url, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
    redirect: 'follow',
  });

  const text = await response.text();
  let json = {};
  if (text) {
    try {
      json = JSON.parse(text);
    } catch {
      json = { message: text };
    }
  }

  return {
    httpStatus: response.status,
    ok: response.ok && json?.status !== false,
    message: json?.message || json?.error || '',
    data: json?.data || (response.ok ? json : null),
  };
}

/**
 * Register a new parent account for an Offer link:
 * POST /api/parent/auth/register
 * Payload: { email, password, offerToken }
 * Response: { token, redirectUrl }
 */
export async function registerOfferAccount({ email, password, offerToken = '' }) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail) throw new Error('Please enter your email address.');
  if (!password) throw new Error('Please enter a password.');

  const { response, result } = await postJson('/api/parent/auth/register', {
    email: cleanEmail,
    password,
    offerToken: String(offerToken || '').trim(),
  });

  if (!response.ok || result?.status === false) {
    throw new Error(
      result?.message || result?.error || `Registration failed (${response.status}).`
    );
  }

  const token = result?.data?.token || result?.token || result?.data?.accessToken || '';
  const admin = result?.data?.admin || result?.admin || null;
  if (token && typeof localStorage !== 'undefined') {
    localStorage.setItem('token', token);
    localStorage.setItem('parentToken', token);
    localStorage.setItem('parent_token', token);
    if (admin) {
      localStorage.setItem('parentData', JSON.stringify(admin));
    }
  }

  return {
    raw: result,
    token,
    admin,
    code: result?.data?.code || result?.code || '',
    redirectUrl: result?.data?.redirectUrl || result?.redirectUrl || '',
  };
}