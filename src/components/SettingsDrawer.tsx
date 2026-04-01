import React from "react";
import { X, SlidersHorizontal } from "lucide-react";

export interface AppSettings {
  compactSidebar: boolean;
  reduceMotion: boolean;
  muteNotifications: boolean;
  defaultTab: string;
}

interface SettingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onChange: <K extends keyof AppSettings>(
    key: K,
    value: AppSettings[K],
  ) => void;
}

const tabOptions = [
  { id: "dashboard", label: "Dashboard" },
  { id: "resume", label: "Resume Analysis" },
  { id: "github", label: "GitHub Analysis" },
  { id: "career", label: "Career Path" },
  { id: "skills", label: "Skill Gap" },
  { id: "market", label: "Market Insights" },
  { id: "intelligence", label: "Intelligence" },
];

export function SettingsDrawer({
  isOpen,
  onClose,
  settings,
  onChange,
}: SettingsDrawerProps) {
  return (
    <>
      {isOpen && (
        <button
          onClick={onClose}
          className="fixed inset-0 z-[110] bg-black/50 backdrop-blur-sm"
          aria-label="Close settings"
        />
      )}

      <aside
        className={`fixed top-0 right-0 h-screen w-full max-w-md z-[120] bg-sidebar border-l border-glass-border transform transition-transform duration-300 ease-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="h-full flex flex-col">
          <div className="px-6 py-5 border-b border-glass-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-bold">Settings</h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-white/60 hover:text-white hover:bg-white/5"
              aria-label="Close settings"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-6 space-y-6 overflow-y-auto">
            <label className="flex items-center justify-between gap-4">
              <div>
                <p className="font-semibold text-sm">Compact Sidebar</p>
                <p className="text-xs text-white/50 mt-1">
                  Collapse sidebar labels to maximize workspace on desktop.
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.compactSidebar}
                onChange={(event) =>
                  onChange("compactSidebar", event.target.checked)
                }
                className="w-4 h-4 accent-blue-500"
              />
            </label>

            <label className="flex items-center justify-between gap-4">
              <div>
                <p className="font-semibold text-sm">Reduce Motion</p>
                <p className="text-xs text-white/50 mt-1">
                  Turns off most animations and transitions globally.
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.reduceMotion}
                onChange={(event) =>
                  onChange("reduceMotion", event.target.checked)
                }
                className="w-4 h-4 accent-blue-500"
              />
            </label>

            <label className="flex items-center justify-between gap-4">
              <div>
                <p className="font-semibold text-sm">Mute Notification Badge</p>
                <p className="text-xs text-white/50 mt-1">
                  Hide unread indicator on the bell icon.
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.muteNotifications}
                onChange={(event) =>
                  onChange("muteNotifications", event.target.checked)
                }
                className="w-4 h-4 accent-blue-500"
              />
            </label>

            <div className="space-y-2">
              <label className="block font-semibold text-sm">
                Default Landing Section
              </label>
              <p className="text-xs text-white/50">
                Choose which section opens first after sign-in.
              </p>
              <select
                value={settings.defaultTab}
                onChange={(event) => onChange("defaultTab", event.target.value)}
                className="w-full mt-2 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-primary/60"
              >
                {tabOptions.map((option) => (
                  <option
                    key={option.id}
                    value={option.id}
                    className="bg-card text-white"
                  >
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
