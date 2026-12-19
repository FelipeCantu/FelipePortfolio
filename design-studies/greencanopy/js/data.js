/* GreenCanopy shared data: every page reads from here.
   Design study: the sites, people, numbers and posts are invented. */
window.GC_DATA = (function () {
  'use strict';

  const PRICE = 5; // dollars: one native tree planted and cared for over ten years
  const YEAR = 2026;

  const regions = {
    'north-america': 'North America',
    'latin-america': 'Latin America',
    'africa': 'Africa'
  };

  // Shared ten-year care plan. Each site shows where it is on this line.
  const care = [
    { y: 0, t: 'Seed and soil', d: 'Seed is collected from local mother trees and raised in a community nursery for six to nine months. Planting starts with the first reliable rains.' },
    { y: 1, t: 'The first dry season', d: 'Crews water through the dry months and replant every sapling that did not make it, at no extra cost to anyone.' },
    { y: 2, t: 'Weeds and mulch', d: 'Grass is cut back by hand three times a year and each tree gets a ring of mulch to keep moisture in.' },
    { y: 3, t: 'First public count', d: 'We walk every row, count living trees and publish the survival rate, good or bad, in a field update.' },
    { y: 5, t: 'Branches touch', d: 'Crowns start to meet. We thin where trees crowd each other and start counting returning birds and insects.' },
    { y: 7, t: 'Neighbours take the lead', d: 'Day-to-day care moves to the partner community, paid from the site fund. Our field lead visits each quarter.' },
    { y: 10, t: 'The canopy closes', d: 'Shade keeps the grass out by itself. We publish a final count and hand the site over for good.' }
  ];

  const sites = [
    {
      id: 'sierra-madre', name: 'Sierra Madre slopes', place: 'Jalisco, Mexico', country: 'Mexico', region: 'latin-america',
      forest: 'Pine and oak', planted: 312000, goal: 400000, survival: 84, since: 2019, status: 'planting',
      season: 'June to September', partner: 'Ejido San Isidro, a cooperative of 64 families', lead: 'rosa-velasco',
      lat: 20.3, lng: -103.9, img: 'site-valley', w: 1200, h: 900, pos: '50% 60%', tone: 'saturate(.8) contrast(1.05)',
      alt: 'Green slopes and misty ridges under a heavy sky',
      summary: 'Cattle pasture on steep slopes turning back into pine and oak forest that holds the soil above the villages.',
      story: [
        'Twenty years of grazing left these slopes bare, and every rainy season carried more topsoil into the river. The ejido asked us for trees that would hold the ground and still leave room for their cattle on the flats.',
        'Saplings come from a nursery run by eleven women in San Isidro, which collects all of its water from the roof. Pines go on the steepest ground, oaks and madrones lower down where the soil is deeper.'
      ],
      species: [
        { n: 'Douglas pine', l: 'Pinus douglasiana', note: 'Fast and deep-rooted. Goes on the steepest, most eroded ground first.' },
        { n: 'Netleaf oak', l: 'Quercus rugosa', note: 'Slow, tough and loved by birds. Planted between the pines.' },
        { n: 'Texas madrone', l: 'Arbutus xalapensis', note: 'Red bark, winter berries. Families asked for it by name.' },
        { n: 'Andean alder', l: 'Alnus acuminata', note: 'Fixes nitrogen and feeds the soil for everything around it.' }
      ]
    },
    {
      id: 'atlantic-forest', name: 'Atlantic Forest corridor', place: 'Bahia, Brazil', country: 'Brazil', region: 'latin-america',
      forest: 'Native rainforest mix', planted: 905000, goal: 1200000, survival: 79, since: 2017, status: 'planting',
      season: 'April to July', partner: 'Assentamento Nova Vida, 180 farming families', lead: 'joao-prado',
      lat: -15.4, lng: -39.3, img: 'site-path', w: 1200, h: 900, pos: '50% 40%',
      alt: 'Sunlit path running between tall trunks on a mossy forest floor',
      summary: 'A green corridor reconnecting two rainforest fragments so monkeys and birds can cross between them.',
      story: [
        'Less than an eighth of Brazil\u2019s Atlantic Forest is left, most of it in pieces too small to keep their animals. This corridor joins two of those pieces across farmland owned by the Nova Vida settlement.',
        'Farmers plant a mix of more than forty species in the strip, with cacao and juçara palm along the edges that they can harvest. The forest pays them, so they keep it.'
      ],
      species: [
        { n: 'Brazilwood', l: 'Paubrasilia echinata', note: 'The tree the country is named for, now endangered in the wild.' },
        { n: 'Juçara palm', l: 'Euterpe edulis', note: 'Fruit for toucans and for families, who sell the pulp.' },
        { n: 'Jequitibá-rosa', l: 'Cariniana legalis', note: 'A giant that can outlive every one of us by centuries.' },
        { n: 'Ice-cream bean', l: 'Inga edulis', note: 'Fast shade for the slow growers, and sweet pods for kids.' }
      ]
    },
    {
      id: 'mount-kenya', name: 'Mount Kenya farms', place: 'Meru, Kenya', country: 'Kenya', region: 'africa',
      forest: 'Native shade trees on farms', planted: 540000, goal: 600000, survival: 88, since: 2018, status: 'planting',
      season: 'March to May, October to December', partner: '1,100 smallholder farms in Imenti', lead: 'amara-njeri',
      lat: 0.05, lng: 37.65, img: 'site-hills', w: 1120, h: 840, pos: '50% 50%',
      alt: 'Terraced green hillsides with scattered trees in soft light',
      summary: 'Native trees planted along farm boundaries and streams, shading coffee and keeping springs running.',
      story: [
        'On the eastern slopes of Mount Kenya, farms reach right up to the forest edge. Springs that used to run all year now dry up by February. Farmers here plant trees on their own land, along boundaries and stream banks, and keep every one.',
        'Each farm chooses its own mix. Most pick Meru oak for timber their grandchildren can sell, and Prunus africana, whose bark is a medicine crop.'
      ],
      species: [
        { n: 'Meru oak', l: 'Vitex keniensis', note: 'Found only in Kenya. Valuable timber, so farmers protect it.' },
        { n: 'African cherry', l: 'Prunus africana', note: 'Medicinal bark harvested in strips without felling the tree.' },
        { n: 'Croton', l: 'Croton megalocarpus', note: 'Drought-hardy shade, and nuts that press into oil.' },
        { n: 'Large-leaved cordia', l: 'Cordia africana', note: 'Shades coffee and draws bees to the farm.' }
      ]
    },
    {
      id: 'cascade-foothills', name: 'Cascade foothills', place: 'Hood River, Oregon', zip: '97031', country: 'United States', region: 'north-america',
      forest: 'Douglas fir and western red cedar', planted: 128000, goal: 250000, survival: 91, since: 2021, status: 'planting',
      season: 'January to March', partner: 'Hood River valley landowners and volunteers', lead: 'tom-avery',
      lat: 45.7, lng: -121.5, img: 'site-pines', w: 1200, h: 900, pos: '50% 30%',
      alt: 'Tall straight conifer trunks catching late golden light',
      summary: 'Replanting a 2020 wildfire scar with the conifers and oaks that grew here before, plus volunteer days every winter.',
      story: [
        'This is where GreenCanopy started. Edward Miles Jr. replanted his grandfather\u2019s burned woodlot here before there was a foundation, and the neighbours asked to join in.',
        'We plant in winter, when the ground is soft and wet. Volunteer days run every other Saturday from January to March and anyone over twelve can come.'
      ],
      species: [
        { n: 'Douglas fir', l: 'Pseudotsuga menziesii', note: 'The backbone of the future canopy on the upper slopes.' },
        { n: 'Western red cedar', l: 'Thuja plicata', note: 'Goes in the damp draws where it can keep its feet wet.' },
        { n: 'Bigleaf maple', l: 'Acer macrophyllum', note: 'Fast shade and huge leaves that build new soil each fall.' },
        { n: 'Oregon white oak', l: 'Quercus garryana', note: 'Fire-tolerant and slow. Planted on the dry south faces.' }
      ]
    },
    {
      id: 'appalachian-ridge', name: 'Appalachian ridge', place: 'Hazard, Kentucky', zip: '41701', country: 'United States', region: 'north-america',
      forest: 'Oak, hickory and chestnut', planted: 96000, goal: 220000, survival: 76, since: 2022, status: 'planting',
      season: 'February to April', partner: 'Perry County families on former mine land', lead: 'dana-whitfield',
      lat: 37.25, lng: -83.19, img: 'site-ridges', w: 880, h: 660, pos: '50% 50%',
      alt: 'Forested ridges stepping away into haze',
      summary: 'Old surface-mine land, packed too hard for roots, ripped open and planted with the hardwoods that grew here first.',
      story: [
        'After the coal was taken out, these ridgetops were smoothed over and planted with grass that nothing else could push through. A bulldozer with a long steel tooth breaks up the compacted ground before any tree goes in.',
        'Local crews do the planting, many of them from families that worked the mines. Survival is lower here than anywhere else we work, and we say so: the soil is still recovering.'
      ],
      species: [
        { n: 'White oak', l: 'Quercus alba', note: 'Acorns feed half the forest. Planted across the whole site.' },
        { n: 'Shagbark hickory', l: 'Carya ovata', note: 'Handles poor soil and grows nuts people still gather.' },
        { n: 'American chestnut', l: 'Castanea dentata', note: 'Blight-tolerant backcross trees, planted in trial rows.' },
        { n: 'Tulip tree', l: 'Liriodendron tulipifera', note: 'Shoots up fast and shades out the grass.' }
      ]
    },
    {
      id: 'osa-peninsula', name: 'Osa Peninsula', place: 'Puntarenas, Costa Rica', country: 'Costa Rica', region: 'latin-america',
      forest: 'Tropical hardwoods', planted: 210000, goal: 300000, survival: 82, since: 2020, status: 'planting',
      season: 'May to August', partner: 'Rancho Quemado families', lead: 'lucia-mora',
      lat: 8.7, lng: -83.6, img: 'site-hands', w: 960, h: 720, pos: '50% 50%',
      alt: 'Two volunteers in gloves planting a feathery native sapling in fresh soil',
      summary: 'Old cattle land between two national parks, replanted with the hardwoods scarlet macaws nest in.',
      story: [
        'Rancho Quemado sits between Corcovado and Piedras Blancas parks. Animals moving between them have to cross open pasture, and many do not make it.',
        'Families here run the nursery and the planting days, and several now guide visitors along the young forest. The almendro trees they plant will hold macaw nests in about forty years.'
      ],
      species: [
        { n: 'Almendro', l: 'Dipteryx oleifera', note: 'The great green macaw\u2019s nest tree and favourite food.' },
        { n: 'Kapok', l: 'Ceiba pentandra', note: 'Grows above the canopy. Sacred in many local stories.' },
        { n: 'Crabwood', l: 'Carapa guianensis', note: 'Loves the wet ground near streams. Seeds make a healing oil.' },
        { n: 'Pilón', l: 'Hieronyma alchorneoides', note: 'Fast and sturdy, closes gaps in the first years.' }
      ]
    },
    {
      id: 'mississippi-bottomlands', name: 'Lower Mississippi bottomlands', place: 'Vicksburg, Mississippi', zip: '39180', country: 'United States', region: 'north-america',
      forest: 'Bottomland hardwoods', planted: 41000, goal: 180000, survival: 72, since: 2024, status: 'planting',
      season: 'December to February', partner: 'Warren County farm families', lead: 'andre-coleman',
      lat: 32.35, lng: -90.88, img: 'site-sapling', w: 720, h: 540, pos: '50% 50%',
      alt: 'A young sapling with feathery leaves held upright in dark soil',
      summary: 'Flood-prone soybean fields given back to the swamp forest that soaks up the river when it rises.',
      story: [
        'These fields flood most springs and lose their crop about one year in three. Farmers enrol the wettest corners and we plant the trees that like standing water.',
        'This is our youngest site, and it is behind on its goal. Every tree planted here this winter goes in the ground before the March floods.'
      ],
      species: [
        { n: 'Bald cypress', l: 'Taxodium distichum', note: 'Stands in water for months and grows its own knees.' },
        { n: 'Nuttall oak', l: 'Quercus nuttallii', note: 'The duck hunter\u2019s oak. Acorns drop in late fall.' },
        { n: 'Willow oak', l: 'Quercus phellos', note: 'Fast and forgiving on wet, heavy clay.' },
        { n: 'Water tupelo', l: 'Nyssa aquatica', note: 'Swamp honey comes from its spring flowers.' }
      ]
    },
    {
      id: 'middle-atlas', name: 'Middle Atlas cedar terraces', place: 'Ifrane, Morocco', country: 'Morocco', region: 'africa',
      forest: 'Atlas cedar and holm oak', planted: 0, goal: 150000, survival: null, since: 2027, status: 'opening',
      season: 'November to February', partner: 'Aït Hamza grazing cooperative', lead: 'youssef-amrani',
      lat: 33.5, lng: -5.1, img: 'hero', w: 2000, h: 1326, pos: '40% 55%', tone: 'sepia(.45) saturate(.75) hue-rotate(-12deg)',
      alt: 'Terraced green hills in shifting light below hazy mountains',
      summary: 'Opening in 2027. Sixty thousand cedar seedlings are already growing in the cooperative\u2019s nursery.',
      story: [
        'Atlas cedar forests are shrinking as summers get hotter and goats browse every seedling that comes up. The Aït Hamza cooperative agreed to rest these terraces from grazing for ten years in return for paid work in the new forest.',
        'Planting starts in November 2027. Trees given now are grown in the nursery this year and go in the ground in the first season.'
      ],
      species: [
        { n: 'Atlas cedar', l: 'Cedrus atlantica', note: 'Endangered in the wild. The tree this forest is named for.' },
        { n: 'Holm oak', l: 'Quercus ilex', note: 'Shelters cedar seedlings from sun and frost.' },
        { n: 'Portuguese oak', l: 'Quercus faginea', note: 'Drops its leaves in winter and lets light through.' },
        { n: 'Spanish juniper', l: 'Juniperus thurifera', note: 'Survives the driest, highest terraces.' }
      ]
    }
  ];

  const people = [
    { id: 'edward-miles', n: 'Edward Miles Jr.', r: 'Co-founder and CEO', group: 'founders', img: 'team-1-720.webp', alt: 'Edward Miles Jr. smiling with his arms crossed in a sunlit field',
      bio: 'Edward started GreenCanopy in 2016 after replanting his grandfather\u2019s burned woodlot in Hood River, Oregon. He still spends every January on the Cascade site with a shovel.' },
    { id: 'marcus-bell', n: 'Marcus Bell', r: 'Head of field operations', group: 'founders', img: 'team-2-720.webp', alt: 'Marcus Bell laughing under a canopy of tall trees',
      bio: 'Marcus runs the nurseries and the ten-year care plan at every site. Before GreenCanopy he spent twelve years as a forester with a state parks service.' },
    { id: 'lena-ortiz', n: 'Lena Ortiz', r: 'Community partnerships', group: 'founders', img: 'team-3-720.webp', alt: 'Lena Ortiz laughing in a pine forest',
      bio: 'Lena works with farmers and villages so the people who live beside a site choose its species. She speaks four languages and is learning Tamazight for the Atlas site.' },
    { id: 'amara-njeri', n: 'Amara Njeri', r: 'Site lead, Mount Kenya farms', group: 'field', site: 'mount-kenya', bio: 'Grew up on a coffee farm in Meru and now visits 1,100 of them.' },
    { id: 'joao-prado', n: 'João Prado', r: 'Site lead, Atlantic Forest', group: 'field', site: 'atlantic-forest', bio: 'Botanist who can name more than 300 Atlantic Forest trees by their bark.' },
    { id: 'rosa-velasco', n: 'Rosa Velasco', r: 'Nursery lead, Sierra Madre', group: 'field', site: 'sierra-madre', bio: 'Built the rainwater nursery in San Isidro with eleven of her neighbours.' },
    { id: 'tom-avery', n: 'Tom Avery', r: 'Volunteer days, Cascade foothills', group: 'field', site: 'cascade-foothills', bio: 'Organises every winter planting day, and the coffee that comes with it.' },
    { id: 'dana-whitfield', n: 'Dana Whitfield', r: 'Site lead, Appalachian ridge', group: 'field', site: 'appalachian-ridge', bio: 'Third-generation Perry County. Spent ten years reclaiming mine land for the state.' },
    { id: 'lucia-mora', n: 'Lucía Mora', r: 'Site lead, Osa Peninsula', group: 'field', site: 'osa-peninsula', bio: 'Biologist who has counted macaw nests on the Osa since she was nineteen.' },
    { id: 'andre-coleman', n: 'Andre Coleman', r: 'Site lead, Mississippi bottomlands', group: 'field', site: 'mississippi-bottomlands', bio: 'Farmed soybeans on the river for fifteen years before he planted cypress.' },
    { id: 'youssef-amrani', n: 'Youssef Amrani', r: 'Site lead, Middle Atlas', group: 'field', site: 'middle-atlas', bio: 'Forest engineer from Azrou, setting up our first site in North Africa.' },
    { id: 'sam-okafor', n: 'Sam Okafor', r: 'Monitoring and data', group: 'support', bio: 'Turns field counts and drone maps into the survival numbers we publish.' },
    { id: 'priya-raman', n: 'Priya Raman', r: 'Supporter care', group: 'support', bio: 'Answers every email that comes in, usually within two working days.' },
    { id: 'grace-holloway', n: 'Grace Holloway', r: 'Finance and reporting', group: 'support', bio: 'Keeps the books and writes the yearly report on where every dollar went.' }
  ];

  const cats = { notes: 'Field notes', counts: 'Survival counts', films: 'Films' };

  const posts = [
    {
      id: 'mount-kenya-year-three', cat: 'counts', date: '2026-11-24', author: 'amara-njeri', site: 'mount-kenya', mins: 5,
      t: 'Year three at Mount Kenya: 88 of every 100 trees made it',
      dek: 'We walked 412 farms in October and counted every tree planted in the 2023 rains. Here is what we found.',
      img: 'site-hills', w: 1120, h: 840, alt: 'Terraced green hillsides with scattered trees in soft light',
      body: [
        ['p', 'Every site gets a full count in its third year. For the 2023 planting at Mount Kenya, that meant six of us and forty farmers walking boundaries and stream banks for three weeks in October, with a clicker and a phone each.'],
        ['p', 'Of the 61,200 trees planted that year, 53,900 are alive and growing. That is 88 percent, the best result we have had on any site so far.'],
        ['h', 'What went right'],
        ['p', 'The short rains came on time in both 2024 and 2025. More importantly, farmers chose where each tree went. Trees on boundaries they own and want marked survive far better than trees in shared spaces.'],
        ['q', 'When the tree marks your land, you water it before you water anything else.'],
        ['h', 'What went wrong'],
        ['p', 'Most of the losses came from two places: a stretch of stream bank that flooded in May 2024, and a group of farms near the main road where goats got through broken fencing. We have replanted both, and the fencing is fixed.'],
        ['p', 'The full count, farm by farm, is in the yearly report that goes out in February.']
      ]
    },
    {
      id: 'rainwater-nursery', cat: 'notes', date: '2026-10-09', author: 'rosa-velasco', site: 'sierra-madre', mins: 4,
      t: 'The Sierra Madre nursery that runs on rainwater',
      dek: 'Eleven women, one roof and 90,000 litres of stored rain grow every sapling planted on the Jalisco slopes.',
      img: 'site-valley', w: 1200, h: 900, alt: 'Green slopes and misty ridges above the San Isidro nursery',
      body: [
        ['p', 'When we started the nursery in San Isidro, the village well was already running low by March. We could not ask families to share it with eighty thousand seedlings.'],
        ['p', 'So we built the nursery around its roof. Gutters feed three ferrocement tanks that together hold about 90,000 litres. One good rainy season fills them, and that carries the seedlings through to planting.'],
        ['h', 'Who runs it'],
        ['p', 'Eleven women from the ejido collect seed, fill bags, water and sort. They are paid from the site fund every two weeks, which makes the nursery one of the bigger employers in the village.'],
        ['q', 'The first year we lost half the oaks. Now we lose almost none, because we know their seed better.'],
        ['p', 'This year the nursery raised 82,000 seedlings: pines, oaks, madrones and alders. They go out on trucks in June, as soon as the rains turn the slopes soft.']
      ]
    },
    {
      id: 'osa-planting-day-film', cat: 'films', date: '2026-08-30', author: 'lucia-mora', site: 'osa-peninsula', mins: 6,
      t: 'Film: one planting day on the Osa Peninsula',
      dek: 'A six-minute film following a Rancho Quemado crew from the nursery at 5 a.m. to the last sapling at noon.',
      img: 'site-hands', w: 960, h: 720, alt: 'Two volunteers in gloves planting a feathery native sapling in fresh soil',
      film: true,
      body: [
        ['p', 'We made this film for the families who run the planting days, so their relatives abroad could see what the work looks like. It turned out to be the clearest picture of a site we have.'],
        ['h', 'What you will see'],
        ['p', 'The crew loads 600 seedlings at the nursery before sunrise, when it is still cool enough to work. By seven they are on the hillside, digging holes on a grid marked the week before.'],
        ['p', 'Each almendro gets a bamboo stake and a ring of cut grass. The pilón and kapok go in faster and closer together, to give the slow trees shade.'],
        ['q', 'By noon it is too hot. If it is not in the ground by then, it waits for tomorrow.'],
        ['p', 'The film ends with the crew walking the 2021 planting, now taller than they are. That part never fails to surprise visitors.']
      ]
    },
    {
      id: 'cascade-after-the-fire', cat: 'notes', date: '2026-07-15', author: 'tom-avery', site: 'cascade-foothills', mins: 4,
      t: 'Hood River, five summers after the fire',
      dek: 'The Douglas firs we planted in 2021 are now taller than the volunteers who planted them.',
      img: 'site-pines', w: 1200, h: 900, alt: 'Tall straight conifer trunks catching late golden light',
      body: [
        ['p', 'In January 2021 the slope above the Miles family woodlot was black. Forty-two volunteers turned up to the first planting day, most of them neighbours, and put 3,000 Douglas firs into ash and mud.'],
        ['p', 'This July I walked the same rows. The tallest of those firs is now just over two metres. Fireweed and lupine fill the gaps, and we flushed a family of grouse near the creek.'],
        ['h', 'What we are changing'],
        ['p', 'On the dry south faces, firs struggled in the 2024 heat. We are switching those slopes to Oregon white oak, which handles drought and fire better and is what grew there before the area was logged.'],
        ['q', 'Plant what the hill wants, not what the hill had last.'],
        ['p', 'Volunteer days start again on the second Saturday of January. Sign-up opens in December.']
      ]
    }
  ];

  const faq = [
    { q: 'How much does one tree cost?', a: 'Five dollars plants one native tree and pays for ten years of care: watering, weeding, replanting losses and the public counts.' },
    { q: 'Can I choose where my tree goes?', a: 'Yes. Pick any planting site when you give. If you do not mind, choose “wherever it is needed most” and we send it to the site furthest from its goal.' },
    { q: 'What happens if my tree dies?', a: 'We replant it. Every site keeps a replanting budget for the first three years, so the number of trees you gave is the number that grows.' },
    { q: 'Can I visit a site?', a: 'The Cascade foothills site runs volunteer days every other Saturday from January to March. Other sites take small visits by arrangement with the site lead. Write to supporter care and we will set it up.' },
    { q: 'How do I change or cancel a monthly gift?', a: 'Email supporter care with your receipt number and the change you want. Monthly gifts can be paused, changed or stopped at any time, and we confirm by email.' },
    { q: 'Is my gift tax-deductible?', a: 'In this design study, no money is taken and no receipts are real. A real GreenCanopy would be a registered charity and send a tax receipt by email straight after each gift.' },
    { q: 'Can I dedicate trees to someone?', a: 'Yes. Add a dedication when you give and we put their name on your receipt and on the site\u2019s yearly list of dedications.' }
  ];

  const byId = (list, id) => list.find((x) => x.id === id) || null;

  return {
    PRICE, YEAR, regions, care, sites, people, cats, posts, faq,
    site: (id) => byId(sites, id),
    person: (id) => byId(people, id),
    post: (id) => byId(posts, id),
    srcset: (o) => o.img === 'hero' ? 'img/hero-1000.webp 1000w, img/hero-2000.webp 2000w' : `img/${o.img}-700.webp 700w, img/${o.img}-1200.webp ${o.w}w`,
    src: (o) => o.img === 'hero' ? 'img/hero-2000.webp' : `img/${o.img}-1200.webp`,
    age: (s) => Math.max(0, YEAR - s.since)
  };
})();
