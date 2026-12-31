-- Core CRUSTO ordering schema. Requires Supabase Auth (auth.users and auth.uid()).

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = pg_catalog
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  full_name text,
  phone text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, phone)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.raw_user_meta_data ->> 'name'),
    NEW.phone
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();

CREATE TABLE public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT categories_slug_not_empty CHECK (length(trim(slug)) > 0),
  CONSTRAINT categories_name_not_empty CHECK (length(trim(name)) > 0)
);

CREATE TABLE public.pizzas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  base_price numeric(10, 2) NOT NULL CHECK (base_price >= 0),
  compare_at_price numeric(10, 2),
  image_url text,
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT pizzas_slug_not_empty CHECK (length(trim(slug)) > 0),
  CONSTRAINT pizzas_name_not_empty CHECK (length(trim(name)) > 0),
  CONSTRAINT pizzas_compare_price_valid
    CHECK (compare_at_price IS NULL OR compare_at_price >= base_price)
);

CREATE TABLE public.pizza_categories (
  pizza_id uuid NOT NULL REFERENCES public.pizzas (id) ON DELETE CASCADE,
  category_id uuid NOT NULL REFERENCES public.categories (id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (pizza_id, category_id)
);

CREATE TABLE public.pizza_sizes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pizza_id uuid NOT NULL REFERENCES public.pizzas (id) ON DELETE RESTRICT,
  code text NOT NULL,
  name text NOT NULL,
  price_adjustment numeric(10, 2) NOT NULL DEFAULT 0 CHECK (price_adjustment >= 0),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT pizza_sizes_pizza_code_unique UNIQUE (pizza_id, code),
  CONSTRAINT pizza_sizes_pizza_id_unique UNIQUE (pizza_id, id),
  CONSTRAINT pizza_sizes_code_not_empty CHECK (length(trim(code)) > 0),
  CONSTRAINT pizza_sizes_name_not_empty CHECK (length(trim(name)) > 0)
);

CREATE TABLE public.crusts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  name text NOT NULL,
  additional_price numeric(10, 2) NOT NULL DEFAULT 0 CHECK (additional_price >= 0),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT crusts_code_not_empty CHECK (length(trim(code)) > 0),
  CONSTRAINT crusts_name_not_empty CHECK (length(trim(name)) > 0)
);

CREATE TABLE public.toppings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  name text NOT NULL,
  additional_price numeric(10, 2) NOT NULL DEFAULT 0 CHECK (additional_price >= 0),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT toppings_code_not_empty CHECK (length(trim(code)) > 0),
  CONSTRAINT toppings_name_not_empty CHECK (length(trim(name)) > 0)
);

CREATE TABLE public.addresses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  label text NOT NULL DEFAULT 'Home' CHECK (label IN ('Home', 'Work', 'Other')),
  recipient_name text NOT NULL CHECK (length(trim(recipient_name)) > 0),
  phone text NOT NULL CHECK (length(trim(phone)) > 0),
  line1 text NOT NULL CHECK (length(trim(line1)) > 0),
  line2 text,
  city text NOT NULL CHECK (length(trim(city)) > 0),
  postal_code text NOT NULL CHECK (length(trim(postal_code)) > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT addresses_user_id_id_unique UNIQUE (user_id, id)
);

CREATE TABLE public.carts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'checked_out', 'abandoned')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX carts_one_active_per_user
  ON public.carts (user_id)
  WHERE status = 'active';

CREATE TABLE public.cart_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cart_id uuid NOT NULL REFERENCES public.carts (id) ON DELETE CASCADE,
  pizza_id uuid NOT NULL,
  pizza_size_id uuid NOT NULL,
  crust_id uuid NOT NULL REFERENCES public.crusts (id) ON DELETE RESTRICT,
  quantity integer NOT NULL CHECK (quantity BETWEEN 1 AND 99),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT cart_items_pizza_size_fk
    FOREIGN KEY (pizza_id, pizza_size_id)
    REFERENCES public.pizza_sizes (pizza_id, id) ON DELETE RESTRICT
);

CREATE TABLE public.cart_item_toppings (
  cart_item_id uuid NOT NULL REFERENCES public.cart_items (id) ON DELETE CASCADE,
  topping_id uuid NOT NULL REFERENCES public.toppings (id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (cart_item_id, topping_id)
);

CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text NOT NULL UNIQUE,
  user_id uuid NOT NULL REFERENCES public.profiles (id) ON DELETE RESTRICT,
  address_id uuid,
  delivery_name text NOT NULL,
  delivery_phone text NOT NULL,
  delivery_line1 text NOT NULL,
  delivery_line2 text,
  delivery_city text NOT NULL,
  delivery_postal_code text NOT NULL,
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN (
      'pending', 'confirmed', 'preparing', 'out_for_delivery',
      'delivered', 'cancelled'
    )),
  currency text NOT NULL DEFAULT 'INR' CHECK (currency ~ '^[A-Z]{3}$'),
  subtotal numeric(10, 2) NOT NULL CHECK (subtotal >= 0),
  delivery_fee numeric(10, 2) NOT NULL DEFAULT 0 CHECK (delivery_fee >= 0),
  tax numeric(10, 2) NOT NULL DEFAULT 0 CHECK (tax >= 0),
  discount numeric(10, 2) NOT NULL DEFAULT 0 CHECK (discount >= 0),
  total numeric(10, 2) NOT NULL CHECK (total >= 0),
  idempotency_key text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT orders_user_idempotency_unique UNIQUE (user_id, idempotency_key),
  CONSTRAINT orders_address_owner_fk
    FOREIGN KEY (user_id, address_id)
    REFERENCES public.addresses (user_id, id)
    ON DELETE SET NULL (address_id),
  CONSTRAINT orders_delivery_snapshot_required CHECK (
    length(trim(delivery_name)) > 0
    AND length(trim(delivery_phone)) > 0
    AND length(trim(delivery_line1)) > 0
    AND length(trim(delivery_city)) > 0
    AND length(trim(delivery_postal_code)) > 0
  )
);

CREATE TABLE public.order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders (id) ON DELETE CASCADE,
  pizza_id uuid,
  pizza_size_id uuid,
  crust_id uuid REFERENCES public.crusts (id) ON DELETE SET NULL,
  pizza_name text NOT NULL CHECK (length(trim(pizza_name)) > 0),
  size_name text NOT NULL CHECK (length(trim(size_name)) > 0),
  crust_name text NOT NULL CHECK (length(trim(crust_name)) > 0),
  quantity integer NOT NULL CHECK (quantity > 0),
  unit_price numeric(10, 2) NOT NULL CHECK (unit_price >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT order_items_pizza_size_pair CHECK (
    (pizza_id IS NULL AND pizza_size_id IS NULL)
    OR (pizza_id IS NOT NULL AND pizza_size_id IS NOT NULL)
  ),
  CONSTRAINT order_items_pizza_size_fk
    FOREIGN KEY (pizza_id, pizza_size_id)
    REFERENCES public.pizza_sizes (pizza_id, id)
    ON DELETE SET NULL (pizza_id, pizza_size_id)
);

CREATE TABLE public.order_item_toppings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_item_id uuid NOT NULL REFERENCES public.order_items (id) ON DELETE CASCADE,
  topping_id uuid REFERENCES public.toppings (id) ON DELETE SET NULL,
  topping_name text NOT NULL CHECK (length(trim(topping_name)) > 0),
  unit_price numeric(10, 2) NOT NULL CHECK (unit_price >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT order_item_toppings_unique UNIQUE (order_item_id, topping_id)
);

CREATE TABLE public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders (id) ON DELETE RESTRICT,
  method text NOT NULL CHECK (method IN ('UPI', 'card', 'COD')),
  provider text,
  provider_reference text,
  amount numeric(10, 2) NOT NULL CHECK (amount >= 0),
  currency text NOT NULL DEFAULT 'INR' CHECK (currency ~ '^[A-Z]{3}$'),
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN (
      'pending', 'processing', 'authorized', 'paid', 'failed',
      'cancelled', 'partially_refunded', 'refunded'
    )),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX pizza_categories_category_id_idx
  ON public.pizza_categories (category_id, pizza_id);
CREATE INDEX pizza_sizes_pizza_id_idx
  ON public.pizza_sizes (pizza_id);
CREATE INDEX addresses_user_created_idx
  ON public.addresses (user_id, created_at DESC);
CREATE INDEX carts_user_status_idx
  ON public.carts (user_id, status);
CREATE INDEX cart_items_cart_id_idx
  ON public.cart_items (cart_id);
CREATE INDEX cart_items_pizza_size_idx
  ON public.cart_items (pizza_id, pizza_size_id);
CREATE INDEX cart_items_crust_id_idx
  ON public.cart_items (crust_id);
CREATE INDEX cart_item_toppings_topping_id_idx
  ON public.cart_item_toppings (topping_id);
CREATE INDEX orders_user_created_idx
  ON public.orders (user_id, created_at DESC);
CREATE INDEX orders_address_id_idx
  ON public.orders (address_id);
CREATE INDEX order_items_order_id_idx
  ON public.order_items (order_id);
CREATE INDEX order_items_pizza_id_idx
  ON public.order_items (pizza_id);
CREATE INDEX order_items_pizza_size_id_idx
  ON public.order_items (pizza_size_id);
CREATE INDEX order_items_crust_id_idx
  ON public.order_items (crust_id);
CREATE INDEX order_item_toppings_topping_id_idx
  ON public.order_item_toppings (topping_id);
CREATE INDEX payments_order_created_idx
  ON public.payments (order_id, created_at DESC);
CREATE UNIQUE INDEX payments_provider_reference_unique
  ON public.payments (provider, provider_reference)
  WHERE provider_reference IS NOT NULL;

CREATE TRIGGER profiles_set_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER categories_set_updated_at
BEFORE UPDATE ON public.categories
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER pizzas_set_updated_at
BEFORE UPDATE ON public.pizzas
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER pizza_sizes_set_updated_at
BEFORE UPDATE ON public.pizza_sizes
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER crusts_set_updated_at
BEFORE UPDATE ON public.crusts
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER toppings_set_updated_at
BEFORE UPDATE ON public.toppings
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER addresses_set_updated_at
BEFORE UPDATE ON public.addresses
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER carts_set_updated_at
BEFORE UPDATE ON public.carts
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER cart_items_set_updated_at
BEFORE UPDATE ON public.cart_items
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER orders_set_updated_at
BEFORE UPDATE ON public.orders
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER order_items_set_updated_at
BEFORE UPDATE ON public.order_items
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER payments_set_updated_at
BEFORE UPDATE ON public.payments
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pizzas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pizza_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pizza_sizes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crusts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.toppings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_item_toppings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_item_toppings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY catalog_categories_read_active
  ON public.categories FOR SELECT TO anon, authenticated
  USING (is_active);
CREATE POLICY catalog_pizzas_read_active
  ON public.pizzas FOR SELECT TO anon, authenticated
  USING (is_active);
CREATE POLICY catalog_pizza_categories_read_active
  ON public.pizza_categories FOR SELECT TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.pizzas p
      JOIN public.categories c ON c.id = pizza_categories.category_id
      WHERE p.id = pizza_categories.pizza_id
        AND p.is_active
        AND c.is_active
    )
  );
CREATE POLICY catalog_pizza_sizes_read_active
  ON public.pizza_sizes FOR SELECT TO anon, authenticated
  USING (
    is_active
    AND EXISTS (
      SELECT 1 FROM public.pizzas p
      WHERE p.id = pizza_sizes.pizza_id AND p.is_active
    )
  );
CREATE POLICY catalog_crusts_read_active
  ON public.crusts FOR SELECT TO anon, authenticated
  USING (is_active);
CREATE POLICY catalog_toppings_read_active
  ON public.toppings FOR SELECT TO anon, authenticated
  USING (is_active);

CREATE POLICY profiles_read_own
  ON public.profiles FOR SELECT TO authenticated
  USING (id = (SELECT auth.uid()));
CREATE POLICY profiles_update_own
  ON public.profiles FOR UPDATE TO authenticated
  USING (id = (SELECT auth.uid()))
  WITH CHECK (id = (SELECT auth.uid()));

CREATE POLICY addresses_read_own
  ON public.addresses FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));
CREATE POLICY addresses_insert_own
  ON public.addresses FOR INSERT TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY addresses_update_own
  ON public.addresses FOR UPDATE TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY addresses_delete_own
  ON public.addresses FOR DELETE TO authenticated
  USING (user_id = (SELECT auth.uid()));

CREATE POLICY carts_read_own
  ON public.carts FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));
CREATE POLICY carts_insert_own
  ON public.carts FOR INSERT TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY carts_update_own
  ON public.carts FOR UPDATE TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY carts_delete_own
  ON public.carts FOR DELETE TO authenticated
  USING (user_id = (SELECT auth.uid()));

CREATE POLICY cart_items_read_own
  ON public.cart_items FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.carts c
      WHERE c.id = cart_items.cart_id AND c.user_id = (SELECT auth.uid())
    )
  );
CREATE POLICY cart_items_insert_own
  ON public.cart_items FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.carts c
      WHERE c.id = cart_items.cart_id AND c.user_id = (SELECT auth.uid())
    )
  );
CREATE POLICY cart_items_update_own
  ON public.cart_items FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.carts c
      WHERE c.id = cart_items.cart_id AND c.user_id = (SELECT auth.uid())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.carts c
      WHERE c.id = cart_items.cart_id AND c.user_id = (SELECT auth.uid())
    )
  );
CREATE POLICY cart_items_delete_own
  ON public.cart_items FOR DELETE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.carts c
      WHERE c.id = cart_items.cart_id AND c.user_id = (SELECT auth.uid())
    )
  );

CREATE POLICY cart_item_toppings_read_own
  ON public.cart_item_toppings FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.cart_items ci
      JOIN public.carts c ON c.id = ci.cart_id
      WHERE ci.id = cart_item_toppings.cart_item_id
        AND c.user_id = (SELECT auth.uid())
    )
  );
CREATE POLICY cart_item_toppings_insert_own
  ON public.cart_item_toppings FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.cart_items ci
      JOIN public.carts c ON c.id = ci.cart_id
      WHERE ci.id = cart_item_toppings.cart_item_id
        AND c.user_id = (SELECT auth.uid())
    )
  );
CREATE POLICY cart_item_toppings_delete_own
  ON public.cart_item_toppings FOR DELETE TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.cart_items ci
      JOIN public.carts c ON c.id = ci.cart_id
      WHERE ci.id = cart_item_toppings.cart_item_id
        AND c.user_id = (SELECT auth.uid())
    )
  );

CREATE POLICY orders_read_own
  ON public.orders FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));
CREATE POLICY order_items_read_own
  ON public.order_items FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_items.order_id AND o.user_id = (SELECT auth.uid())
    )
  );
CREATE POLICY order_item_toppings_read_own
  ON public.order_item_toppings FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.order_items oi
      JOIN public.orders o ON o.id = oi.order_id
      WHERE oi.id = order_item_toppings.order_item_id
        AND o.user_id = (SELECT auth.uid())
    )
  );
CREATE POLICY payments_read_own
  ON public.payments FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = payments.order_id AND o.user_id = (SELECT auth.uid())
    )
  );

REVOKE ALL ON TABLE
  public.profiles,
  public.categories,
  public.pizzas,
  public.pizza_categories,
  public.pizza_sizes,
  public.crusts,
  public.toppings,
  public.addresses,
  public.carts,
  public.cart_items,
  public.cart_item_toppings,
  public.orders,
  public.order_items,
  public.order_item_toppings,
  public.payments
FROM PUBLIC, anon, authenticated;

GRANT SELECT ON
  public.categories, public.pizzas, public.pizza_categories,
  public.pizza_sizes, public.crusts, public.toppings
TO anon, authenticated;
GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE (full_name, phone) ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.addresses TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.carts TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.cart_items TO authenticated;
GRANT SELECT, INSERT, DELETE ON public.cart_item_toppings TO authenticated;
GRANT SELECT ON
  public.orders, public.order_items, public.order_item_toppings, public.payments
TO authenticated;
