"use client"

import { useEffect, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"
import { Loader2, Plus } from "lucide-react"
import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/dashboard/app-sidebar"
import { OverviewSection } from "@/components/dashboard/sections/overview"
import { ProdutosSection } from "@/components/dashboard/sections/produtos"
import { CheckoutsSection } from "@/components/dashboard/sections/checkouts"
import { SaquesSection } from "@/components/dashboard/sections/saques"
import { SettingsSection } from "@/components/dashboard/sections/settings"
import { Separator } from "@/components/ui/separator"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"

export type Section = "overview" | "produtos" | "checkouts" | "saques" | "settings"

const sectionTitles: Record<Section, string> = {
  overview: "Visão Geral",
  produtos: "Produtos",
  checkouts: "Checkout",
  saques: "Saques",
}

function DashboardContent() {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()
  const activeSection = (searchParams.get("section") as Section) || "overview"

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/auth")
    }
  }, [user, isLoading, router])

  const setSection = (section: Section) => {
    router.push(`/dashboard?section=${section}`, { scroll: false })
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    )
  }

  if (!user) return null

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4 sticky top-0 bg-background/80 backdrop-blur-sm z-30">
          <div className="flex items-center gap-2 flex-1">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 h-4" />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbPage className="line-clamp-1">
                    {sectionTitles[activeSection]}
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
          <div className="min-h-[100vh] flex-1 rounded-xl bg-muted/50 md:min-h-min p-4 mt-4">
            {activeSection === "overview" && <OverviewSection />}
            {activeSection === "produtos" && <ProdutosSection />}
            {activeSection === "checkouts" && <CheckoutsSection />}
            {activeSection === "saques" && <SaquesSection />}
            {activeSection === "settings" && <SettingsSection />}
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  )
}
