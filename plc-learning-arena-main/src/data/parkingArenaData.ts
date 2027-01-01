import { ParkingGameMeta, ParkingLot, DailyParkingChallenge, WeeklyParkingQuest } from '../types';

export const PARKING_GAMES_METADATA: ParkingGameMeta[] = [
  {
    id: 'beginner-parking',
    title: 'Beginner Parking Challenge',
    category: 'Fundamentals',
    description: 'Guide your vehicle into designated marked bays with precision steering, throttle control, and alignment tracking.',
    difficulty: 'Easy',
    minLevel: 1,
    maxScore: 1000,
    baseXp: 120,
    features: [
      'Visual green parking alignment box',
      'Real-time accuracy & angle error telemetry',
      'Time bonus countdown',
      'Instant star rating computation'
    ],
    skillsTrained: ['Steering Control', 'Spatial Awareness', 'Throttle Modulation'],
    thumbnailIcon: '🚗'
  },
  {
    id: 'reverse-parking',
    title: 'Reverse Parking Master',
    category: 'Precision',
    description: 'Back into tight spaces between parked SUVs without scraping fenders. Includes active rear ultrasonic sensor beepers.',
    difficulty: 'Medium',
    minLevel: 2,
    maxScore: 1500,
    baseXp: 160,
    features: [
      'Backup camera overlay with distance guidelines',
      'Collision damage meter & hit spark alerts',
      '3 Progressive difficulty stages (Novice, Pro, Master)',
      'Blind spot proximity telemetry'
    ],
    skillsTrained: ['Reverse Maneuvering', 'Mirror Alignment', 'Damage Prevention'],
    thumbnailIcon: '🔙'
  },
  {
    id: 'parallel-parking',
    title: 'Parallel Parking Simulator',
    category: 'Precision',
    description: 'City street parallel parking between parked cars with live dynamic obstacles like cyclists and opening doors.',
    difficulty: 'Hard',
    minLevel: 3,
    maxScore: 1800,
    baseXp: 200,
    features: [
      'Curbside parallel trajectory guide',
      'Dynamic city hazards (bicycles, pedestrians, opening doors)',
      'Curb distance and wheel angle scoring',
      'Maneuver efficiency penalty tracker'
    ],
    skillsTrained: ['Curb Proximity', 'Reverse Angle Lock', 'Dynamic Hazard Reflexes'],
    thumbnailIcon: '🅿️'
  },
  {
    id: 'multi-level',
    title: 'Multi-Level Parking Challenge',
    category: 'Advanced Dynamics',
    description: 'Ascend circular ramps between garage floors, track GPS navigation arrows, and dock in your assigned VIP spot.',
    difficulty: 'Medium',
    minLevel: 4,
    maxScore: 2000,
    baseXp: 220,
    features: [
      '3-Tier multi-floor garage layout (Ground, Deck 2, Rooftop)',
      'Assigned slot locator with dynamic floor arrows',
      'Ramp speed compliance and incline physics',
      'Optimal floor transition scoring'
    ],
    skillsTrained: ['Ramp Ascending/Descending', 'Multi-Floor Navigation', 'Speed Limit Compliance'],
    thumbnailIcon: '🏢'
  },
  {
    id: 'smart-slot-hunt',
    title: 'Smart Slot Hunt',
    category: 'Autonomous & AI',
    description: 'Scout a 100-space commercial lot. Choose between your gut instinct and AI computer vision recommendations.',
    difficulty: 'Medium',
    minLevel: 5,
    maxScore: 2200,
    baseXp: 250,
    features: [
      'SmartPark AI slot recommendation algorithm',
      'Walking distance to destination calculation',
      'EV charging & shaded spot preference weighting',
      'Side-by-side efficiency comparison report'
    ],
    skillsTrained: ['Efficiency Optimization', 'AI Recommendation Trust', 'Walking Distance Minimization'],
    thumbnailIcon: '🧠'
  },
  {
    id: 'collision-avoidance',
    title: 'Collision Avoidance Challenge',
    category: 'Precision',
    description: 'Traverse an ultra-busy parking aisle filled with wandering shoppers, runaway carts, and cars backing out blindly.',
    difficulty: 'Hard',
    minLevel: 6,
    maxScore: 2400,
    baseXp: 280,
    features: [
      'Dynamic pedestrian AI with unpredictable movement',
      'Runaway shopping carts & sudden reversing vehicles',
      'Active Safety Index & near-miss telemetry',
      'Emergency ABS brake response time measurement'
    ],
    skillsTrained: ['Emergency Braking', 'Hazard Perception', 'Defensive Driving'],
    thumbnailIcon: '🛡️'
  },
  {
    id: 'parking-lot-navigation',
    title: 'Parking Lot Navigation Game',
    category: 'Fundamentals',
    description: 'Maze-like lot navigation with one-way directional lane markers, stop lines, and speed bumps. Reach your bay with fewest turns.',
    difficulty: 'Medium',
    minLevel: 7,
    maxScore: 2000,
    baseXp: 240,
    features: [
      'One-way compliance enforcement',
      'Turn counter and shortest path benchmark',
      'Speed bump suspension dynamics',
      'A* optimal path difference tracking'
    ],
    skillsTrained: ['Route Planning', 'Turn Minimization', 'Signage Compliance'],
    thumbnailIcon: '🧭'
  },
  {
    id: 'traffic-flow-manager',
    title: 'Traffic Flow Manager',
    category: 'Advanced Dynamics',
    description: 'Operate boom barriers, overhead lane message boards, and diversion signals to eliminate parking gridlocks.',
    difficulty: 'Hard',
    minLevel: 8,
    maxScore: 3000,
    baseXp: 300,
    features: [
      'Real-time vehicle queue management',
      'Dynamic variable message signage (VMS) controls',
      'Congestion heatmaps & dwell time reduction bonus',
      'Continuous combo multipliers for smooth throughput'
    ],
    skillsTrained: ['System Orchestration', 'Congestion Mitigation', 'Bottleneck Identification'],
    thumbnailIcon: '🚥'
  },
  {
    id: 'valet-mode-simulation',
    title: 'Valet Mode Simulation',
    category: 'Autonomous & AI',
    description: 'Autonomous parking testbed! Select and benchmark Pure Pursuit, Hybrid A*, and Deep Q-Learning self-parking agents.',
    difficulty: 'Expert',
    minLevel: 10,
    maxScore: 2500,
    baseXp: 320,
    features: [
      '3 Selectable autonomous self-parking algorithms',
      'Custom obstacle density and sensor noise controls',
      'Trajectory smoothness & curvature analytics',
      'Comparative algorithm benchmark scorecard'
    ],
    skillsTrained: ['Autonomous Path Planning', 'Sensor Noise Analysis', 'Algorithm Evaluation'],
    thumbnailIcon: '🤖'
  },
  {
    id: 'emergency-exit',
    title: 'Emergency Exit Challenge',
    category: 'Emergency',
    description: 'Fire alarm initiated! Smoke canisters released and primary exits blocked. Follow emergency exit beacons to evacuate safely.',
    difficulty: 'Expert',
    minLevel: 12,
    maxScore: 3000,
    baseXp: 350,
    features: [
      'Dynamic smoke haze and strobe emergency lighting',
      'Dynamic blocked exit hazards and debris',
      'Evacuation timer with panic-free driving score',
      'Fastest egress route discovery'
    ],
    skillsTrained: ['Crisis Navigation', 'Stress Resistance', 'Egress Optimization'],
    thumbnailIcon: '🚨'
  }
];

export const UNLOCKABLE_PARKING_LOTS: ParkingLot[] = [
  {
    id: 'lot-downtown-surface',
    name: 'Downtown Surface Plaza',
    subtitle: 'Standard Metropark Grid',
    description: 'An open-air multi-row facility featuring angled bays, standard two-way access aisles, and marked pedestrian crosswalks.',
    minLevel: 1,
    totalSlots: 48,
    evChargers: 4,
    features: ['High-contrast striping', 'Wide turning radii', 'Daylight visibility'],
    theme: 'urban-day',
    accentColor: 'text-cyan-400'
  },
  {
    id: 'lot-neotokyo-underground',
    name: 'Neo-Tokyo Underground Bay',
    subtitle: 'Subterranean Sensor Grid',
    description: 'State-of-the-art basement parking with overhead laser bay sensors, reflective neon markers, and tight turning clearances.',
    minLevel: 5,
    totalSlots: 72,
    evChargers: 12,
    features: ['Laser bay guidance', 'Concrete support pillars', 'Directional LED ground arrows'],
    theme: 'cyber-dark',
    accentColor: 'text-teal-400'
  },
  {
    id: 'lot-cyberpunk-skyway',
    name: 'Cyberpunk Skyway Multi-Level',
    subtitle: 'Elevated Spiral Garage',
    description: 'A 4-tier vertical structure with double-helix helical ramps, rooftop helipad proximity, and gusty wind physics.',
    minLevel: 12,
    totalSlots: 120,
    evChargers: 20,
    features: ['Dual helical ramps', 'Rooftop exposure', 'Automated barrier toll gates'],
    theme: 'skyway-amber',
    accentColor: 'text-amber-400'
  },
  {
    id: 'lot-airport-terminal',
    name: 'Airport Terminal Mega-Hub',
    subtitle: 'High-Density Smart Terminal',
    description: 'Massive long-term and valet parking facility with automated luggage cart transit paths and high vehicle turnover rates.',
    minLevel: 22,
    totalSlots: 240,
    evChargers: 36,
    features: ['Valet intake staging', 'Luggage transfer zones', 'Express exit expressways'],
    theme: 'airport-blue',
    accentColor: 'text-indigo-400'
  },
  {
    id: 'lot-ai-ev-supercharging',
    name: 'Autonomous AI Supercharging Arena',
    subtitle: 'Next-Gen Robotic Charging Hub',
    description: 'The pinnacle of smart mobility: automated robotic charging snakes, ultra-narrow inductive bays, and 100% autonomous lanes.',
    minLevel: 35,
    totalSlots: 320,
    evChargers: 160,
    features: ['Robotic plug-in arms', 'Inductive pad docking', 'Zero-human autonomous zone'],
    theme: 'hyper-violet',
    accentColor: 'text-fuchsia-400'
  }
];

export const DAILY_PARKING_CHALLENGES: DailyParkingChallenge[] = [
  {
    id: 'daily-01',
    title: 'Precision Docking Sprint',
    description: 'Complete Beginner Parking Challenge with at least 92% alignment accuracy.',
    targetGameId: 'beginner-parking',
    targetScore: 800,
    rewardXp: 180,
    completed: false,
    expiresInHours: 14
  },
  {
    id: 'daily-02',
    title: 'Reverse Zero-Scratch',
    description: 'Pass Reverse Parking Master with zero collisions on any difficulty level.',
    targetGameId: 'reverse-parking',
    targetScore: 1000,
    rewardXp: 220,
    completed: false,
    expiresInHours: 14
  },
  {
    id: 'daily-03',
    title: 'Smart Efficiency Benchmark',
    description: 'Achieve an efficiency score exceeding 90% in Smart Slot Hunt.',
    targetGameId: 'smart-slot-hunt',
    targetScore: 1200,
    rewardXp: 250,
    completed: false,
    expiresInHours: 14
  }
];

export const WEEKLY_PARKING_QUESTS: WeeklyParkingQuest[] = [
  {
    id: 'weekly-01',
    title: 'Grand Fleet Pilot',
    description: 'Complete 8 distinct parking simulations across any mode.',
    targetCount: 8,
    currentCount: 0,
    rewardXp: 600,
    completed: false
  },
  {
    id: 'weekly-02',
    title: 'Master of the Wheel',
    description: 'Collect 15 Stars total across the parking challenge games.',
    targetCount: 15,
    currentCount: 0,
    rewardXp: 800,
    completed: false
  },
  {
    id: 'weekly-03',
    title: 'Zero Incident Streak',
    description: 'Complete 5 challenges in a row without a single vehicle collision.',
    targetCount: 5,
    currentCount: 0,
    rewardXp: 750,
    completed: false
  }
];

export interface VehicleSkin {
  id: string;
  name: string;
  category: string;
  color: string;
  accent: string;
  topSpeed: number;
  steeringRate: number;
  brakePower: number;
  minLevel: number;
  description: string;
}

export const VEHICLE_SKINS: VehicleSkin[] = [
  {
    id: 'veh-cyber-sedan',
    name: 'Cyber Sedan S-1',
    category: 'Balanced Electric',
    color: '#06b6d4',
    accent: '#22d3ee',
    topSpeed: 2.8,
    steeringRate: 0.045,
    brakePower: 0.94,
    minLevel: 1,
    description: 'Standard smart-city sedan equipped with regenerative brakes and power steering.'
  },
  {
    id: 'veh-precision-compact',
    name: 'Pulse Hatchback GT',
    category: 'Agile Compact',
    color: '#10b981',
    accent: '#34d399',
    topSpeed: 2.6,
    steeringRate: 0.055,
    brakePower: 0.95,
    minLevel: 4,
    description: 'Ultra-short wheelbase vehicle designed specifically for razor-thin parallel and reverse parking.'
  },
  {
    id: 'veh-hyper-coupe',
    name: 'Vortex EV Hypercar',
    category: 'High Performance',
    color: '#f59e0b',
    accent: '#fbbf24',
    topSpeed: 3.5,
    steeringRate: 0.048,
    brakePower: 0.92,
    minLevel: 15,
    description: 'Dual-motor prototype with lightning acceleration and active aero flap braking.'
  },
  {
    id: 'veh-autonomous-pod',
    name: 'Apex Autonomous Pod',
    category: 'Autonomous Fleet',
    color: '#8b5cf6',
    accent: '#a78bfa',
    topSpeed: 2.4,
    steeringRate: 0.065,
    brakePower: 0.98,
    minLevel: 25,
    description: 'Four-wheel independent steering pod capable of zero-radius crab-walk parking maneuvers.'
  },
  {
    id: 'veh-grandmaster-stealth',
    name: 'Phantom Grandmaster Edition',
    category: 'Grandmaster Special',
    color: '#e11d48',
    accent: '#f43f5e',
    topSpeed: 3.8,
    steeringRate: 0.06,
    brakePower: 0.97,
    minLevel: 50,
    description: 'Exclusive vehicle skin reserved for Level 50 drivers who have achieved Grandmaster status.'
  }
];

// Compatibility exports
export const PARKING_GAMES = PARKING_GAMES_METADATA.map(g => ({
  ...g,
  unlockLevel: g.minLevel,
  xpReward: g.baseXp,
  icon: g.thumbnailIcon
}));

export const UNLOCKABLE_LOTS = UNLOCKABLE_PARKING_LOTS.map(l => ({
  ...l,
  requiredLevel: l.minLevel,
  capacity: l.totalSlots,
  perks: l.features
}));

export const DAILY_CHALLENGES = DAILY_PARKING_CHALLENGES.map(d => ({
  ...d,
  xpReward: d.rewardXp,
  targetGoal: 1
}));

export const WEEKLY_CHALLENGES = WEEKLY_PARKING_QUESTS.map(w => ({
  ...w,
  xpReward: w.rewardXp,
  targetGoal: w.targetCount,
  badgeReward: 'Parking Master'
}));

