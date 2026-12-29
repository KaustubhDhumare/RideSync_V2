import SettingsClient from "@/components/features/SettingsClient";

export default function SettingsPage() {
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="pb-5 border-b border-line">
        <h1 className="font-display font-extrabold uppercase text-4xl sm:text-5xl text-ink leading-none mb-2">
          Settings
        </h1>
        <p className="text-sm text-ink-muted">
          Manage your rider profile details and account security.
        </p>
      </div>

      <SettingsClient />
    </div>
  );
}
