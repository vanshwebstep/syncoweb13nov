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
  if (!apiVenue) return null;

  const vId = Number(apiVenue.venueId || apiVenue.id) || 5;
  const vName = apiVenue.venueName || apiVenue.name || "Samba Venue";
  const address = apiVenue.address || `${apiVenue.area || 'London'}, UK`;
  const phone = apiVenue.phone || "020 7205 2723";

  // Build slots from classes if available
  const slots = {
    "4–5s": "4:00 – 5:00pm",
    "6–7s": "5:00 – 6:00pm",
    "8–9s": "6:00 – 7:00pm",
    "10–12s": "7:00 – 8:00pm",
  };

  let primaryDay = "Saturdays";
  let shortDay = "Sat";

  const classes = apiVenue.schedule?.classes || [];
  if (classes.length > 0) {
    primaryDay = classes[0].day ? `${classes[0].day}s` : "Saturdays";
    shortDay = classes[0].day ? classes[0].day.slice(0, 3) : "Sat";
    classes.forEach((c) => {
      const name = (c.className || c.ageGroup || '').toLowerCase();
      if (name.includes('4') || name.includes('5')) slots["4–5s"] = c.time || slots["4–5s"];
      if (name.includes('6') || name.includes('7')) slots["6–7s"] = c.time || slots["6–7s"];
      if (name.includes('8') || name.includes('9')) slots["8–9s"] = c.time || slots["8–9s"];
      if (name.includes('10') || name.includes('11') || name.includes('12')) slots["10–12s"] = c.time || slots["10–12s"];
    });
  } else if (apiVenue.classes && typeof apiVenue.classes === 'object') {
    const dayKeys = Object.keys(apiVenue.classes);
    if (dayKeys.length > 0) {
      primaryDay = dayKeys[0].charAt(0).toUpperCase() + dayKeys[0].slice(1) + "s";
      shortDay = dayKeys[0].slice(0, 3).toUpperCase();
      const firstDayClasses = apiVenue.classes[dayKeys[0]] || [];
      firstDayClasses.forEach((c) => {
        const name = (c.className || '').toLowerCase();
        if (name.includes('4') || name.includes('5')) slots["4–5s"] = c.time || slots["4–5s"];
        if (name.includes('6') || name.includes('7')) slots["6–7s"] = c.time || slots["6–7s"];
        if (name.includes('8') || name.includes('9')) slots["8–9s"] = c.time || slots["8–9s"];
        if (name.includes('10') || name.includes('11') || name.includes('12')) slots["10–12s"] = c.time || slots["10–12s"];
      });
    }
  }

  if (selectedClass) {
    if (selectedClass.day) {
      const capDay = selectedClass.day.charAt(0).toUpperCase() + selectedClass.day.slice(1);
      primaryDay = `${capDay}s`;
      shortDay = selectedClass.day.slice(0, 3).charAt(0).toUpperCase() + selectedClass.day.slice(1, 3);
    }
    const name = (selectedClass.className || selectedClass.ageGroup || '').toLowerCase();
    if (name.includes('4') || name.includes('5')) slots["4–5s"] = selectedClass.time || slots["4–5s"];
    if (name.includes('6') || name.includes('7')) slots["6–7s"] = selectedClass.time || slots["6–7s"];
    if (name.includes('8') || name.includes('9')) slots["8–9s"] = selectedClass.time || slots["8–9s"];
    if (name.includes('10') || name.includes('11') || name.includes('12')) slots["10–12s"] = selectedClass.time || slots["10–12s"];
  }

  return {
    ...apiVenue,
    id: vId,
    venueId: vId,
    name: vName,
    address,
    phone,
    day: primaryDay,
    shortDay,
    slots,
    selectedClassId: selectedClass?.classId || selectedClass?.id || null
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
              setVenue((prev) => normalizeVenue(match, null) || prev);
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
