"use client";

import {
  ActivityIcon,
  LayoutDashboardIcon,
  ScrollTextIcon,
  ServerIcon,
  SettingsIcon,
  ShieldIcon,
  UsersIcon,
} from "lucide-react";
import { usePathname } from "next/navigation";
import { NavMain } from "@/components/nav-main";
import { NavProjects } from "@/components/nav-projects";
import { NavUser } from "@/components/nav-user";
import { TeamSwitcher } from "@/components/team-switcher";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar";

export function AppSidebar({
  user,
  organizations,
  activeOrganization,
  role,
  ...props
}: React.ComponentProps<typeof Sidebar> & {
  user: { name: string; email: string };
  organizations: { id: string; name: string; slug: string }[];
  activeOrganization: { id: string; name: string; slug: string };
  role: string;
}) {
  const pathname = usePathname();

  const navMain = [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: <LayoutDashboardIcon />,
      isActive: pathname.startsWith("/dashboard"),
    },
    {
      title: "Members",
      url: "/members",
      icon: <UsersIcon />,
      isActive: pathname.startsWith("/members"),
    },
    {
      title: "Audit",
      url: "/audit",
      icon: <ScrollTextIcon />,
      isActive: pathname.startsWith("/audit"),
    },
    {
      title: "Settings",
      url: "/settings",
      icon: <SettingsIcon />,
      isActive: pathname.startsWith("/settings"),
    },
  ];

  const projects = [
    {
      name: "Go health",
      url: "/api/health",
      icon: <ActivityIcon />,
    },
    {
      name: "Go metrics",
      url: "/api/metrics",
      icon: <ServerIcon />,
    },
    {
      name: "Node readiness",
      url: "/api/ready",
      icon: <ShieldIcon />,
    },
  ];

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher
          organizations={organizations}
          activeOrganization={activeOrganization}
          role={role}
        />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navMain} />
        <NavProjects projects={projects} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
