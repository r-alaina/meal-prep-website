// TypeScript types for the database schema
// Auto-generated from the database structure

export type MealTier = {
  id: string
  name: string
  description: string | null
  min_calories: number
  max_calories: number
  min_bmi: number | null
  max_bmi: number | null
  price_per_meal: number
  is_active: boolean
  created_at: string
  updated_at: string
}

export type MealCategory = {
  id: string
  name: string
  display_order: number
  created_at: string
}

export type Meal = {
  id: string
  name: string
  description: string | null
  category_id: string
  tier_id: string | null
  image_url: string | null
  calories: number | null
  protein: number | null
  carbs: number | null
  fats: number | null
  is_available: boolean
  week_start_date: string
  created_at: string
  updated_at: string
}

export type Customer = {
  id: string
  email: string
  full_name: string
  phone: string | null
  tier_id: string | null
  created_at: string
  updated_at: string
}

export type Order = {
  id: string
  customer_id: string
  order_period: "first_half" | "second_half"
  week_start_date: string
  total_amount: number
  status: "pending" | "confirmed" | "preparing" | "ready" | "delivered" | "cancelled"
  notes: string | null
  created_at: string
  updated_at: string
}

export type OrderItem = {
  id: string
  order_id: string
  meal_id: string
  quantity: number
  price_per_item: number
  created_at: string
}
