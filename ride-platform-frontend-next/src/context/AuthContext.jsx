"use client";

import {
  createContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";
import axios from "axios";
import { BASE_URL } from "@/constants/constants";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const lastRefreshRef = useRef(0);

  const login = useCallback((userData, token) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  }, []);

  const refreshUser = useCallback(async (force = false) => {
    const now = Date.now();
    // Throttle redundant refreshes within 15s unless forced
    if (!force && now - lastRefreshRef.current < 15000) return;

    try {
      let token = localStorage.getItem("token");
      if (!token) return;

      lastRefreshRef.current = now;
      token = token.replace(/"/g, "");
      const res = await axios.get(`${BASE_URL}/api/auth/profile?t=${now}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setUser(res.data);
      localStorage.setItem("user", JSON.stringify(res.data));
    } catch (error) {
      console.error(
        "Failed to refresh user stats:",
        error.response?.data || error.message
      );
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");

    if (token && savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (err) {
        console.error("Failed to parse user from local storage", err);
      }
    }
    setLoading(false);

    const handleTabFocus = () => {
      if (localStorage.getItem("token")) {
        refreshUser();
      }
    };

    window.addEventListener("focus", handleTabFocus);
    return () => {
      window.removeEventListener("focus", handleTabFocus);
    };
  }, [refreshUser]);

  const value = useMemo(
    () => ({ user, loading, login, logout, setUser, refreshUser }),
    [user, loading, login, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
