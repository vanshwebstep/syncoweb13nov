import React, { useState, useEffect, useMemo, useRef } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import WhoJoining from "./components/WhoJoining";
import WaitingListConfirmed from "./components/WaitingListConfirmed";
import { VENUES_DATA } from "../../data/findAClassData";
import {
  fetchDynamicVenues,
  fetchClassById,
  getDistanceMiles,
  getAgeId,
  getParentPortalLoginUrl,
} from "../../services/venueService";
import {
  getVenueClassesList,
  formatClassTimeRange,
  formatClassStartTime,
  getShortDay,
  capFirst,
  LEVEL_AGE_MAP,
} from "../../utils/classHelpers";
import "./waitinglist-translated.css";

function getChildAgeId(kid) {
  if (!kid) return null;
  if (kid.group) {
    return getAgeId(kid.group);
  }
  const d = Number(kid.dd);
  const m = Number(kid.mm);
  const y = Number(kid.yyyy);
  if (!d || !m || !y || String(kid.yyyy).length !== 4) return null;
  const dt = new Date(y, m - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d || dt > new Date()) {
    return null;
  }
  const now = new Date();
  let age = now.getFullYear() - dt.getFullYear();
  const md = now.getMonth() - dt.getMonth();
  if (md < 0 || (md === 0 && now.getDate() < dt.getDate())) age--;
  return getAgeId(String(age));
}

function normalizeVenue(apiVenue, selectedClass) {
  if (!apiVenue && !selectedClass) return null;

  const baseVenue = apiVenue || selectedClass?.venue || {};
  const vId = Number(baseVenue.venueId || baseVenue.id || selectedClass?.venue?.id) || 5;
  const vName =
    selectedClass?.venue?.name ||
    baseVenue.venueName ||
    baseVenue.name ||
    "Samba Venue";
  const address =
    selectedClass?.venue?.address ||
    baseVenue.address ||
    (baseVenue.area && baseVenue.area !== "-" ? `${baseVenue.area}, UK` : "");
  const phone = baseVenue.phone || "020 7205 2723";

  const venueClasses = getVenueClassesList(baseVenue, selectedClass);
  const slots = {};

  venueClasses.forEach((cls) => {
    const r = cls.ageRange;
    const t = cls.formattedTime || formatClassTimeRange(cls);
    if (!r || !t) return;
    LEVEL_AGE_MAP.forEach((lvl) => {
      if (r.min <= lvl.max && r.max >= lvl.min && !slots[lvl.slotKey]) {
        slots[lvl.slotKey] = t;
      }
    });
  });

  // Ensure selectedClass time wins for its own age slot(s)
  if (selectedClass) {
    const selNorm = venueClasses.find(
      (c) => String(c.classId ?? c.id) === String(selectedClass.classId ?? selectedClass.id)
    );
    const r = selNorm?.ageRange;
    const t = selNorm?.formattedTime || formatClassTimeRange(selectedClass);
    if (r && t) {
      LEVEL_AGE_MAP.forEach((lvl) => {
        if (r.min <= lvl.max && r.max >= lvl.min) {
          slots[lvl.slotKey] = t;
        }
      });
    }
  }

  const primaryCls =
    (selectedClass &&
      venueClasses.find(
        (c) => String(c.classId ?? c.id) === String(selectedClass.classId ?? selectedClass.id)
      )) ||
    venueClasses[0] ||
    selectedClass ||
    null;

  const rawDay = primaryCls?.day || baseVenue.primaryDay || baseVenue.schedule?.day || "";
  const capDay = capFirst(rawDay);
  const primaryDay = capDay ? (capDay.endsWith("s") ? capDay : `${capDay}s`) : "";
  const shortDay = getShortDay(capDay);
  const startTime = formatClassStartTime(primaryCls);

  return {
    ...baseVenue,
    id: vId,
    venueId: vId,
    name: vName,
    address,
    phone,
    day: primaryDay,
    shortDay,
    time: startTime,
    slots,
    venueClasses,
    selectedClassId: selectedClass?.classId || selectedClass?.id || primaryCls?.classId || null
  };
}

const Waitinglist = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const venueParam = searchParams.get('venue') || searchParams.get('venueId') || '5';
  const classIdParam = searchParams.get('classId');

  const initialVenue = useMemo(() => {
    const raw =
      VENUES_DATA.find(
        (v) =>
          String(v.id) === String(venueParam) ||
          (v.name && v.name.toLowerCase().includes(venueParam.toLowerCase()))
      ) || VENUES_DATA[0];
    return normalizeVenue(raw, null);
  }, [venueParam]);

  const [venue, setVenue] = useState(initialVenue);
  const [allVenues, setAllVenues] = useState(VENUES_DATA);
  const [selectedClass, setSelectedClass] = useState(null);
  const [confirmed, setConfirmed] = useState(null);

  const fetchedClassIdRef = useRef(null);
  const fetchedVenueRef = useRef(null);
  const selectedClassRef = useRef(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [confirmed]);

  // Load dynamic venue and class by ID (same API as booking flow)
  useEffect(() => {
    if (venueParam && fetchedVenueRef.current !== venueParam) {
      fetchedVenueRef.current = venueParam;
      fetchDynamicVenues()
        .then((dynamicVenues) => {
          if (Array.isArray(dynamicVenues) && dynamicVenues.length > 0) {
            setAllVenues(dynamicVenues);
            const match = dynamicVenues.find(
              (v) =>
                String(v.id) === String(venueParam) ||
                String(v.venueId) === String(venueParam) ||
                (v.name && v.name.toLowerCase().includes(venueParam.toLowerCase())) ||
                (v.venueName && v.venueName.toLowerCase().includes(venueParam.toLowerCase()))
            );
            if (match) {
              setVenue((prev) => normalizeVenue(match, selectedClassRef.current) || prev);
            }
          }
        })
        .catch((err) => console.warn('Could not load dynamic venues in Waitinglist:', err));
    }

    if (classIdParam && fetchedClassIdRef.current !== classIdParam) {
      fetchedClassIdRef.current = classIdParam;
      fetchClassById(classIdParam)
        .then((cls) => {
          if (cls) {
            console.log('Waitinglist loaded class by ID:', cls);
            selectedClassRef.current = cls;
            setSelectedClass(cls);
            setVenue((prev) => normalizeVenue(prev, cls) || prev);
          }
        })
        .catch((err) => console.warn('Could not load class by ID in Waitinglist:', err));
    }
  }, [venueParam, classIdParam]);

  const nearbyVenues = useMemo(() => {
    if (!Array.isArray(allVenues) || allVenues.length === 0) return [];
    const currentId = String(venue?.venueId || venue?.id || '');
    const curLat = venue?.lat != null ? Number(venue.lat) : (venue?.latitude != null ? Number(venue.latitude) : null);
    const curLng = venue?.lng != null ? Number(venue.lng) : (venue?.longitude != null ? Number(venue.longitude) : null);
    const targetAgeId = getChildAgeId(confirmed?.kids?.[0]);

    return allVenues
      .filter((v) => String(v.venueId || v.id) !== currentId)
      .map((v) => {
        const classes = v.schedule?.classes || [];
        const openClasses = classes.filter(
          (c) =>
            c.statusType !== 'full' &&
            !String(c.status || '').toLowerCase().includes('full') &&
            (c.spacesLeft == null || Number(c.spacesLeft) > 0)
        );
        if (openClasses.length === 0) return null;

        const bestClass =
          (targetAgeId && openClasses.find((c) => c.allowFreeTrial && c.ageId === targetAgeId)) ||
          (targetAgeId && openClasses.find((c) => c.ageId === targetAgeId)) ||
          openClasses.find((c) => c.allowFreeTrial) ||
          openClasses[0];

        const vLat = v.lat != null ? Number(v.lat) : (v.latitude != null ? Number(v.latitude) : null);
        const vLng = v.lng != null ? Number(v.longitude) : (v.longitude != null ? Number(v.longitude) : null);
        const dist =
          curLat && curLng && vLat && vLng
            ? getDistanceMiles(curLat, curLng, vLat, vLng)
            : v.distanceMiles != null && Number.isFinite(Number(v.distanceMiles))
            ? Number(v.distanceMiles)
            : null;

        const shortDay = (bestClass?.day || v.primaryDay || '').slice(0, 3);
        const slot = bestClass ? `${shortDay} ${bestClass.time || ''}`.trim() : '';

        return {
          id: v.venueId || v.id,
          venueId: v.venueId || v.id,
          classId: bestClass?.classId || bestClass?.id || '',
          name: v.venueName || v.name || (v.area && v.area !== '-' ? v.area : 'Samba Venue'),
          distance:
            dist != null
              ? `${dist.toFixed(1)} mi`
              : v.distanceDisplay && v.distanceDisplay !== '-'
              ? v.distanceDisplay
              : null,
          slot,
          ageGroup: bestClass?.ageSimple || bestClass?.className || '',
          hasFreeTrial: Boolean(bestClass?.allowFreeTrial),
          _dist: dist,
        };
      })
      .filter(Boolean)
      .sort((a, b) => (a._dist ?? Infinity) - (b._dist ?? Infinity))
      .slice(0, 2);
  }, [allVenues, venue, confirmed]);

  return (
    <div className="waitinglist-page-container">
      <main className="w-full overflow-x-hidden">
        {confirmed ? (
          <WaitingListConfirmed
            {...confirmed}
            nearby={nearbyVenues}
            onTrial={(v) => {
              const targetVenue = v?.venueId || v?.id || '';
              const cId = v?.classId ? `&classId=${encodeURIComponent(v.classId)}` : '';
              const path = v?.hasFreeTrial !== false ? '/book-trial' : '/book-membership';
              navigate(`${path}?venue=${encodeURIComponent(targetVenue)}${cId}`);
            }}
            onAccount={() => window.open(getParentPortalLoginUrl(), '_blank', 'noopener,noreferrer')}
            onManage={() => window.open(getParentPortalLoginUrl(), '_blank', 'noopener,noreferrer')}
          />
        ) : (
          <WhoJoining
            venue={venue}
            selectedClass={selectedClass}
            onComplete={setConfirmed}
            onExit={() => navigate('/find-a-class')}
          />
        )}
      </main>
    </div>
  );
};

export default Waitinglist;
