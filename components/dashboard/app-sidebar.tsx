"use client"

import Image from "next/image"
import Link from "next/link"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="offcanvas" className="border-r border-sidebar-border/80" {...props}>
      <SidebarHeader className="border-b border-sidebar-border/70 px-3 py-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              size="lg"
              className="h-auto rounded-xl px-2.5 py-2 hover:bg-sidebar-accent"
            >
              <Link href="/dashboard?section=overview" className="gap-3">
                <span className="flex size-9 items-center justify-center rounded-xl bg-primary/12">
                  <Image
                    src="/logo-bigger.png"
                    alt="Sellfy"
                    width={22}
                    height={22}
                    className="size-[22px]"
                  />
                </span>
                <div className="grid flex-1 text-left leading-tight">
                  <span className="text-base font-semibold tracking-tight">Sellfy</span>
                  <span className="text-xs text-muted-foreground">Painel do criador</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent className="px-1 py-3">
        <NavMain />
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border/70 px-2 py-3">
        <NavUser />
      </SidebarFooter>
    </Sidebar>
  )
}
