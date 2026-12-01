import React, { createContext, useContext, useState, useCallback, useEffect } from "react";

const ProfileContext = createContext({
  profile: null,
  setProfile: () => {},
  loading: false,
  error: null,
  fetchProfileData: () => {},
});

export const useProfile = () => useContext(ProfileContext);

export const ProfileProvider = ({ children }) => {
  const [profile, setProfile] = useState(() => {
    try {
      const data = localStorage.getItem("parentData");
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchProfileData = useCallback(async () => {
    // Public website does not call /api/parent/account-profile
    return;
  }, []);

  useEffect(() => {
    fetchProfileData();
  }, [fetchProfileData]);

  return (
    <ProfileContext.Provider value={{ profile, setProfile, loading, error, fetchProfileData }}>
      {children}
    </ProfileContext.Provider>
  );
};

export default ProfileContext;
