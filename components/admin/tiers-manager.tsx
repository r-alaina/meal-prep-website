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
import { Edit, Plus, AlertCircle } from "lucide-react"

type Tier = {
  id: string
  name: string
  description: string | null
  min_calories: number | null
  max_calories: number | null
  min_bmi: number | null
  max_bmi: number | null
  price_per_meal: number
  active: boolean
}

export default function TiersManager({ initialTiers }: { initialTiers: Tier[] }) {
  const [tiers, setTiers] = useState(initialTiers)
  const [editingTier, setEditingTier] = useState<Tier | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const handleSave = async (tierData: Partial<Tier>) => {
    setError(null)
    setSuccess(null)

    try {
      const supabase = createClient()

      if (editingTier) {
        // Update existing tier
        const { error } = await supabase.from("meal_tiers").update(tierData).eq("id", editingTier.id)

        if (error) throw error

        setTiers(tiers.map((t) => (t.id === editingTier.id ? { ...t, ...tierData } : t)))
        setSuccess("Tier updated successfully!")
      } else {
        // Create new tier
        const { data, error } = await supabase.from("meal_tiers").insert(tierData).select().single()

        if (error) throw error

        setTiers([...tiers, data])
        setSuccess("Tier created successfully!")
      }

      setIsDialogOpen(false)
      setEditingTier(null)
    } catch (err: any) {
      setError(err.message || "Failed to save tier")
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
        <h2 className="text-2xl font-bold">Meal Tiers</h2>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditingTier(null)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Tier
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{editingTier ? "Edit Tier" : "Create New Tier"}</DialogTitle>
              <DialogDescription>
                Configure the meal tier settings including calorie ranges, BMI ranges, and pricing.
              </DialogDescription>
            </DialogHeader>
            <TierForm
              tier={editingTier}
              onSave={handleSave}
              onCancel={() => {
                setIsDialogOpen(false)
                setEditingTier(null)
              }}
            />
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {tiers.map((tier) => (
          <Card key={tier.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle>{tier.name}</CardTitle>
                  <CardDescription className="mt-1">{tier.description}</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={tier.active ? "default" : "secondary"}>{tier.active ? "Active" : "Inactive"}</Badge>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      setEditingTier(tier)
                      setIsDialogOpen(true)
                    }}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Calories</p>
                  <p className="font-semibold">
                    {tier.min_calories} - {tier.max_calories}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">BMI Range</p>
                  <p className="font-semibold">
                    {tier.min_bmi} - {tier.max_bmi}
                  </p>
                </div>
              </div>
              <div className="pt-3 border-t">
                <p className="text-2xl font-bold">${tier.price_per_meal}</p>
                <p className="text-sm text-muted-foreground">per meal</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

function TierForm({
  tier,
  onSave,
  onCancel,
}: {
  tier: Tier | null
  onSave: (data: Partial<Tier>) => void
  onCancel: () => void
}) {
  const [formData, setFormData] = useState({
    name: tier?.name || "",
    description: tier?.description || "",
    min_calories: tier?.min_calories?.toString() || "",
    max_calories: tier?.max_calories?.toString() || "",
    min_bmi: tier?.min_bmi?.toString() || "",
    max_bmi: tier?.max_bmi?.toString() || "",
    price_per_meal: tier?.price_per_meal?.toString() || "",
    active: tier?.active ?? true,
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave({
      name: formData.name,
      description: formData.description || null,
      min_calories: Number.parseInt(formData.min_calories) || null,
      max_calories: Number.parseInt(formData.max_calories) || null,
      min_bmi: Number.parseFloat(formData.min_bmi) || null,
      max_bmi: Number.parseFloat(formData.max_bmi) || null,
      price_per_meal: Number.parseFloat(formData.price_per_meal),
      active: formData.active,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Tier Name</Label>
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

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="min_calories">Min Calories</Label>
          <Input
            id="min_calories"
            type="number"
            value={formData.min_calories}
            onChange={(e) => setFormData({ ...formData, min_calories: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="max_calories">Max Calories</Label>
          <Input
            id="max_calories"
            type="number"
            value={formData.max_calories}
            onChange={(e) => setFormData({ ...formData, max_calories: e.target.value })}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="min_bmi">Min BMI</Label>
          <Input
            id="min_bmi"
            type="number"
            step="0.1"
            value={formData.min_bmi}
            onChange={(e) => setFormData({ ...formData, min_bmi: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="max_bmi">Max BMI</Label>
          <Input
            id="max_bmi"
            type="number"
            step="0.1"
            value={formData.max_bmi}
            onChange={(e) => setFormData({ ...formData, max_bmi: e.target.value })}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="price_per_meal">Price Per Meal ($)</Label>
        <Input
          id="price_per_meal"
          type="number"
          step="0.01"
          value={formData.price_per_meal}
          onChange={(e) => setFormData({ ...formData, price_per_meal: e.target.value })}
          required
        />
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
          Save Tier
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
