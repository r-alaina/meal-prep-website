-- Enable Row Level Security on all tables
ALTER TABLE public.meal_tiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weekly_menus ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

-- Meal tiers policies (read-only for customers, admin can manage)
CREATE POLICY "Anyone can view active meal tiers"
  ON public.meal_tiers FOR SELECT
  USING (active = true);

-- Meals policies (read-only for customers)
CREATE POLICY "Anyone can view active meals"
  ON public.meals FOR SELECT
  USING (active = true);

-- Weekly menus policies (read-only for customers)
CREATE POLICY "Anyone can view active weekly menus"
  ON public.weekly_menus FOR SELECT
  USING (active = true);

-- Menu items policies (read-only for customers)
CREATE POLICY "Anyone can view menu items"
  ON public.menu_items FOR SELECT
  USING (true);

-- Customers policies (users can view and update their own profile)
CREATE POLICY "Users can view their own customer profile"
  ON public.customers FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can insert their own customer profile"
  ON public.customers FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own customer profile"
  ON public.customers FOR UPDATE
  USING (auth.uid() = id);

-- Orders policies (users can view and create their own orders)
CREATE POLICY "Users can view their own orders"
  ON public.orders FOR SELECT
  USING (auth.uid() = customer_id);

CREATE POLICY "Users can create their own orders"
  ON public.orders FOR INSERT
  WITH CHECK (auth.uid() = customer_id);

-- Order items policies (users can view their own order items)
CREATE POLICY "Users can view their own order items"
  ON public.order_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.orders
      WHERE orders.id = order_items.order_id
      AND orders.customer_id = auth.uid()
    )
  );

CREATE POLICY "Users can create their own order items"
  ON public.order_items FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.orders
      WHERE orders.id = order_items.order_id
      AND orders.customer_id = auth.uid()
    )
  );
