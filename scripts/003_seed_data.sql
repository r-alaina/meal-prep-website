-- Insert sample meal tiers
INSERT INTO public.meal_tiers (name, description, min_calories, max_calories, min_bmi, max_bmi, price_per_meal, active)
VALUES
  ('Light Plan', 'Perfect for weight loss and maintenance', 1200, 1600, 18.5, 24.9, 12.99, true),
  ('Balanced Plan', 'Ideal for maintaining a healthy lifestyle', 1600, 2000, 20.0, 27.0, 14.99, true),
  ('Performance Plan', 'High-calorie meals for active individuals', 2000, 2500, 22.0, 30.0, 16.99, true),
  ('Custom Plan', 'Customized to your specific needs', 1200, 3000, 18.5, 35.0, 18.99, true);

-- Insert sample meals
INSERT INTO public.meals (name, description, category, calories, protein, carbs, fats, active)
VALUES
  -- Breakfast options
  ('Protein Pancakes', 'Fluffy pancakes with Greek yogurt and berries', 'breakfast', 350, 25, 45, 8, true),
  ('Egg White Scramble', 'Scrambled egg whites with vegetables', 'breakfast', 280, 30, 15, 10, true),
  ('Overnight Oats', 'Oats with almond milk, chia seeds, and fruit', 'breakfast', 320, 12, 52, 9, true),
  ('Avocado Toast', 'Whole grain toast with avocado and poached egg', 'breakfast', 380, 18, 38, 18, true),
  
  -- Lunch & Dinner options
  ('Grilled Chicken Bowl', 'Grilled chicken with quinoa and roasted vegetables', 'lunch_dinner', 450, 42, 48, 12, true),
  ('Salmon & Sweet Potato', 'Baked salmon with sweet potato and asparagus', 'lunch_dinner', 520, 38, 45, 20, true),
  ('Turkey Meatballs', 'Lean turkey meatballs with zucchini noodles', 'lunch_dinner', 380, 35, 28, 14, true),
  ('Beef Stir Fry', 'Lean beef with mixed vegetables and brown rice', 'lunch_dinner', 480, 40, 50, 15, true),
  ('Shrimp Tacos', 'Grilled shrimp tacos with cabbage slaw', 'lunch_dinner', 420, 32, 45, 12, true),
  ('Chicken Fajitas', 'Chicken fajitas with peppers and onions', 'lunch_dinner', 440, 38, 42, 14, true),
  
  -- Snack options
  ('Protein Balls', 'Energy balls with dates, nuts, and protein powder', 'snack', 180, 8, 22, 7, true),
  ('Greek Yogurt Parfait', 'Greek yogurt with granola and berries', 'snack', 220, 15, 28, 6, true),
  ('Hummus & Veggies', 'Hummus with carrot and celery sticks', 'snack', 150, 6, 18, 7, true),
  ('Apple & Almond Butter', 'Sliced apple with almond butter', 'snack', 200, 5, 24, 10, true);

-- Create current week menu (adjust dates as needed)
INSERT INTO public.weekly_menus (week_start_date, week_end_date, active)
VALUES
  (CURRENT_DATE - INTERVAL '7 days', CURRENT_DATE, true),
  (CURRENT_DATE, CURRENT_DATE + INTERVAL '7 days', true);

-- Add all meals to the current week menu
INSERT INTO public.menu_items (weekly_menu_id, meal_id, available_quantity)
SELECT 
  (SELECT id FROM public.weekly_menus WHERE active = true ORDER BY week_start_date DESC LIMIT 1),
  id,
  100
FROM public.meals
WHERE active = true;
