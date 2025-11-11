"use client"

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Icons } from "@/components/icons";

const navLinks = [
    { href: "/dashboard", label: "Dashboard", icon: Icons.Dashboard },
    { href: "/dashboard/visualization", label: "Visualization", icon: Icons.Visualization },
    { href: "/dashboard/predictions", label: "Predictions", icon: Icons.Predictions },
    { href: "/dashboard/alerts", label: "Alerts", icon: Icons.Alerts },
    { href: "/dashboard/reports", label: "Reports", icon: Icons.Reports },
    { href: "/dashboard/logging", label: "Data Logging", icon: Icons.Logging },
]

export function DashboardSidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-10 hidden w-14 flex-col border-r bg-background sm:flex">
      <nav className="flex flex-col items-center gap-4 px-2 sm:py-5">
        <Link
          href="/dashboard"
          className="group flex h-9 w-9 shrink-0 items-center justify-center gap-2 rounded-full bg-primary text-lg font-semibold text-primary-foreground md:h-8 md:w-8 md:text-base"
        >
          <Icons.Logo className="h-4 w-4 transition-all group-hover:scale-110" />
          <span className="sr-only">GreenAI Climate</span>
        </Link>
        <TooltipProvider>
            {navLinks.map(({ href, label, icon: Icon }) => (
                <Tooltip key={href}>
                    <TooltipTrigger asChild>
                    <Link
                        href={href}
                        className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors md:h-8 md:w-8 ${
                            pathname === href
                            ? 'bg-accent text-accent-foreground'
                            : 'text-muted-foreground hover:text-foreground'
                        }`}
                    >
                        <Icon className="h-5 w-5" />
                        <span className="sr-only">{label}</span>
                    </Link>
                    </TooltipTrigger>
                    <TooltipContent side="right">{label}</TooltipContent>
                </Tooltip>
            ))}
        </TooltipProvider>
      </nav>
      <nav className="mt-auto flex flex-col items-center gap-4 px-2 sm:py-5">
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Link
              href="#"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground md:h-8 md:w-8"
            >
              <Icons.Settings className="h-5 w-5" />
              <span className="sr-only">Settings</span>
            </Link>
          </TooltipTrigger>
          <TooltipContent side="right">Settings</TooltipContent>
        </Tooltip>
        </TooltipProvider>
      </nav>
    </aside>
  );
}
