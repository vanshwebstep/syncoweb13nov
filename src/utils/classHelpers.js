/**
 * Shared helpers for normalizing venue classes, formatting session times,
 * and matching a child's age to the actual classes offered at a venue.
 */

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const LEVEL_AGE_MAP = [
  { key: 'beginner', min: 4, max: 5, id: '4-5', label: '4–5 Years', slotKey: '4–5s', defaultLevel: 'Beginner' },
  { key: 'intermediate', min: 6, max: 7, id: '6-7', label: '6–7 Years', slotKey: '6–7s', defaultLevel: 'Intermediate' },
  { key: 'advanced', min: 8, max: 9, id: '8-9', label: '8–9 Years', slotKey: '8–9s', defaultLevel: 'Advanced' },
  { key: 'pro', min: 10, max: 12, id: '10-12', label: '10–12 Years', slotKey: '10–12s', defaultLevel: 'Pro' }
];

export function capFirst(str = '') {
  const s = String(str || '').trim();
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
}

export function getShortDay(day = '') {
  const cap = capFirst(day);
  return cap ? cap.slice(0, 3) : '';
}

export function ageToAgeId(minAge, maxAge) {
  const mid = (Number(minAge) + Number(maxAge ?? minAge)) / 2;
  if (mid < 6) return '4-5';
  if (mid < 8) return '6-7';
  if (mid < 10) return '8-9';
  return '10-12';
}

export function ageToSlotKey(age) {
  if (age == null) return null;
  if (age >= 4 && age <= 5) return '4–5s';
  if (age >= 6 && age <= 7) return '6–7s';
  if (age >= 8 && age <= 9) return '8–9s';
  if (age >= 10 && age <= 12) return '10–12s';
  return null;
}

/**
 * Parse age range from class object or string.
 * Avoids misinterpreting generic names like "Class 1" as age 1; falls back to `level` (e.g. Beginner -> 4-5 Years).
 */
export function parseClassAgeRange(clsOrStr, fallbackLevel = '') {
  const isObj = clsOrStr && typeof clsOrStr === 'object';

  if (isObj && clsOrStr.minAge != null && clsOrStr.maxAge != null) {
    const min = Number(clsOrStr.minAge);
    const max = Number(clsOrStr.maxAge);
    if (Number.isFinite(min) && Number.isFinite(max)) {
      return {
        min: Math.min(min, max),
        max: Math.max(min, max),
        id: ageToAgeId(min, max),
        label: min === max ? `${min} Years` : `${Math.min(min, max)}–${Math.max(min, max)} Years`,
        isFallback: false
      };
    }
  }

  const candidates = isObj
    ? [clsOrStr.ageSimple, clsOrStr.ages, clsOrStr.className, clsOrStr.ageGroup, clsOrStr.level]
    : [clsOrStr];

  for (const raw of candidates) {
    const str = String(raw || '').trim();
    if (!str) continue;

    // Match explicit age range like "4-5", "4–5 Years", "6 to 7", "8-12"
    const rangeMatch = str.match(/(\d{1,2})\s*(?:[-–—]|to)\s*(\d{1,2})/i);
    if (rangeMatch) {
      const a = Number(rangeMatch[1]);
      const b = Number(rangeMatch[2]);
      const min = Math.min(a, b);
      const max = Math.max(a, b);
      return {
        min,
        max,
        id: ageToAgeId(min, max),
        label: `${min}–${max} Years`,
        isFallback: false
      };
    }

    // Match "12+ years" or "5 years"
    const yearMatch =
      str.match(/\b(\d{1,2})\s*\+\s*(?:years?|yrs?)?\b/i) ||
      str.match(/\b(\d{1,2})\s*(?:years?|yrs?)\b/i);
    if (yearMatch) {
      const n = Number(yearMatch[1]);
      const isPlus = /\+/.test(yearMatch[0]);
      const max = isPlus ? Math.max(n + 4, 16) : n;
      return {
        min: n,
        max,
        id: ageToAgeId(n, max),
        label: isPlus ? `${n}+ Years` : `${n} Years`,
        isFallback: false
      };
    }
  }

  // Fallback to level (e.g. Beginner -> 4-5 Years, Intermediate -> 6-7 Years, etc.)
  const levelStr = [
    isObj ? clsOrStr.level : '',
    fallbackLevel,
    isObj ? clsOrStr.ageGroup : '',
    isObj ? clsOrStr.className : '',
    !isObj ? clsOrStr : ''
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  for (const entry of LEVEL_AGE_MAP) {
    if (levelStr.includes(entry.key)) {
      return {
        min: entry.min,
        max: entry.max,
        id: entry.id,
        label: entry.label,
        isFallback: false
      };
    }
  }

  return null;
}

export function getClassAgeLabel(cls, fallback = '') {
  if (!cls) return fallback;
  const range = parseClassAgeRange(cls);
  if (range?.label) return range.label;
  return cls.ageSimple || cls.ages || cls.className || cls.ageGroup || fallback;
}

function parseSingleTime(raw = '') {
  const m = String(raw || '').trim().match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/i);
  if (!m) return null;
  const hour = String(Number(m[1]));
  const mins = m[2] != null ? m[2] : '00';
  const meridiem = m[3] ? m[3].toLowerCase() : '';
  return { hour, mins, meridiem, text: `${hour}:${mins}${meridiem}` };
}

/**
 * Format a class time range cleanly, e.g.:
 * startTime: "09:30 AM", endTime: "10:30 AM" -> "9:30 – 10:30am"
 */
export function formatClassTimeRange(cls) {
  if (!cls) return '';
  if (cls.startTime && cls.endTime) {
    const s = parseSingleTime(cls.startTime);
    const e = parseSingleTime(cls.endTime);
    if (s && e) {
      if (s.meridiem && e.meridiem && s.meridiem === e.meridiem) {
        return `${s.hour}:${s.mins} – ${e.hour}:${e.mins}${e.meridiem}`;
      }
      return `${s.text} – ${e.text}`;
    }
    return `${cls.startTime} – ${cls.endTime}`;
  }

  const rawTime = String(cls.time || '').trim();
  if (rawTime && rawTime !== '-') {
    const parts = rawTime.split(/\s*[-–—]\s*/);
    if (parts.length === 2) {
      const s = parseSingleTime(parts[0]);
      const e = parseSingleTime(parts[1]);
      if (s && e) {
        if (s.meridiem && e.meridiem && s.meridiem === e.meridiem) {
          return `${s.hour}:${s.mins} – ${e.hour}:${e.mins}${e.meridiem}`;
        }
        return `${s.text} – ${e.text}`;
      }
    }
    const single = parseSingleTime(rawTime);
    return single ? single.text : rawTime;
  }

  if (cls.startTime) {
    const s = parseSingleTime(cls.startTime);
    return s ? s.text : String(cls.startTime).trim();
  }

  return '';
}

export function formatClassStartTime(cls) {
  if (!cls) return '';
  if (cls.startTime) {
    const s = parseSingleTime(cls.startTime);
    return s ? s.text : String(cls.startTime).trim();
  }
  const rawTime = String(cls.time || '').trim();
  if (rawTime && rawTime !== '-') {
    const first = rawTime.split(/\s*[-–—]\s*/)[0];
    const s = parseSingleTime(first);
    if (s) return s.text;
    // Handle case like "9:30 – 10:30am" where meridiem is only on end
    const rangeEndMeridiem = rawTime.match(/(am|pm)\s*$/i)?.[1]?.toLowerCase() || '';
    const firstNoMeridiem = parseSingleTime(`${first}${rangeEndMeridiem}`);
    return firstNoMeridiem ? firstNoMeridiem.text : first.trim();
  }
  return '';
}

export function getClassDay(cls, venue) {
  const raw =
    cls?.day ||
    venue?.primaryDay ||
    venue?.schedule?.day ||
    (venue?.classes && typeof venue.classes === 'object' ? Object.keys(venue.classes)[0] : '') ||
    '';
  return capFirst(raw);
}

/**
 * Normalize and deduplicate all classes belonging to a venue from any API/UI shape
 * (`selectedClass.venueClasses`, `venue.schedule.classes`, `venue.classes`, `selectedClass`).
 */
export function getVenueClassesList(venue, selectedClass = null) {
  const rawList = [];

  const pushRaw = (item, fallbackDay = '') => {
    if (!item || typeof item !== 'object') return;
    rawList.push({
      ...item,
      day: item.day || fallbackDay || ''
    });
  };

  if (Array.isArray(selectedClass?.venueClasses)) {
    selectedClass.venueClasses.forEach((c) => pushRaw(c));
  }
  if (Array.isArray(venue?.venueClasses)) {
    venue.venueClasses.forEach((c) => pushRaw(c));
  }
  if (Array.isArray(venue?.schedule?.classes)) {
    venue.schedule.classes.forEach((c) => pushRaw(c, venue?.schedule?.day));
  }
  if (Array.isArray(venue?.classList)) {
    venue.classList.forEach((c) => pushRaw(c, venue?.primaryDay));
  }
  if (venue?.classes && typeof venue.classes === 'object' && !Array.isArray(venue.classes)) {
    Object.entries(venue.classes).forEach(([dayKey, list]) => {
      if (Array.isArray(list)) {
        list.forEach((c) => pushRaw(c, capFirst(dayKey)));
      }
    });
  }
  if (selectedClass) {
    pushRaw(selectedClass);
  }

  const byId = new Map();
  const order = [];

  rawList.forEach((raw, idx) => {
    const nested = raw.rawClass && typeof raw.rawClass === 'object' ? raw.rawClass : {};
    const mergedRaw = { ...nested, ...raw };
    const idNum = mergedRaw.classId ?? mergedRaw.id ?? mergedRaw.classScheduleId;
    const key = idNum != null ? String(idNum) : `idx-${idx}-${mergedRaw.className || ''}-${mergedRaw.startTime || mergedRaw.time || ''}`;

    const existing = byId.get(key) || {};
    const combined = {
      ...existing,
      ...mergedRaw,
      day: mergedRaw.day || existing.day || '',
      startTime: mergedRaw.startTime || existing.startTime || '',
      endTime: mergedRaw.endTime || existing.endTime || '',
      time: mergedRaw.time && mergedRaw.time !== '-' ? mergedRaw.time : (existing.time || ''),
      level: mergedRaw.level && mergedRaw.level !== '-' ? mergedRaw.level : (existing.level || ''),
      className: mergedRaw.className || existing.className || '',
      ageSimple: mergedRaw.ageSimple || existing.ageSimple || '',
      ageGroup: mergedRaw.ageGroup || existing.ageGroup || ''
    };

    if (!byId.has(key)) {
      order.push(key);
    }
    byId.set(key, combined);
  });

  return order.map((key) => {
    const c = byId.get(key);
    const numericId = Number(c.classId ?? c.id ?? c.classScheduleId) || null;
    const day = getClassDay(c, venue);
    const shortDay = getShortDay(day);
    const formattedTime = formatClassTimeRange(c);
    const formattedStartTime = formatClassStartTime(c);
    const ageRange = parseClassAgeRange(c);
    const ageLabel = ageRange?.label || c.ageSimple || c.className || c.ageGroup || '';

    const spotsRaw =
      c.spacesLeft != null
        ? Number(c.spacesLeft)
        : c.spotsLeft != null
        ? Number(c.spotsLeft)
        : c.capacity != null
        ? Number(c.capacity)
        : null;
    const spacesLeft = spotsRaw != null && Number.isFinite(spotsRaw) ? Math.max(0, spotsRaw) : null;
    const isFull =
      c.statusType === 'full' ||
      String(c.status || '').toLowerCase().includes('full') ||
      spacesLeft === 0;

    return {
      ...c,
      id: String(numericId ?? key),
      classId: numericId,
      classScheduleId: numericId,
      day,
      shortDay,
      time: formattedTime || c.time || '',
      formattedTime,
      formattedStartTime,
      ageRange,
      ageLabel,
      spacesLeft,
      isFull,
      allowFreeTrial: c.allowFreeTrial !== false
    };
  });
}

/**
 * Find the best class at this venue matching `age`.
 * Returns `null` if no class at this venue covers `age`.
 */
export function findMatchingClassForAge(
  venueClasses = [],
  age,
  preferredClassId = null,
  { preferFreeTrial = false } = {}
) {
  if (age == null || !Array.isArray(venueClasses) || venueClasses.length === 0) return null;

  const matches = venueClasses.filter((cls) => {
    const r = cls.ageRange || parseClassAgeRange(cls);
    return r && !r.isFallback && age >= r.min && age <= r.max;
  });

  if (matches.length === 0) return null;

  if (preferredClassId != null) {
    const preferred = matches.find(
      (c) => String(c.classId ?? c.id) === String(preferredClassId)
    );
    if (preferred) {
      if (!preferFreeTrial || (preferred.allowFreeTrial && !preferred.isFull)) {
        return preferred;
      }
    }
  }

  if (preferFreeTrial) {
    const trialOpen = matches.find((c) => c.allowFreeTrial && !c.isFull);
    if (trialOpen) return trialOpen;
    const open = matches.find((c) => !c.isFull);
    if (open) return open;
  }

  return matches[0];
}

/**
 * Format a compact summary of classes offered at the venue, e.g.
 * "4–5 Years (Sat 9:30 – 10:30am)"
 */
export function formatVenueClassesSummary(venueClasses = []) {
  if (!Array.isArray(venueClasses) || venueClasses.length === 0) return '';
  return venueClasses
    .map((c) => {
      const label = c.ageLabel || getClassAgeLabel(c);
      const dayTime = [c.shortDay, c.formattedTime || formatClassTimeRange(c)].filter(Boolean).join(' ');
      return dayTime ? `${label} (${dayTime})` : label;
    })
    .filter(Boolean)
    .join(', ');
}

export function toLocalIsoDate(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function normalizeIsoDate(raw) {
  if (!raw) return null;
  const match = String(raw).trim().match(/^(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : null;
}

/**
 * Returns true if `isoDate` (YYYY-MM-DD) is strictly before today,
 * OR is today and the class's startTime has already passed.
 */
export function isSessionExpired(isoDate, cls = null) {
  const norm = normalizeIsoDate(isoDate);
  if (!norm) return true;
  const now = new Date();
  const todayIso = toLocalIsoDate(now);
  if (norm < todayIso) return true;
  if (norm > todayIso) return false;

  // Same day: check if startTime has passed
  const rawStart =
    cls?.startTime ||
    (cls?.time && cls.time !== '-' ? String(cls.time).split(/\s*[-–—]\s*/)[0] : '');
  const m = String(rawStart || '').trim().match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/i);
  if (!m) return false;
  let hour = Number(m[1]);
  const mins = Number(m[2] || 0);
  const mer = (m[3] || '').toLowerCase();
  if (mer === 'pm' && hour < 12) hour += 12;
  if (mer === 'am' && hour === 12) hour = 0;
  const sessionMins = hour * 60 + mins;
  const nowMins = now.getHours() * 60 + now.getMinutes();
  return nowMins >= sessionMins;
}

/**
 * Compute next upcoming ISO date string (YYYY-MM-DD) for a weekday name.
 */
export function getNextWeekdayIso(dayName = 'Saturday', cls = null) {
  const targetIdx = DAY_NAMES.findIndex((d) => d.toLowerCase() === String(dayName || '').toLowerCase());
  const idx = targetIdx !== -1 ? targetIdx : 6;
  const d = new Date();
  let diff = (idx - d.getDay() + 7) % 7;
  if (diff === 0 && isSessionExpired(toLocalIsoDate(d), cls)) {
    diff = 7;
  } else if (diff === 0) {
    diff = 7;
  }
  d.setDate(d.getDate() + diff);
  return toLocalIsoDate(d);
}
