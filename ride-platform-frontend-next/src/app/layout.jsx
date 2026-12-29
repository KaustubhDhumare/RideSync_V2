import { Barlow_Condensed, Figtree, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Providers from "@/components/Providers";
import TopoCanvas from "@/components/TopoCanvas";
import AnimatedCursor from "@/components/AnimatedCursor";

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-barlow-condensed",
  display: "swap",
});

const figtree = Figtree({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-figtree",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata = {
  title: "RiderSync — Group Ride Route Tracking",
  description:
    "Create private or public ride rooms, share live GPS locations with your pack, and track routes together on one map.",
  icons: {
    icon: "/ridersync-logo.png",
  },
};

const themeInitScript = `
(function() {
  try {
    var t = localStorage.getItem('ridersync_theme');
    document.documentElement.setAttribute('data-theme', t === 'dark' ? 'dark' : 'light');
  } catch (e) {
    document.documentElement.setAttribute('data-theme', 'light');
  }
})();
`;

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${barlowCondensed.variable} ${figtree.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="bg-ground text-ink min-h-screen flex flex-col relative transition-colors duration-200">
        <TopoCanvas className="fixed inset-0 w-screen h-screen z-0 opacity-85" />
        <AnimatedCursor />
        <div className="relative z-10 min-h-screen flex flex-col flex-1">
          <Providers>{children}</Providers>
        </div>
      </body>
    </html>
  );
}
