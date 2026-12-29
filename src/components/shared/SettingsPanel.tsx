"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { InputField } from "@/components/ui/InputField";
import { useSession } from "@/context/SessionContext";
import { validateEmail, validateRequired } from "@/utils/validation";

type SettingsTab = "profile" | "goals" | "notifications" | "privacy" | "apps";

const TABS: { id: SettingsTab; label: string }[] = [
  { id: "profile", label: "Profile details" },
  { id: "goals", label: "Goals & Preferences" },
  { id: "notifications", label: "Notifications" },
  { id: "privacy", label: "Privacy" },
  { id: "apps", label: "Connected apps" },
];

export function SettingsPanel({ roleContextLabel }: { roleContextLabel: string }) {
  const { currentUser, updateProfile, notifications, updateNotifications } = useSession();

  const [activeTab, setActiveTab] = useState<SettingsTab>("profile");
  const [firstName, setFirstName] = useState(currentUser?.firstName ?? "");
  const [lastName, setLastName] = useState(currentUser?.lastName ?? "");
  const [email, setEmail] = useState(currentUser?.email ?? "");
  const [phone, setPhone] = useState(currentUser?.phone ?? "");
  const [fitnessGoal, setFitnessGoal] = useState(currentUser?.fitnessGoal ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!currentUser) return;
    setFirstName(currentUser.firstName ?? "");
    setLastName(currentUser.lastName ?? "");
    setEmail(currentUser.email ?? "");
    setPhone(currentUser.phone ?? "");
    setFitnessGoal(currentUser.fitnessGoal ?? "");
  }, [currentUser]);

  const initials = `${firstName?.[0] ?? "F"}${lastName?.[0] ?? "Q"}`.toUpperCase();

  const handleSave = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setSavedNotice(null);

    const nextErrors: Record<string, string> = {};
    const fnErr = validateRequired(firstName, "First name");
    const emailErr = validateEmail(email);
    if (fnErr) nextErrors.firstName = fnErr;
    if (emailErr) nextErrors.email = emailErr;

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSaving(true);
    const res = await updateProfile({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      fitnessGoal: fitnessGoal.trim(),
    });
    setSaving(false);

    if (res.ok) {
      setSavedNotice("Changes saved to your account.");
    } else {
      setSavedNotice(res.error || "Unable to save changes.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FF8A00]">
            ACCOUNT SETTINGS
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Profile &amp; Settings
          </h1>
          <p className="mt-1 text-xs text-[#B8B0A8]">
            Manage your {roleContextLabel} profile details, preferences, and session settings.
          </p>
        </div>
        <Button onClick={() => handleSave()} loading={saving}>
          Save changes
        </Button>
      </div>

      {savedNotice && (
        <div className="flex items-center gap-2 rounded-xl border border-[#FF8A00]/40 bg-[#FF8A00]/10 px-4 py-2.5 text-xs font-medium text-[#FF9D16]">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#FF8A00]" />
          <span>{savedNotice}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Sub-nav Card */}
        <Card className="h-fit p-3 lg:col-span-3">
          <nav className="space-y-1">
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex w-full items-center rounded-lg px-3.5 py-2.5 text-left text-xs font-medium transition cursor-pointer ${
                    active
                      ? "border border-[#442b18] bg-[#2a1d13] text-[#ff8a34]"
                      : "border border-transparent text-[#9c8e82] hover:bg-[#1e150f] hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </Card>

        {/* Right Form Card */}
        <Card className="lg:col-span-9">
          {activeTab === "profile" && (
            <form onSubmit={handleSave} className="space-y-6" noValidate>
              <div>
                <h2 className="text-base font-bold text-white">Profile details</h2>
                <p className="mt-0.5 text-xs text-[#B8B0A8]">
                  Update your name and contact information.
                </p>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#FF8A00]/40 bg-[#FF8A00]/15 text-sm font-bold text-[#FF8A00]">
                  {initials}
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-white">
                    {currentUser?.fullName || "Session Profile"}
                  </p>
                  <p className="text-[11px] text-[#B8B0A8]">
                    Initials avatar derived from your display name.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <InputField
                  label="First name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  error={errors.firstName}
                  placeholder="Enter first name"
                />
                <InputField
                  label="Last name"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Enter last name"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <InputField
                  label="Email address"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  error={errors.email}
                  placeholder="name@example.com"
                />
                <InputField
                  label="Phone number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                />
              </div>

              <InputField
                label="Fitness goal / Focus"
                value={fitnessGoal}
                onChange={(e) => setFitnessGoal(e.target.value)}
                placeholder="e.g., Build strength and train 4x weekly"
              />

              <div className="pt-2">
                <Button type="submit" loading={saving}>
                  Save changes
                </Button>
              </div>
            </form>
          )}

          {activeTab === "goals" && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-white">Goals &amp; Preferences</h2>
              <p className="text-xs text-[#B8B0A8]">
                Customise your primary training focus and display currency (INR ₹).
              </p>
              <InputField
                label="Primary objective"
                value={fitnessGoal}
                onChange={(e) => setFitnessGoal(e.target.value)}
                placeholder="e.g., Strength Foundations — 4 sessions / week"
              />
              <div className="rounded-xl border border-[#3B3238] bg-[#101522] p-4">
                <p className="text-xs font-semibold text-white">Regional Currency</p>
                <p className="mt-1 text-xs text-[#B8B0A8]">
                  Indian Rupee (INR — ₹) is active across all plans, bookings, and listings.
                </p>
              </div>
              <Button onClick={() => handleSave()} loading={saving}>
                Save preferences
              </Button>
            </div>
          )}

          {activeTab === "notifications" && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-white">Notifications</h2>
              <p className="text-xs text-[#B8B0A8]">
                Choose which session alerts appear in your workspace.
              </p>
              <div className="space-y-3">
                {(
                  [
                    ["workoutReminders", "Workout & training reminders"],
                    ["bookingUpdates", "Booking & schedule confirmations"],
                    ["productAnnouncements", "New gear & brand announcements"],
                    ["weeklyDigest", "Weekly progress summary"],
                  ] as const
                ).map(([key, label]) => (
                  <label
                    key={key}
                    className="flex cursor-pointer items-center justify-between rounded-xl border border-[#3B3238] bg-[#101522] px-4 py-3"
                  >
                    <span className="text-xs font-medium text-[#FFF5E8]">{label}</span>
                    <input
                      type="checkbox"
                      checked={notifications[key]}
                      onChange={(e) =>
                        updateNotifications({ ...notifications, [key]: e.target.checked })
                      }
                      className="h-4 w-4 accent-[#FF8A00]"
                    />
                  </label>
                ))}
              </div>
            </div>
          )}

          {activeTab === "privacy" && (
            <div className="space-y-3">
              <h2 className="text-base font-bold text-white">Privacy</h2>
              <p className="text-xs leading-relaxed text-[#B8B0A8]">
                Your account profile details (name, email, phone, and fitness goal) are saved to
                the database and authenticated via an <code className="text-[#FF9D16]">httpOnly</code>{" "}
                session cookie. Notification preferences are stored in your browser session.
              </p>
            </div>
          )}

          {activeTab === "apps" && (
            <div className="space-y-3">
              <h2 className="text-base font-bold text-white">Connected apps</h2>
              <p className="text-xs text-[#B8B0A8]">
                No external apps connected yet. Integrations will activate once backend OAuth and
                REST endpoints are linked.
              </p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
