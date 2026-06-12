import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Home, LayoutDashboard } from "lucide-react"

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4">
      <div className="text-center max-w-md space-y-6">
        <p className="text-7xl font-bold tracking-tight text-primary">404</p>
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold text-foreground">Página não encontrada</h1>
          <p className="text-muted-foreground text-sm leading-relaxed">
            O endereço que você acessou não existe ou foi movido.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button asChild variant="default">
            <Link href="/">
              <Home className="size-4" />
              Ir para o início
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/dashboard">
              <LayoutDashboard className="size-4" />
              Abrir dashboard
            </Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
