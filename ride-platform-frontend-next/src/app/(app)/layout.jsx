import ProtectedRoute from "@/components/ProtectedRoute";
import AppShell from "@/components/AppShell";
import { SocketProvider } from "@/context/SocketContext";

export default function AppGroupLayout({ children }) {
  return (
    <ProtectedRoute>
      <SocketProvider>
        <AppShell>{children}</AppShell>
      </SocketProvider>
    </ProtectedRoute>
  );
}
