const basePizzas = [
  {
    id: 'margherita',
    name: 'Margherita',
    description: 'Classic tomato, creamy mozzarella and fresh basil.',
    price: 279,
    originalPrice: 299,
    rating: '4.8',
    label: 'Bestseller',
    categories: ['veg', 'cheese'],
    image:
      'https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Freshly baked Margherita pizza topped with basil',
  },
  {
    id: 'farmhouse',
    name: 'Farmhouse',
    description: 'A garden of capsicum, onion, mushroom and mozzarella.',
    price: 379,
    rating: '4.7',
    label: 'Fan favourite',
    categories: ['veg'],
    image:
      'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Farmhouse pizza loaded with fresh vegetable toppings',
  },
  {
    id: 'pepperoni',
    name: 'Pepperoni Feast',
    description: 'Smoky pepperoni, a rich tomato base and extra cheese.',
    price: 449,
    rating: '4.9',
    label: 'Bestseller',
    categories: ['non-veg', 'cheese'],
    image:
      'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Pepperoni pizza with golden cheese',
  },
  {
    id: 'cheese-burst',
    name: 'Cheese Burst',
    description: 'A golden crust filled with silky, delicious cheese.',
    price: 399,
    rating: '4.8',
    label: 'Cheesy pick',
    categories: ['veg', 'cheese'],
    image:
      'https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Golden cheese pizza fresh from the oven',
  },
  {
    id: 'spicy-mexican',
    name: 'Spicy Mexican',
    description: 'Jalapeño, crunchy peppers and a lively Mexican sauce.',
    price: 389,
    rating: '4.6',
    label: 'A little heat',
    categories: ['veg', 'spicy'],
    image:
      'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Spicy pizza with peppers and jalapeño',
  },
  {
    id: 'bbq-chicken',
    name: 'BBQ Chicken',
    description: 'Smoky barbecue chicken, red onion and melted mozzarella.',
    price: 429,
    originalPrice: 469,
    rating: '4.9',
    label: 'Popular',
    categories: ['non-veg', 'cheese'],
    image:
      'https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Barbecue chicken pizza with melted cheese',
  },
  {
    id: 'paneer-tikka',
    name: 'Paneer Tikka',
    description: 'Tandoori paneer, red onion and a smoky yoghurt drizzle.',
    price: 399,
    originalPrice: 449,
    rating: '4.8',
    label: 'House special',
    categories: ['veg', 'spicy'],
    image:
      'https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Paneer tikka pizza with peppers and herbs',
  },
  {
    id: 'garden-pesto',
    name: 'Garden Pesto',
    description: 'Basil pesto, cherry tomatoes, olives and fresh mozzarella.',
    price: 369,
    rating: '4.7',
    label: 'Fresh favourite',
    categories: ['veg', 'cheese'],
    image:
      'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Garden pizza with basil and tomatoes',
  },
  {
    id: 'four-cheese',
    name: 'Four Cheese',
    description: 'Mozzarella, cheddar, parmesan and a little blue cheese.',
    price: 489,
    rating: '4.8',
    label: 'Cheese lover',
    categories: ['veg', 'cheese'],
    image:
      'https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Four cheese pizza with a bubbling golden top',
  },
  {
    id: 'corn-capsicum',
    name: 'Corn & Capsicum',
    description: 'Sweet corn, green peppers and our house tomato sauce.',
    price: 319,
    rating: '4.6',
    label: 'Easy favourite',
    categories: ['veg'],
    image:
      'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Vegetable pizza topped with corn and capsicum',
  },
  {
    id: 'peri-peri-paneer',
    name: 'Peri Peri Paneer',
    description: 'Soft paneer, peri peri seasoning and a spicy pepper mix.',
    price: 419,
    rating: '4.7',
    label: 'Spicy pick',
    categories: ['veg', 'spicy'],
    image:
      'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Spicy paneer pizza with peppers',
  },
  {
    id: 'tandoori-chicken',
    name: 'Tandoori Chicken',
    description: 'Tandoori chicken, onion and cooling mint yoghurt sauce.',
    price: 479,
    rating: '4.8',
    label: 'House special',
    categories: ['non-veg', 'spicy'],
    image:
      'https://images.unsplash.com/photo-1594007654729-407eedc4be65?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Tandoori chicken pizza with red onion',
  },
  {
    id: 'meat-lovers',
    name: 'Meat Lovers',
    description: 'Pepperoni, chicken sausage and smoky bacon on mozzarella.',
    price: 549,
    rating: '4.9',
    label: 'Bestseller',
    categories: ['non-veg', 'cheese'],
    image:
      'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Meat lovers pizza covered in pepperoni and sausage',
  },
  {
    id: 'buffalo-chicken',
    name: 'Buffalo Chicken',
    description: 'Tangy buffalo chicken, peppers and a cool ranch finish.',
    price: 499,
    rating: '4.7',
    label: 'A little heat',
    categories: ['non-veg', 'spicy'],
    image:
      'https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Buffalo chicken pizza with a spicy sauce',
  },
  {
    id: 'chicken-tikka',
    name: 'Chicken Tikka',
    description: 'Juicy tikka chicken, red onion and a smoky tomato base.',
    price: 459,
    rating: '4.8',
    label: 'Fan favourite',
    categories: ['non-veg', 'spicy'],
    image:
      'https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Chicken tikka pizza topped with herbs',
  },
  {
    id: 'veggie-supreme',
    name: 'Veggie Supreme',
    description: 'Mushrooms, olives, peppers, onion and sweet corn.',
    price: 389,
    rating: '4.7',
    label: 'Loaded up',
    categories: ['veg'],
    image:
      'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Vegetable supreme pizza with colorful toppings',
  },
  {
    id: 'mushroom-truffle',
    name: 'Mushroom Truffle',
    description: 'Roasted mushrooms, parmesan and a hint of truffle oil.',
    price: 459,
    rating: '4.9',
    label: 'Chef’s pick',
    categories: ['veg', 'cheese'],
    image:
      'https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Mushroom pizza with parmesan and herbs',
  },
  {
    id: 'hawaiian-sunset',
    name: 'Hawaiian Sunset',
    description: 'Smoky chicken, juicy pineapple and mozzarella cheese.',
    price: 439,
    rating: '4.6',
    label: 'Sweet & smoky',
    categories: ['non-veg', 'cheese'],
    image:
      'https://images.unsplash.com/photo-1594007654729-407eedc4be65?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Sweet and smoky chicken pizza with pineapple',
  },
]

const categoryAssignments = {
  margherita: ['classic', 'veg'],
  farmhouse: ['classic', 'veg'],
  pepperoni: ['classic', 'non-veg'],
  'cheese-burst': ['cheese', 'veg'],
  'spicy-mexican': ['veg', 'signature'],
  'bbq-chicken': ['non-veg', 'signature'],
  'paneer-tikka': ['veg', 'signature'],
  'garden-pesto': ['veg', 'signature'],
  'four-cheese': ['veg', 'cheese'],
  'corn-capsicum': ['classic', 'veg'],
  'peri-peri-paneer': ['veg', 'signature'],
  'tandoori-chicken': ['non-veg', 'signature'],
  'meat-lovers': ['non-veg', 'signature'],
  'buffalo-chicken': ['non-veg', 'signature'],
  'chicken-tikka': ['non-veg', 'signature'],
  'veggie-supreme': ['veg', 'signature'],
  'mushroom-truffle': ['veg', 'cheese', 'signature'],
  'hawaiian-sunset': ['non-veg'],
}

const pizzaSizes = [
  { id: 'regular', label: 'Regular', priceAdjustment: 0 },
  { id: 'medium', label: 'Medium', priceAdjustment: 100 },
  { id: 'large', label: 'Large', priceAdjustment: 180 },
]

export const pizzas = basePizzas.map((pizza) => ({
  ...pizza,
  categories: categoryAssignments[pizza.id],
  sizes: pizzaSizes,
}))

export const categories = [
  { id: 'all', label: 'All pizzas' },
  { id: 'classic', label: 'Classic' },
  { id: 'veg', label: 'Veg' },
  { id: 'non-veg', label: 'Non-Veg' },
  { id: 'cheese', label: 'Cheese Lovers' },
  { id: 'signature', label: 'Signature Specials' },
]

export const sampleReviews = [
  {
    item: 'Margherita',
    quote:
      'The crust is light, the basil is fresh, and it tastes like a proper pizza night.',
  },
  {
    item: 'Spicy Mexican',
    quote:
      'Just the right amount of heat. The kind of slice that makes you reach for one more.',
  },
  {
    item: 'BBQ Chicken',
    quote:
      'Smoky, cheesy, and easy to share. This one disappeared first at our table.',
  },
]
