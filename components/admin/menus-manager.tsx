"use client"

import type React from "react"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Checkbox } from "@/components/ui/checkbox"
import { Plus, AlertCircle, Calendar, Utensils } from "lucide-react"

type Meal = {
  id: string
  name: string
  category: string
  calories: number
}

type Menu = {
  id: string
  week_start_date: string
  week_end_date: string
  active: boolean
  menu_items: Array<{
    id: string
    meal: Meal
  }>
}

export default function MenusManager({
  initialMenus,
  availableMeals,
}: {
  initialMenus: Menu[]
  availableMeals: Meal[]
}) {
  const [menus, setMenus] = useState(initialMenus)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const handleCreateMenu = async (weekStart: string, weekEnd: string, selectedMealIds: string[]) => {
    setError(null)
    setSuccess(null)

    try {
      const supabase = createClient()

      // Create weekly menu
      const { data: menu, error: menuError } = await supabase
        .from("weekly_menus")
        .insert({
          week_start_date: weekStart,
          week_end_date: weekEnd,
          active: true,
        })
        .select()
        .single()

      if (menuError) throw menuError

      // Add menu items
      const menuItems = selectedMealIds.map((mealId) => ({
        weekly_menu_id: menu.id,
        meal_id: mealId,
      }))

      const { error: itemsError } = await supabase.from("menu_items").insert(menuItems)

      if (itemsError) throw itemsError

      // Refresh menus
      const { data: updatedMenus } = await supabase
        .from("weekly_menus")
        .select(`
          *,
          menu_items:menu_items(
            *,
            meal:meals(*)
          )
        `)
        .order("week_start_date", { ascending: false })

      setMenus(updatedMenus || [])
      setSuccess("Weekly menu created successfully!")
      setIsDialogOpen(false)
    } catch (err: any) {
      setError(err.message || "Failed to create menu")
    }
  }

  return (
    <div className="space-y-6">
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert>
          <AlertDescription>{success}</AlertDescription>
        </Alert>
      )}

      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Weekly Menus</h2>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Create New Menu
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create Weekly Menu</DialogTitle>
              <DialogDescription>Select the week dates and choose meals to include in this menu.</DialogDescription>
            </DialogHeader>
            <MenuForm
              availableMeals={availableMeals}
              onSave={handleCreateMenu}
              onCancel={() => setIsDialogOpen(false)}
            />
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-6">
        {menus.map((menu) => (
          <Card key={menu.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    Week of {new Date(menu.week_start_date).toLocaleDateString()}
                  </CardTitle>
                  <CardDescription>
                    {new Date(menu.week_start_date).toLocaleDateString()} -{" "}
                    {new Date(menu.week_end_date).toLocaleDateString()}
                  </CardDescription>
                </div>
                <Badge variant={menu.active ? "default" : "secondary"}>{menu.active ? "Active" : "Inactive"}</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <p className="text-sm font-semibold">{menu.menu_items.length} meals in this menu:</p>
                <div className="grid md:grid-cols-2 gap-2">
                  {menu.menu_items.map((item) => (
                    <div key={item.id} className="flex items-center gap-2 text-sm p-2 bg-muted rounded">
                      <Utensils className="h-4 w-4 text-muted-foreground" />
                      <span>{item.meal.name}</span>
                      <Badge variant="outline" className="ml-auto text-xs">
                        {item.meal.category}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

function MenuForm({
  availableMeals,
  onSave,
  onCancel,
}: {
  availableMeals: Meal[]
  onSave: (weekStart: string, weekEnd: string, selectedMealIds: string[]) => void
  onCancel: () => void
}) {
  const [weekStart, setWeekStart] = useState("")
  const [weekEnd, setWeekEnd] = useState("")
  const [selectedMeals, setSelectedMeals] = useState<Set<string>>(new Set())

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(weekStart, weekEnd, Array.from(selectedMeals))
  }

  const toggleMeal = (mealId: string) => {
    const newSelected = new Set(selectedMeals)
    if (newSelected.has(mealId)) {
      newSelected.delete(mealId)
    } else {
      newSelected.add(mealId)
    }
    setSelectedMeals(newSelected)
  }

  const breakfastMeals = availableMeals.filter((m) => m.category === "breakfast")
  const lunchDinnerMeals = availableMeals.filter((m) => m.category === "lunch_dinner")
  const snackMeals = availableMeals.filter((m) => m.category === "snack")

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="week_start">Week Start Date</Label>
          <Input
            id="week_start"
            type="date"
            value={weekStart}
            onChange={(e) => setWeekStart(e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="week_end">Week End Date</Label>
          <Input id="week_end" type="date" value={weekEnd} onChange={(e) => setWeekEnd(e.target.value)} required />
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <h3 className="font-semibold mb-3">
            Breakfast (
            {selectedMeals.size > 0
              ? Array.from(selectedMeals).filter((id) => breakfastMeals.find((m) => m.id === id)).length
              : 0}{" "}
            selected)
          </h3>
          <div className="space-y-2">
            {breakfastMeals.map((meal) => (
              <div key={meal.id} className="flex items-center gap-2 p-2 border rounded">
                <Checkbox checked={selectedMeals.has(meal.id)} onCheckedChange={() => toggleMeal(meal.id)} />
                <label className="flex-1 cursor-pointer" onClick={() => toggleMeal(meal.id)}>
                  {meal.name}
                  <span className="text-sm text-muted-foreground ml-2">({meal.calories} cal)</span>
                </label>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-semibold mb-3">
            Lunch & Dinner (
            {selectedMeals.size > 0
              ? Array.from(selectedMeals).filter((id) => lunchDinnerMeals.find((m) => m.id === id)).length
              : 0}{" "}
            selected)
          </h3>
          <div className="space-y-2">
            {lunchDinnerMeals.map((meal) => (
              <div key={meal.id} className="flex items-center gap-2 p-2 border rounded">
                <Checkbox checked={selectedMeals.has(meal.id)} onCheckedChange={() => toggleMeal(meal.id)} />
                <label className="flex-1 cursor-pointer" onClick={() => toggleMeal(meal.id)}>
                  {meal.name}
                  <span className="text-sm text-muted-foreground ml-2">({meal.calories} cal)</span>
                </label>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-semibold mb-3">
            Snacks (
            {selectedMeals.size > 0
              ? Array.from(selectedMeals).filter((id) => snackMeals.find((m) => m.id === id)).length
              : 0}{" "}
            selected)
          </h3>
          <div className="space-y-2">
            {snackMeals.map((meal) => (
              <div key={meal.id} className="flex items-center gap-2 p-2 border rounded">
                <Checkbox checked={selectedMeals.has(meal.id)} onCheckedChange={() => toggleMeal(meal.id)} />
                <label className="flex-1 cursor-pointer" onClick={() => toggleMeal(meal.id)}>
                  {meal.name}
                  <span className="text-sm text-muted-foreground ml-2">({meal.calories} cal)</span>
                </label>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex gap-3 pt-4">
        <Button type="submit" className="flex-1" disabled={selectedMeals.size === 0}>
          Create Menu ({selectedMeals.size} meals)
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
