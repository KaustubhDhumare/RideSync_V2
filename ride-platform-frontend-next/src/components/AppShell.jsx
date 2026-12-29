"use client";

import { useState, useEffect, useRef, useContext } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  PlusCircle,
  Map,
  History,
  User,
  Settings,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
  Moon,
} from "lucide-react";
import { AuthContext } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import BrandMark from "./BrandMark";

const navItems = [
  { name: "Dashboard", shortName: "Home", href: "/dashboard", icon: LayoutDashboard },
  { name: "Create Ride", shortName: "Create", href: "/create-ride", icon: PlusCircle },
  { name: "Live Tracking", shortName: "Track", href: "/tracking", icon: Map },
  { name: "Ride History", shortName: "History", href: "/history", icon: History },
  { name: "Profile", shortName: "Profile", href: "/profile", icon: User },
  { name: "Settings", shortName: "Settings", href: "/settings", icon: Settings },
];

// Mobile order places Home dead center (index 2)
const mobileTabs = [
  { name: "Create Ride", shortName: "Create", href: "/create-ride", icon: PlusCircle },
  { name: "Live Tracking", shortName: "Track", href: "/tracking", icon: Map },
  { name: "Dashboard", shortName: "Home", href: "/dashboard", icon: LayoutDashboard, isCenter: true },
  { name: "Ride History", shortName: "History", href: "/history", icon: History },
  { name: "Profile", shortName: "Profile", href: "/profile", icon: User },
];

export default function AppShell({ children }) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isDropletMoving, setIsDropletMoving] = useState(false);
  const [isDesktopDropletMoving, setIsDesktopDropletMoving] = useState(false);
  const prevIndexRef = useRef(-1);
  const prevDesktopIndexRef = useRef(-1);
  const touchStartRef = useRef(null);
  const { user, logout } = useContext(AuthContext);
  const { isDark, toggleTheme } = useTheme();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const saved = localStorage.getItem("sidebar_collapsed");
    if (saved === "true") setIsCollapsed(true);
  }, []);

  const isRouteActive = (href) => {
    if (href === "/tracking") {
      return pathname === "/tracking" || pathname?.startsWith("/tracking/");
    }
    return pathname === href;
  };

  const activeDesktopIndex = navItems.findIndex((item) =>
    isRouteActive(item.href)
  );

  // Trigger brief vertical liquid stretch when switching desktop sidebar tabs
  useEffect(() => {
    if (activeDesktopIndex < 0) return;
    if (
      prevDesktopIndexRef.current !== -1 &&
      prevDesktopIndexRef.current !== activeDesktopIndex
    ) {
      setIsDesktopDropletMoving(true);
      const timer = setTimeout(() => setIsDesktopDropletMoving(false), 300);
      prevDesktopIndexRef.current = activeDesktopIndex;
      return () => clearTimeout(timer);
    }
    prevDesktopIndexRef.current = activeDesktopIndex;
  }, [activeDesktopIndex]);

  const activeMobileIndex = mobileTabs.findIndex((item) =>
    isRouteActive(item.href)
  );

  // Trigger brief liquid stretch whenever switching between mobile tabs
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

  // Swipe left/right on phone to switch between mobile bottom tabs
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

      // Require clear horizontal swipe (not vertical scrolling)
      if (Math.abs(dx) < 64 || Math.abs(dx) < Math.abs(dy) * 1.6) return;

      const nextIndex = dx < 0 ? activeMobileIndex + 1 : activeMobileIndex - 1;
      if (nextIndex >= 0 && nextIndex < mobileTabs.length) {
        router.push(mobileTabs[nextIndex].href);
      }
    };

    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });

    return () => {
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, [activeMobileIndex, router]);

  const toggleCollapse = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem("sidebar_collapsed", String(next));
      return next;
    });
  };

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  const isCenterActive = activeMobileIndex === 2;

  return (
    <div className="min-h-screen bg-transparent flex">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden md:block bg-surface/92 backdrop-blur-md border-r border-line sticky top-0 h-screen shrink-0 transition-[width] duration-200 ease-out overflow-hidden ${
          isCollapsed ? "w-[72px]" : "w-64"
        }`}
      >
        <div
          className={`h-full flex flex-col justify-between py-6 ${
            isCollapsed ? "px-2.5" : "px-4"
          }`}
        >
          <div>
            <div
              className={`mb-9 flex items-center ${
                isCollapsed ? "flex-col gap-3 px-0" : "justify-between px-2"
              }`}
            >
              {isCollapsed ? (
                <Link
                  href="/"
                  title="RiderSync"
                  className="inline-flex items-center justify-center"
                >
                  <img
                    src="/ridersync-logo.png"
                    alt="RiderSync"
                    className="h-9 w-9 rounded-lg object-cover border border-white/10"
                  />
                </Link>
              ) : (
                <BrandMark href="/" size="sm" />
              )}

              <button
                type="button"
                onClick={toggleCollapse}
                title={isCollapsed ? "Expand sidebar" : "Minimize sidebar"}
                aria-label={isCollapsed ? "Expand sidebar" : "Minimize sidebar"}
                className="p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-surface-raised border border-transparent hover:border-line transition-colors"
              >
                {isCollapsed ? (
                  <PanelLeftOpen className="h-4 w-4" />
                ) : (
                  <PanelLeftClose className="h-4 w-4" />
                )}
              </button>
            </div>

            <nav className="relative flex flex-col gap-1" aria-label="Workspace">
              {/* Sliding Liquid Droplet Active Pill (40px row + 4px gap = 44px step) */}
              {activeDesktopIndex >= 0 && (
                <span
                  aria-hidden="true"
                  style={{
                    transform: `translateY(${activeDesktopIndex * 44}px) ${
                      isDesktopDropletMoving
                        ? "scaleY(1.22) scaleX(0.95)"
                        : "scaleY(1) scaleX(1)"
                    }`,
                    transition:
                      "transform 0.36s cubic-bezier(0.34, 1.38, 0.64, 1)",
                  }}
                  className="pointer-events-none absolute top-0 left-0 right-0 h-10 rounded-lg bg-signal z-0 will-change-transform"
                />
              )}

              {navItems.map((item) => {
                const active = isRouteActive(item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    prefetch={true}
                    title={isCollapsed ? item.name : undefined}
                    aria-label={isCollapsed ? item.name : undefined}
                    className={`relative z-10 flex items-center h-10 rounded-lg text-sm transition-colors duration-200 active:scale-[0.98] ${
                      isCollapsed ? "justify-center px-0" : "gap-3 px-3.5"
                    } ${
                      active
                        ? "text-ground font-bold"
                        : "text-ink-muted font-medium hover:text-ink hover:bg-surface-raised/70"
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                        active ? "text-ground scale-110" : "text-ink-muted"
                      }`}
                    />
                    {!isCollapsed && (
                      <span className="truncate">{item.name}</span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="pt-5 border-t border-line space-y-3">
            <div
              className={`flex items-center py-1.5 ${
                isCollapsed ? "justify-center px-0" : "gap-3 px-2"
              }`}
              title={isCollapsed ? user?.name || "Rider" : undefined}
            >
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name || "Rider"}
                  className="h-9 w-9 rounded-lg object-cover border border-line-strong shrink-0 bg-ground"
                />
              ) : (
                <div className="h-9 w-9 rounded-lg bg-surface-raised border border-line-strong flex items-center justify-center text-signal font-bold text-sm shrink-0">
                  {user?.name?.charAt(0).toUpperCase() || "U"}
                </div>
              )}
              {!isCollapsed && (
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-ink truncate">
                    {user?.name || "Rider"}
                  </p>
                  <p className="text-xs text-ink-muted truncate">
                    {user?.email}
                  </p>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={(e) => toggleTheme(e)}
              title={isDark ? "Switch to Bright Mode" : "Switch to Dark Mode"}
              aria-label={
                isDark ? "Switch to Bright Mode" : "Switch to Dark Mode"
              }
              className={`w-full flex items-center rounded-lg text-sm font-medium text-ink-muted hover:text-ink hover:bg-surface-raised/70 border border-transparent hover:border-line transition-colors ${
                isCollapsed ? "justify-center p-2.5" : "gap-3 px-3.5 py-2.5"
              }`}
            >
              {isDark ? (
                <Sun className="h-4 w-4 shrink-0 text-caution" />
              ) : (
                <Moon className="h-4 w-4 shrink-0 text-signal" />
              )}
              {!isCollapsed && (
                <span className="truncate">
                  {isDark ? "Bright Mode" : "Dark Mode"}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              title={isCollapsed ? "Log Out" : undefined}
              aria-label={isCollapsed ? "Log Out" : undefined}
              className={`w-full flex items-center rounded-lg text-sm font-medium text-ink-muted hover:text-danger hover:bg-danger/10 transition-colors ${
                isCollapsed ? "justify-center p-2.5" : "gap-3 px-3.5 py-2.5"
              }`}
            >
              <LogOut className="h-4 w-4 shrink-0" />
              {!isCollapsed && <span>Log Out</span>}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Top Bar */}
        <header className="md:hidden sticky top-0 z-30 h-14 px-4 bg-ground/95 backdrop-blur-md border-b border-line flex items-center justify-between">
          <BrandMark href="/" size="sm" />
          <div className="flex items-center gap-1.5">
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
            <Link
              href="/settings"
              prefetch={true}
              aria-label="Settings"
              className={`p-2 rounded-lg border transition-colors ${
                isRouteActive("/settings")
                  ? "bg-signal text-ground border-signal"
                  : "bg-surface text-ink-muted border-line hover:text-ink"
              }`}
            >
              <Settings className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Log Out"
              className="p-2 rounded-lg bg-surface border border-line text-ink-muted hover:text-danger hover:border-danger/30 transition-colors"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 pb-28 sm:p-6 sm:pb-28 md:pb-8 lg:p-8 min-w-0">
          {children}
        </main>
      </div>

      {/* Mobile Fixed Bottom Navigation — smooth curved arch cradling Home */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 pb-[env(safe-area-inset-bottom)]"
      >
        <div className="relative h-16">
          {/* 3-part seamless curved bar background (never distorts at any phone width) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-end z-0"
          >
            {/* Left flat edge */}
            <div className="flex-1 h-16 bg-ground/95 backdrop-blur-md border-t border-line/80" />

            {/* Fixed-proportion wide center wave rising gently to cradle Home */}
            <div className="relative w-[184px] h-[84px] shrink-0">
              <svg
                viewBox="0 0 184 84"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-full h-full block"
              >
                {/* Smooth cosine-like bell curve with zero-slope tangents at ends and peak */}
                <path
                  d="M 0 20 C 46 20, 54 1, 92 1 C 130 1, 138 20, 184 20 L 184 84 L 0 84 Z"
                  style={{ fill: "var(--nav-fill)" }}
                />
                {/* Continuous subtle top hairline aligned seamlessly with left & right border-t */}
                <path
                  d="M 0 20.5 C 46 20.5, 54 1.5, 92 1.5 C 130 1.5, 138 20.5, 184 20.5"
                  style={{ stroke: "var(--border-line)" }}
                  strokeWidth="1"
                />
              </svg>
            </div>

            {/* Right flat edge */}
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
            {mobileTabs.map((item) => {
              const active = isRouteActive(item.href);
              const Icon = item.icon;

              if (item.isCenter) {
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    prefetch={true}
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
                  prefetch={true}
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
    </div>
  );
}
