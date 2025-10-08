import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Clock, Calendar, Utensils, TrendingUp } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { LogoutButton } from "@/components/logout-button"

export default async function HomePage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Utensils className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-bold text-balance">PR Nutrition Consulting & PR Meal Preps</h1>
          </div>
          <nav className="flex items-center gap-4">
            <Link href="/menu">
              <Button variant="ghost">Menu</Button>
            </Link>
            {user ? (
              <>
                <Link href="/order">
                  <Button variant="ghost">Place Order</Button>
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

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 md:py-24">
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <Badge variant="secondary" className="mb-4">
            Professional Meal Prep Service
          </Badge>
          <h2 className="text-4xl md:text-6xl font-bold text-balance">Healthy Meals, Delivered Fresh</h2>
          <p className="text-xl text-muted-foreground text-pretty leading-relaxed">
            Customized meal plans based on your calories and BMI. Fresh, nutritious meals prepared by professionals and
            delivered to your door.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Link href="/menu">
              <Button size="lg" className="w-full sm:w-auto">
                View This Week's Menu
              </Button>
            </Link>
            <Link href="/auth/sign-up">
              <Button size="lg" variant="outline" className="w-full sm:w-auto bg-transparent">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Order Deadlines */}
      <section className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <h3 className="text-2xl font-bold text-center mb-8">Order Deadlines</h3>
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="border-2">
              <CardHeader>
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="h-5 w-5 text-primary" />
                  <CardTitle>1st Half Orders</CardTitle>
                </div>
                <CardDescription>Sunday - Wednesday Delivery</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Order by:</p>
                  <p className="text-2xl font-bold">Saturday 12:00 AM</p>
                  <div className="pt-4 space-y-1 text-sm">
                    <p>• 6 Lunch & Dinner meals</p>
                    <p>• 3 Breakfast meals</p>
                    <p>• 1 Snack of your choice</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-2">
              <CardHeader>
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="h-5 w-5 text-primary" />
                  <CardTitle>2nd Half Orders</CardTitle>
                </div>
                <CardDescription>Thursday - Sunday Delivery</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Order by:</p>
                  <p className="text-2xl font-bold">Tuesday 5:00 PM</p>
                  <div className="pt-4 space-y-1 text-sm">
                    <p>• 8 Lunch & Dinner meals</p>
                    <p>• 4 Breakfast meals</p>
                    <p>• 1 Snack of your choice</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <h3 className="text-2xl font-bold text-center mb-8">Why Choose PR Meal Preps?</h3>
          <div className="grid md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <TrendingUp className="h-8 w-8 text-primary mb-2" />
                <CardTitle>Personalized Plans</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Meal tiers customized to your calorie needs and BMI for optimal results.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Calendar className="h-8 w-8 text-primary mb-2" />
                <CardTitle>Weekly Variety</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  New menu every week with diverse, delicious, and nutritious options.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Utensils className="h-8 w-8 text-primary mb-2" />
                <CardTitle>Chef Prepared</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Professionally prepared meals with fresh ingredients and balanced nutrition.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t mt-16">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center text-sm text-muted-foreground">
            <p>&copy; 2025 PR Nutrition Consulting & PR Meal Preps. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
