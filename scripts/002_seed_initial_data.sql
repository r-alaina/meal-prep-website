-- Seed initial data for PR Meal Preps
-- This adds default categories and sample tiers

-- ============================================
-- INSERT MEAL CATEGORIES
-- ============================================
INSERT INTO meal_categories (name, display_order) VALUES
  ('Breakfast', 1),
  ('Lunch & Dinner', 2),
  ('Snacks', 3)
ON CONFLICT (name) DO NOTHING;

-- ============================================
-- INSERT SAMPLE MEAL TIERS
-- These are examples - you can edit these in the admin panel
-- ============================================
INSERT INTO meal_tiers (name, description, min_calories, max_calories, min_bmi, max_bmi, price_per_meal, is_active) VALUES
  ('Tier 1', 'Light meals for lower calorie needs', 1200, 1600, 18.5, 22.0, 8.50, true),
  ('Tier 2', 'Balanced meals for moderate calorie needs', 1600, 2000, 22.0, 25.0, 9.50, true),
  ('Tier 3', 'Hearty meals for higher calorie needs', 2000, 2500, 25.0, 30.0, 10.50, true)
ON CONFLICT DO NOTHING;
