"use client"
import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  GraduationCap,
  BookOpen,
  ListTree,
  FileQuestion,
  BrainCircuit,
  FileText,
  Users,
  AlertCircle,
  Megaphone,
  Search,
  Link as LinkIcon,
  Settings,
  ShieldAlert,
  ChevronLeft
} from "lucide-react"

const adminLinks = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/exams", label: "Exams", icon: GraduationCap },
  { href: "/admin/subjects", label: "Subjects", icon: BookOpen },
  { href: "/admin/topics", label: "Topics", icon: ListTree },
  { href: "/admin/questions", label: "Questions", icon: FileQuestion },
  { href: "/admin/mock-tests", label: "Mock Tests", icon: BrainCircuit },
  { href: "/admin/previous-papers", label: "Past Papers", icon: FileText },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/reports", label: "Reports", icon: AlertCircle },
  { href: "/admin/announcements", label: "Announcements", icon: Megaphone },
  { href: "/admin/seo", label: "SEO Config", icon: Search },
  { href: "/admin/redirects", label: "Redirects", icon: LinkIcon },
  { href: "/admin/audit-logs", label: "Audit Logs", icon: ShieldAlert },
  { href: "/admin/settings", label: "Settings", icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = React.useState(false)

  return (
    <aside
      className={cn(
        "relative flex flex-col border-r border-slate-200 bg-slate-50 transition-all duration-300",
        collapsed ? "w-16" : "w-64"
      )}
    >
      <div className="flex h-16 items-center justify-between px-4 border-b border-slate-200">
        {!collapsed && (
          <Link href="/admin" className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-white font-bold text-xs">
              EF
            </div>
            <span className="font-bold tracking-tight text-slate-900">
              ExamForge Admin
            </span>
          </Link>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="rounded-md p-1.5 text-slate-500 hover:bg-slate-200 hover:text-slate-900 ml-auto"
        >
          <ChevronLeft
            className={cn(
              "h-5 w-5 transition-transform duration-200",
              collapsed && "rotate-180"
            )}
          />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto py-4">
        <nav className="space-y-1 px-2">
          {adminLinks.map((link) => {
            const isActive = pathname === link.href || (link.href !== "/admin" && pathname.startsWith(link.href))
            const Icon = link.icon
            
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-blue-100 text-blue-700 font-semibold"
                    : "text-slate-600 hover:bg-slate-200 hover:text-slate-900",
                  collapsed && "justify-center px-0"
                )}
                title={collapsed ? link.label : undefined}
              >
                <Icon className={cn("h-5 w-5 shrink-0", isActive ? "text-blue-700" : "text-slate-400")} />
                {!collapsed && <span>{link.label}</span>}
              </Link>
            )
          })}
        </nav>
      </div>
    </aside>
  )
}

export { Sidebar as AdminSidebar }
export default Sidebar
