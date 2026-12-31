-- Seed the current frontend menu and Stage 3 customization prices (INR).

INSERT INTO public.categories (slug, name, sort_order)
VALUES
  ('classic', 'Classic', 1),
  ('veg', 'Veg', 2),
  ('non-veg', 'Non-Veg', 3),
  ('cheese', 'Cheese Lovers', 4),
  ('signature', 'Signature Specials', 5)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.pizzas (slug, name, description, base_price, compare_at_price, image_url, sort_order)
VALUES
  ('margherita', 'Margherita', 'Classic tomato, creamy mozzarella and fresh basil.', 279, 299, 'https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=900&q=85', 1),
  ('farmhouse', 'Farmhouse', 'A garden of capsicum, onion, mushroom and mozzarella.', 379, NULL, 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=85', 2),
  ('pepperoni', 'Pepperoni Feast', 'Smoky pepperoni, a rich tomato base and extra cheese.', 449, NULL, 'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=900&q=85', 3),
  ('cheese-burst', 'Cheese Burst', 'A golden crust filled with silky, delicious cheese.', 399, NULL, 'https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?auto=format&fit=crop&w=900&q=85', 4),
  ('spicy-mexican', 'Spicy Mexican', 'Jalapeño, crunchy peppers and a lively Mexican sauce.', 389, NULL, 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=900&q=85', 5),
  ('bbq-chicken', 'BBQ Chicken', 'Smoky barbecue chicken, red onion and melted mozzarella.', 429, 469, 'https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?auto=format&fit=crop&w=900&q=85', 6),
  ('paneer-tikka', 'Paneer Tikka', 'Tandoori paneer, red onion and a smoky yoghurt drizzle.', 399, 449, 'https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?auto=format&fit=crop&w=900&q=85', 7),
  ('garden-pesto', 'Garden Pesto', 'Basil pesto, cherry tomatoes, olives and fresh mozzarella.', 369, NULL, 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=900&q=85', 8),
  ('four-cheese', 'Four Cheese', 'Mozzarella, cheddar, parmesan and a little blue cheese.', 489, NULL, 'https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=900&q=85', 9),
  ('corn-capsicum', 'Corn & Capsicum', 'Sweet corn, green peppers and our house tomato sauce.', 319, NULL, 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=85', 10),
  ('peri-peri-paneer', 'Peri Peri Paneer', 'Soft paneer, peri peri seasoning and a spicy pepper mix.', 419, NULL, 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=900&q=85', 11),
  ('tandoori-chicken', 'Tandoori Chicken', 'Tandoori chicken, onion and cooling mint yoghurt sauce.', 479, NULL, 'https://images.unsplash.com/photo-1594007654729-407eedc4be65?auto=format&fit=crop&w=900&q=85', 12),
  ('meat-lovers', 'Meat Lovers', 'Pepperoni, chicken sausage and smoky bacon on mozzarella.', 549, NULL, 'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=900&q=85', 13),
  ('buffalo-chicken', 'Buffalo Chicken', 'Tangy buffalo chicken, peppers and a cool ranch finish.', 499, NULL, 'https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?auto=format&fit=crop&w=900&q=85', 14),
  ('chicken-tikka', 'Chicken Tikka', 'Juicy tikka chicken, red onion and a smoky tomato base.', 459, NULL, 'https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?auto=format&fit=crop&w=900&q=85', 15),
  ('veggie-supreme', 'Veggie Supreme', 'Mushrooms, olives, peppers, onion and sweet corn.', 389, NULL, 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=900&q=85', 16),
  ('mushroom-truffle', 'Mushroom Truffle', 'Roasted mushrooms, parmesan and a hint of truffle oil.', 459, NULL, 'https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?auto=format&fit=crop&w=900&q=85', 17),
  ('hawaiian-sunset', 'Hawaiian Sunset', 'Smoky chicken, juicy pineapple and mozzarella cheese.', 439, NULL, 'https://images.unsplash.com/photo-1594007654729-407eedc4be65?auto=format&fit=crop&w=900&q=85', 18)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.pizza_categories (pizza_id, category_id)
SELECT p.id, c.id
FROM (
  VALUES
    ('margherita', 'classic'), ('margherita', 'veg'),
    ('farmhouse', 'classic'), ('farmhouse', 'veg'),
    ('pepperoni', 'classic'), ('pepperoni', 'non-veg'),
    ('cheese-burst', 'cheese'), ('cheese-burst', 'veg'),
    ('spicy-mexican', 'veg'), ('spicy-mexican', 'signature'),
    ('bbq-chicken', 'non-veg'), ('bbq-chicken', 'signature'),
    ('paneer-tikka', 'veg'), ('paneer-tikka', 'signature'),
    ('garden-pesto', 'veg'), ('garden-pesto', 'signature'),
    ('four-cheese', 'veg'), ('four-cheese', 'cheese'),
    ('corn-capsicum', 'classic'), ('corn-capsicum', 'veg'),
    ('peri-peri-paneer', 'veg'), ('peri-peri-paneer', 'signature'),
    ('tandoori-chicken', 'non-veg'), ('tandoori-chicken', 'signature'),
    ('meat-lovers', 'non-veg'), ('meat-lovers', 'signature'),
    ('buffalo-chicken', 'non-veg'), ('buffalo-chicken', 'signature'),
    ('chicken-tikka', 'non-veg'), ('chicken-tikka', 'signature'),
    ('veggie-supreme', 'veg'), ('veggie-supreme', 'signature'),
    ('mushroom-truffle', 'veg'), ('mushroom-truffle', 'cheese'),
    ('mushroom-truffle', 'signature'),
    ('hawaiian-sunset', 'non-veg')
) AS assignments(pizza_slug, category_slug)
JOIN public.pizzas p ON p.slug = assignments.pizza_slug
JOIN public.categories c ON c.slug = assignments.category_slug
ON CONFLICT (pizza_id, category_id) DO NOTHING;

INSERT INTO public.pizza_sizes (pizza_id, code, name, price_adjustment)
SELECT p.id, sizes.code, sizes.name, sizes.price_adjustment
FROM public.pizzas p
CROSS JOIN (
  VALUES
    ('regular', 'Regular', 0::numeric),
    ('medium', 'Medium', 100::numeric),
    ('large', 'Large', 180::numeric)
) AS sizes(code, name, price_adjustment)
ON CONFLICT (pizza_id, code) DO NOTHING;

INSERT INTO public.crusts (code, name, additional_price)
VALUES
  ('classic', 'Classic crust', 0),
  ('thin', 'Thin crust', 0),
  ('cheese', 'Cheese-stuffed crust', 60)
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.toppings (code, name, additional_price)
VALUES
  ('olives', 'Olives', 35),
  ('jalapenos', 'Jalapeños', 35),
  ('mushrooms', 'Mushrooms', 40),
  ('extra-cheese', 'Extra cheese', 55)
ON CONFLICT (code) DO NOTHING;
