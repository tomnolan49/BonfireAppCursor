"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { ChevronDown, ChevronRight, Settings, BarChart3, CreditCard, LayoutDashboard, LogOut, User, Building2, Plus, Sparkles } from "lucide-react";
import { Logo } from "../ui/Logo";
import { BonfireIcon } from "../ui/BonfireIcon";
import { useEffect, useRef, useState } from "react";
import { MOCK_COMMUNITY } from "@/lib/mock-data";

const OTHER_COMMUNITIES = [
  { id: "c2", name: "Riverside Townhomes HOA", type: "Townhome community" },
  { id: "c3", name: "Cotswold Commons", type: "Condominium association" },
];

interface NavItem {
  label: string;
  href?: string;
  icon: React.ReactNode;
  badge?: number;
  children?: NavItem[];
}

const NAV: NavItem[] = [
  {
    label: "Dashboard",
    href: "/admin",
    icon: <BonfireIcon id="community-info" size={16} />,
  },
  {
    label: "Ask AI Admin",
    href: "/admin/ask-ai",
    icon: <BonfireIcon id="ask-ai" size={16} />,
    children: [
      {
        label: "AI Knowledge Base",
        href: "/admin/community/ask-ai",
        icon: <Sparkles size={13} />,
      },
    ],
  },
  {
    label: "Residences & Users",
    href: "/admin/users",
    icon: <BonfireIcon id="directory" size={16} />,
    badge: 1,
  },
  {
    label: "Community",
    icon: <BonfireIcon id="community" size={16} />,
    children: [
      { label: "Directory",         href: "/admin/community/directory",       icon: <BonfireIcon id="directory"      size={14} /> },
      { label: "Newsfeed",          href: "/admin/community/newsfeed",        icon: <BonfireIcon id="newsfeed"       size={14} /> },
      { label: "Events",            href: "/admin/community/events",          icon: <BonfireIcon id="events"         size={14} /> },
      { label: "File Hub",          href: "/admin/community/filehub",         icon: <BonfireIcon id="filehub"        size={14} /> },
      { label: "Recommendations",   href: "/admin/community/recommendations", icon: <BonfireIcon id="recos"          size={14} /> },
      { label: "Amenities",         href: "/admin/community/amenities",       icon: <BonfireIcon id="amenities"      size={14} /> },
      { label: "Finances",          href: "/admin/community/finances",        icon: <BonfireIcon id="finances"       size={14} /> },
      { label: "Dues & Assessments",href: "/admin/community/dues",            icon: <BonfireIcon id="dues"           size={14} /> },
      { label: "Approval Requests", href: "/admin/community/approvals",       icon: <BonfireIcon id="approval"       size={14} />, badge: 7 },
      { label: "Violations",        href: "/admin/community/violations",      icon: <BonfireIcon id="violations"     size={14} />, badge: 14 },
    ],
  },
  {
    label: "Messages",
    href: "/admin/messages",
    icon: <BonfireIcon id="messages" size={16} />,
  },
  {
    label: "Notifications",
    href: "/admin/notifications",
    icon: <BonfireIcon id="notifications" size={16} />,
  },
  {
    label: "Settings",
    icon: <Settings size={16} />,
    children: [
      { label: "General",       href: "/admin/settings/general",      icon: <BonfireIcon id="community-info" size={14} /> },
      { label: "App Sections",  href: "/admin/settings/features",     icon: <LayoutDashboard size={13} /> },
      { label: "Bank Account",  href: "/admin/settings/bank",         icon: <BonfireIcon id="dues"           size={14} /> },
      { label: "Access & Roles",href: "/admin/settings/access",       icon: <BonfireIcon id="profile"        size={14} /> },
      { label: "Subscription",  href: "/admin/settings/subscription", icon: <CreditCard size={13} /> },
    ],
  },
  {
    label: "Analytics",
    href: "/admin/analytics",
    icon: <BarChart3 size={16} />,
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const [openGroups, setOpenGroups] = useState<Set<string>>(new Set(["Community"]));
  const [communityMenuOpen, setCommunityMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const communityRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      const t = e.target as Node;
      if (communityRef.current && !communityRef.current.contains(t)) setCommunityMenuOpen(false);
      if (userRef.current && !userRef.current.contains(t)) setUserMenuOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const toggleGroup = (label: string) => {
    setOpenGroups((prev) => {
      const next = new Set(prev);
      next.has(label) ? next.delete(label) : next.add(label);
      return next;
    });
  };

  const isActive = (href?: string) => href && pathname === href;
  const isGroupActive = (item: NavItem) =>
    item.children?.some((c) => c.href && pathname.startsWith(c.href));

  return (
    <aside
      className="fixed left-0 top-0 z-30 flex h-screen flex-col border-r border-border-primary bg-white"
      style={{ width: "var(--sidebar-width)" }}
    >
      {/* Logo */}
      <div className="flex h-16 items-center px-4 border-b border-border-primary">
        <Logo size="sm" />
      </div>

      {/* Community switcher */}
      <div className="px-3 py-3 border-b border-border-primary relative" ref={communityRef}>
        <button
          type="button"
          onClick={() => setCommunityMenuOpen((o) => !o)}
          className="w-full flex items-center gap-2.5 rounded-xl bg-bg-base px-3 py-2.5 hover:bg-gray-lightest transition-colors group"
          aria-expanded={communityMenuOpen}
          aria-haspopup="listbox"
        >
          <div className="w-7 h-7 rounded-lg bg-cypress/15 flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-bold text-cypress">M</span>
          </div>
          <div className="flex-1 text-left min-w-0">
            <p className="text-xs font-bold text-text-primary truncate">{MOCK_COMMUNITY.name}</p>
            <p className="text-[10px] text-text-secondary">{MOCK_COMMUNITY.type}</p>
          </div>
          <ChevronDown size={12} className={`text-text-secondary group-hover:text-text-primary flex-shrink-0 transition-transform ${communityMenuOpen ? "rotate-180" : ""}`} />
        </button>
        {communityMenuOpen && (
          <div
            className="absolute left-3 right-3 top-full z-40 mt-1 rounded-xl border border-border-primary bg-white py-1 shadow-modal"
            role="listbox"
          >
            <div className="px-3 py-2 border-b border-border-primary bg-cypress/5">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-cypress">Current</p>
              <p className="text-xs font-bold text-text-primary truncate">{MOCK_COMMUNITY.name}</p>
            </div>
            {OTHER_COMMUNITIES.map((c) => (
              <button
                key={c.id}
                type="button"
                className="flex w-full items-start gap-2 px-3 py-2.5 text-left hover:bg-gray-lightest"
                onClick={() => setCommunityMenuOpen(false)}
              >
                <Building2 size={14} className="mt-0.5 flex-shrink-0 text-text-secondary" />
                <span className="min-w-0">
                  <span className="block text-xs font-semibold text-text-primary truncate">{c.name}</span>
                  <span className="block text-[10px] text-text-secondary">{c.type}</span>
                </span>
              </button>
            ))}
            <div className="border-t border-border-primary my-1" />
            <button
              type="button"
              className="flex w-full items-center gap-2 px-3 py-2 text-left text-text-secondary hover:bg-gray-lightest disabled:cursor-not-allowed disabled:opacity-50"
              disabled
              title="Available after launch"
            >
              <Plus size={14} />
              <span className="text-xs font-semibold">Add community</span>
            </button>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto scrollbar-thin px-3 py-3 space-y-0.5">
        {NAV.map((item) => {
          const renderChildren = (children: NavItem[]) => (
            <div className="ml-4 mt-0.5 space-y-0.5 border-l-2 border-gray-light pl-3">
              {children.map((child) => (
                <Link
                  key={child.href}
                  href={child.href!}
                  className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all duration-150 ${
                    isActive(child.href)
                      ? "bg-cypress/10 text-cypress font-semibold"
                      : "text-text-secondary hover:bg-gray-lightest hover:text-text-primary"
                  }`}
                >
                  <span className={isActive(child.href) ? "text-cypress" : "text-text-secondary"}>
                    {child.icon}
                  </span>
                  <span className="flex-1">{child.label}</span>
                  {child.badge != null && (
                    <span className="rounded-lg bg-bonfire/15 text-bonfire text-[10px] font-bold px-1.5 py-0.5 min-w-[18px] text-center">
                      {child.badge}
                    </span>
                  )}
                </Link>
              ))}
            </div>
          );

          // Parent link with always-visible sub-nav (has both href + children)
          if (item.href && item.children) {
            return (
              <div key={item.label}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-all duration-150 ${
                    isActive(item.href)
                      ? "bg-cypress/10 text-cypress font-semibold"
                      : "text-text-secondary hover:bg-gray-lightest hover:text-text-primary"
                  }`}
                >
                  <span className={isActive(item.href) ? "text-cypress" : "text-text-secondary"}>
                    {item.icon}
                  </span>
                  <span className="flex-1">{item.label}</span>
                  {item.badge != null && (
                    <span className="rounded-lg bg-bonfire/15 text-bonfire text-[10px] font-bold px-1.5 py-0.5 min-w-[18px] text-center">
                      {item.badge}
                    </span>
                  )}
                </Link>
                {renderChildren(item.children)}
              </div>
            );
          }

          // Collapsible group (children only, no parent href)
          if (item.children) {
            const open = openGroups.has(item.label);
            const groupActive = isGroupActive(item);
            return (
              <div key={item.label}>
                <button
                  type="button"
                  onClick={() => toggleGroup(item.label)}
                  className={`w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-all duration-150 ${
                    groupActive
                      ? "bg-cypress/10 text-cypress"
                      : "text-text-secondary hover:bg-gray-lightest hover:text-text-primary"
                  }`}
                >
                  {item.icon}
                  <span className="flex-1 text-left">{item.label}</span>
                  {open ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                </button>
                {open && renderChildren(item.children)}
              </div>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href!}
              className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-all duration-150 ${
                isActive(item.href)
                  ? "bg-cypress/10 text-cypress font-semibold"
                  : "text-text-secondary hover:bg-gray-lightest hover:text-text-primary"
              }`}
            >
              <span className={isActive(item.href) ? "text-cypress" : "text-text-secondary"}>
                {item.icon}
              </span>
              <span className="flex-1">{item.label}</span>
              {item.badge != null && (
                <span className="rounded-lg bg-bonfire/15 text-bonfire text-[10px] font-bold px-1.5 py-0.5 min-w-[18px] text-center">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom user block */}
      <div className="border-t border-border-primary px-3 py-3 relative" ref={userRef}>
        <button
          type="button"
          onClick={() => setUserMenuOpen((o) => !o)}
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 hover:bg-gray-lightest cursor-pointer transition-colors text-left"
          aria-expanded={userMenuOpen}
          aria-haspopup="menu"
        >
          <div className="w-7 h-7 rounded-full bg-indigo-stroke/20 flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-bold text-indigo-stroke">S</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-text-primary truncate">Sarah Mitchell</p>
            <p className="text-[10px] text-text-secondary">Board Member</p>
          </div>
          <ChevronDown size={12} className={`text-text-secondary flex-shrink-0 transition-transform ${userMenuOpen ? "rotate-180" : ""}`} />
        </button>
        {userMenuOpen && (
          <div className="absolute bottom-full left-3 right-3 z-40 mb-1 rounded-xl border border-border-primary bg-white py-1 shadow-modal" role="menu">
            <Link
              href="/admin/settings/general"
              className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-text-primary hover:bg-gray-lightest"
              onClick={() => setUserMenuOpen(false)}
              role="menuitem"
            >
              <User size={14} className="text-text-secondary" />
              Profile & community
            </Link>
            <Link
              href="/admin/settings/access"
              className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-text-primary hover:bg-gray-lightest"
              onClick={() => setUserMenuOpen(false)}
              role="menuitem"
            >
              <Settings size={14} className="text-text-secondary" />
              Access &amp; roles
            </Link>
            <div className="my-1 border-t border-border-primary" />
            <button
              type="button"
              className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-semibold text-bonfire hover:bg-bonfire/5"
              role="menuitem"
              onClick={() => setUserMenuOpen(false)}
            >
              <LogOut size={14} />
              Sign out
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
