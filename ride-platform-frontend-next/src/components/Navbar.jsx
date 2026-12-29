"use client";

import { useState, useEffect, useRef, useContext } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Compass,
  Route,
  Home,
  LogIn,
  UserPlus,
  PlusCircle,
  Map,
  LayoutDashboard,
  History,
  User,
  LogOut,
  Sun,
  Moon,
} from "lucide-react";
import { AuthContext } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import BrandMark from "./BrandMark";

const loggedOutTabs = [
  { name: "Capabilities", shortName: "Features", href: "/#capabilities", icon: Compass },
  { name: "Workflow", shortName: "Workflow", href: "/#workflow", icon: Route },
  { name: "Home", shortName: "Home", href: "/", icon: Home, isCenter: true },
  { name: "Log In", shortName: "Log In", href: "/login", icon: LogIn },
  { name: "Get Started", shortName: "Join", href: "/register", icon: UserPlus },
];

const loggedInTabs = [
  { name: "Create Ride", shortName: "Create", href: "/create-ride", icon: PlusCircle },
  { name: "Live Tracking", shortName: "Track", href: "/tracking", icon: Map },
  { name: "Dashboard", shortName: "Home", href: "/dashboard", icon: LayoutDashboard, isCenter: true },
  { name: "Ride History", shortName: "History", href: "/history", icon: History },
  { name: "Profile", shortName: "Profile", href: "/profile", icon: User },
];

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const { isDark, toggleTheme } = useTheme();
  const pathname = usePathname();
  const router = useRouter();

  const [activeHash, setActiveHash] = useState("");
  const [isDropletMoving, setIsDropletMoving] = useState(false);
  const prevIndexRef = useRef(-1);
  const touchStartRef = useRef(null);

  const tabs = user ? loggedInTabs : loggedOutTabs;

  useEffect(() => {
    const syncHash = () => setActiveHash(window.location.hash || "");
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, [pathname]);

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  const isTabActive = (href) => {
    if (href.startsWith("/#")) {
      const targetHash = href.slice(1);
      return pathname === "/" && activeHash === targetHash;
    }
    if (href === "/") {
      return pathname === "/" && !activeHash;
    }
    if (href === "/tracking") {
      return pathname === "/tracking" || pathname?.startsWith("/tracking/");
    }
    return pathname === href;
  };

  const activeMobileIndex = tabs.findIndex((item) => isTabActive(item.href));
  const isCenterActive = activeMobileIndex === 2;

  useEffect(() => {
    if (activeMobileIndex < 0) return;
    if (prevIndexRef.current !== -1 && prevIndexRef.current !== activeMobileIndex) {
      setIsDropletMoving(true);
      const timer = setTimeout(() => setIsDropletMoving(false), 320);
      prevIndexRef.current = activeMobileIndex;
      return () => clearTimeout(timer);
    }
    prevIndexRef.current = activeMobileIndex;
  }, [activeMobileIndex]);

  // Swipe left/right on phone to switch between public/auth bottom tabs
  useEffect(() => {
    const IGNORE_SELECTOR =
      '.leaflet-container, .overflow-x-auto, input, textarea, select, button[type="button"], [role="dialog"]';

    const onTouchStart = (e) => {
      if (window.innerWidth >= 768 || activeMobileIndex < 0) return;
      if (e.touches.length !== 1) return;
      const target = e.target;
      if (target instanceof Element && target.closest(IGNORE_SELECTOR)) {
        touchStartRef.current = null;
        return;
      }
      const touch = e.touches[0];
      touchStartRef.current = { x: touch.clientX, y: touch.clientY };
    };

    const onTouchEnd = (e) => {
      const start = touchStartRef.current;
      touchStartRef.current = null;
      if (!start || window.innerWidth >= 768 || activeMobileIndex < 0) return;

      const touch = e.changedTouches[0];
      if (!touch) return;

      const dx = touch.clientX - start.x;
      const dy = touch.clientY - start.y;

      if (Math.abs(dx) < 64 || Math.abs(dx) < Math.abs(dy) * 1.6) return;

      const nextIndex = dx < 0 ? activeMobileIndex + 1 : activeMobileIndex - 1;
      if (nextIndex < 0 || nextIndex >= tabs.length) return;

      const nextTab = tabs[nextIndex];
      if (nextTab.href.startsWith("/#")) {
        const hash = nextTab.href.slice(1);
        setActiveHash(hash);
        if (pathname === "/") {
          const el = document.querySelector(hash);
          if (el) {
            el.scrollIntoView({ behavior: "smooth" });
          } else {
            window.location.hash = hash;
          }
        } else {
          router.push(nextTab.href);
        }
      } else if (nextTab.href === "/") {
        setActiveHash("");
        if (pathname === "/") {
          window.scrollTo({ top: 0, behavior: "smooth" });
        } else {
          router.push("/");
        }
      } else {
        router.push(nextTab.href);
      }
    };

    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });

    return () => {
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, [activeMobileIndex, tabs, pathname, router]);

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-50 bg-ground/90 backdrop-blur-md border-b border-line">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-18 flex items-center justify-between">
          <BrandMark href={user ? "/dashboard" : "/"} />

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8" aria-label="Primary">
            <Link
              href="/#capabilities"
              className="text-sm font-medium text-ink-muted hover:text-ink transition-colors"
            >
              Capabilities
            </Link>
            <Link
              href="/#workflow"
              className="text-sm font-medium text-ink-muted hover:text-ink transition-colors"
            >
              Workflow
            </Link>
            <div className="h-5 w-px bg-line" aria-hidden="true" />
            <button
              type="button"
              onClick={(e) => toggleTheme(e)}
              title={isDark ? "Switch to Bright Mode" : "Switch to Dark Mode"}
              aria-label={
                isDark ? "Switch to Bright Mode" : "Switch to Dark Mode"
              }
              className="p-2 rounded-lg bg-surface hover:bg-surface-raised border border-line text-ink-muted hover:text-ink transition-colors"
            >
              {isDark ? (
                <Sun className="h-4 w-4 text-caution" />
              ) : (
                <Moon className="h-4 w-4 text-signal" />
              )}
            </button>
            {user ? (
              <div className="flex items-center gap-3">
                <Link
                  href="/dashboard"
                  className="text-sm font-semibold text-ink hover:text-signal px-3.5 py-2 rounded-lg transition-colors"
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-sm font-semibold text-ink bg-surface hover:bg-surface-raised border border-line-strong px-4 py-2 rounded-lg transition-colors"
                >
                  Log Out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  href="/login"
                  className="text-sm font-semibold text-ink hover:text-signal px-3.5 py-2 rounded-lg transition-colors"
                >
                  Log In
                </Link>
                <Link
                  href="/register"
                  className="text-sm font-bold text-ground bg-signal hover:bg-signal-hover px-5 py-2.5 rounded-lg transition-colors"
                >
                  Get Started
                </Link>
              </div>
            )}
          </nav>

          {/* Mobile Top Bar Right Actions */}
          <div className="md:hidden flex items-center gap-1.5">
            <button
              type="button"
              onClick={(e) => toggleTheme(e)}
              aria-label={
                isDark ? "Switch to Bright Mode" : "Switch to Dark Mode"
              }
              className="p-2 rounded-lg bg-surface border border-line text-ink-muted hover:text-ink transition-colors"
            >
              {isDark ? (
                <Sun className="h-4 w-4 text-caution" />
              ) : (
                <Moon className="h-4 w-4 text-signal" />
              )}
            </button>
            {user && (
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Log Out"
                className="p-2 rounded-lg bg-surface border border-line text-ink-muted hover:text-danger hover:border-danger/30 transition-colors"
              >
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Fixed Bottom Navigation — smooth curved arch cradling Home */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 pb-[env(safe-area-inset-bottom)]"
      >
        <div className="relative h-16">
          {/* 3-part seamless curved bar background */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-end z-0"
          >
            <div className="flex-1 h-16 bg-ground/95 backdrop-blur-md border-t border-line/80" />

            <div className="relative w-[184px] h-[84px] shrink-0">
              <svg
                viewBox="0 0 184 84"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-full h-full block"
              >
                <path
                  d="M 0 20 C 46 20, 54 1, 92 1 C 130 1, 138 20, 184 20 L 184 84 L 0 84 Z"
                  style={{ fill: "var(--nav-fill)" }}
                />
                <path
                  d="M 0 20.5 C 46 20.5, 54 1.5, 92 1.5 C 130 1.5, 138 20.5, 184 20.5"
                  style={{ stroke: "var(--border-line)" }}
                  strokeWidth="1"
                />
              </svg>
            </div>

            <div className="flex-1 h-16 bg-ground/95 backdrop-blur-md border-t border-line/80" />
          </div>

          {/* Sliding Liquid Droplet Indicator */}
          {activeMobileIndex >= 0 && (
            <div
              aria-hidden="true"
              style={{
                transform: `translateX(${activeMobileIndex * 100}%)`,
                transition:
                  "transform 0.42s cubic-bezier(0.34, 1.45, 0.64, 1)",
              }}
              className="pointer-events-none absolute inset-y-0 left-0 w-1/5 flex items-center justify-center z-10"
            >
              <div
                style={{
                  transform: isDropletMoving
                    ? "scaleX(1.55) scaleY(0.72)"
                    : isCenterActive
                      ? "scale(0.55)"
                      : "scale(1)",
                  opacity: isCenterActive && !isDropletMoving ? 0 : 1,
                  transition:
                    "transform 0.34s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.25s ease",
                }}
                className="w-12 h-11 rounded-full bg-signal/15 border border-signal/30"
              />
            </div>
          )}

          {/* Sliding Top Droplet Bead */}
          {activeMobileIndex >= 0 && (
            <div
              aria-hidden="true"
              style={{
                transform: `translateX(${activeMobileIndex * 100}%)`,
                transition:
                  "transform 0.42s cubic-bezier(0.34, 1.5, 0.64, 1)",
              }}
              className="pointer-events-none absolute -top-0.5 left-0 w-1/5 flex justify-center z-20"
            >
              <span
                style={{
                  transform: isDropletMoving
                    ? "scaleX(2.1) scaleY(0.65)"
                    : isCenterActive
                      ? "scale(0)"
                      : "scale(1)",
                  transition: "transform 0.3s cubic-bezier(0.22, 1, 0.36, 1)",
                }}
                className="h-1 w-4 rounded-full bg-signal"
              />
            </div>
          )}

          {/* 5 Tab Items */}
          <div className="relative z-20 grid grid-cols-5 h-16">
            {tabs.map((item) => {
              const active = isTabActive(item.href);
              const Icon = item.icon;

              const handleHashClick = () => {
                if (item.href.startsWith("/#")) {
                  setActiveHash(item.href.slice(1));
                } else if (item.href === "/") {
                  setActiveHash("");
                }
              };

              if (item.isCenter) {
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={handleHashClick}
                    aria-label={item.name}
                    className="relative flex flex-col items-center justify-end pb-1.5 group"
                  >
                    <div
                      className={`absolute -top-3.5 h-11 w-11 rounded-full flex items-center justify-center transition-all duration-300 ${
                        active
                          ? "bg-signal text-ground scale-105"
                          : "bg-surface border border-line-strong text-ink group-active:scale-95"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <span
                      className={`text-[11px] font-bold transition-colors ${
                        active ? "text-signal" : "text-ink-muted"
                      }`}
                    >
                      {item.shortName}
                    </span>
                  </Link>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={handleHashClick}
                  className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-all duration-200 active:scale-90 ${
                    active ? "text-signal" : "text-ink-muted hover:text-ink"
                  }`}
                >
                  <Icon
                    className={`h-5 w-5 shrink-0 transition-transform duration-300 ${
                      active ? "-translate-y-0.5 scale-110" : ""
                    }`}
                  />
                  <span className="truncate max-w-full">{item.shortName}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>
    </>
  );
}
