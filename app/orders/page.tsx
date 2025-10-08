import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowLeft, Utensils, Package } from "lucide-react"

export default async function OrdersPage() {
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/auth/login")
  }

  // Get customer's orders
  const { data: orders } = await supabase
    .from("orders")
    .select(`
      *,
      weekly_menu:weekly_menus(*),
      order_items:order_items(
        *,
        meal:meals(*)
      )
    `)
    .eq("customer_id", user.id)
    .order("created_at", { ascending: false })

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
              <Package className="h-6 w-6 text-primary" />
              <h1 className="text-xl font-bold">My Orders</h1>
            </div>
          </div>
          <Link href="/order">
            <Button>New Order</Button>
          </Link>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {orders && orders.length > 0 ? (
          <div className="space-y-6">
            {orders.map((order: any) => (
              <Card key={order.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle>Order #{order.id.slice(0, 8)}</CardTitle>
                      <CardDescription>
                        {order.period === "first_half" ? "1st Half" : "2nd Half"} - Week of{" "}
                        {new Date(order.weekly_menu.week_start_date).toLocaleDateString()}
                      </CardDescription>
                    </div>
                    <Badge variant={order.status === "pending" ? "secondary" : "default"}>{order.status}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="text-sm space-y-1">
                      {order.order_items.map((item: any) => (
                        <div key={item.id} className="flex justify-between">
                          <span>
                            {item.meal.name} x{item.quantity}
                          </span>
                          <span className="text-muted-foreground">
                            ${(item.price_per_item * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="pt-3 border-t flex justify-between font-semibold">
                      <span>Total</span>
                      <span>${order.total_amount.toFixed(2)}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Ordered on {new Date(order.created_at).toLocaleDateString()} at{" "}
                      {new Date(order.created_at).toLocaleTimeString()}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>No Orders Yet</CardTitle>
              <CardDescription>You haven't placed any orders yet. Check out this week's menu!</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/menu">
                <Button>
                  <Utensils className="mr-2 h-4 w-4" />
                  View Menu
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
