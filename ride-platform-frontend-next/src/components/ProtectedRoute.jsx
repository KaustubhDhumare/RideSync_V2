"use client";

import { useContext, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { AuthContext } from "@/context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { user, loading } = useContext(AuthContext);
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ground">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="animate-spin text-signal h-8 w-8" />
          <p className="text-sm text-ink-muted">Checking rider session</p>
        </div>
      </div>
    );
  }

  return children;
}
