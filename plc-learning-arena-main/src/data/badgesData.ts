import { Badge } from '../types';

export const ALL_BADGES: Badge[] = [
  {
    id: 'badge-first-login',
    title: 'First Login',
    description: 'Welcome to the Arena! Initialized your PLC automation profile.',
    icon: '⚡',
    condition: 'Log in to your account for the first time.'
  },
  {
    id: 'badge-first-lesson',
    title: 'First Lesson',
    description: 'Completed your very first interactive training module in the Academy.',
    icon: '📘',
    condition: 'Complete any 1 lesson module.'
  },
  {
    id: 'badge-first-challenge',
    title: 'First Challenge',
    description: 'Constructed your first validated ladder logic and passed all test cases.',
    icon: '🎯',
    condition: 'Solve your first PLC challenge.'
  },
  {
    id: 'badge-plc-explorer',
    title: 'PLC Explorer',
    description: 'Explored 5 distinct learning academy modules and expanded your hardware foundations.',
    icon: '🧭',
    condition: 'Complete 5 learning modules.'
  },
  {
    id: 'badge-timer-master',
    title: 'Timer Master',
    description: 'Mastered TON, TOF, and oscillating pulse timers across industrial scenarios.',
    icon: '⏱️',
    condition: 'Solve 5 challenges in the Timers category.'
  },
  {
    id: 'badge-counter-champion',
    title: 'Counter Champion',
    description: 'Orchestrated batch counting, CTUD bidirectional tracking, and high-speed encoder pulses.',
    icon: '🔢',
    condition: 'Solve 5 challenges in the Counters category.'
  },
  {
    id: 'badge-ladder-logic-expert',
    title: 'Ladder Logic Expert',
    description: 'Engineered complex interlocking, latching seal-in circuits, and state memory.',
    icon: '🛠️',
    condition: 'Solve 10 challenges in the Ladder Logic category.'
  },
  {
    id: 'badge-automation-engineer',
    title: 'Automation Engineer',
    description: 'Reached Level 10 and demonstrated mastery of integrated control systems.',
    icon: '🏭',
    xpRequired: 1500,
    condition: 'Reach Level 10 or earn 1,500 total XP.'
  },
  {
    id: 'badge-7-day-streak',
    title: '7 Day Streak',
    description: 'Maintained a daily learning and practice routine for 7 consecutive days.',
    icon: '🔥',
    condition: 'Maintain a 7-day learning streak.'
  },
  {
    id: 'badge-30-day-streak',
    title: '30 Day Streak',
    description: 'Unstoppable automation dedication! 30 continuous days of PLC training.',
    icon: '🌟',
    condition: 'Maintain a 30-day learning streak.'
  },
  {
    id: 'badge-plc-master',
    title: 'PLC Master',
    description: 'The pinnacle of industrial automation excellence. Level 30 achieved.',
    icon: '👑',
    xpRequired: 10000,
    condition: 'Reach Level 30 or earn 10,000 total XP.'
  },
  // --- SmartPark AI Gamified Arena Badges ---
  {
    id: 'badge-parking-rookie',
    title: 'Parking Rookie',
    description: 'Completed your very first parking slot challenge in the SmartPark Arena.',
    icon: '🚗',
    condition: 'Complete the Beginner Parking Challenge.'
  },
  {
    id: 'badge-reverse-virtuoso',
    title: 'Reverse Virtuoso',
    description: 'Mastered tight-space reverse docking with zero collisions and high precision.',
    icon: '🔙',
    condition: 'Complete Reverse Parking Master without hitting obstacles.'
  },
  {
    id: 'badge-parallel-pro',
    title: 'Parallel Pro',
    description: 'Executed flawless street parallel parking with dynamic city obstacles.',
    icon: '🅿️',
    condition: 'Achieve 90%+ accuracy in Parallel Parking Simulator.'
  },
  {
    id: 'badge-multi-level-pilot',
    title: 'Ramp Master',
    description: 'Navigated spiral ramps across garage decks and located designated bays.',
    icon: '🏢',
    condition: 'Complete the Multi-Level Parking Challenge.'
  },
  {
    id: 'badge-ai-hunter',
    title: 'Smart Slot Scout',
    description: 'Discovered the optimal space faster and matched AI efficiency benchmarks.',
    icon: '🧠',
    condition: 'Score 90%+ efficiency in Smart Slot Hunt.'
  },
  {
    id: 'badge-zero-damage',
    title: 'Zero-Collision Shield',
    description: 'Successfully dodged wandering pedestrians, stray carts, and reversing vehicles.',
    icon: '🛡️',
    condition: 'Pass Collision Avoidance with 0 safety incidents.'
  },
  {
    id: 'badge-lot-navigator',
    title: 'Shortest Path Strategist',
    description: 'Navigated complex one-way grid aisles with minimal steering turns.',
    icon: '🧭',
    condition: 'Complete Parking Lot Navigation under optimal turn limits.'
  },
  {
    id: 'badge-traffic-controller',
    title: 'Flow Commander',
    description: 'Prevented facility gridlocks and maintained smooth vehicle throughput.',
    icon: '🚥',
    condition: 'Earn 1,200+ points in Traffic Flow Manager.'
  },
  {
    id: 'badge-valet-evaluator',
    title: 'Autonomous Systems Analyst',
    description: 'Tested and benchmarked Dubins curves, Hybrid A*, and deep neural self-parking.',
    icon: '🤖',
    condition: 'Evaluate all 3 AI algorithms in Valet Mode Simulation.'
  },
  {
    id: 'badge-emergency-evacuator',
    title: 'Emergency Evacuation Elite',
    description: 'Escaped the simulated hazardous facility rapidly without panic collisions.',
    icon: '🚨',
    condition: 'Exit the facility in under 30 seconds in Emergency Exit.'
  },
  {
    id: 'badge-lot-tycoon',
    title: 'Lot Tycoon',
    description: 'Unlocked all 5 high-tech parking lots across metropolitan areas.',
    icon: '🏙️',
    condition: 'Reach Level 35 to unlock all parking facilities.'
  },
  {
    id: 'badge-grandmaster-driver',
    title: 'SmartPark Grandmaster',
    description: 'The supreme pinnacle of autonomous driving & precision parking! Level 50 achieved.',
    icon: '🏆',
    xpRequired: 25000,
    condition: 'Reach Level 50 or earn 25,000 total XP.'
  },
  // --- PLC Game Center Badges ---
  {
    id: 'badge-traffic-quest-master',
    title: 'Traffic Quest Master',
    description: 'Automated complex 4-way intersections with pedestrian and emergency preemption.',
    icon: '🚦',
    condition: 'Complete all levels in Traffic Quest.'
  },
  {
    id: 'badge-tank-rescue-hero',
    title: 'Hydraulic Guardian',
    description: 'Prevented catastrophic industrial tank overflows with hysteresis level control and dual-pump failover.',
    icon: '💧',
    condition: 'Complete all levels in Water Tank Rescue.'
  },
  {
    id: 'badge-conveyor-commander',
    title: 'Conveyor Commander',
    description: 'Sorted high-speed manufacturing parts with optical barcode sensors and robotic vacuum arms.',
    icon: '📦',
    condition: 'Complete all production scenarios in Conveyor Challenge.'
  },
  {
    id: 'badge-factory-escape-artist',
    title: 'Factory Escape Artist',
    description: 'Cracked logic gates, timer cascades, and counter memory vaults to escape the automated factory.',
    icon: '🗝️',
    condition: 'Unlock all 5 sector rooms in Factory Escape.'
  },
  {
    id: 'badge-plc-boss-conqueror',
    title: 'Boss Battle Conqueror',
    description: 'Diagnosed and fixed sensor ground faults, loose terminals, and ladder race conditions under time pressure.',
    icon: '⚔️',
    condition: 'Defeat all 5 industrial troubleshooting bosses.'
  },
  {
    id: 'badge-coin-tycoon',
    title: 'Automation Tycoon',
    description: 'Accumulated over 1,000 Industrial Coins through flawless simulation performance.',
    icon: '🪙',
    condition: 'Earn 1,000 total coins in the Game Center.'
  },
  {
    id: 'badge-plc-legend',
    title: 'PLC Legend',
    description: 'Attained the ultimate rank of PLC Legend in the Industrial Automation Hall of Fame.',
    icon: '👑',
    condition: 'Reach Level 10+ (PLC Legend).'
  }
];
