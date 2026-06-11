"use client"

import { useAuth } from "@/contexts/auth-context"
import { useRouter, useSearchParams } from "next/navigation"
import { IconLogout, IconSettings } from "@tabler/icons-react"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"

export function NavUser() {
  const { user, logout } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()
  const activeSection = searchParams.get("section") || "overview"

  const initials = user?.name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "??"

  const handleLogout = () => {
    logout()
    router.push("/auth")
  }

  const isSettings = activeSection === "settings"

  return (
    <SidebarMenu className="gap-1.5">
      <SidebarMenuItem>
        <SidebarMenuButton
          size="lg"
          isActive={isSettings}
          onClick={() => router.push("/dashboard?section=settings", { scroll: false })}
          className={cn(
            "h-auto cursor-pointer rounded-xl px-2.5 py-2.5 transition-all",
            isSettings
              ? "bg-primary/10 text-foreground shadow-[inset_0_0_0_1px_hsl(var(--primary)/0.18)]"
              : "hover:bg-sidebar-accent",
          )}
        >
          <Avatar className="size-9 rounded-xl">
            {user?.avatarUrl ? (
              <AvatarImage
                src={user.avatarUrl}
                alt={user.name}
                className="size-full rounded-xl object-cover"
              />
            ) : null}
            <AvatarFallback className="rounded-xl bg-primary text-primary-foreground text-xs font-semibold">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="grid min-w-0 flex-1 text-left text-sm leading-tight">
            <span className="truncate font-semibold">{user?.name || "Usuário"}</span>
            <span className="truncate text-xs text-muted-foreground">{user?.email}</span>
          </div>
          <IconSettings className="size-4 shrink-0 text-muted-foreground" />
        </SidebarMenuButton>
      </SidebarMenuItem>

      <SidebarMenuItem>
        <SidebarMenuButton
          onClick={handleLogout}
          tooltip="Sair"
          className="h-10 rounded-xl text-muted-foreground hover:bg-destructive/8 hover:text-destructive"
        >
          <span className="flex size-8 items-center justify-center rounded-lg bg-sidebar-accent">
            <IconLogout className="size-[18px]" />
          </span>
          <span className="font-medium">Sair</span>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
