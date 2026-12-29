/**
 * SAMPLE operator listings used to demonstrate the directory.
 * Replace with real, verified and licensed operators before launch.
 * Do not publish ratings or reviews that are not genuine.
 */
export interface Operator {
  id: string
  name: string
  base: 'Moshi' | 'Arusha'
  tier: 'Budget' | 'Mid-range' | 'Premium'
  priceFrom: number
  routes: string[]
  privateClimbs: boolean
  groupDepartures: boolean
  kpapPartner: boolean
  guideRatio: string
  oxygen: boolean
  oximeter: boolean
  toiletTent: boolean
  description: string
  sample: true
}

export const OPERATORS: Operator[] = [
  {
    id: 'sample-a',
    name: 'Sample Operator A',
    base: 'Moshi',
    tier: 'Premium',
    priceFrom: 4800,
    routes: ['lemosho', 'northern-circuit', 'machame'],
    privateClimbs: true,
    groupDepartures: false,
    kpapPartner: true,
    guideRatio: '1 guide : 2 climbers',
    oxygen: true,
    oximeter: true,
    toiletTent: true,
    description: 'Placeholder for a premium, private-climb specialist focusing on long, high-success itineraries.',
    sample: true,
  },
  {
    id: 'sample-b',
    name: 'Sample Operator B',
    base: 'Arusha',
    tier: 'Mid-range',
    priceFrom: 3100,
    routes: ['machame', 'lemosho', 'rongai', 'marangu'],
    privateClimbs: true,
    groupDepartures: true,
    kpapPartner: true,
    guideRatio: '1 guide : 3 climbers',
    oxygen: true,
    oximeter: true,
    toiletTent: true,
    description: 'Placeholder for a mid-range operator offering fixed-date group departures and private climbs.',
    sample: true,
  },
  {
    id: 'sample-c',
    name: 'Sample Operator C',
    base: 'Moshi',
    tier: 'Budget',
    priceFrom: 2200,
    routes: ['marangu', 'machame', 'umbwe'],
    privateClimbs: false,
    groupDepartures: true,
    kpapPartner: false,
    guideRatio: '1 guide : 4 climbers',
    oxygen: true,
    oximeter: true,
    toiletTent: false,
    description: 'Placeholder for a value-focused operator. Check porter welfare and safety equipment carefully at this price.',
    sample: true,
  },
  {
    id: 'sample-d',
    name: 'Sample Operator D',
    base: 'Arusha',
    tier: 'Mid-range',
    priceFrom: 3400,
    routes: ['rongai', 'northern-circuit', 'shira'],
    privateClimbs: true,
    groupDepartures: true,
    kpapPartner: true,
    guideRatio: '1 guide : 2 climbers',
    oxygen: true,
    oximeter: true,
    toiletTent: true,
    description: 'Placeholder for an operator specialising in quieter northern routes and Mount Meru acclimatisation treks.',
    sample: true,
  },
  {
    id: 'sample-e',
    name: 'Sample Operator E',
    base: 'Moshi',
    tier: 'Premium',
    priceFrom: 5600,
    routes: ['lemosho', 'northern-circuit'],
    privateClimbs: true,
    groupDepartures: false,
    kpapPartner: true,
    guideRatio: '1 guide : 1 climber',
    oxygen: true,
    oximeter: true,
    toiletTent: true,
    description: 'Placeholder for a luxury operator with high guide ratios and extended itineraries.',
    sample: true,
  },
  {
    id: 'sample-f',
    name: 'Sample Operator F',
    base: 'Moshi',
    tier: 'Budget',
    priceFrom: 2450,
    routes: ['marangu', 'rongai', 'machame'],
    privateClimbs: true,
    groupDepartures: true,
    kpapPartner: true,
    guideRatio: '1 guide : 3 climbers',
    oxygen: true,
    oximeter: true,
    toiletTent: false,
    description: 'Placeholder for a locally owned operator offering hut-based Marangu climbs and joining groups.',
    sample: true,
  },
]
