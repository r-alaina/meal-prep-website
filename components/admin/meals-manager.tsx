"use client"

import type React from "react"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Edit, Plus, AlertCircle, Trash2 } from "lucide-react"

type Meal = {
  id: string
  name: string
  description: string | null
  category: "breakfast" | "lunch_dinner" | "snack"
  calories: number
  protein: number | null
  carbs: number | null
  fats: number | null
  image_url: string | null
  active: boolean
}

export default function MealsManager({ initialMeals }: { initialMeals: Meal[] }) {
  const [meals, setMeals] = useState(initialMeals)
  const [editingMeal, setEditingMeal] = useState<Meal | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const breakfastMeals = meals.filter((m) => m.category === "breakfast")
  const lunchDinnerMeals = meals.filter((m) => m.category === "lunch_dinner")
  const snackMeals = meals.filter((m) => m.category === "snack")

  const handleSave = async (mealData: Partial<Meal>) => {
    setError(null)
    setSuccess(null)

    try {
      const supabase = createClient()

      if (editingMeal) {
        const { error } = await supabase.from("meals").update(mealData).eq("id", editingMeal.id)

        if (error) throw error

        setMeals(meals.map((m) => (m.id === editingMeal.id ? ({ ...m, ...mealData } as Meal) : m)))
        setSuccess("Meal updated successfully!")
      } else {
        const { data, error } = await supabase.from("meals").insert(mealData).select().single()

        if (error) throw error

        setMeals([...meals, data])
        setSuccess("Meal created successfully!")
      }

      setIsDialogOpen(false)
      setEditingMeal(null)
    } catch (err: any) {
      setError(err.message || "Failed to save meal")
    }
  }

  const handleDelete = async (mealId: string) => {
    if (!confirm("Are you sure you want to delete this meal?")) return

    try {
      const supabase = createClient()
      const { error } = await supabase.from("meals").delete().eq("id", mealId)

      if (error) throw error

      setMeals(meals.filter((m) => m.id !== mealId))
      setSuccess("Meal deleted successfully!")
    } catch (err: any) {
      setError(err.message || "Failed to delete meal")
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
        <h2 className="text-2xl font-bold">Meals Library</h2>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditingMeal(null)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Meal
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingMeal ? "Edit Meal" : "Create New Meal"}</DialogTitle>
              <DialogDescription>Add meal details including nutritional information.</DialogDescription>
            </DialogHeader>
            <MealForm
              meal={editingMeal}
              onSave={handleSave}
              onCancel={() => {
                setIsDialogOpen(false)
                setEditingMeal(null)
              }}
            />
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="lunch_dinner" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="breakfast">Breakfast ({breakfastMeals.length})</TabsTrigger>
          <TabsTrigger value="lunch_dinner">Lunch & Dinner ({lunchDinnerMeals.length})</TabsTrigger>
          <TabsTrigger value="snack">Snacks ({snackMeals.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="breakfast" className="mt-6">
          <MealsList
            meals={breakfastMeals}
            onEdit={(meal) => {
              setEditingMeal(meal)
              setIsDialogOpen(true)
            }}
            onDelete={handleDelete}
          />
        </TabsContent>

        <TabsContent value="lunch_dinner" className="mt-6">
          <MealsList
            meals={lunchDinnerMeals}
            onEdit={(meal) => {
              setEditingMeal(meal)
              setIsDialogOpen(true)
            }}
            onDelete={handleDelete}
          />
        </TabsContent>

        <TabsContent value="snack" className="mt-6">
          <MealsList
            meals={snackMeals}
            onEdit={(meal) => {
              setEditingMeal(meal)
              setIsDialogOpen(true)
            }}
            onDelete={handleDelete}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}

function MealsList({
  meals,
  onEdit,
  onDelete,
}: {
  meals: Meal[]
  onEdit: (meal: Meal) => void
  onDelete: (id: string) => void
}) {
  return (
    <div className="grid md:grid-cols-2 gap-4">
      {meals.map((meal) => (
        <Card key={meal.id}>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <CardTitle className="text-lg">{meal.name}</CardTitle>
                <CardDescription className="mt-1 line-clamp-2">{meal.description}</CardDescription>
              </div>
              <div className="flex items-center gap-1 ml-2">
                <Badge variant={meal.active ? "default" : "secondary"}>{meal.active ? "Active" : "Inactive"}</Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2 mb-4">
              <Badge variant="secondary">{meal.calories} cal</Badge>
              {meal.protein && <Badge variant="outline">P: {meal.protein}g</Badge>}
              {meal.carbs && <Badge variant="outline">C: {meal.carbs}g</Badge>}
              {meal.fats && <Badge variant="outline">F: {meal.fats}g</Badge>}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => onEdit(meal)} className="flex-1">
                <Edit className="mr-2 h-3 w-3" />
                Edit
              </Button>
              <Button variant="outline" size="sm" onClick={() => onDelete(meal.id)}>
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

function MealForm({
  meal,
  onSave,
  onCancel,
}: {
  meal: Meal | null
  onSave: (data: Partial<Meal>) => void
  onCancel: () => void
}) {
  const [formData, setFormData] = useState({
    name: meal?.name || "",
    description: meal?.description || "",
    category: meal?.category || "lunch_dinner",
    calories: meal?.calories?.toString() || "",
    protein: meal?.protein?.toString() || "",
    carbs: meal?.carbs?.toString() || "",
    fats: meal?.fats?.toString() || "",
    active: meal?.active ?? true,
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave({
      name: formData.name,
      description: formData.description || null,
      category: formData.category as any,
      calories: Number.parseInt(formData.calories),
      protein: Number.parseFloat(formData.protein) || null,
      carbs: Number.parseFloat(formData.carbs) || null,
      fats: Number.parseFloat(formData.fats) || null,
      active: formData.active,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Meal Name</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          rows={3}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="category">Category</Label>
        <Select value={formData.category} onValueChange={(v) => setFormData({ ...formData, category: v })}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="breakfast">Breakfast</SelectItem>
            <SelectItem value="lunch_dinner">Lunch & Dinner</SelectItem>
            <SelectItem value="snack">Snack</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="calories">Calories</Label>
          <Input
            id="calories"
            type="number"
            value={formData.calories}
            onChange={(e) => setFormData({ ...formData, calories: e.target.value })}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="protein">Protein (g)</Label>
          <Input
            id="protein"
            type="number"
            step="0.1"
            value={formData.protein}
            onChange={(e) => setFormData({ ...formData, protein: e.target.value })}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="carbs">Carbs (g)</Label>
          <Input
            id="carbs"
            type="number"
            step="0.1"
            value={formData.carbs}
            onChange={(e) => setFormData({ ...formData, carbs: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="fats">Fats (g)</Label>
          <Input
            id="fats"
            type="number"
            step="0.1"
            value={formData.fats}
            onChange={(e) => setFormData({ ...formData, fats: e.target.value })}
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="active"
          checked={formData.active}
          onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
          className="rounded"
        />
        <Label htmlFor="active">Active</Label>
      </div>

      <div className="flex gap-3 pt-4">
        <Button type="submit" className="flex-1">
          Save Meal
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
