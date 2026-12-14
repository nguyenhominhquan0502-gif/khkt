"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";

const NAV_LINKS = [
  { href: "/gioi-thieu", label: "Tổng quan" },
  { href: "/quy-trinh", label: "Công nghệ" },
  { href: "/chuc-nang", label: "Chức năng" },
  { href: "/dung-thu", label: "Trải nghiệm" },
];

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-[#FAFAF9]/90 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center transition-opacity hover:opacity-85"
          aria-label="Artemia Bio-Indicator — Trang chủ"
        >
          <Image
            src="/logo-full.png"
            alt="Artemia Bio-Indicator"
            width={384}
            height={80}
            priority
            unoptimized
            className="h-12 w-auto object-contain sm:h-14 md:h-16"
          />
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Điều hướng chính">
          {NAV_LINKS.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors ${
                  active
                    ? "bg-stone-200/70 text-stone-950"
                    : "text-stone-600 hover:bg-stone-200/40 hover:text-stone-950"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/tai-ve"
            className={`ml-3 rounded-md px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
              pathname.startsWith("/tai-ve")
                ? "bg-teal-800 text-white"
                : "bg-stone-900 text-stone-50 hover:bg-stone-800"
            }`}
          >
            Tải Desktop
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center justify-center rounded-md p-1.5 text-stone-700 hover:bg-stone-200/60 md:hidden"
          aria-label="Mở menu điều hướng"
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-stone-200 bg-[#FAFAF9] px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Điều hướng di động">
            <Link
              href="/"
              onClick={() => setOpen(false)}
              className={`rounded-md px-3 py-2 text-sm font-medium ${
                pathname === "/" ? "bg-stone-200/70 text-stone-950" : "text-stone-700"
              }`}
            >
              Trang chủ
            </Link>
            {NAV_LINKS.map((item) => {
              const active = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`rounded-md px-3 py-2 text-sm font-medium ${
                    active ? "bg-stone-200/70 text-stone-950" : "text-stone-700"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/tai-ve"
              onClick={() => setOpen(false)}
              className="mt-2 rounded-md bg-stone-900 px-3 py-2.5 text-center text-sm font-medium text-white"
            >
              Tải Desktop
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
