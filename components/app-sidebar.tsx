"use client"

import * as React from "react"
import {
  IconApps,
  IconBrain,
  IconBrandHipchat,
  IconCertificate,
  IconClipboardData,
  IconCode,
  IconDashboard,
  IconFileCv,
  IconFileTextSpark,
  IconFlask2,
  IconLeaf,
  IconPencilDollar,
  IconReceipt2,
  IconStack2,
  IconTool,
} from "@tabler/icons-react"

import { NavDocuments } from "@/components/nav-documents"
import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import Link from "next/link"
import { NavData } from "./nav-data"

const data = {
  navMain: [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: IconDashboard,
    },
    {
      title: "Offers",
      url: "/offers",
      icon: IconReceipt2,
    },
    {
      title: "Applications",
      url: "/dashboard/applications",
      icon: IconApps,
    },
    {
      title: "Messages",
      url: "/dashboard/messages",
      icon: IconBrandHipchat,
    },
    {
      title: "Prices",
      url: "/prices",
      icon: IconPencilDollar,
    },
  ],
  documents: [
    {
      name: "Cover Letter",
      url: "/cover-letter",
      icon: IconFileTextSpark,
    },
    {
      name: "Curriculum Vitae",
      url: "/curriculum-vitae",
      icon: IconFileCv,
    },
  ],
  master: [
    {
      name: "Levels",
      url: "/level",
      icon: IconStack2,
    },
    {
      name: "Feature Types",
      url: "/feature-types",
      icon: IconLeaf,
    },
    {
      name: "Biodata",
      icon: IconClipboardData,
      url: "#",
      items: [
        {
          name: "Skills",
          url: "/dashboard/skills",
          icon: IconTool,
        },
        {
          name: "Experiences",
          url: "/dashboard/experiences",
          icon: IconBrain,
        },
        {
          name: "Educations",
          url: "/dashboard/educations",
          icon: IconFlask2,
        },
        {
          name: "Certifications",
          url: "/dashboard/certifications",
          icon: IconCertificate,
        },
      ]
    },
  ],
}

export function AppSidebar({
  user,
  unreadMessages = 0,
  ...props
}: React.ComponentProps<typeof Sidebar> & {
  user: { name: string; email: string; avatar: string }
  unreadMessages?: number
}) {
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:!p-1.5"
            >
              <Link href="/">
                <IconCode className="!size-5" />
                <span className="text-base font-semibold">Akmal Dev</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} badges={{ "/dashboard/messages": unreadMessages }} />
        <NavDocuments items={data.documents} />
        <NavData items={data.master} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
    </Sidebar>
  )
}
