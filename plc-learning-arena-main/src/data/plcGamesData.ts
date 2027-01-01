import { PLCGameMeta, RewardItem } from '../types';

export const PLC_GAMES_METADATA: PLCGameMeta[] = [
  {
    id: 'traffic-quest',
    title: 'Traffic Quest',
    subtitle: 'Intersection Automation & Signal Preemption',
    category: 'Safety & Logic',
    description: 'Engineer and simulate real-time 4-way traffic intersections. Program green-yellow-red ladder sequencing, inductive vehicle sensor loops, pedestrian pushbuttons, and emergency vehicle preemption.',
    difficulty: 'Beginner',
    totalLevels: 4,
    baseXp: 180,
    baseCoins: 60,
    skills: ['Timer Sequencing', 'State Machine Logic', 'Priority Preemption', 'Safety Interlocking'],
    features: [
      'Visual 4-way animated intersection with moving vehicles',
      'Pedestrian crosswalk countdown & pushbutton inputs',
      'Inductive road loop detectors & queuing indicators',
      'Emergency ambulance preemption override sirens'
    ],
    icon: '🚦',
    accentColor: 'from-amber-500 to-rose-600'
  },
  {
    id: 'water-tank-rescue',
    title: 'Water Tank Rescue',
    subtitle: 'Hydrostatic Level & Pump Interlocking',
    category: 'Process Control',
    description: 'Control reservoir water levels, manage intake and transfer pumps, prevent dry-run cavitation, and coordinate dump valves during storm surges to avoid catastrophic industrial overflows.',
    difficulty: 'Intermediate',
    totalLevels: 4,
    baseXp: 220,
    baseCoins: 75,
    skills: ['Analog Scaling', 'Hysteresis Control', 'Fault Detection', 'Cascade Logic'],
    features: [
      'Multi-tank dynamic fluid simulation with realistic wave physics',
      'Analog level transmitters (0–100%) and Low-Low/High-High float alarms',
      'Duty/Standby pump alternating failover logic',
      'Piping network with valve actuators and flow rate meters'
    ],
    icon: '💧',
    accentColor: 'from-cyan-500 to-blue-600'
  },
  {
    id: 'conveyor-challenge',
    title: 'Conveyor Challenge',
    subtitle: 'High-Speed Sorting & Robotic Packaging',
    category: 'Factory Automation',
    description: 'Automate high-speed manufacturing conveyor lines. Track items with optical sensors and weight scales, actuate pneumatic diverter gates, and synchronize robotic vacuum pick-and-place arms.',
    difficulty: 'Intermediate',
    totalLevels: 4,
    baseXp: 250,
    baseCoins: 85,
    skills: ['Optical Sensing', 'Pneumatic Actuators', 'Shift Registers', 'High-Speed QC'],
    features: [
      'Animated multi-lane conveyor belts with variable speed drive',
      'Barcode optical reader, metal inductive sensor, and load cell',
      'Dual pneumatic diverter gates routing to designated bins',
      'Robotic vacuum pick-and-place packaging arm and jam ejector'
    ],
    icon: '📦',
    accentColor: 'from-emerald-500 to-teal-600'
  },
  {
    id: 'factory-escape',
    title: 'Factory Escape',
    subtitle: 'PLC Logic Puzzle Adventure',
    category: 'Sequencing',
    description: 'Trapped inside a lockdown smart manufacturing facility! Crack Boolean logic gate vaults, solve cascading timer latches, decypher counter security keypads, and align memory words to escape.',
    difficulty: 'Advanced',
    totalLevels: 5,
    baseXp: 300,
    baseCoins: 100,
    skills: ['Boolean Logic Gates', 'Timer Cascades', 'Counter Accumulators', 'Memory Bit Registers'],
    features: [
      '5 immersive industrial facility sectors to unlock',
      'Interactive PLC diagnostic wiring board and jumper clips',
      'Audio countdown clock and facility emergency warnings',
      'Step-by-step ladder puzzle logic validation'
    ],
    icon: '🗝️',
    accentColor: 'from-purple-500 to-indigo-600'
  },
  {
    id: 'plc-boss-battles',
    title: 'PLC Boss Battles',
    subtitle: 'Industrial Troubleshooting Simulator',
    category: 'Troubleshooting',
    description: 'High-stakes troubleshooting under intense countdown pressure! Diagnose chattering sensors, motor thermal trips, stuck scan loop race conditions, inverted NPN/PNP polarity, and reactor meltdowns.',
    difficulty: 'Expert',
    totalLevels: 5,
    baseXp: 400,
    baseCoins: 150,
    skills: ['Hardware Diagnostics', 'Digital Multimeter', 'Ladder Bug Fixing', 'Polarity Verification'],
    features: [
      'Interactive Digital Multimeter with probes (Volts, Ohms, Continuity)',
      'PLC I/O LED terminal strip with force-bit overrides',
      'Live oscilloscope waveform viewer for sensor noise and chatter',
      'Real-time industrial plant alarm horn and pressure relief valves'
    ],
    icon: '⚔️',
    accentColor: 'from-rose-500 to-red-700'
  }
];

export const REWARD_STORE_ITEMS: RewardItem[] = [
  {
    id: 'reward-neon-skin',
    name: 'Cyber Neon PLC Rack',
    category: 'skin',
    cost: 150,
    icon: '✨',
    description: 'High-contrast glowing cyan & violet enclosure for the Virtual PLC Lab and ladder editor.'
  },
  {
    id: 'reward-gold-multimeter',
    name: 'Precision Gold Multimeter',
    category: 'tool',
    cost: 250,
    icon: '⚡',
    description: 'Industrial Fluke-grade true-RMS multimeter with gold-plated low-impedance testing probes.'
  },
  {
    id: 'reward-overclock',
    name: 'Fast-Scan Overclock License',
    category: 'tool',
    cost: 350,
    icon: '🚀',
    description: 'Turboboost scan cycle execution from 5.0ms down to 0.5ms ultra-low latency in simulation.'
  },
  {
    id: 'reward-synth-audio',
    name: 'SCADA Audio Annunciator Pack',
    category: 'skin',
    cost: 200,
    icon: '🔊',
    description: 'Crisp synthesized industrial voice alerts and realistic contactor snap sound effects.'
  },
  {
    id: 'reward-scada-badge',
    name: 'Golden SCADA Champion Badge',
    category: 'badge',
    cost: 400,
    icon: '🛡️',
    description: 'Exclusive commemorative badge displayed on your profile card and global leaderboards.'
  },
  {
    id: 'reward-master-hardhat',
    name: 'Chief Automation Hardhat',
    category: 'cert',
    cost: 500,
    icon: '👷',
    description: 'Official gold-leaf Master Integrator avatar frame and verified platform endorsement.'
  }
];

export interface DailyGameMission {
  id: string;
  gameId: string;
  title: string;
  requirement: string;
  rewardXp: number;
  rewardCoins: number;
  completed: boolean;
}

export const DAILY_GAME_MISSIONS: DailyGameMission[] = [
  {
    id: 'mission-01',
    gameId: 'traffic-quest',
    title: 'Zero Incident Rush Hour',
    requirement: 'Score 800+ in Traffic Quest without causing a single intersection gridlock.',
    rewardXp: 150,
    rewardCoins: 50,
    completed: false
  },
  {
    id: 'mission-02',
    gameId: 'water-tank-rescue',
    title: 'Surge Shield Champion',
    requirement: 'Maintain Tank 1 level between 30% and 75% through a 45-second storm surge.',
    rewardXp: 180,
    rewardCoins: 60,
    completed: false
  },
  {
    id: 'mission-03',
    gameId: 'plc-boss-battles',
    title: 'Rapid Multimeter Triage',
    requirement: 'Defeat Boss 1 (The Ghost Pulse) in under 40 seconds using multimeter continuity testing.',
    rewardXp: 250,
    rewardCoins: 80,
    completed: false
  }
];
