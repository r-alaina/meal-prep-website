import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowLeft, Users } from "lucide-react"

export default async function CustomersPage() {
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/auth/login")
  }

  // Get all customers
  const { data: customers } = await supabase
    .from("customers")
    .select(`
      *,
      tier:meal_tiers(name, price_per_meal)
    `)
    .order("created_at", { ascending: false })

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
              <Users className="h-6 w-6 text-primary" />
              <h1 className="text-xl font-bold">Customers</h1>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="grid md:grid-cols-2 gap-4">
          {customers && customers.length > 0 ? (
            customers.map((customer: any) => (
              <Card key={customer.id}>
                <CardHeader>
                  <CardTitle>{customer.full_name}</CardTitle>
                  <CardDescription>{customer.email}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {customer.phone && (
                    <div>
                      <p className="text-sm text-muted-foreground">Phone</p>
                      <p className="text-sm">{customer.phone}</p>
                    </div>
                  )}
                  {customer.address && (
                    <div>
                      <p className="text-sm text-muted-foreground">Address</p>
                      <p className="text-sm">{customer.address}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-sm text-muted-foreground">Meal Plan</p>
                    {customer.tier ? (
                      <Badge variant="default">
                        {customer.tier.name} - ${customer.tier.price_per_meal}/meal
                      </Badge>
                    ) : (
                      <Badge variant="secondary">No tier assigned</Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground pt-2">
                    Joined {new Date(customer.created_at).toLocaleDateString()}
                  </p>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>No Customers Yet</CardTitle>
                <CardDescription>No customers have signed up yet.</CardDescription>
              </CardHeader>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
