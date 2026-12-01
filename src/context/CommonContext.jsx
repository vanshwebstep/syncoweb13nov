import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { fetchHolidayCamps } from "../services/venueService";

const CommonContext = createContext({
  holidayVenues: [],
  fetchHolidayVenues: () => {},
  loading: false,
});

export const useCommon = () => useContext(CommonContext);

export const CommonProvider = ({ children }) => {
  const [holidayVenues, setHolidayVenues] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchHolidayVenues = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchHolidayCamps();
      setHolidayVenues(Array.isArray(data) ? data : (data?.data || []));
    } catch (e) {
      console.warn("fetchHolidayVenues error:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHolidayVenues();
  }, [fetchHolidayVenues]);

  return (
    <CommonContext.Provider value={{ holidayVenues, fetchHolidayVenues, loading }}>
      {children}
    </CommonContext.Provider>
  );
};

export default CommonContext;
