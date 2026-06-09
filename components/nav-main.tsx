"use client"

import { useSearchParams, useRouter } from "next/navigation"
import {
  IconLayoutDashboard,
  IconPackage,
  IconShoppingCart,
  IconWallet,
} from "@tabler/icons-react"
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

const items = [
  { title: "Visão Geral", icon: IconLayoutDashboard, section: "overview" },
  { title: "Produtos", icon: IconPackage, section: "produtos" },
  { title: "Checkout", icon: IconShoppingCart, section: "checkouts" },
  { title: "Saques", icon: IconWallet, section: "saques" },
]

export function NavMain() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const activeSection = searchParams.get("section") || "overview"

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Menu</SidebarGroupLabel>
      <SidebarMenu>
        {items.map((item) => (
          <SidebarMenuItem key={item.section}>
            <SidebarMenuButton
              asChild
              isActive={activeSection === item.section}
              tooltip={item.title}
            >
              <a
                href={`/dashboard?section=${item.section}`}
                onClick={(e) => {
                  e.preventDefault()
                  router.push(`/dashboard?section=${item.section}`, { scroll: false })
                }}
              >
                <item.icon className="size-5!" />
                <span>{item.title}</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  )
}
