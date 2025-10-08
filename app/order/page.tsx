import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import OrderForm from "@/components/order-form"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowLeft, Utensils } from "lucide-react"

export default async function OrderPage() {
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/auth/login")
  }

  // Get customer profile
  const { data: customer } = await supabase.from("customers").select("*, tier:meal_tiers(*)").eq("id", user.id).single()

  // Get current week's menu
  const { data: currentMenu } = await supabase
    .from("weekly_menus")
    .select("*")
    .eq("active", true)
    .gte("week_end_date", new Date().toISOString())
    .order("week_start_date", { ascending: true })
    .limit(1)
    .single()

  // Get all meals for the current menu
  const { data: menuItems } = await supabase
    .from("menu_items")
    .select(`
      *,
      meal:meals (*)
    `)
    .eq("weekly_menu_id", currentMenu?.id || "")

  // Group meals by category
  const breakfastMeals =
    menuItems?.filter((item: any) => item.meal.category === "breakfast").map((item: any) => item.meal) || []
  const lunchDinnerMeals =
    menuItems?.filter((item: any) => item.meal.category === "lunch_dinner").map((item: any) => item.meal) || []
  const snackMeals =
    menuItems?.filter((item: any) => item.meal.category === "snack").map((item: any) => item.meal) || []

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/menu">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div className="flex items-center gap-2">
              <Utensils className="h-6 w-6 text-primary" />
              <h1 className="text-xl font-bold">Place Your Order</h1>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Customer Info */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Your Plan</CardTitle>
            <CardDescription>
              {customer?.tier ? (
                <>
                  <span className="font-semibold">{customer.tier.name}</span> - ${customer.tier.price_per_meal} per meal
                </>
              ) : (
                "No tier selected. Please contact support to set up your meal plan."
              )}
            </CardDescription>
          </CardHeader>
        </Card>

        {/* Order Form */}
        <OrderForm
          customer={customer}
          currentMenu={currentMenu}
          breakfastMeals={breakfastMeals}
          lunchDinnerMeals={lunchDinnerMeals}
          snackMeals={snackMeals}
        />
      </div>
    </div>
  )
}
