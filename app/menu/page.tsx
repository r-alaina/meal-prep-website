import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import Link from "next/link"
import { Utensils, ArrowLeft } from "lucide-react"
import { LogoutButton } from "@/components/logout-button"

export default async function MenuPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Get current week's menu
  const { data: currentMenu, error: menuError } = await supabase
    .from("weekly_menus")
    .select("*")
    .eq("active", true)
    .gte("week_end_date", new Date().toISOString())
    .order("week_start_date", { ascending: true })
    .limit(1)
    .single()

  if (menuError || !currentMenu) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/">
                <Button variant="ghost" size="icon">
                  <ArrowLeft className="h-5 w-5" />
                </Button>
              </Link>
              <div className="flex items-center gap-2">
                <Utensils className="h-6 w-6 text-primary" />
                <h1 className="text-xl font-bold">This Week's Menu</h1>
              </div>
            </div>
          </div>
        </header>

        <div className="container mx-auto px-4 py-8">
          <Card>
            <CardHeader>
              <CardTitle>Menu Coming Soon</CardTitle>
              <CardDescription>
                The weekly menu hasn't been set up yet. Please check back later or contact us for more information.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/">
                <Button>Back to Home</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  // Get all meals for the current menu
  const { data: menuItems } = await supabase
    .from("menu_items")
    .select(`
      *,
      meal:meals (*)
    `)
    .eq("weekly_menu_id", currentMenu?.id || "")

  // Group meals by category
  const breakfastMeals = menuItems?.filter((item: any) => item.meal.category === "breakfast") || []
  const lunchDinnerMeals = menuItems?.filter((item: any) => item.meal.category === "lunch_dinner") || []
  const snackMeals = menuItems?.filter((item: any) => item.meal.category === "snack") || []

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div className="flex items-center gap-2">
              <Utensils className="h-6 w-6 text-primary" />
              <h1 className="text-xl font-bold">This Week's Menu</h1>
            </div>
          </div>
          <nav className="flex items-center gap-4">
            {user ? (
              <>
                <Link href="/order">
                  <Button>Place Order</Button>
                </Link>
                <LogoutButton />
              </>
            ) : (
              <>
                <Link href="/auth/login">
                  <Button variant="ghost">Login</Button>
                </Link>
                <Link href="/auth/sign-up">
                  <Button>Sign Up</Button>
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Menu Period Info */}
        {currentMenu && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Menu Period</CardTitle>
              <CardDescription>
                {new Date(currentMenu.week_start_date).toLocaleDateString()} -{" "}
                {new Date(currentMenu.week_end_date).toLocaleDateString()}
              </CardDescription>
            </CardHeader>
          </Card>
        )}

        {/* Meals Tabs */}
        <Tabs defaultValue="lunch-dinner" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-8">
            <TabsTrigger value="breakfast">Breakfast ({breakfastMeals.length})</TabsTrigger>
            <TabsTrigger value="lunch-dinner">Lunch & Dinner ({lunchDinnerMeals.length})</TabsTrigger>
            <TabsTrigger value="snacks">Snacks ({snackMeals.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="breakfast">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {breakfastMeals.map((item: any) => (
                <MealCard key={item.id} meal={item.meal} />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="lunch-dinner">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {lunchDinnerMeals.map((item: any) => (
                <MealCard key={item.id} meal={item.meal} />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="snacks">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {snackMeals.map((item: any) => (
                <MealCard key={item.id} meal={item.meal} />
              ))}
            </div>
          </TabsContent>
        </Tabs>

        {!user && (
          <div className="mt-12 text-center">
            <Card className="max-w-2xl mx-auto">
              <CardHeader>
                <CardTitle>Ready to Order?</CardTitle>
                <CardDescription>Sign up or log in to place your order for this week's meals</CardDescription>
              </CardHeader>
              <CardContent className="flex gap-4 justify-center">
                <Link href="/auth/sign-up">
                  <Button size="lg">Sign Up</Button>
                </Link>
                <Link href="/auth/login">
                  <Button size="lg" variant="outline">
                    Login
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        )}

        {user && (
          <div className="mt-12 text-center">
            <Card className="max-w-2xl mx-auto bg-primary/5 border-primary/20">
              <CardHeader>
                <CardTitle>Ready to Place Your Order?</CardTitle>
                <CardDescription>Select your meals for this week's delivery</CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/order">
                  <Button size="lg" className="w-full sm:w-auto">
                    Place Order Now
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}

function MealCard({ meal }: { meal: any }) {
  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      <div className="aspect-video bg-muted flex items-center justify-center">
        <Utensils className="h-12 w-12 text-muted-foreground" />
      </div>
      <CardHeader>
        <CardTitle className="text-lg">{meal.name}</CardTitle>
        <CardDescription className="line-clamp-2">{meal.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-2 mb-4">
          <Badge variant="secondary">{meal.calories} cal</Badge>
          {meal.protein && <Badge variant="outline">P: {meal.protein}g</Badge>}
          {meal.carbs && <Badge variant="outline">C: {meal.carbs}g</Badge>}
          {meal.fats && <Badge variant="outline">F: {meal.fats}g</Badge>}
        </div>
      </CardContent>
    </Card>
  )
}
