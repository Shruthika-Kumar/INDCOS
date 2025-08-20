import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  Users,
  Leaf,
  Package,
  Calendar,
  UserCheck,
  ShoppingCart,
  FileText,
  BarChart3,
  Factory,
  Clock,
  Warehouse
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar,
  SidebarHeader,
} from "@/components/ui/sidebar";

const navigationItems = [
  {
    title: "Dashboard",
    url: "/",
    icon: BarChart3,
    group: "Overview"
  },
  {
    title: "Attendance & Wages",
    url: "/attendance",
    icon: UserCheck,
    group: "Workforce"
  },
  {
    title: "Leaf Collection",
    url: "/leaf-collection",
    icon: Leaf,
    group: "Operations"
  },
  {
    title: "Inventory",
    url: "/inventory",
    icon: Package,
    group: "Operations"
  },
  {
    title: "Calendar",
    url: "/calendar",
    icon: Calendar,
    group: "Planning"
  },
  {
    title: "Worker Management",
    url: "/workers",
    icon: Users,
    group: "Workforce"
  },
  {
    title: "Procurement",
    url: "/procurement",
    icon: ShoppingCart,
    group: "Purchasing"
  },
  {
    title: "Reports",
    url: "/reports",
    icon: FileText,
    group: "Analytics"
  },
  
];

const groupedItems = navigationItems.reduce((acc, item) => {
  if (!acc[item.group]) {
    acc[item.group] = [];
  }
  acc[item.group].push(item);
  return acc;
}, {} as Record<string, typeof navigationItems>);

export function AppSidebar() {
  const { state } = useSidebar();
  const location = useLocation();
  const currentPath = location.pathname;
  const collapsed = state === "collapsed";

  const isActive = (path: string) => {
    if (path === "/" && currentPath === "/") return true;
    if (path !== "/" && currentPath.startsWith(path)) return true;
    return false;
  };

  const getNavClass = (path: string) => {
    return isActive(path)
      ? "bg-primary/10 text-primary border-r-2 border-primary font-medium"
      : "hover:bg-muted/50 text-muted-foreground hover:text-foreground";
  };

  return (
    <Sidebar className={collapsed ? "w-16" : "w-64"} collapsible="icon">
      <SidebarHeader className="border-b border-border/50 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-tea-green to-leaf-green">
            <Factory className="h-5 w-5 text-white" />
          </div>
          {!collapsed && (
            <div>
              <h2 className="text-lg font-bold text-primary">IndcoServe</h2>
              <p className="text-xs text-muted-foreground">Tea Factory</p>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent>
        {Object.entries(groupedItems).map(([groupName, items]) => (
          <SidebarGroup key={groupName}>
            {!collapsed && (
              <SidebarGroupLabel className="text-xs font-semibold text-muted-foreground/80 px-4 py-2">
                {groupName}
              </SidebarGroupLabel>
            )}
            <SidebarGroupContent>
              <SidebarMenu>
                {items.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild className="h-10">
                      <NavLink
                        to={item.url}
                        className={`${getNavClass(item.url)} flex items-center gap-3 px-3 py-2 rounded-md transition-all duration-200`}
                      >
                        <item.icon className="h-4 w-4 flex-shrink-0" />
                        {!collapsed && (
                          <span className="font-medium">{item.title}</span>
                        )}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
    </Sidebar>
  );
}