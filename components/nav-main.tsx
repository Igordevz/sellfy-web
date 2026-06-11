"use client"

import { useSearchParams, useRouter } from "next/navigation"
import {
  IconLayoutDashboard,
  IconPackage,
  IconPlug,
  IconShoppingBag,
  IconShoppingCart,
  IconWallet,
} from "@tabler/icons-react"
import { Badge } from "@/components/ui/badge"
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

const items = [
  { title: "Visão Geral", icon: IconLayoutDashboard, section: "overview" },
  { title: "Produtos", icon: IconPackage, section: "produtos" },
  { title: "Checkout", icon: IconShoppingCart, section: "checkouts" },
  { title: "Marketplace", icon: IconShoppingBag, section: "marketplace", isNew: true },
  { title: "Saques", icon: IconWallet, section: "saques" },
  { title: "Integrações", icon: IconPlug, section: "integracoes" },
]

export function NavMain() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const activeSection = searchParams.get("section") || "overview"

  return (
    <SidebarGroup className="px-2 py-1">
      <SidebarGroupLabel className="px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground/80">
        Navegação
      </SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu className="gap-1.5">
          {items.map((item) => {
            const isActive = activeSection === item.section

            return (
              <SidebarMenuItem key={item.section}>
                <SidebarMenuButton
                  asChild
                  isActive={isActive}
                  tooltip={item.title}
                  className={cn(
                    "h-11 rounded-xl px-2.5 transition-all",
                    isActive
                      ? "bg-primary/10 text-foreground shadow-[inset_0_0_0_1px_hsl(var(--primary)/0.18)] hover:bg-primary/12"
                      : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground",
                  )}
                >
                  <a
                    href={`/dashboard?section=${item.section}`}
                    onClick={(e) => {
                      e.preventDefault()
                      router.push(`/dashboard?section=${item.section}`, { scroll: false })
                    }}
                    className="flex w-full items-center gap-3"
                  >
                    <span
                      className={cn(
                        "flex size-8 shrink-0 items-center justify-center rounded-lg transition-colors",
                        isActive
                          ? "bg-primary text-primary-foreground"
                          : "bg-sidebar-accent text-muted-foreground",
                      )}
                    >
                      <item.icon className="size-[18px]" />
                    </span>
                    <span className="truncate font-medium">{item.title}</span>
                    {item.isNew ? (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="ml-auto group-data-[collapsible=icon]:hidden">
                            <Badge className="px-1.5 py-0 text-[10px] font-semibold uppercase tracking-[0.12em]">
                              Novo
                            </Badge>
                          </span>
                        </TooltipTrigger>
                        <TooltipContent side="right">
                          Nova funcionalidade
                        </TooltipContent>
                      </Tooltip>
                    ) : null}
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
