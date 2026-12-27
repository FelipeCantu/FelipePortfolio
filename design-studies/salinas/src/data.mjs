/* Menu as published on the restaurant's Toast ordering page, read December 27, 2026. */
export const TOAST = 'https://toast.app/r/selinas-taqueria-3401-west-division-street-suite-101/order'
export const MAPS = 'https://www.google.com/maps/search/?api=1&query=Salinas+Taqueria+Tacos+y+Mas+3401+W+Division+St+Arlington+TX+76012'
const I = (id, en, es, price, den = '', des = '', plus = false) => ({ id, en, es, price, den, des, plus })
export const MENU = [
  { id: 'breakfast', en: 'Breakfast', es: 'Desayuno', photo: 'chilaquiles', items: [
    I('big-burrito', 'Big Breakfast Burrito', 'Burrito grande de desayuno', 11.89, 'Scrambled eggs, fries and your choice of protein.', 'Huevo revuelto, papas y la proteína que elijas.'),
    I('taco-corn', 'Breakfast Taco, corn', 'Taco de desayuno, maíz', 3.5, 'Your choice of filling, with cheese.', 'Con el relleno que elijas y queso.'),
    I('taco-flour', 'Breakfast Taco, flour', 'Taco de desayuno, harina', 4.5, 'Your choice of filling and toppings.', 'Con el relleno y los ingredientes que elijas.'),
    I('bk-quesadilla', 'Breakfast Quesadilla', 'Quesadilla de desayuno', 11.89, 'Eggs, cheese and your choice of protein, with pico de gallo and sour cream.', 'Huevo, queso y la proteína que elijas, con pico de gallo y crema.'),
    I('chilaquiles', 'Chilaquiles', 'Chilaquiles', 12.99, 'Fried tortilla in red or green sauce, topped with eggs.', 'Totopos en salsa roja o verde, con huevo encima.'),
    I('rancheros', 'Huevos Rancheros', 'Huevos rancheros', 12.99, 'Eggs on fried corn tortillas with ranchero sauce, rice and beans.', 'Huevos sobre tortilla de maíz frita con salsa ranchera, arroz y frijoles.'),
    I('menudo', 'Menudo Bowl', 'Plato de menudo', 12.38),
    I('menudo-barbacoa', 'Menudo + 3 Barbacoa Tacos', 'Menudo + 3 tacos de barbacoa', 16.49),
  ] },
  { id: 'street', en: 'Street tacos', es: 'Tacos de la calle', photo: 'street', items: [
    I('corn-1', 'Corn Street Taco', 'Taco de maíz', 3), I('corn-3', '3 Corn Street Tacos', '3 tacos de maíz', 7.99),
    I('corn-5', '5 Corn Street Tacos', '5 tacos de maíz', 13.99), I('corn-10', '10 Corn Street Tacos', '10 tacos de maíz', 22.99),
    I('flour-1', 'Flour Street Taco', 'Taco de harina', 3.5), I('flour-3', '3 Flour Street Tacos', '3 tacos de harina', 9.49),
    I('flour-5', '5 Flour Street Tacos', '5 tacos de harina', 16.91), I('flour-10', '10 Flour Street Tacos', '10 tacos de harina', 28.68),
    I('big-flour', '10-inch Flour Taco', 'Taco grande de harina', 4.89), I('big-corn', '10-inch Corn Taco', 'Taco grande de maíz', 4.89),
  ] },
  { id: 'birria', en: 'Birria', es: 'Birria', photo: 'birria', items: [
    I('birria-3', '3 Birria Tacos', '3 tacos de birria', 12.49), I('birria-ramen', 'Birria Ramen', 'Ramen de birria', 8.99),
    I('birria-quesadilla', 'Birria Quesadilla', 'Quesadilla de birria', 14.99),
    I('birria-ball', 'Birria Ball', 'Birria Ball', 5, 'Birria, rice and cheese, rolled in Hot Cheetos, with cheese sauce.', 'Birria, arroz y queso, empanizada en Hot Cheetos, con salsa de queso.'),
    I('wings', 'Wings', 'Alitas', 12, 'Birria, lemon, hot or BBQ.', 'Birria, limón, picante o BBQ.', true),
  ] },
  { id: 'build', en: 'Build your own', es: 'Arma el tuyo', items: [
    I('walking-5', '$5 Walking Taco', 'Walking Taco de $5', 5, 'Pick your chips and we fill the bag.', 'Escoge tus papitas y te llenamos la bolsa.'),
    I('walking-10', '$10 Walking Taco', 'Walking Taco de $10', 10, 'The same idea, twice the bag.', 'La misma idea, el doble de bolsa.'),
    I('byo-burrito', 'Burrito', 'Burrito', 14.41), I('byo-bowl', 'Burrito Bowl', 'Burrito bowl', 14.41), I('byo-nachos', 'Nachos', 'Nachos', 14.41),
    I('byo-quesadilla', 'Quesadilla', 'Quesadilla', 14.41), I('byo-fries', 'Loaded Fries', 'Papas cargadas', 14.41),
  ] },
  { id: 'hot', en: 'Hot Cheetos menu', es: 'Menú Hot Cheetos', items: [
    I('hc-burrito', 'Hot Cheetos Burrito', 'Burrito Hot Cheetos', 15.7, 'Meat, melted cheese and Flamin’ Hot Cheetos.', 'Carne, queso fundido y Flamin’ Hot Cheetos.'),
    I('hc-quesadilla', 'Hot Cheetos Quesadilla', 'Quesadilla Hot Cheetos', 15.7, 'A cheese quesadilla dusted red.', 'Quesadilla de queso espolvoreada de rojo.'),
    I('hc-nachos', 'Hot Cheetos Nachos', 'Nachos Hot Cheetos', 15.7, 'Topped with meat, cheese and crema.', 'Con carne, queso y crema.'),
    I('hc-burger', 'Hot Cheetos Burger', 'Hamburguesa Hot Cheetos', 15.55, 'Burger patty, cheese and a crushed layer.', 'Carne, queso y una capa triturada.'),
    I('hc-hotdog', 'Hot Cheetos Hotdog', 'Hotdog Hot Cheetos', 13.5, 'Grilled, with peppers, onions and sauces.', 'A la plancha, con chiles, cebolla y salsas.'),
    I('hc-elote', 'Hot Cheetos Elote', 'Elote Hot Cheetos', 10.16, 'Corn in a cup with mayo and cheese.', 'Elote en vaso con mayonesa y queso.'),
    I('hc-ramen', 'Hot Cheetos Ramen', 'Ramen Hot Cheetos', 12.93, 'Savory broth, red on top.', 'Caldo sabroso, rojo encima.'),
  ] },
  { id: 'burgers', en: 'Burgers and tortas', es: 'Hamburguesas y tortas', items: [
    I('cheeseburger', 'Cheeseburger', 'Hamburguesa con queso', 9.89), I('bacon-burger', 'Bacon Cheeseburger', 'Hamburguesa con queso y tocino', 11.89),
    I('pulled-pork', 'Pulled Pork Sandwich', 'Sándwich de puerco deshebrado', 10.89), I('torta', 'Torta', 'Torta', 10.89), I('mex-hotdog', 'Mexican Hotdog', 'Hotdog mexicano', 10.99),
  ] },
  { id: 'sides', en: 'Sides', es: 'Acompañantes', items: [
    I('chips-salsa', 'Chips & Salsa', 'Totopos y salsa', 3.49), I('chips-queso', 'Chips & Queso', 'Totopos y queso', 5.39), I('guac-chips', 'Guac & Chips', 'Guacamole y totopos', 5.49),
    I('chips-all', 'Chips, Salsa, Guac & Queso', 'Totopos, salsa, guacamole y queso', 9.97), I('fries', 'Fries', 'Papas fritas', 3.99), I('elote', 'Elote', 'Elote', 6.49, '', '', true),
  ] },
  { id: 'sweet', en: 'Desserts and aguas', es: 'Postres y aguas', photo: 'aguas', items: [
    I('churros', 'Churros', 'Churros', 9.16), I('flan', 'Caramel Flan', 'Flan de caramelo', 9.16), I('funnel', 'Funnel Cake', 'Funnel cake', 9.16),
    I('horchata', 'Agua de Horchata', 'Agua de horchata', 5), I('limon', 'Agua de Limón', 'Agua de limón', 5), I('pina', 'Agua de Piña', 'Agua de piña', 5),
    I('melon', 'Agua de Melón', 'Agua de melón', 5), I('mango', 'Agua de Mango', 'Agua de mango', 5), I('jamaica', 'Agua de Jamaica', 'Agua de jamaica', 5),
  ] },
  { id: 'merch', en: 'Merch', es: 'Playeras', items: [I('shirt', 'Salinas Shirt', 'Playera Salinas', 20)] },
]
/* Free photos under the Unsplash License. None shows this restaurant's food. */
export const PHOTOS = {
  birria: { id: 'photo-1606350383072-4b031d6bd834', by: 'Jesse Cortez', url: 'https://unsplash.com/photos/person-holding-white-ceramic-mug-with-brown-liquid-DESJBCkFkF8', en: 'A birria taco lifted out of a cup of consomé, dripping', es: 'Un taco de birria saliendo de un vaso de consomé' },
  street: { id: 'photo-1585803518902-58a3ef005b51', by: 'Diego Lozano', url: 'https://unsplash.com/photos/cooked-food-on-white-ceramic-plate-BpmEx2YgqWM', en: 'Street tacos with onion and cilantro on a blue plate, beside a bowl of consomé', es: 'Tacos con cebolla y cilantro en un plato azul, junto a un tazón de consomé' },
  burrito: { id: 'photo-1662146469183-c4fb7ec31345', by: 'Brian Wangenheim', url: 'https://unsplash.com/photos/a-plate-of-food-4G4WZ0IsmZc', en: 'A breakfast burrito cut open to show egg and bacon, with a cup of salsa', es: 'Un burrito de desayuno abierto, con huevo y tocino, y un vasito de salsa' },
  chilaquiles: { id: 'photo-1633372363856-f2fe2669a26e', by: 'Alexandra Mendívil', url: 'https://unsplash.com/photos/a-pan-filled-with-food-next-to-two-cups-of-coffee-5sD2TgDZOxA', en: 'Chilaquiles in a black pan with a fried egg, avocado and cilantro', es: 'Chilaquiles en un sartén negro con huevo estrellado, aguacate y cilantro' },
  churros: { id: 'photo-1669867405064-f31e8707216e', by: 'Camara Negra', url: 'https://unsplash.com/photos/a-person-chopping-up-some-food-H7E7SyNqiiQ', en: 'A churro dipped in chocolate', es: 'Un churro con chocolate' },
  aguas: { id: 'photo-1566741028087-b8c687588d3d', by: 'Creative Headline', url: 'https://unsplash.com/photos/three-juice-cups-9GyZ5Gamlag', en: 'Three aguas frescas in to-go cups on a wooden counter', es: 'Tres aguas frescas en vasos para llevar sobre un mostrador de madera' },
}
