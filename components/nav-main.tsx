"use client";

import { type Icon } from "@tabler/icons-react";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavMain({
  items,
  badges = {},
}: {
  items: {
    title: string;
    url: string;
    icon: Icon;
  }[];
  /** Optional count shown next to an item, keyed by its url. Hidden when 0. */
  badges?: Record<string, number>;
}) {
  const pathname = usePathname();

  return (
    <SidebarGroup>
      <SidebarGroupContent className="flex flex-col gap-2">
        <SidebarMenu>
          {items.map((item) => (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton
                asChild
                tooltip={item.title}
                isActive={
                  item.url === "/dashboard"
                    ? pathname === item.url
                    : pathname === item.url || pathname.startsWith(`${item.url}/`)
                }
              >
                <Link href={item.url}>
                  <item.icon stroke={1.5} />
                  <span>{item.title}</span>
                </Link>
              </SidebarMenuButton>
              {badges[item.url] ? (
                <SidebarMenuBadge>{badges[item.url] > 99 ? "99+" : badges[item.url]}</SidebarMenuBadge>
              ) : null}
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
