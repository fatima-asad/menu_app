"use client";

import { Home, Utensils, BarChart2, Cpu, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCartStore } from "@/store/useCartStore";

const navItems = [
  { icon: Home,     label: "Home",    href: "/" },
  { icon: Utensils, label: "Menu",    href: "/#menu" },
  { icon: BarChart2,label: "Track",   href: "/track" },
  { icon: Cpu,      label: "AI",      href: "/ai-studio" },
  { icon: User,     label: "Profile", href: "/profile" },
];

export default function BottomNav() {
  const pathname = usePathname();
  const count = useCartStore((s) => s.count());

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 md:hidden glass"
      style={{ borderTop: "1px solid rgba(255,215,0,0.12)" }}
    >
      <div className="flex items-center justify-around px-1 py-2">
        {navItems.map(({ icon: Icon, label, href }) => {
          const isActive = pathname === href || (href === "/" && pathname === "/");
          return (
            <Link
              key={label}
              href={href}
              className="flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl transition-all duration-200 active:scale-90 group"
              style={{ background: isActive ? "rgba(255,215,0,0.1)" : "transparent" }}
            >
              <div className="relative">
                <Icon
                  size={22}
                  strokeWidth={isActive ? 2.5 : 1.8}
                  style={{ color: isActive ? "#FFD700" : "#7A5555" }}
                  className="transition-all duration-200 group-active:scale-75"
                />
                {label === "Home" && count > 0 && (
                  <span
                    className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full text-[9px] font-bold flex items-center justify-center"
                    style={{ background: "#CC0000", color: "white" }}
                  >
                    {count > 9 ? "9+" : count}
                  </span>
                )}
              </div>
              <span
                className="text-[10px] font-semibold transition-colors duration-200"
                style={{ color: isActive ? "#FFD700" : "#7A5555" }}
              >
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
