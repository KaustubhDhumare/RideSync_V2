import Link from "next/link";
import { MapPinOff } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-transparent">
      <Navbar />
      <main className="flex-1 pt-18 flex flex-col items-center justify-center px-4 py-20 text-center">
        <div className="w-16 h-16 rounded-xl plate flex items-center justify-center mb-6">
          <MapPinOff className="h-7 w-7 text-signal" />
        </div>
        <h1 className="font-display font-extrabold text-7xl sm:text-8xl text-ink leading-none mb-2 tabular-nums">
          404
        </h1>
        <h2 className="text-xl sm:text-2xl font-bold text-ink mb-3">
          Off the mapped route
        </h2>
        <p className="text-sm text-ink-muted max-w-md mb-8 leading-relaxed">
          The page or ride room you requested does not exist or may have been
          removed.
        </p>
        <Link
          href="/"
          className="px-6 py-3 rounded-lg bg-signal hover:bg-signal-hover text-ground font-bold text-sm transition-colors"
        >
          Return Home
        </Link>
      </main>
      <Footer />
    </div>
  );
}
