"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Users, Car } from "lucide-react";

const allAdminNav = [
  { label: "Dashboard", href: "/dashboard", icon: Users, superAdminOnly: false },
  { label: "Submit", href: "/dashboard/submit", icon: Car, superAdminOnly: false },
  { label: "Whitelist", href: "/dashboard/whitelist", icon: Users, superAdminOnly: true },
];

function NavItem({ href, icon: Icon, label }) {
  const pathname = usePathname();
  const isActive = pathname === href;

  return (
    <Link
      href={href}
      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-all ${
        isActive
          ? "bg-orange-50 text-orange-500"
          : "text-gray-500 hover:bg-gray-50 hover:text-gray-700"
      }`}
    >
      <Icon
        size={15}
        strokeWidth={isActive ? 2.2 : 1.8}
        className={isActive ? "text-orange-400" : "text-gray-400"}
      />
      {label}
    </Link>
  );
}

function NavGroup({ title, items }) {
  if (items.length === 0) return null;
  return (
    <div>
      <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest px-3 mb-1">
        {title}
      </p>
      <div className="space-y-0.5">
        {items.map((item) => (
          <NavItem key={item.href} {...item} />
        ))}
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }) {
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);

  useEffect(() => {
    fetch("/api/me")
      .then((r) => r.json())
      .then((d) => setIsSuperAdmin(!!d.isSuperAdmin));
  }, []);

  const adminNav = allAdminNav.filter((item) => !item.superAdminOnly || isSuperAdmin);

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {/* Sidebar */}
      <aside className="w-55 shrink-0 bg-white border-r border-gray-100 flex flex-col">

        {/* Brand */}
        <div className="px-4 py-5 border-b border-gray-100">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-sm font-semibold text-gray-800 tracking-tight">Suffix Vehicle Verification</span>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
          <NavGroup title="Administration" items={adminNav} />
        </nav>
      </aside>

      {/* Page content */}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
