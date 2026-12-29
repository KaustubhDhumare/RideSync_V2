"use client";

import { createContext, useContext, useEffect, useState, useRef, useMemo } from "react";
import { io } from "socket.io-client";
import { BASE_URL } from "@/constants/constants";

export const SocketContext = createContext();

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error("useSocket must be used within a SocketProvider");
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const socketInitialized = useRef(false);

  useEffect(() => {
    if (!socketInitialized.current) {
      const newSocket = io(BASE_URL, {
        withCredentials: true,
        transports: ["websocket", "polling"],
        autoConnect: true,
        reconnection: true,
      });

      setSocket(newSocket);
      socketInitialized.current = true;
    }
  }, []);

  const value = useMemo(() => ({ socket }), [socket]);

  return (
    <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
  );
};
