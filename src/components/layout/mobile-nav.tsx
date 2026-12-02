"use client"
import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, GraduationCap, Flame, BrainCircuit, User } from "lucide-react"
import { cn } from "@/lib/utils"

export function MobileNav() {
  const pathname = usePathname()

  const links = [
    { href: "/", label: "Home", icon: Home },
    { href: "/exams", label: "Exams", icon: GraduationCap },
    { href: "/mock-tests", label: "Tests", icon: BrainCircuit },
    { href: "/daily-challenge", label: "Challenge", icon: Flame },
    { href: "/dashboard", label: "Account", icon: User },
  ]

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 shadow-lg pb-safe">
      <nav className="flex justify-around items-center h-16 px-2">
        {links.map((link) => {
          const Icon = link.icon
          const isActive =
            pathname === link.href ||
            (link.href !== "/" && pathname.startsWith(link.href))

          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors",
                isActive ? "text-blue-600 font-bold" : "text-slate-500 hover:text-slate-900"
              )}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[10px]">{link.label}</span>
            </Link>
          )
        })}
      </nav>
    </div>
  )
}
