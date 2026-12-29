"use client";

import { Toaster } from "react-hot-toast";
import { ThemeProvider, useTheme } from "@/context/ThemeContext";
import { AuthProvider } from "@/context/AuthContext";
import { RideProvider } from "@/context/RideContext";

function ThemedToaster() {
  const { isDark } = useTheme();
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 3200,
        style: {
          background: isDark ? "#1B222C" : "#FFFFFF",
          color: isDark ? "#F4F0E8" : "#11161E",
          border: isDark
            ? "1px solid rgba(244, 240, 232, 0.14)"
            : "1px solid rgba(17, 22, 30, 0.14)",
          borderRadius: "10px",
          fontSize: "13px",
          fontWeight: 500,
          boxShadow: isDark
            ? "0 12px 32px rgba(0, 0, 0, 0.45)"
            : "0 12px 28px rgba(17, 22, 30, 0.12)",
        },
        success: {
          iconTheme: {
            primary: isDark ? "#2DD4BF" : "#0D9488",
            secondary: isDark ? "#0E1116" : "#FFFFFF",
          },
        },
        error: {
          iconTheme: {
            primary: "#F05A28",
            secondary: isDark ? "#0E1116" : "#FFFFFF",
          },
        },
      }}
    />
  );
}

/**
 * Global lightweight providers only.
 * SocketProvider stays scoped to the authenticated workspace layout.
 */
export default function Providers({ children }) {
  return (
    <ThemeProvider>
      <AuthProvider>
        <RideProvider>
          <ThemedToaster />
          {children}
        </RideProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
