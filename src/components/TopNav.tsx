import React, { useMemo, useRef, useState, useEffect } from "react";
import {
  Search,
  Bell,
  Globe,
  Users,
  BookOpen,
  HelpCircle,
  User as UserIcon,
  Menu,
} from "lucide-react";
import { User as FirebaseUser } from "firebase/auth";

interface TopNavProps {
  user: FirebaseUser | null;
  userData: any;
  setActiveTab: (tab: string) => void;
  notificationsMuted?: boolean;
  onMenuClick?: () => void;
}

interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  tab: string;
  unread: boolean;
}

export function TopNav({
  user,
  userData,
  setActiveTab,
  notificationsMuted,
  onMenuClick,
}: TopNavProps) {
  const [searchValue, setSearchValue] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: "n1",
      title: "Skill gaps detected",
      detail: "Open Skill Gap Mapping to get a new roadmap.",
      tab: "skills",
      unread: true,
    },
    {
      id: "n2",
      title: "New market roles available",
      detail: "Check Market Insights for updated matches.",
      tab: "market",
      unread: true,
    },
    {
      id: "n3",
      title: "GitHub profile can be improved",
      detail: "Run GitHub Analysis to increase profile strength.",
      tab: "github",
      unread: false,
    },
  ]);

  const notificationsRef = useRef<HTMLDivElement | null>(null);

  const unreadCount = useMemo(
    () => notifications.filter((item) => item.unread).length,
    [notifications],
  );

  useEffect(() => {
    const onClickOutside = (event: MouseEvent) => {
      if (
        notificationsRef.current &&
        !notificationsRef.current.contains(event.target as Node)
      ) {
        setShowNotifications(false);
      }
    };

    if (showNotifications) {
      document.addEventListener("mousedown", onClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, [showNotifications]);

  const resolveTabFromQuery = (query: string) => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return null;

    if (/(dashboard|home|overview)/.test(normalized)) return "dashboard";
    if (/(resume|cv)/.test(normalized)) return "resume";
    if (/(github|network|profile)/.test(normalized)) return "github";
    if (/(career|roadmap|trajectory|plan)/.test(normalized)) return "career";
    if (/(skill|learning|resource|gap)/.test(normalized)) return "skills";
    if (/(market|trend|job|salary|hiring)/.test(normalized)) return "market";
    if (/(intelligence|insight|analysis)/.test(normalized))
      return "intelligence";

    return null;
  };

  const handleSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const tab = resolveTabFromQuery(searchValue);
    if (tab) {
      setActiveTab(tab);
      setSearchValue("");
    }
  };

  const handleNotificationClick = (notification: NotificationItem) => {
    setActiveTab(notification.tab);
    setNotifications((prev) =>
      prev.map((item) =>
        item.id === notification.id ? { ...item, unread: false } : item,
      ),
    );
    setShowNotifications(false);
  };

  const markAllAsRead = () => {
    setNotifications((prev) =>
      prev.map((item) => ({ ...item, unread: false })),
    );
  };

  return (
    <header className="h-16 border-b border-glass-border bg-background/80 backdrop-blur-md flex items-center justify-between px-4 lg:px-8 sticky top-0 z-50">
      <div className="flex items-center gap-4 lg:gap-8 flex-1">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 text-white/60 hover:text-white hover:bg-white/5 rounded-xl transition-colors"
        >
          <Menu className="w-6 h-6" />
        </button>

        <form
          onSubmit={handleSearchSubmit}
          className="relative w-full max-w-[120px] sm:max-w-xs lg:max-w-md"
        >
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
          <input
            type="text"
            value={searchValue}
            onChange={(event) => setSearchValue(event.target.value)}
            placeholder="Search sections: jobs, skills, github..."
            className="w-full bg-white/5 border border-white/10 rounded-full py-2 pl-9 pr-4 text-xs sm:text-sm focus:outline-none focus:border-primary/50 transition-colors"
          />
        </form>

        <nav className="hidden lg:flex items-center gap-6">
          <button
            onClick={() => setActiveTab("market")}
            className="flex items-center gap-2 text-sm font-medium text-white/60 hover:text-white transition-colors"
          >
            <Globe className="w-4 h-4" />
            <span>Global Trends</span>
          </button>
          <button
            onClick={() => setActiveTab("github")}
            className="flex items-center gap-2 text-sm font-medium text-white/60 hover:text-white transition-colors"
          >
            <Users className="w-4 h-4" />
            <span>Network</span>
          </button>
          <button
            onClick={() => setActiveTab("skills")}
            className="flex items-center gap-2 text-sm font-medium text-white/60 hover:text-white transition-colors"
          >
            <BookOpen className="w-4 h-4" />
            <span>Resources</span>
          </button>
        </nav>
      </div>

      <div className="flex items-center gap-4 relative" ref={notificationsRef}>
        <button
          onClick={() => setShowNotifications((prev) => !prev)}
          className="p-2 text-white/60 hover:text-white hover:bg-white/5 rounded-full transition-colors relative"
          aria-label="Toggle notifications"
        >
          <Bell className="w-5 h-5" />
          {!notificationsMuted && unreadCount > 0 && (
            <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full border-2 border-background" />
          )}
        </button>
        {showNotifications && (
          <div className="absolute right-0 top-12 w-[320px] max-w-[calc(100vw-2rem)] glass border border-white/10 rounded-2xl p-3 z-[120] shadow-2xl">
            <div className="flex items-center justify-between px-2 pb-2 border-b border-white/10">
              <p className="text-sm font-bold">Notifications</p>
              <button
                onClick={markAllAsRead}
                className="text-xs text-primary hover:underline"
              >
                Mark all read
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto mt-2 space-y-1">
              {notifications.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleNotificationClick(item)}
                  className="w-full text-left p-3 rounded-xl hover:bg-white/5 transition-colors"
                >
                  <div className="flex items-start gap-2">
                    {item.unread ? (
                      <span className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0" />
                    ) : (
                      <span className="w-2 h-2 rounded-full bg-white/20 mt-1.5 shrink-0" />
                    )}
                    <div>
                      <p className="text-sm font-semibold">{item.title}</p>
                      <p className="text-xs text-white/50 mt-1">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
        <button
          onClick={() => setActiveTab("intelligence")}
          className="p-2 text-white/60 hover:text-white hover:bg-white/5 rounded-full transition-colors"
          aria-label="Open help center"
          title="Open help center"
        >
          <HelpCircle className="w-5 h-5" />
        </button>
        <div className="h-8 w-px bg-white/10 mx-2" />
        <button className="flex items-center gap-3 pl-2 pr-1 py-1 rounded-full hover:bg-white/5 transition-colors group">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-bold leading-none">
              {userData?.displayName || user?.displayName || "Alex Rivera"}
            </p>
            <p className="text-[10px] text-white/40 font-medium mt-1">
              {userData?.currentRole || "Senior Engineer"}
            </p>
          </div>
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-secondary p-0.5">
            <div className="w-full h-full rounded-full bg-background flex items-center justify-center overflow-hidden">
              {userData?.photoURL || user?.photoURL ? (
                <img
                  src={userData?.photoURL || user?.photoURL}
                  alt="User"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <UserIcon className="w-5 h-5 text-white/40" />
              )}
            </div>
          </div>
        </button>
      </div>
    </header>
  );
}
