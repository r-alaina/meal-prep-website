"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Minus, Plus, ShoppingCart, AlertCircle } from "lucide-react"

type Meal = {
  id: string
  name: string
  description: string
  category: string
  calories: number
  protein: number
  carbs: number
  fats: number
}

type OrderFormProps = {
  customer: any
  currentMenu: any
  breakfastMeals: Meal[]
  lunchDinnerMeals: Meal[]
  snackMeals: Meal[]
}

export default function OrderForm({
  customer,
  currentMenu,
  breakfastMeals,
  lunchDinnerMeals,
  snackMeals,
}: OrderFormProps) {
  const router = useRouter()
  const [period, setPeriod] = useState<"first_half" | "second_half">("first_half")
  const [selectedMeals, setSelectedMeals] = useState<Record<string, number>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const requirements =
    period === "first_half" ? { lunchDinner: 6, breakfast: 3, snack: 1 } : { lunchDinner: 8, breakfast: 4, snack: 1 }

  const currentCounts = {
    lunchDinner: Object.entries(selectedMeals)
      .filter(([id]) => lunchDinnerMeals.find((m) => m.id === id))
      .reduce((sum, [, qty]) => sum + qty, 0),
    breakfast: Object.entries(selectedMeals)
      .filter(([id]) => breakfastMeals.find((m) => m.id === id))
      .reduce((sum, [, qty]) => sum + qty, 0),
    snack: Object.entries(selectedMeals)
      .filter(([id]) => snackMeals.find((m) => m.id === id))
      .reduce((sum, [, qty]) => sum + qty, 0),
  }

  const isValid =
    currentCounts.lunchDinner === requirements.lunchDinner &&
    currentCounts.breakfast === requirements.breakfast &&
    currentCounts.snack === requirements.snack

  const totalMeals = currentCounts.lunchDinner + currentCounts.breakfast + currentCounts.snack
  const totalAmount = totalMeals * (customer?.tier?.price_per_meal || 0)

  const updateQuantity = (mealId: string, change: number) => {
    setSelectedMeals((prev) => {
      const current = prev[mealId] || 0
      const newQty = Math.max(0, current + change)
      if (newQty === 0) {
        const { [mealId]: _, ...rest } = prev
        return rest
      }
      return { ...prev, [mealId]: newQty }
    })
  }

  const handleSubmit = async () => {
    if (!isValid) return

    setIsSubmitting(true)
    setError(null)

    try {
      const supabase = createClient()

      // Create order
      const { data: order, error: orderError } = await supabase
        .from("orders")
        .insert({
          customer_id: customer.id,
          weekly_menu_id: currentMenu.id,
          period,
          total_amount: totalAmount,
          status: "pending",
        })
        .select()
        .single()

      if (orderError) throw orderError

      // Create order items
      const orderItems = Object.entries(selectedMeals).map(([mealId, quantity]) => ({
        order_id: order.id,
        meal_id: mealId,
        quantity,
        price_per_item: customer.tier.price_per_meal,
      }))

      const { error: itemsError } = await supabase.from("order_items").insert(orderItems)

      if (itemsError) throw itemsError

      router.push("/orders")
    } catch (err: any) {
      setError(err.message || "Failed to place order")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Period Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Select Order Period</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={period} onValueChange={(v) => setPeriod(v as any)}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="first_half">1st Half (6 L&D, 3 B, 1 S)</TabsTrigger>
              <TabsTrigger value="second_half">2nd Half (8 L&D, 4 B, 1 S)</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardContent>
      </Card>

      {/* Requirements Progress */}
      <Card>
        <CardHeader>
          <CardTitle>Order Progress</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm">Lunch & Dinner</span>
            <Badge variant={currentCounts.lunchDinner === requirements.lunchDinner ? "default" : "secondary"}>
              {currentCounts.lunchDinner} / {requirements.lunchDinner}
            </Badge>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm">Breakfast</span>
            <Badge variant={currentCounts.breakfast === requirements.breakfast ? "default" : "secondary"}>
              {currentCounts.breakfast} / {requirements.breakfast}
            </Badge>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm">Snack</span>
            <Badge variant={currentCounts.snack === requirements.snack ? "default" : "secondary"}>
              {currentCounts.snack} / {requirements.snack}
            </Badge>
          </div>
          <div className="pt-3 border-t flex items-center justify-between font-semibold">
            <span>Total Amount</span>
            <span>${totalAmount.toFixed(2)}</span>
          </div>
        </CardContent>
      </Card>

      {/* Meal Selection */}
      <Tabs defaultValue="lunch-dinner" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="breakfast">Breakfast</TabsTrigger>
          <TabsTrigger value="lunch-dinner">Lunch & Dinner</TabsTrigger>
          <TabsTrigger value="snacks">Snacks</TabsTrigger>
        </TabsList>

        <TabsContent value="breakfast" className="space-y-4 mt-6">
          {breakfastMeals.map((meal) => (
            <MealSelector
              key={meal.id}
              meal={meal}
              quantity={selectedMeals[meal.id] || 0}
              onUpdate={(change) => updateQuantity(meal.id, change)}
            />
          ))}
        </TabsContent>

        <TabsContent value="lunch-dinner" className="space-y-4 mt-6">
          {lunchDinnerMeals.map((meal) => (
            <MealSelector
              key={meal.id}
              meal={meal}
              quantity={selectedMeals[meal.id] || 0}
              onUpdate={(change) => updateQuantity(meal.id, change)}
            />
          ))}
        </TabsContent>

        <TabsContent value="snacks" className="space-y-4 mt-6">
          {snackMeals.map((meal) => (
            <MealSelector
              key={meal.id}
              meal={meal}
              quantity={selectedMeals[meal.id] || 0}
              onUpdate={(change) => updateQuantity(meal.id, change)}
            />
          ))}
        </TabsContent>
      </Tabs>

      {/* Error Alert */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Submit Button */}
      <Card>
        <CardContent className="pt-6">
          <Button onClick={handleSubmit} disabled={!isValid || isSubmitting} className="w-full" size="lg">
            <ShoppingCart className="mr-2 h-5 w-5" />
            {isSubmitting ? "Placing Order..." : `Place Order - $${totalAmount.toFixed(2)}`}
          </Button>
          {!isValid && (
            <p className="text-sm text-muted-foreground text-center mt-3">
              Please select the required number of meals for each category
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function MealSelector({
  meal,
  quantity,
  onUpdate,
}: {
  meal: Meal
  quantity: number
  onUpdate: (change: number) => void
}) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg">{meal.name}</CardTitle>
            <CardDescription className="mt-1">{meal.description}</CardDescription>
            <div className="flex flex-wrap gap-2 mt-3">
              <Badge variant="secondary">{meal.calories} cal</Badge>
              {meal.protein && <Badge variant="outline">P: {meal.protein}g</Badge>}
              {meal.carbs && <Badge variant="outline">C: {meal.carbs}g</Badge>}
              {meal.fats && <Badge variant="outline">F: {meal.fats}g</Badge>}
            </div>
          </div>
          <div className="flex items-center gap-2 ml-4">
            <Button variant="outline" size="icon" onClick={() => onUpdate(-1)} disabled={quantity === 0}>
              <Minus className="h-4 w-4" />
            </Button>
            <span className="w-8 text-center font-semibold">{quantity}</span>
            <Button variant="outline" size="icon" onClick={() => onUpdate(1)}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
    </Card>
  )
}
