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
  { id: 'build', photo: 'chips', en: 'Build your own', es: 'Arma el tuyo', items: [
    I('walking-5', '$5 Walking Taco', 'Walking Taco de $5', 5, 'Pick your chips and we fill the bag.', 'Escoge tus papitas y te llenamos la bolsa.'),
    I('walking-10', '$10 Walking Taco', 'Walking Taco de $10', 10, 'The same idea in the bigger size.', 'La misma idea, en tamaño grande.'),
    I('byo-burrito', 'Burrito', 'Burrito', 14.41), I('byo-bowl', 'Burrito Bowl', 'Burrito bowl', 14.41), I('byo-nachos', 'Nachos', 'Nachos', 14.41),
    I('byo-quesadilla', 'Quesadilla', 'Quesadilla', 14.41), I('byo-fries', 'Loaded Fries', 'Papas cargadas', 14.41),
  ] },
  { id: 'hot', photo: 'sprinkle', en: 'Hot Cheetos menu', es: 'Menú Hot Cheetos', items: [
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
  birria: { tall: true, crop: 'crop=focalpoint&amp;fp-x=.52&amp;fp-y=.5', id: 'photo-1606350383072-4b031d6bd834', by: 'Jesse Cortez', url: 'https://unsplash.com/photos/person-holding-white-ceramic-mug-with-brown-liquid-DESJBCkFkF8', en: 'A birria taco lifted out of a cup of consomé, dripping', es: 'Un taco de birria saliendo de un vaso de consomé' },
  street: { tall: true, crop: 'crop=focalpoint&amp;fp-x=.5&amp;fp-y=.6', id: 'photo-1585803518902-58a3ef005b51', by: 'Diego Lozano', url: 'https://unsplash.com/photos/cooked-food-on-white-ceramic-plate-BpmEx2YgqWM', en: 'Street tacos with onion and cilantro on a blue plate, beside a bowl of consomé', es: 'Tacos con cebolla y cilantro en un plato azul, junto a un tazón de consomé' },
  burrito: { id: 'photo-1662146469183-c4fb7ec31345', by: 'Brian Wangenheim', url: 'https://unsplash.com/photos/a-plate-of-food-4G4WZ0IsmZc', en: 'A breakfast burrito cut open to show egg and bacon, with a cup of salsa', es: 'Un burrito de desayuno abierto, con huevo y tocino, y un vasito de salsa' },
  chilaquiles: { id: 'photo-1633372363856-f2fe2669a26e', by: 'Alexandra Mendívil', url: 'https://unsplash.com/photos/a-pan-filled-with-food-next-to-two-cups-of-coffee-5sD2TgDZOxA', en: 'Chilaquiles in a black pan with a fried egg, avocado and cilantro', es: 'Chilaquiles en un sartén negro con huevo estrellado, aguacate y cilantro' },
  aguas: { id: 'photo-1566741028087-b8c687588d3d', by: 'Creative Headline', url: 'https://unsplash.com/photos/three-juice-cups-9GyZ5Gamlag', en: 'Three aguas frescas in to-go cups on a wooden counter', es: 'Tres aguas frescas en vasos para llevar sobre un mostrador de madera' },
  dawn: { place: true, id: 'photo-1568103808562-de655e008baf', by: 'Cameron McPhee', url: 'https://unsplash.com/photos/gray-and-white-gasoline-station-during-golden-hour-2Fli_d8TnVc', en: 'Fuel pumps under a small lit canopy, with a red and orange sky behind them', es: 'Bombas de gasolina bajo un techo iluminado, con el cielo rojo y naranja detrás' },
  night: { place: true, id: 'photo-1695561324569-5e47c76dc0a3', by: 'Hans Eiskonen', url: 'https://unsplash.com/photos/a-gas-station-at-night-with-no-people-around-OnmOFmwTlP0', en: 'A gas station at night, its orange canopy lit over empty pumps', es: 'Una gasolinera de noche, con el techo naranja iluminado sobre las bombas vacías' },
  chips: { crop: 'crop=focalpoint&amp;fp-x=.56&amp;fp-y=.5', id: 'photo-1674747497867-6cb150b3cb84', by: 'Gabriel Dalton', url: 'https://unsplash.com/photos/a-close-up-of-a-person-holding-a-bag-of-chips-PZcJYOCfocA', en: 'Looking down into an open bag of seasoned chips', es: 'Una bolsa abierta de papitas enchiladas, vista desde arriba' },
  basket: { crop: 'crop=focalpoint&amp;fp-x=.5&amp;fp-y=.5', id: 'photo-1719948515819-71265e1abb0d', by: 'American Jael', url: 'https://unsplash.com/photos/a-basket-filled-with-three-tacos-covered-in-toppings-G8L9Hi2ZyXk', en: 'Three street tacos with onion, cilantro and lime in a basket lined with red checked paper', es: 'Tres tacos con cebolla, cilantro y limón en una canasta con papel de cuadros rojos' },
  tray: { crop: 'crop=focalpoint&amp;fp-x=.48&amp;fp-y=.52', id: 'photo-1738717307104-6a6042efb83b', by: 'Stephen Han', url: 'https://unsplash.com/photos/a-tray-of-food-sitting-on-top-of-a-table-e3ozPgnBvJ4', en: 'A foil tray packed with street tacos, cucumber and bags of salsa', es: 'Una charola llena de tacos, pepino y bolsitas de salsa' },
  table: { crop: 'crop=focalpoint&amp;fp-x=.42&amp;fp-y=.7', id: 'photo-1569681075216-05d5047cd442', by: 'Rebecca Peterson-Hall', url: 'https://unsplash.com/photos/white-and-red-disposable-containers-6UvnhCnn0l4', en: 'Tacos on red tortillas in checked paper trays on a red table', es: 'Tacos en tortilla roja, en charolitas de papel sobre una mesa roja' },
  hot: { crop: 'crop=focalpoint&amp;fp-x=.56&amp;fp-y=.66', id: 'photo-1613585269383-3e68182bdb23', by: 'Jarritos Mexican Soda', url: 'https://unsplash.com/photos/yellow-and-red-labeled-plastic-cup-egtAQVYK_VQ', en: 'A cup of corn over a plate of red crunchy cheese snacks, covered in cheese sauce and crema', es: 'Un vaso de elote sobre un plato de frituras rojas de queso, con salsa de queso y crema' },
  sprinkle: { tall: true, crop: 'crop=focalpoint&amp;fp-x=.5&amp;fp-y=.6', id: 'photo-1619562332878-45a01650f89a', by: 'Kristi Johnson', url: 'https://unsplash.com/photos/person-holding-brown-box-with-vegetable-salad-2gUUV_-n4i8', en: 'A hand crumbling red hot chips over a box of corn, cheese and cilantro', es: 'Una mano desmorona frituras picantes sobre una caja con elote, queso y cilantro' },
}
