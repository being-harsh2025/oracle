/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Sidebar } from "./components/Sidebar";
import { TopNav } from "./components/TopNav";
import { Dashboard } from "./components/Dashboard";
import { CareerPath } from "./components/CareerPath";
import { Intelligence } from "./components/Intelligence";
import { Market } from "./components/Market";
import { SkillGap } from "./components/SkillGap";
import { ResumeAnalysis } from "./components/ResumeAnalysis";
import { GitHubAnalysis } from "./components/GitHubAnalysis";
import { SettingsDrawer, AppSettings } from "./components/SettingsDrawer";
import { Auth } from "./components/Auth";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { auth, db, OperationType, handleFirestoreError } from "./firebase";
import { onAuthStateChanged, User as FirebaseUser } from "firebase/auth";
import { doc, getDoc, setDoc, Timestamp } from "firebase/firestore";
import { motion, AnimatePresence } from "motion/react";

import { DataProvider } from "./DataContext";

const SETTINGS_STORAGE_KEY = "oracle_user_settings";

const defaultSettings: AppSettings = {
  compactSidebar: false,
  reduceMotion: false,
  muteNotifications: false,
  defaultTab: "dashboard",
};

function loadStoredSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return defaultSettings;
    const parsed = JSON.parse(raw);
    return {
      compactSidebar: Boolean(parsed.compactSidebar),
      reduceMotion: Boolean(parsed.reduceMotion),
      muteNotifications: Boolean(parsed.muteNotifications),
      defaultTab:
        typeof parsed.defaultTab === "string" ? parsed.defaultTab : "dashboard",
    };
  } catch {
    return defaultSettings;
  }
}

export default function App() {
  return (
    <DataProvider>
      <AppContent />
    </DataProvider>
  );
}

function AppContent() {
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  useEffect(() => {
    const stored = loadStoredSettings();
    setSettings(stored);
    setActiveTab(stored.defaultTab || "dashboard");
  }, []);

  useEffect(() => {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    if (settings.reduceMotion) {
      document.body.classList.add("reduce-motion");
    } else {
      document.body.classList.remove("reduce-motion");
    }
  }, [settings]);

  const handleSettingChange = <K extends keyof AppSettings>(
    key: K,
    value: AppSettings[K],
  ) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Ensure user document exists in Firestore
        const userRef = doc(db, "users", firebaseUser.uid);
        try {
          const userDoc = await getDoc(userRef);
          if (!userDoc.exists()) {
            const initialData = {
              uid: firebaseUser.uid,
              displayName: firebaseUser.displayName,
              email: firebaseUser.email,
              photoURL: firebaseUser.photoURL,
              currentRole: "Senior Engineer", // Default
              oracleScore: 82, // Default
              createdAt: Timestamp.now(),
            };
            await setDoc(userRef, initialData);
            setUserData(initialData);
          } else {
            setUserData(userDoc.data());
          }
        } catch (error) {
          handleFirestoreError(
            error,
            OperationType.WRITE,
            `users/${firebaseUser.uid}`,
          );
        }
        setUser(firebaseUser);
      } else {
        setUser(null);
        setUserData(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const renderView = () => {
    switch (activeTab) {
      case "dashboard":
        return <Dashboard setActiveTab={setActiveTab} />;
      case "resume":
        return <ResumeAnalysis />;
      case "github":
        return <GitHubAnalysis />;
      case "career":
        return <CareerPath />;
      case "skills":
        return <SkillGap />;
      case "intelligence":
        return <Intelligence setActiveTab={setActiveTab} />;
      case "market":
        return <Market />;
      default:
        return <Dashboard setActiveTab={setActiveTab} />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-6">
          <div className="w-16 h-16 rounded-2xl oracle-gradient flex items-center justify-center animate-pulse shadow-2xl shadow-primary/20">
            <div className="w-8 h-8 border-2 border-white/20 border-t-white rounded-full animate-spin" />
          </div>
          <p className="text-white/40 font-display font-bold tracking-widest text-xs uppercase animate-pulse">
            Synchronizing Oracle...
          </p>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <AnimatePresence mode="wait">
        {!user ? (
          <motion.div
            key="auth"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Auth />
          </motion.div>
        ) : (
          <motion.div
            key="app"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex min-h-screen bg-background relative"
          >
            {/* Mobile Sidebar Overlay */}
            <AnimatePresence>
              {isSidebarOpen && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setIsSidebarOpen(false)}
                  className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] lg:hidden"
                />
              )}
            </AnimatePresence>

            <Sidebar
              activeTab={activeTab}
              setActiveTab={(tab) => {
                setActiveTab(tab);
                setIsSidebarOpen(false);
              }}
              compact={settings.compactSidebar}
              onOpenSettings={() => setIsSettingsOpen(true)}
              isOpen={isSidebarOpen}
            />

            <div className="flex-1 flex flex-col min-w-0">
              <TopNav
                user={user}
                userData={userData}
                setActiveTab={setActiveTab}
                notificationsMuted={settings.muteNotifications}
                onMenuClick={() => setIsSidebarOpen(true)}
              />

              <main className="flex-1 overflow-y-auto overflow-x-hidden">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="w-full"
                  >
                    {renderView()}
                  </motion.div>
                </AnimatePresence>
              </main>
            </div>

            <SettingsDrawer
              isOpen={isSettingsOpen}
              onClose={() => setIsSettingsOpen(false)}
              settings={settings}
              onChange={handleSettingChange}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </ErrorBoundary>
  );
}
