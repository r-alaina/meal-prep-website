import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowLeft, Calendar } from "lucide-react"
import MenusManager from "@/components/admin/menus-manager"

export default async function MenusPage() {
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/auth/login")
  }

  // Get all weekly menus
  const { data: menus } = await supabase
    .from("weekly_menus")
    .select(`
      *,
      menu_items:menu_items(
        *,
        meal:meals(*)
      )
    `)
    .order("week_start_date", { ascending: false })

  // Get all available meals
  const { data: meals } = await supabase.from("meals").select("*").eq("active", true).order("category")

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/admin">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div className="flex items-center gap-2">
              <Calendar className="h-6 w-6 text-primary" />
              <h1 className="text-xl font-bold">Manage Weekly Menus</h1>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <MenusManager initialMenus={menus || []} availableMeals={meals || []} />
      </div>
    </div>
  )
}
