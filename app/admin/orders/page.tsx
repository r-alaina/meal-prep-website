import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowLeft, Package } from "lucide-react"

export default async function AdminOrdersPage() {
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/auth/login")
  }

  // Get all orders
  const { data: orders } = await supabase
    .from("orders")
    .select(`
      *,
      customer:customers(full_name, email),
      weekly_menu:weekly_menus(*),
      order_items:order_items(
        *,
        meal:meals(*)
      )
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
              <Package className="h-6 w-6 text-primary" />
              <h1 className="text-xl font-bold">All Orders</h1>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="space-y-4">
          {orders && orders.length > 0 ? (
            orders.map((order: any) => (
              <Card key={order.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">Order #{order.id.slice(0, 8)}</CardTitle>
                      <CardDescription>
                        {order.customer.full_name} ({order.customer.email})
                      </CardDescription>
                    </div>
                    <Badge variant={order.status === "pending" ? "secondary" : "default"}>{order.status}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Period</p>
                        <p className="font-semibold">{order.period === "first_half" ? "1st Half" : "2nd Half"}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Week</p>
                        <p className="font-semibold">
                          {new Date(order.weekly_menu.week_start_date).toLocaleDateString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Total</p>
                        <p className="font-semibold">${order.total_amount.toFixed(2)}</p>
                      </div>
                    </div>
                    <div className="pt-3 border-t">
                      <p className="text-sm font-semibold mb-2">Order Items:</p>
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
                    </div>
                    <p className="text-xs text-muted-foreground pt-2">
                      Ordered on {new Date(order.created_at).toLocaleString()}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>No Orders Yet</CardTitle>
                <CardDescription>No customer orders have been placed yet.</CardDescription>
              </CardHeader>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
