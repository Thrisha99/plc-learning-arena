export type UserRole = 'student' | 'faculty' | 'admin';

export interface GameRecord {
  id: string;
  gameId: string;
  gameTitle: string;
  score: number;
  accuracy: number;
  timeSeconds: number;
  xpEarned: number;
  collisions: number;
  stars: number; // 1 to 3
  playedAt: string;
  details?: string;
}

export interface ParkingPerformanceMetrics {
  totalGamesPlayed: number;
  averageAccuracy: number;
  totalCollisions: number;
  totalStars: number;
  bestScorePerGame: Record<string, number>;
  highScores: Record<string, number>;
  unlockedLots: string[];
  favoriteGame?: string;
  riskRating?: number;
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  college: string;
  branch: string;
  year: string;
  xp: number;
  level: number;
  streak: number;
  coins: number;
  lastActiveDate: string;
  completedLessons: string[]; // lesson ids
  completedChallenges: string[]; // challenge ids
  unlockedBadges: string[]; // badge ids
  earnedCertificates: string[]; // certificate ids
  createdAt: string;
  isEmailVerified?: boolean;
  gameHistory?: GameRecord[];
  unlockedParkingLots?: string[];
  parkingHighScores?: Record<string, number>;
  purchasedRewards?: string[];
  gameCenterHistory?: PLCGameRecord[];
  skillsBreakdown?: Record<string, number>;
}

export type PLCGameId =
  | 'traffic-quest'
  | 'water-tank-rescue'
  | 'conveyor-challenge'
  | 'factory-escape'
  | 'plc-boss-battles';

export interface PLCGameRecord {
  id: string;
  gameId: PLCGameId;
  gameTitle: string;
  levelNumber: number;
  score: number;
  maxScore: number;
  timeSeconds: number;
  stars: number;
  xpEarned: number;
  coinsEarned: number;
  playedAt: string;
  details?: string;
}

export interface RewardItem {
  id: string;
  name: string;
  category: 'skin' | 'tool' | 'badge' | 'cert';
  cost: number;
  icon: string;
  description: string;
  unlocked?: boolean;
}

export interface PLCGameMeta {
  id: PLCGameId;
  title: string;
  subtitle: string;
  category: 'Process Control' | 'Factory Automation' | 'Safety & Logic' | 'Troubleshooting' | 'Sequencing';
  description: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  totalLevels: number;
  baseXp: number;
  baseCoins: number;
  skills: string[];
  features: string[];
  icon: string;
  accentColor: string;
}

export type ParkingGameId =
  | 'beginner-parking'
  | 'reverse-parking'
  | 'parallel-parking'
  | 'multi-level'
  | 'smart-slot-hunt'
  | 'collision-avoidance'
  | 'parking-lot-navigation'
  | 'traffic-flow-manager'
  | 'valet-mode-simulation'
  | 'emergency-exit';

export interface ParkingGameMeta {
  id: ParkingGameId;
  title: string;
  category: 'Fundamentals' | 'Precision' | 'Advanced Dynamics' | 'Autonomous & AI' | 'Emergency';
  description: string;
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Expert';
  minLevel: number;
  maxScore: number;
  baseXp: number;
  features: string[];
  skillsTrained: string[];
  thumbnailIcon: string;
}

export interface ParkingLot {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  minLevel: number;
  totalSlots: number;
  evChargers: number;
  features: string[];
  theme: string;
  accentColor: string;
}

export interface DailyParkingChallenge {
  id: string;
  title: string;
  description: string;
  targetGameId: ParkingGameId;
  targetScore: number;
  rewardXp: number;
  completed: boolean;
  expiresInHours: number;
}

export interface WeeklyParkingQuest {
  id: string;
  title: string;
  description: string;
  targetCount: number;
  currentCount: number;
  rewardXp: number;
  completed: boolean;
}

export type ChallengeDifficulty = 'easy' | 'medium' | 'hard' | 'expert';

export type ChallengeCategory = 
  | 'PLC Basics'
  | 'Ladder Logic'
  | 'Timers'
  | 'Counters'
  | 'Sensors'
  | 'Motors'
  | 'Conveyors'
  | 'Industrial Automation';

export interface TestCase {
  id: string;
  name: string;
  inputs: Record<string, boolean | number>;
  expectedOutputs: Record<string, boolean | number>;
  description: string;
}

export interface Challenge {
  id: string;
  title: string;
  category: ChallengeCategory;
  difficulty: ChallengeDifficulty;
  xpReward: number;
  description: string;
  requirements: string[];
  inputs: { name: string; tag: string; type: 'digital' | 'analog'; description: string }[];
  outputs: { name: string; tag: string; type: 'digital' | 'analog'; description: string }[];
  starterLogic?: Rung[];
  testCases: TestCase[];
  hints: string[];
}

export type LadderComponentType = 
  | 'NO_CONTACT'    // Normally Open --[ ]--
  | 'NC_CONTACT'    // Normally Closed --[/]--
  | 'COIL'          // Output Energize --( )--
  | 'LATCH_COIL'    // Output Latch --(L)--
  | 'UNLATCH_COIL'  // Output Unlatch --(U)--
  | 'TON_TIMER'     // Timer On-Delay [TON]
  | 'TOF_TIMER'     // Timer Off-Delay [TOF]
  | 'CTU_COUNTER'   // Count Up [CTU]
  | 'CTD_COUNTER'   // Count Down [CTD]
  | 'RESET';        // Reset [RES]

export interface LadderInstruction {
  id: string;
  type: LadderComponentType;
  tag: string; // e.g. "I:0/0", "O:0/0", "T4:0", "C5:0", "B3:0"
  label: string; // e.g. "START_PB", "MOTOR_RUN", "TIMER_1"
  preset?: number; // For timers/counters
  accumulated?: number;
  timeBase?: number; // e.g. 1.0 or 0.1s
}

export interface LadderBranch {
  id: string;
  instructions: LadderInstruction[];
}

export interface Rung {
  id: string;
  comment?: string;
  mainBranch: LadderInstruction[];
  parallelBranches?: LadderInstruction[][]; // Parallel OR branches
}

export interface SimulationHardwareState {
  inputs: {
    startButton: boolean;
    stopButton: boolean;
    pushButton: boolean;
    sensor: boolean;
    limitSwitch: boolean;
    emergencyStop: boolean;
  };
  outputs: {
    lamp: boolean;
    motor: boolean;
    alarm: boolean;
    conveyor: boolean;
  };
  memoryBits: Record<string, boolean>;
  timers: Record<string, { en: boolean; dn: boolean; tt: boolean; acc: number; pre: number }>;
  counters: Record<string, { cu: boolean; cd: boolean; dn: boolean; acc: number; pre: number }>;
  scanCount: number;
  scanTimeMs: number;
  isRunning: boolean;
  logs: { time: string; text: string; type: 'info' | 'warn' | 'success' | 'error' }[];
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;
  xpRequired?: number;
  condition: string;
}

export interface Certificate {
  id: string;
  title: string;
  description: string;
  levelRequired: number;
  verificationCode: string;
  issuedDate?: string;
  signature: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LessonModule {
  id: string;
  moduleNumber: number;
  title: string;
  category: string;
  estimatedMinutes: number;
  xpReward: number;
  summary: string;
  content: {
    theory: string;
    diagramType?: 'svg_scan_cycle' | 'svg_relay_vs_plc' | 'svg_sink_source' | 'svg_timer_timing' | 'svg_counter' | 'svg_dol_starter' | 'svg_conveyor';
    interactiveDemoId?: string;
    keyPoints: string[];
  };
  quiz: QuizQuestion[];
}

export interface CaseStudy {
  id: string;
  title: string;
  facility: string;
  summary: string;
  objective: string;
  schematicType: 'water_tank' | 'traffic_light' | 'elevator' | 'bottle_filling' | 'packaging' | 'conveyor_sorting';
  ioList: { type: 'Input' | 'Output'; address: string; symbol: string; description: string }[];
  steps: string[];
  recommendedSolution: string;
}

export interface InterviewQuestion {
  id: string;
  category: 'Hardware & Wiring' | 'Ladder Logic' | 'SCADA & Protocols' | 'Troubleshooting & Safety';
  question: string;
  options: string[];
  correctIndex: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  explanation: string;
  scenario?: string;
}
