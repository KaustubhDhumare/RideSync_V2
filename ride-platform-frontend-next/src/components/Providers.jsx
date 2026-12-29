"use client";

import { Toaster } from "react-hot-toast";
import { AuthProvider } from "@/context/AuthContext";
import { RideProvider } from "@/context/RideContext";

/**
 * Global lightweight providers only.
 * SocketProvider is scoped to the authenticated workspace layout
 * so public pages never pay WebSocket connection or bundle overhead.
 */
export default function Providers({ children }) {
  return (
    <AuthProvider>
      <RideProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3200,
            style: {
              background: "#1B222C",
              color: "#F4F0E8",
              border: "1px solid rgba(244, 240, 232, 0.14)",
              borderRadius: "10px",
              fontSize: "13px",
              fontWeight: 500,
              boxShadow: "0 12px 32px rgba(0, 0, 0, 0.45)",
            },
            success: {
              iconTheme: {
                primary: "#2DD4BF",
                secondary: "#0E1116",
              },
            },
            error: {
              iconTheme: {
                primary: "#F05A28",
                secondary: "#0E1116",
              },
            },
          }}
        />
        {children}
      </RideProvider>
    </AuthProvider>
  );
}
