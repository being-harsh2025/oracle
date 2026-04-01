import React from "react";
import {
  LayoutDashboard,
  TrendingUp,
  Target,
  BrainCircuit,
  Zap,
  Settings,
  HelpCircle,
  LogOut,
  ChevronRight,
  FileText,
  Github,
} from "lucide-react";
import { cn } from "../lib/utils";
import { logout } from "../firebase";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenSettings: () => void;
  compact?: boolean;
  isOpen?: boolean;
}

const navItems = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "resume", label: "Resume Analysis", icon: FileText },
  { id: "github", label: "GitHub Analysis", icon: Github },
  { id: "career", label: "Career Path", icon: TrendingUp },
  { id: "skills", label: "Skill Gap", icon: Target },
  { id: "market", label: "Market Insights", icon: Zap },
  { id: "intelligence", label: "Intelligence", icon: BrainCircuit },
];

export function Sidebar({
  activeTab,
  setActiveTab,
  onOpenSettings,
  compact,
  isOpen,
}: SidebarProps) {
  return (
    <aside
      className={cn(
        "fixed lg:sticky top-0 left-0 z-[70] h-screen bg-sidebar border-r border-glass-border flex flex-col transition-transform duration-300 ease-in-out",
        compact ? "w-64 lg:w-20" : "w-64",
        isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
      )}
    >
      <div
        className={cn(
          "p-6 flex items-center gap-3",
          compact && "lg:justify-center",
        )}
      >
        <div className="w-10 h-10 rounded-xl oracle-gradient flex items-center justify-center">
          <BrainCircuit className="text-white w-6 h-6" />
        </div>
        <h1
          className={cn(
            "text-xl font-display font-bold tracking-tight",
            compact && "lg:hidden",
          )}
        >
          THE ORACLE
        </h1>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-1">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
              activeTab === item.id
                ? "bg-primary/10 text-primary"
                : "text-white/50 hover:text-white hover:bg-white/5",
            )}
          >
            <item.icon
              className={cn(
                "w-5 h-5",
                activeTab === item.id
                  ? "text-primary"
                  : "text-white/40 group-hover:text-white/70",
              )}
            />
            <span className={cn("font-medium", compact && "lg:hidden")}>
              {item.label}
            </span>
            {activeTab === item.id && (
              <ChevronRight
                className={cn("ml-auto w-4 h-4", compact && "lg:hidden")}
              />
            )}
          </button>
        ))}
      </nav>

      <div className="px-6 py-6 border-t border-glass-border space-y-4">
        <div className="space-y-1">
          <button
            onClick={onOpenSettings}
            className="w-full flex items-center gap-3 px-4 py-2 text-white/50 hover:text-white transition-colors"
          >
            <Settings className="w-4 h-4" />
            <span className={cn("text-sm", compact && "lg:hidden")}>
              Settings
            </span>
          </button>
          <button
            onClick={() => setActiveTab("intelligence")}
            className="w-full flex items-center gap-3 px-4 py-2 text-white/50 hover:text-white transition-colors"
          >
            <HelpCircle className="w-4 h-4" />
            <span className={cn("text-sm", compact && "lg:hidden")}>
              Help Center
            </span>
          </button>
          <button
            onClick={() => logout()}
            className="w-full flex items-center gap-3 px-4 py-2 text-red-500/50 hover:text-red-500 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span className={cn("text-sm", compact && "lg:hidden")}>
              Logout
            </span>
          </button>
        </div>
      </div>
    </aside>
  );
}
