"use client";

import {
  createContext,
  useState,
  useCallback,
  useMemo,
  useRef,
} from "react";
import { rideApi } from "@/api/rideApi";

export const RideContext = createContext();

export const RideProvider = ({ children }) => {
  const [rides, setRides] = useState([]);
  const [userRides, setUserRides] = useState([]);
  const [hasLoadedRides, setHasLoadedRides] = useState(false);
  const [hasLoadedUserRides, setHasLoadedUserRides] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const userRidesFetchedRef = useRef(0);
  const ridesFetchedRef = useRef(0);

  const createRide = useCallback(async (rideData) => {
    setIsLoading(true);
    setError(null);
    try {
      const newRide = await rideApi.createRide(rideData);
      setRides((prev) => [newRide, ...prev]);
      setUserRides((prev) => [newRide, ...prev]);
      setHasLoadedUserRides(true);
      return newRide;
    } catch (err) {
      const message = err.response?.data?.message || "Failed to create ride";
      setError(message);
      throw new Error(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchRides = useCallback(async (force = false) => {
    const now = Date.now();
    // Stale-while-revalidate: serve cached rides instantly for 20s
    if (!force && ridesFetchedRef.current && now - ridesFetchedRef.current < 20000) {
      return;
    }
    if (!ridesFetchedRef.current) setIsLoading(true);
    setError(null);
    try {
      const data = await rideApi.getRides();
      setRides(data);
      setHasLoadedRides(true);
      ridesFetchedRef.current = now;
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch rides");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchUserRides = useCallback(async (force = false) => {
    const now = Date.now();
    if (
      !force &&
      userRidesFetchedRef.current &&
      now - userRidesFetchedRef.current < 15000
    ) {
      return;
    }
    if (!userRidesFetchedRef.current) setIsLoading(true);
    setError(null);
    try {
      const data = await rideApi.getUserRides();
      setUserRides(data);
      setHasLoadedUserRides(true);
      userRidesFetchedRef.current = now;
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch your rides");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const value = useMemo(
    () => ({
      rides,
      userRides,
      hasLoadedRides,
      hasLoadedUserRides,
      isLoading,
      error,
      createRide,
      fetchRides,
      fetchUserRides,
    }),
    [
      rides,
      userRides,
      hasLoadedRides,
      hasLoadedUserRides,
      isLoading,
      error,
      createRide,
      fetchRides,
      fetchUserRides,
    ]
  );

  return <RideContext.Provider value={value}>{children}</RideContext.Provider>;
};
