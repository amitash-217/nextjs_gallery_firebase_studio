"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Images, BookImage, Upload, Sparkles } from "lucide-react";
import clsx from "clsx";

const navLinks = [
  { href: "/", label: "Gallery", icon: Images },
  { href: "/albums", label: "Albums", icon: BookImage },
  { href: "/upload", label: "Upload", icon: Upload },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <nav className="sticky top-0 z-40 glass border-b border-white/40 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-xl bg-gradient-purple-pink flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-xl gradient-text">Pixie</span>
          </Link>

          {/* Nav Links */}
          <div className="flex items-center gap-1">
            {navLinks.map(({ href, label, icon: Icon }) => {
              const isActive =
                href === "/" ? pathname === "/" : pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={clsx(
                    "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200",
                    isActive
                      ? "bg-gradient-purple-pink text-white shadow-md shadow-purple-200"
                      : "text-slate-600 hover:bg-white/60 hover:text-purple-700"
                  )}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}
