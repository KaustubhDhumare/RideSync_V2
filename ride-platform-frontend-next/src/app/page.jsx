import {
  Globe,
  Zap,
  Shield,
  Users,
  Activity,
  MapPin,
  UserPlus,
  Route,
  Share2,
  Map,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HeroActions from "@/components/HeroActions";
import ClosingCtaButton from "@/components/ClosingCtaButton";

const capabilities = [
  {
    icon: Globe,
    title: "Live Map Tracking",
    desc: "Follow every rider on the shared route with continuous Socket.IO coordinate updates across Dark Topo and Street layers.",
  },
  {
    icon: Zap,
    title: "Instant Telemetry Sync",
    desc: "Speed, GPS position, and ride room state push directly to every rider's screen without manual refreshes.",
  },
  {
    icon: Shield,
    title: "Private Invite Rooms",
    desc: "Spin up invite-only rooms protected by unique room codes, or publish open rides to the Live Tracking Hub.",
  },
  {
    icon: Users,
    title: "Pack Coordination",
    desc: "Keep groups of up to fifteen riders aligned along the same calculated driving polyline from start to finish.",
  },
  {
    icon: Activity,
    title: "Completed Ride History",
    desc: "Archive completed rides with distance totals, date filtering, and participant records tied to your profile.",
  },
  {
    icon: MapPin,
    title: "OSRM Route Planning",
    desc: "Search starting points and destinations with autocomplete or current GPS, then calculate route distance before rollout.",
  },
];

const steps = [
  {
    icon: UserPlus,
    title: "Set up your rider profile",
    desc: "Create your account, choose a rider avatar, and keep your contact details in one place.",
  },
  {
    icon: Route,
    title: "Plot the route and schedule",
    desc: "Pick start and finish points, review the calculated driving distance, and set visibility.",
  },
  {
    icon: Share2,
    title: "Share the room code",
    desc: "Copy the generated room code with one click so your group can drop straight onto the map.",
  },
  {
    icon: Map,
    title: "Ride together on one map",
    desc: "Start the ride when everyone is lined up and watch live rider arrows and bike markers move together.",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-transparent">
      <Navbar />

      <main className="flex-1 pt-18">
        {/* Hero — Over the global interactive topographic canvas */}
        <section className="relative min-h-[calc(100vh-4.5rem)] flex items-end overflow-hidden border-b border-line">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-ground/80 via-ground/40 to-transparent"
          />

          <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pb-16 sm:pb-24 pt-28">
            <div className="max-w-3xl">
              <h1 className="font-display font-extrabold uppercase text-5xl sm:text-7xl lg:text-[5.5rem] leading-[0.94] tracking-tight text-ink mb-6 text-balance">
                Every rider synced to the same route.
              </h1>

              <p className="text-base sm:text-lg text-ink-muted max-w-xl leading-relaxed mb-9">
                RiderSync gives riding groups a shared live map, private or public
                ride rooms, and calculated road routes so nobody gets dropped along
                the way.
              </p>

              <HeroActions />
            </div>
          </div>
        </section>

        {/* Capabilities — Server-rendered asymmetric editorial split */}
        <section id="capabilities" className="py-20 sm:py-28 border-b border-line bg-ground/65 backdrop-blur-[2px]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
            <div className="lg:col-span-4 lg:sticky lg:top-28 lg:self-start">
              <h2 className="font-display font-extrabold uppercase text-4xl sm:text-5xl leading-[0.98] text-ink mb-4 text-balance">
                Built for how groups actually ride.
              </h2>
              <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
                Instead of juggling chat threads and separate GPS links, every route,
                room code, and live rider position lives in one focused workspace.
              </p>
            </div>

            <div className="lg:col-span-8 divide-y divide-line border-y border-line">
              {capabilities.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="py-7 flex items-start gap-5 group">
                    <div className="h-10 w-10 rounded-lg bg-surface border border-line flex items-center justify-center shrink-0 mt-0.5 group-hover:border-signal/60 transition-colors">
                      <Icon className="h-5 w-5 text-signal" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-ink mb-1.5">
                        {item.title}
                      </h3>
                      <p className="text-sm sm:text-[15px] text-ink-muted leading-relaxed max-w-2xl">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Workflow — Server-rendered four-column rail */}
        <section id="workflow" className="py-20 sm:py-28 bg-surface/40 border-b border-line">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-display font-extrabold uppercase text-4xl sm:text-5xl leading-[0.98] text-ink mb-14 max-w-2xl text-balance">
              From route plan to live map in minutes.
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-y-10 sm:gap-x-8 lg:gap-x-0 lg:divide-x lg:divide-line">
              {steps.map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.title}
                    className="lg:px-8 lg:first:pl-0 lg:last:pr-0 flex flex-col"
                  >
                    <div className="h-10 w-10 rounded-lg bg-ground border border-line-strong flex items-center justify-center mb-5">
                      <Icon className="h-5 w-5 text-topo" />
                    </div>
                    <h3 className="text-base font-bold text-ink mb-2">
                      {step.title}
                    </h3>
                    <p className="text-sm text-ink-muted leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Closing Band */}
        <section className="bg-signal text-ground">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 flex flex-col md:flex-row items-start md:items-end justify-between gap-8">
            <div className="max-w-2xl">
              <h2 className="font-display font-extrabold uppercase text-4xl sm:text-6xl leading-[0.95] text-ground mb-3 text-balance">
                Line up the next ride.
              </h2>
              <p className="text-ground/85 text-base sm:text-lg max-w-xl leading-relaxed">
                Open a ride room, invite your crew with a room code, and track every
                kilometer together.
              </p>
            </div>
            <ClosingCtaButton />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
