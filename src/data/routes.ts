import { place } from './places'

export interface ItineraryDay {
  day: number
  title: string
  /** Ordered place ids visited this day, starting where the previous day ended. */
  path: string[]
  distanceKm: number
  hours: string
  description: string
}

export interface Route {
  slug: string
  name: string
  nickname: string
  color: string
  tagline: string
  summary: string
  intro: string[]
  days: number
  dayRange: string
  distanceKm: number
  /** 1 (easiest) to 5 (hardest) */
  difficulty: number
  difficultyLabel: string
  /** Industry estimate for the recommended itinerary length (percent). */
  successRate: number
  /** 1 to 5 */
  scenery: number
  /** 1 (quiet) to 5 (very busy) */
  traffic: number
  /** 1 to 5 how well the profile supports climb-high, sleep-low acclimatisation */
  acclimatization: number
  accommodation: 'Tents' | 'Huts'
  approach: 'South' | 'West' | 'North' | 'South-east' | 'North-east'
  startGate: string
  descent: string
  priceTier: 1 | 2 | 3
  bestFor: string[]
  highlights: string[]
  pros: string[]
  cons: string[]
  itinerary: ItineraryDay[]
}

export const ROUTES: Route[] = [
  {
    slug: 'lemosho',
    name: 'Lemosho Route',
    nickname: 'The scenic connoisseur’s route',
    color: '#e0a64b',
    tagline: 'Remote western forest, the Shira Plateau and a long, gentle ascent.',
    summary:
      'Widely considered the most beautiful route on Kilimanjaro, Lemosho starts in remote western rainforest, crosses the whole Shira Plateau and joins the Southern Circuit for a summit attempt from Barafu.',
    intro: [
      'Lemosho approaches Kibo from the far west. The first two days pass through quiet rainforest where you may see colobus monkeys and, rarely, buffalo tracks. On day three the trees give way to the open Shira Plateau, an ancient caldera with uninterrupted views of the summit.',
      'From Shira the route follows the Southern Circuit: up to Lava Tower at 4,630 m, down to Barranco for the night, over the Barranco Wall and on to Barafu for the summit push. The gradual first half and this climb-high, sleep-low profile give Lemosho some of the best summit success rates on the mountain.',
    ],
    days: 8,
    dayRange: '7 to 8 days',
    distanceKm: 70,
    difficulty: 3,
    difficultyLabel: 'Moderate to challenging',
    successRate: 90,
    scenery: 5,
    traffic: 2,
    acclimatization: 5,
    accommodation: 'Tents',
    approach: 'West',
    startGate: 'londorossi',
    descent: 'Mweka',
    priceTier: 3,
    bestFor: ['First-time climbers with 8 days', 'Photographers', 'Couples & small groups'],
    highlights: ['Untouched western rainforest', 'Crossing the Shira Plateau', 'Lava Tower & Barranco Wall', 'Sunrise from Stella Point'],
    pros: ['Excellent acclimatisation profile', 'Quiet for the first three days', 'Most varied scenery of any route'],
    cons: ['Higher cost because of length and transfer to the western gate', 'Busy once it merges with Machame on day 4'],
    itinerary: [
      { day: 1, title: 'Lemosho Glades to Mti Mkubwa', path: ['londorossi', 'mtiMkubwa'], distanceKm: 6, hours: '3 to 4 h', description: 'Drive to Londorossi Gate for registration, then continue to the trailhead. A gentle walk under the forest canopy brings you to Mti Mkubwa, “Big Tree” camp.' },
      { day: 2, title: 'Mti Mkubwa to Shira 1 Camp', path: ['mtiMkubwa', 'shira1'], distanceKm: 8, hours: '5 to 6 h', description: 'Leave the forest for giant heather and moorland, cross the Shira Ridge and descend onto the plateau.' },
      { day: 3, title: 'Shira 1 to Shira 2 Camp', path: ['shira1', 'shiraCathedral', 'shira2'], distanceKm: 10, hours: '5 to 7 h', description: 'An acclimatisation walk via Shira Cathedral, a dramatic remnant of the old crater rim, then across the plateau to Shira 2.' },
      { day: 4, title: 'Shira 2 to Barranco via Lava Tower', path: ['shira2', 'lavaTower', 'barranco'], distanceKm: 10, hours: '6 to 8 h', description: 'The key acclimatisation day. Climb to Lava Tower at 4,630 m for lunch, then descend into the Barranco Valley among giant groundsels to sleep about 650 m lower.' },
      { day: 5, title: 'Barranco Wall to Karanga Camp', path: ['barranco', 'karanga'], distanceKm: 5, hours: '4 to 5 h', description: 'Scramble up the Barranco Wall, which takes hands but no technical skill, then traverse ridges and valleys to Karanga, the last water point.' },
      { day: 6, title: 'Karanga to Barafu Camp', path: ['karanga', 'barafu'], distanceKm: 4, hours: '4 to 5 h', description: 'A short climb onto the rocky ridge at Barafu (“ice” in Swahili). Early dinner, gear check and sleep before a midnight start.' },
      { day: 7, title: 'Summit day: Uhuru Peak, then Mweka Camp', path: ['barafu', 'stella', 'uhuru', 'millennium', 'mwekaCamp'], distanceKm: 17, hours: '12 to 16 h', description: 'Leave around midnight and climb by headlamp to Stella Point for sunrise, then follow the crater rim to Uhuru Peak (5,895 m). Descend to Barafu for a rest and continue down to Mweka Camp.' },
      { day: 8, title: 'Mweka Camp to Mweka Gate', path: ['mwekaCamp', 'mwekaGate'], distanceKm: 10, hours: '3 to 4 h', description: 'A final descent through lush rainforest to collect summit certificates at Mweka Gate.' },
    ],
  },
  {
    slug: 'machame',
    name: 'Machame Route',
    nickname: 'The “Whiskey” route',
    color: '#c8553d',
    tagline: 'The most popular route: steep, scenic and a proven acclimatisation profile.',
    summary:
      'Machame is Kilimanjaro’s most popular route. It climbs steeply through southern rainforest to the Shira Plateau, then traverses beneath the Southern Icefields with a strong climb-high, sleep-low profile.',
    intro: [
      'Machame earned the nickname “Whiskey” in contrast with Marangu, the “Coca-Cola” route: it is tougher, you sleep in tents, and the rewards are greater. It begins at Machame Gate in thick rainforest and climbs quickly to the moorland.',
      'Days three to five follow the Southern Circuit with its classic acclimatisation day via Lava Tower, the Barranco Wall scramble and the approach to Barafu. The 7-day version is strongly recommended over 6 days.',
    ],
    days: 7,
    dayRange: '6 to 7 days',
    distanceKm: 62,
    difficulty: 4,
    difficultyLabel: 'Challenging',
    successRate: 85,
    scenery: 5,
    traffic: 5,
    acclimatization: 4,
    accommodation: 'Tents',
    approach: 'South',
    startGate: 'machameGate',
    descent: 'Mweka',
    priceTier: 2,
    bestFor: ['Fit hikers with limited time', 'Travellers who like busy, sociable camps', 'Good value for the scenery'],
    highlights: ['Steep rainforest ascent', 'Lava Tower acclimatisation', 'Barranco Wall', 'Southern Icefields'],
    pros: ['Superb scenery for its length', 'Good acclimatisation on 7 days', 'Easy access from Moshi'],
    cons: ['The busiest route on the mountain', 'Steep first two days', 'The 6-day version has a lower success rate'],
    itinerary: [
      { day: 1, title: 'Machame Gate to Machame Camp', path: ['machameGate', 'machameCamp'], distanceKm: 11, hours: '5 to 7 h', description: 'A steady climb through dense, often damp rainforest on a wide trail to the edge of the moorland.' },
      { day: 2, title: 'Machame Camp to Shira 2 Camp', path: ['machameCamp', 'shira2'], distanceKm: 5, hours: '4 to 6 h', description: 'A steep rocky ridge through giant heather onto the Shira Plateau, with the first wide views of Kibo.' },
      { day: 3, title: 'Shira 2 to Barranco via Lava Tower', path: ['shira2', 'lavaTower', 'barranco'], distanceKm: 10, hours: '6 to 8 h', description: 'Climb to Lava Tower (4,630 m), then descend to Barranco Camp. The textbook climb-high, sleep-low day.' },
      { day: 4, title: 'Barranco to Karanga Camp', path: ['barranco', 'karanga'], distanceKm: 5, hours: '4 to 5 h', description: 'The Barranco Wall scramble, followed by an up-and-down traverse to Karanga Valley.' },
      { day: 5, title: 'Karanga to Barafu Camp', path: ['karanga', 'barafu'], distanceKm: 4, hours: '4 to 5 h', description: 'A short, steady climb to high camp. Rest and prepare for the summit.' },
      { day: 6, title: 'Summit day: Uhuru Peak, then Mweka Camp', path: ['barafu', 'stella', 'uhuru', 'millennium', 'mwekaCamp'], distanceKm: 17, hours: '12 to 16 h', description: 'A midnight start up the scree to Stella Point, sunrise over Mawenzi, Uhuru Peak, then a long descent to Mweka Camp.' },
      { day: 7, title: 'Mweka Camp to Mweka Gate', path: ['mwekaCamp', 'mwekaGate'], distanceKm: 10, hours: '3 to 4 h', description: 'Descend through the rainforest to the gate and your transfer back to Moshi or Arusha.' },
    ],
  },
  {
    slug: 'northern-circuit',
    name: 'Northern Circuit',
    nickname: 'The longest, quietest route',
    color: '#6fa8a0',
    tagline: 'Nine days around the remote northern slopes with the best acclimatisation.',
    summary:
      'The Northern Circuit is the longest route on Kilimanjaro. It starts like Lemosho, then circles the rarely visited northern slopes with views into Kenya, giving the most time to acclimatise and the highest success rates.',
    intro: [
      'After crossing the Shira Plateau, the Northern Circuit breaks away from the crowds at Lava Tower and heads north to Moir Hut. From there it traverses the remote northern flank of Kibo, past Buffalo Camp and Third Cave, with the plains of Amboseli stretching into Kenya below.',
      'The summit attempt starts from School Hut and climbs via Gilman’s Point. Nine days at moderate altitude make this the best choice for anyone worried about altitude sickness, provided they have the time.',
    ],
    days: 9,
    dayRange: '9 to 10 days',
    distanceKm: 98,
    difficulty: 3,
    difficultyLabel: 'Moderate (long)',
    successRate: 95,
    scenery: 5,
    traffic: 1,
    acclimatization: 5,
    accommodation: 'Tents',
    approach: 'West',
    startGate: 'londorossi',
    descent: 'Mweka',
    priceTier: 3,
    bestFor: ['Anyone prioritising summit success', 'Wilderness lovers', 'Travellers avoiding crowds'],
    highlights: ['360° circuit of Kibo', 'Views over Kenya’s Amboseli', 'Sunrise at Gilman’s Point', 'Remote northern camps'],
    pros: ['Highest success rate of any route', 'Very few other groups', 'Gentle daily altitude gains'],
    cons: ['Most expensive because of its length', 'Needs nine or more days', 'Long walking days on the northern traverse'],
    itinerary: [
      { day: 1, title: 'Lemosho Glades to Mti Mkubwa', path: ['londorossi', 'mtiMkubwa'], distanceKm: 6, hours: '3 to 4 h', description: 'Register at Londorossi Gate and hike through quiet western rainforest to the first camp.' },
      { day: 2, title: 'Mti Mkubwa to Shira 1 Camp', path: ['mtiMkubwa', 'shira1'], distanceKm: 8, hours: '5 to 6 h', description: 'Climb out of the forest across the Shira Ridge onto the plateau.' },
      { day: 3, title: 'Shira 1 to Shira 2 Camp', path: ['shira1', 'shiraCathedral', 'shira2'], distanceKm: 10, hours: '5 to 7 h', description: 'Cross the plateau via Shira Cathedral, an easy acclimatisation day.' },
      { day: 4, title: 'Shira 2 to Moir Hut via Lava Tower', path: ['shira2', 'lavaTower', 'moir'], distanceKm: 12, hours: '6 to 8 h', description: 'Climb to Lava Tower, then turn north away from the crowds to sleep in the secluded Moir Valley.' },
      { day: 5, title: 'Moir Hut to Buffalo Camp', path: ['moir', 'buffalo'], distanceKm: 12, hours: '6 to 7 h', description: 'Begin the northern traverse along the flank of Kibo, with Kenya visible far below.' },
      { day: 6, title: 'Buffalo Camp to Third Cave', path: ['buffalo', 'thirdCave'], distanceKm: 8, hours: '5 to 6 h', description: 'Contour east beneath the Northern Icefields to Third Cave, facing Mawenzi.' },
      { day: 7, title: 'Third Cave to School Hut', path: ['thirdCave', 'schoolHut'], distanceKm: 5, hours: '4 to 5 h', description: 'A steady climb across the saddle to high camp at School Hut.' },
      { day: 8, title: 'Summit day: Uhuru Peak, then Mweka Camp', path: ['schoolHut', 'gilmans', 'stella', 'uhuru', 'barafu', 'millennium', 'mwekaCamp'], distanceKm: 22, hours: '13 to 16 h', description: 'Climb at night to Gilman’s Point, follow the crater rim past Stella Point to Uhuru Peak, then descend the southern slopes to Mweka Camp.' },
      { day: 9, title: 'Mweka Camp to Mweka Gate', path: ['mwekaCamp', 'mwekaGate'], distanceKm: 10, hours: '3 to 4 h', description: 'A final walk out through the rainforest.' },
    ],
  },
  {
    slug: 'marangu',
    name: 'Marangu Route',
    nickname: 'The “Coca-Cola” route',
    color: '#d9c38c',
    tagline: 'The only route with hut accommodation, on a gradual, well-made path.',
    summary:
      'Marangu is the oldest established route and the only one with dormitory huts. The path is gentle and well maintained, but its short itinerary and shared ascent and descent path give it a lower success rate.',
    intro: [
      'Marangu approaches from the south-east through rainforest to Mandara Hut, then crosses moorland to Horombo Hut, where a sixth day spent acclimatising is strongly recommended. The final approach crosses the barren Saddle between Kibo and Mawenzi to Kibo Hut.',
      'The summit night is a steep scree climb to Gilman’s Point on the crater rim, continuing to Uhuru Peak. Climbers descend the same path, so the scenery repeats, but the huts with bunks and solar lighting appeal to anyone who would rather not camp.',
    ],
    days: 6,
    dayRange: '5 to 6 days',
    distanceKm: 72,
    difficulty: 2,
    difficultyLabel: 'Moderate',
    successRate: 65,
    scenery: 3,
    traffic: 4,
    acclimatization: 2,
    accommodation: 'Huts',
    approach: 'South-east',
    startGate: 'maranguGate',
    descent: 'Marangu',
    priceTier: 1,
    bestFor: ['Travellers who prefer a bunk to a tent', 'Rainy-season climbs', 'Budget-conscious climbers'],
    highlights: ['Hut accommodation', 'Maundi Crater', 'The Saddle between Kibo & Mawenzi', 'Gilman’s Point'],
    pros: ['Dormitory huts with bunks', 'Gentle, well-maintained path', 'Often the cheapest option'],
    cons: ['Lower success rate on short itineraries', 'Same path up and down', 'Steep, cold summit night from Kibo Hut'],
    itinerary: [
      { day: 1, title: 'Marangu Gate to Mandara Hut', path: ['maranguGate', 'mandara'], distanceKm: 8, hours: '4 to 5 h', description: 'A pleasant forest walk to the A-frame huts at Mandara, with an optional detour to Maundi Crater.' },
      { day: 2, title: 'Mandara Hut to Horombo Hut', path: ['mandara', 'horombo'], distanceKm: 12, hours: '6 to 7 h', description: 'Through heather and moorland, with Kibo and Mawenzi in view, to the village-like Horombo Hut.' },
      { day: 3, title: 'Acclimatisation day at Horombo', path: ['horombo', 'zebraRocks', 'horombo'], distanceKm: 5, hours: '3 to 4 h', description: 'Hike up to Zebra Rocks at 4,020 m and return to sleep at Horombo. This extra day makes a real difference.' },
      { day: 4, title: 'Horombo Hut to Kibo Hut', path: ['horombo', 'kiboHut'], distanceKm: 10, hours: '6 to 7 h', description: 'Cross the high-altitude desert of the Saddle to Kibo Hut, at the foot of the summit cone.' },
      { day: 5, title: 'Summit day: Uhuru Peak, then Horombo', path: ['kiboHut', 'gilmans', 'stella', 'uhuru', 'kiboHut', 'horombo'], distanceKm: 22, hours: '12 to 15 h', description: 'A midnight start up steep scree to Gilman’s Point, around the rim to Uhuru Peak, then descend to Horombo.' },
      { day: 6, title: 'Horombo Hut to Marangu Gate', path: ['horombo', 'mandara', 'maranguGate'], distanceKm: 20, hours: '5 to 6 h', description: 'A long but easy descent back through the forest to the gate.' },
    ],
  },
  {
    slug: 'rongai',
    name: 'Rongai Route',
    nickname: 'The northern wilderness approach',
    color: '#9b7fb8',
    tagline: 'The only northern approach: drier, quieter and gentle on the legs.',
    summary:
      'Rongai climbs from the north-east near the Kenyan border. It is the driest side of the mountain, gentle in gradient and much quieter than the southern routes, and it descends via Marangu.',
    intro: [
      'Starting at Nalemoru near the Kenyan border, Rongai passes through pine plantations and a narrow band of forest before opening onto wide moorland. Because the northern slopes are in the rain shadow, it is a good choice during the wetter months.',
      'A detour to the spectacular Mawenzi Tarn, beneath Mawenzi’s jagged spires, adds valuable acclimatisation before crossing the Saddle to Kibo Hut for the summit night.',
    ],
    days: 7,
    dayRange: '6 to 7 days',
    distanceKm: 73,
    difficulty: 2,
    difficultyLabel: 'Moderate',
    successRate: 80,
    scenery: 3,
    traffic: 2,
    acclimatization: 3,
    accommodation: 'Tents',
    approach: 'North-east',
    startGate: 'rongaiGate',
    descent: 'Marangu',
    priceTier: 2,
    bestFor: ['Rainy-season climbs', 'Less experienced hikers', 'Those wanting quieter trails'],
    highlights: ['Wilderness north slopes', 'Mawenzi Tarn', 'Crossing the Saddle', 'Traverse to the south-east side'],
    pros: ['Driest route on the mountain', 'Gentle gradients', 'Low traffic'],
    cons: ['Less scenic variety in the early days', 'Longer transfer to the start', 'Steep summit night from Kibo Hut'],
    itinerary: [
      { day: 1, title: 'Rongai Gate to Simba Camp', path: ['rongaiGate', 'simbaCamp'], distanceKm: 7, hours: '3 to 4 h', description: 'Transfer to Nalemoru, then hike through farmland and pine forest to the edge of the moorland.' },
      { day: 2, title: 'Simba Camp to Second Cave', path: ['simbaCamp', 'secondCave'], distanceKm: 6, hours: '3 to 4 h', description: 'Steady climb with wide views of Kibo’s northern icefields.' },
      { day: 3, title: 'Second Cave to Kikelewa Camp', path: ['secondCave', 'kikelewa'], distanceKm: 6, hours: '3 to 4 h', description: 'Cross the moorland towards the jagged peaks of Mawenzi.' },
      { day: 4, title: 'Kikelewa to Mawenzi Tarn', path: ['kikelewa', 'mawenziTarn'], distanceKm: 4, hours: '3 to 4 h', description: 'A short, steep climb to a glacial tarn beneath Mawenzi’s towering spires.' },
      { day: 5, title: 'Mawenzi Tarn to Kibo Hut', path: ['mawenziTarn', 'kiboHut'], distanceKm: 9, hours: '5 to 6 h', description: 'Cross the vast, lunar Saddle to Kibo Hut at the base of the summit cone.' },
      { day: 6, title: 'Summit day: Uhuru Peak, then Horombo', path: ['kiboHut', 'gilmans', 'stella', 'uhuru', 'kiboHut', 'horombo'], distanceKm: 22, hours: '12 to 15 h', description: 'A midnight start to Gilman’s Point and Uhuru Peak, then descend via Kibo Hut to Horombo.' },
      { day: 7, title: 'Horombo Hut to Marangu Gate', path: ['horombo', 'mandara', 'maranguGate'], distanceKm: 20, hours: '5 to 6 h', description: 'Descend the Marangu trail through the forest to the gate.' },
    ],
  },
  {
    slug: 'umbwe',
    name: 'Umbwe Route',
    nickname: 'The steep and direct route',
    color: '#d46a8f',
    tagline: 'The shortest and steepest way up, for experienced trekkers only.',
    summary:
      'Umbwe is the most direct and physically demanding route. It climbs a narrow forest ridge from the south, gaining altitude very quickly before joining the Southern Circuit at Barranco.',
    intro: [
      'Umbwe heads straight up a steep, root-laced ridge with almost no switchbacks. The forest is spectacular and nearly empty, and on day two the ridge emerges with dramatic views of the Western Breach.',
      'Rapid altitude gain makes acclimatisation hard, so it suits only experienced, strong hikers who have been at altitude before. Adding a day at Karanga is strongly advised.',
    ],
    days: 6,
    dayRange: '6 to 7 days',
    distanceKm: 53,
    difficulty: 5,
    difficultyLabel: 'Very difficult',
    successRate: 70,
    scenery: 4,
    traffic: 1,
    acclimatization: 2,
    accommodation: 'Tents',
    approach: 'South',
    startGate: 'umbweGate',
    descent: 'Mweka',
    priceTier: 2,
    bestFor: ['Experienced high-altitude trekkers', 'Climbers who are already acclimatised', 'Solitude seekers'],
    highlights: ['Dramatic ridge-top forest', 'Views of the Western Breach', 'Barranco Wall', 'Very few other groups'],
    pros: ['Very quiet', 'Direct and dramatic', 'Short overall itinerary'],
    cons: ['Steep and strenuous', 'Fast altitude gain', 'Lower success rate'],
    itinerary: [
      { day: 1, title: 'Umbwe Gate to Umbwe Cave Camp', path: ['umbweGate', 'umbweCave'], distanceKm: 11, hours: '5 to 7 h', description: 'A steep, relentless climb up a forested ridge, using tree roots as steps.' },
      { day: 2, title: 'Umbwe Cave to Barranco Camp', path: ['umbweCave', 'barranco'], distanceKm: 6, hours: '4 to 5 h', description: 'Leave the forest along a narrow ridge with stunning views, then drop into the Barranco Valley.' },
      { day: 3, title: 'Barranco to Karanga Camp', path: ['barranco', 'karanga'], distanceKm: 5, hours: '4 to 5 h', description: 'Scramble up the Barranco Wall, then traverse to Karanga.' },
      { day: 4, title: 'Karanga to Barafu Camp', path: ['karanga', 'barafu'], distanceKm: 4, hours: '4 to 5 h', description: 'A short climb to high camp. Rest and prepare.' },
      { day: 5, title: 'Summit day: Uhuru Peak, then Mweka Camp', path: ['barafu', 'stella', 'uhuru', 'millennium', 'mwekaCamp'], distanceKm: 17, hours: '12 to 16 h', description: 'A midnight start to Stella Point and Uhuru Peak, then a long descent.' },
      { day: 6, title: 'Mweka Camp to Mweka Gate', path: ['mwekaCamp', 'mwekaGate'], distanceKm: 10, hours: '3 to 4 h', description: 'Descend through the forest to the gate.' },
    ],
  },
  {
    slug: 'shira',
    name: 'Shira Route',
    nickname: 'Start high on the plateau',
    color: '#8fb36b',
    tagline: 'A drive-in start at 3,600 m on the Shira Plateau, then the Southern Circuit.',
    summary:
      'The Shira Route begins with a 4x4 drive to Shira Gate at about 3,600 m, skipping the rainforest. It then follows the Lemosho path across the plateau and around the Southern Circuit.',
    intro: [
      'Shira is the predecessor of Lemosho. Instead of hiking up through the forest, climbers are driven onto the plateau, so the first night is already above 3,500 m. That saves time but demands more of the body on day one.',
      'It suits climbers who have recently acclimatised, for example on Mount Meru, and who want the beauty of the plateau and the Southern Circuit in fewer days.',
    ],
    days: 7,
    dayRange: '6 to 7 days',
    distanceKm: 56,
    difficulty: 3,
    difficultyLabel: 'Moderate to challenging',
    successRate: 85,
    scenery: 4,
    traffic: 2,
    acclimatization: 3,
    accommodation: 'Tents',
    approach: 'West',
    startGate: 'shiraGate',
    descent: 'Mweka',
    priceTier: 2,
    bestFor: ['Climbers already acclimatised on Mount Meru', 'Those short on time who still want the plateau'],
    highlights: ['4x4 drive onto the plateau', 'Shira Cathedral', 'Lava Tower', 'Barranco Wall'],
    pros: ['Quick access to the plateau', 'Less walking on day one', 'Quiet start'],
    cons: ['Starting at 3,600 m risks early altitude symptoms', 'Skips the rainforest'],
    itinerary: [
      { day: 1, title: 'Shira Gate to Shira 1 Camp', path: ['shiraGate', 'shira1'], distanceKm: 4, hours: '2 to 3 h', description: 'A 4x4 transfer to the plateau and a short first walk. Take it slow at this altitude.' },
      { day: 2, title: 'Shira 1 to Shira 2 Camp', path: ['shira1', 'shiraCathedral', 'shira2'], distanceKm: 10, hours: '5 to 7 h', description: 'Explore Shira Cathedral and cross the plateau.' },
      { day: 3, title: 'Shira 2 to Barranco via Lava Tower', path: ['shira2', 'lavaTower', 'barranco'], distanceKm: 10, hours: '6 to 8 h', description: 'Climb high to Lava Tower and sleep low at Barranco.' },
      { day: 4, title: 'Barranco to Karanga Camp', path: ['barranco', 'karanga'], distanceKm: 5, hours: '4 to 5 h', description: 'The Barranco Wall and the traverse to Karanga.' },
      { day: 5, title: 'Karanga to Barafu Camp', path: ['karanga', 'barafu'], distanceKm: 4, hours: '4 to 5 h', description: 'A short climb to high camp.' },
      { day: 6, title: 'Summit day: Uhuru Peak, then Mweka Camp', path: ['barafu', 'stella', 'uhuru', 'millennium', 'mwekaCamp'], distanceKm: 17, hours: '12 to 16 h', description: 'A midnight start, sunrise at Stella Point, Uhuru Peak, then descend.' },
      { day: 7, title: 'Mweka Camp to Mweka Gate', path: ['mwekaCamp', 'mwekaGate'], distanceKm: 10, hours: '3 to 4 h', description: 'Return through the forest to the gate.' },
    ],
  },
]

export function getRoute(slug: string): Route | undefined {
  return ROUTES.find((r) => r.slug === slug)
}

/** A leg is a segment between two consecutive places, with real-world distance. */
export interface Leg {
  from: string
  to: string
  day: number
  km: number
  startKm: number
}

export function routeLegs(route: Route): Leg[] {
  const legs: Leg[] = []
  let total = 0
  for (const d of route.itinerary) {
    // weight sub-legs by planar distance so distances look proportional
    const pairs: [string, string][] = []
    for (let i = 0; i < d.path.length - 1; i++) pairs.push([d.path[i], d.path[i + 1]])
    const planar = pairs.map(([a, b]) => {
      const pa = place(a)
      const pb = place(b)
      return Math.max(0.3, Math.hypot(pa.x - pb.x, pa.y - pb.y))
    })
    const sum = planar.reduce((s, v) => s + v, 0)
    pairs.forEach(([a, b], i) => {
      const km = (d.distanceKm * planar[i]) / sum
      legs.push({ from: a, to: b, day: d.day, km, startKm: total })
      total += km
    })
  }
  return legs
}

/** Altitude profile points along a route (cumulative km, altitude, place id). */
export function routeProfile(route: Route) {
  const legs = routeLegs(route)
  const pts = [{ km: 0, alt: place(legs[0].from).alt, id: legs[0].from, day: 1 }]
  for (const l of legs) pts.push({ km: l.startKm + l.km, alt: place(l.to).alt, id: l.to, day: l.day })
  return pts
}

/** Sleeping altitude at the end of each day. */
export function sleepAltitudes(route: Route): number[] {
  return route.itinerary.map((d) => place(d.path[d.path.length - 1]).alt)
}

/** Highest point reached each day. */
export function maxAltitudes(route: Route): number[] {
  return route.itinerary.map((d) => Math.max(...d.path.map((id) => place(id).alt)))
}
