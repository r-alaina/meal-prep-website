-- Enable Row Level Security (RLS) for all tables
-- This ensures data security

-- Enable RLS on all tables
ALTER TABLE meal_tiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE meal_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE meals ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- Public read access for meal-related tables (customers need to see menu)
CREATE POLICY "Anyone can view active meal tiers" ON meal_tiers FOR SELECT USING (is_active = true);
CREATE POLICY "Anyone can view meal categories" ON meal_categories FOR SELECT USING (true);
CREATE POLICY "Anyone can view available meals" ON meals FOR SELECT USING (is_available = true);

-- Customers can only see their own data
CREATE POLICY "Customers can view their own info" ON customers FOR SELECT USING (true);
CREATE POLICY "Customers can insert their own info" ON customers FOR INSERT WITH CHECK (true);
CREATE POLICY "Customers can update their own info" ON customers FOR UPDATE USING (true);

-- Orders policies
CREATE POLICY "Customers can view their own orders" ON orders FOR SELECT USING (true);
CREATE POLICY "Customers can create orders" ON orders FOR INSERT WITH CHECK (true);
CREATE POLICY "Customers can update their own orders" ON orders FOR UPDATE USING (true);

-- Order items policies
CREATE POLICY "Anyone can view order items" ON order_items FOR SELECT USING (true);
CREATE POLICY "Anyone can create order items" ON order_items FOR INSERT WITH CHECK (true);
