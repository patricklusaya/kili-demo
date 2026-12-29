/**
 * Named locations on Kilimanjaro.
 *
 * Coordinates are in a local, approximate kilometre grid centred on Kibo's
 * crater (x = east, y = north). They are tuned for visualisation, not for
 * navigation. Altitudes are the commonly published values in metres.
 */
export type PlaceKind = 'gate' | 'camp' | 'hut' | 'summit' | 'landmark'

export interface Place {
  id: string
  name: string
  x: number
  y: number
  alt: number
  kind: PlaceKind
}

const list: Place[] = [
  // Summit area
  { id: 'uhuru', name: 'Uhuru Peak', x: -0.55, y: -0.85, alt: 5895, kind: 'summit' },
  { id: 'stella', name: 'Stella Point', x: 0.45, y: -0.9, alt: 5756, kind: 'landmark' },
  { id: 'gilmans', name: "Gilman's Point", x: 1.0, y: 0.1, alt: 5685, kind: 'landmark' },

  // Southern circuit
  { id: 'barafu', name: 'Barafu Camp', x: 1.6, y: -3.6, alt: 4673, kind: 'camp' },
  { id: 'karanga', name: 'Karanga Camp', x: -0.4, y: -4.9, alt: 3995, kind: 'camp' },
  { id: 'barranco', name: 'Barranco Camp', x: -3.2, y: -4.4, alt: 3976, kind: 'camp' },
  { id: 'lavaTower', name: 'Lava Tower', x: -3.6, y: -2.3, alt: 4630, kind: 'landmark' },

  // Shira plateau & western approaches
  { id: 'shira2', name: 'Shira 2 Camp', x: -7.4, y: -2.1, alt: 3850, kind: 'camp' },
  { id: 'shira1', name: 'Shira 1 Camp', x: -11.0, y: -1.2, alt: 3610, kind: 'camp' },
  { id: 'shiraGate', name: 'Shira Gate (Morum Barrier)', x: -13.0, y: 2.0, alt: 3600, kind: 'gate' },
  { id: 'mtiMkubwa', name: 'Mti Mkubwa Camp', x: -16.5, y: -2.6, alt: 2820, kind: 'camp' },
  { id: 'londorossi', name: 'Lemosho Glades (Londorossi)', x: -21.0, y: -3.2, alt: 2250, kind: 'gate' },

  // Machame & Umbwe
  { id: 'machameGate', name: 'Machame Gate', x: -10.5, y: -16.5, alt: 1800, kind: 'gate' },
  { id: 'machameCamp', name: 'Machame Camp', x: -8.0, y: -9.5, alt: 2835, kind: 'camp' },
  { id: 'umbweGate', name: 'Umbwe Gate', x: -4.0, y: -17.5, alt: 1640, kind: 'gate' },
  { id: 'umbweCave', name: 'Umbwe Cave Camp', x: -3.6, y: -10.5, alt: 2850, kind: 'camp' },

  // Mweka descent
  { id: 'millennium', name: 'Millennium Camp', x: 2.2, y: -6.8, alt: 3820, kind: 'camp' },
  { id: 'mwekaCamp', name: 'Mweka Camp', x: 2.6, y: -10.0, alt: 3100, kind: 'camp' },
  { id: 'mwekaGate', name: 'Mweka Gate', x: 3.5, y: -17.5, alt: 1640, kind: 'gate' },

  // Marangu
  { id: 'maranguGate', name: 'Marangu Gate', x: 13.0, y: -15.0, alt: 1860, kind: 'gate' },
  { id: 'mandara', name: 'Mandara Hut', x: 10.5, y: -10.5, alt: 2720, kind: 'hut' },
  { id: 'horombo', name: 'Horombo Hut', x: 6.5, y: -6.5, alt: 3720, kind: 'hut' },
  { id: 'zebraRocks', name: 'Zebra Rocks', x: 7.6, y: -5.0, alt: 4020, kind: 'landmark' },
  { id: 'kiboHut', name: 'Kibo Hut', x: 4.2, y: -0.8, alt: 4703, kind: 'hut' },

  // Rongai & north
  { id: 'rongaiGate', name: 'Rongai Gate (Nalemoru)', x: 14.5, y: 13.0, alt: 1950, kind: 'gate' },
  { id: 'simbaCamp', name: 'Simba Camp', x: 11.8, y: 9.6, alt: 2625, kind: 'camp' },
  { id: 'secondCave', name: 'Second Cave', x: 8.6, y: 7.0, alt: 3450, kind: 'camp' },
  { id: 'kikelewa', name: 'Kikelewa Camp', x: 10.6, y: 3.8, alt: 3600, kind: 'camp' },
  { id: 'mawenziTarn', name: 'Mawenzi Tarn Camp', x: 9.2, y: 0.3, alt: 4330, kind: 'camp' },
  { id: 'moir', name: 'Moir Hut', x: -4.8, y: 4.0, alt: 4200, kind: 'camp' },
  { id: 'buffalo', name: 'Buffalo Camp', x: -1.0, y: 6.6, alt: 4020, kind: 'camp' },
  { id: 'thirdCave', name: 'Third Cave', x: 4.6, y: 6.0, alt: 3870, kind: 'camp' },
  { id: 'schoolHut', name: 'School Hut', x: 3.0, y: 2.6, alt: 4750, kind: 'camp' },

  // Peaks (for labels)
  { id: 'mawenzi', name: 'Mawenzi Peak', x: 11.5, y: -1.0, alt: 5149, kind: 'landmark' },
  { id: 'shiraCathedral', name: 'Shira Cathedral', x: -9.6, y: -3.4, alt: 3872, kind: 'landmark' },
]

export const PLACES: Record<string, Place> = Object.fromEntries(list.map((p) => [p.id, p]))

export function place(id: string): Place {
  const p = PLACES[id]
  if (!p) throw new Error(`Unknown place: ${id}`)
  return p
}

/** Ecological zones of Kilimanjaro, by altitude. */
export interface Zone {
  id: string
  name: string
  short: string
  from: number
  to: number
  color: string
  temp: string
  description: string
}

export const ZONES: Zone[] = [
  {
    id: 'cultivation',
    short: 'Farmland',
    name: 'Cultivated foothills',
    from: 800,
    to: 1800,
    color: '#7d8a4e',
    temp: '20 to 30°C',
    description:
      'Coffee and banana farms of the Chagga people surround the park boundary. Warm, humid and green.',
  },
  {
    id: 'rainforest',
    short: 'Rainforest',
    name: 'Montane rainforest',
    from: 1800,
    to: 2800,
    color: '#2f5b3f',
    temp: '12 to 25°C',
    description:
      'Dense, mossy forest with giant ferns, colobus and blue monkeys. Paths can be muddy, and most of the mountain’s rain falls here.',
  },
  {
    id: 'moorland',
    short: 'Moorland',
    name: 'Heath & moorland',
    from: 2800,
    to: 4000,
    color: '#a08a4a',
    temp: '5 to 15°C',
    description:
      'Open heather, giant groundsels and lobelias. Big skies and the first full views of Kibo.',
  },
  {
    id: 'alpine',
    short: 'Alpine desert',
    name: 'Alpine desert',
    from: 4000,
    to: 5000,
    color: '#8c7a6a',
    temp: '-5 to 15°C',
    description:
      'A dry, lunar landscape of lava rock and scree. Strong sun by day, freezing nights.',
  },
  {
    id: 'arctic',
    short: 'Arctic',
    name: 'Arctic summit',
    from: 5000,
    to: 5895,
    color: '#d9dde0',
    temp: '-20 to 0°C',
    description:
      'Glaciers, ice cliffs and roughly half the oxygen available at sea level. Little survives up here.',
  },
]

export function zoneFor(alt: number): Zone {
  return ZONES.find((z) => alt < z.to) ?? ZONES[ZONES.length - 1]
}
