import { CaseStudy } from '../types';

export const INDUSTRIAL_CASE_STUDIES: CaseStudy[] = [
  {
    id: 'case-water-tank',
    title: 'Automated Municipal Water Tank & Pump Control',
    facility: 'Metropolitan Water Treatment Facility #4',
    summary: 'Manage water reservoir elevation using low, medium, and high-level sensors, dual alternating pumps, and overflow protection.',
    objective: 'Prevent pump dry-run cavitation when water is low, automatically alternate between Pump 1 and Pump 2 to balance impeller wear, and trigger audible overflow alarms.',
    schematicType: 'water_tank',
    ioList: [
      { type: 'Input', address: 'I:0/0', symbol: 'LS_LOW', description: 'Low Level Float Switch (NO, Closed when water above low mark)' },
      { type: 'Input', address: 'I:0/1', symbol: 'LS_MED', description: 'Medium Level Float Switch (Starts Lead Pump)' },
      { type: 'Input', address: 'I:0/2', symbol: 'LS_HIGH', description: 'High Level Float Switch (Starts Lag Pump)' },
      { type: 'Input', address: 'I:0/3', symbol: 'LS_OVER', description: 'Overflow Switch (Emergency Inflow Cutoff)' },
      { type: 'Output', address: 'O:0/0', symbol: 'PUMP_1', description: 'Centrifugal Pump 1 VFD Contactor' },
      { type: 'Output', address: 'O:0/1', symbol: 'PUMP_2', description: 'Centrifugal Pump 2 VFD Contactor' },
      { type: 'Output', address: 'O:0/2', symbol: 'VALVE_IN', description: 'Raw Water Inflow Motorized Butterfly Valve' },
      { type: 'Output', address: 'O:0/3', symbol: 'ALM_OVER', description: 'Audible Tank High-High Overflow Beacon' }
    ],
    steps: [
      'Step 1: Check Low Level permissive (I:0/0 must be TRUE). If FALSE, inhibit both pumps immediately.',
      'Step 2: When water reaches LS_MED (I:0/1), energize the Lead Pump (PUMP_1 or PUMP_2 via alternator bit).',
      'Step 3: If inflow exceeds lead pump capacity and water hits LS_HIGH (I:0/2), bring Lag Pump online simultaneously.',
      'Step 4: Once water drops below LS_MED and LS_LOW, seal-in releases and pumps stop smoothly.',
      'Step 5: If emergency overflow sensor LS_OVER (I:0/3) trips, close VALVE_IN (O:0/2 = FALSE) and sound horn ALM_OVER (O:0/3 = TRUE).'
    ],
    recommendedSolution: `// Rung 0: Inflow Valve Control (Closed on Overflow)
|--[/] I:0/3 ----------------------------------------------------( ) O:0/2 (VALVE_IN)

// Rung 1: Overflow Alarm
|--[ ] I:0/3 ----------------------------------------------------( ) O:0/3 (ALM_OVER)

// Rung 2: Lead Pump Seal-In (Requires Low Level Permissive)
|--[ ] I:0/0 --+--[ ] I:0/1 ----------+---------------------------( ) O:0/0 (PUMP_1)
               +--[ ] O:0/0 ----------+

// Rung 3: Lag Pump High-Demand Assistance
|--[ ] I:0/0 ----[ ] I:0/2 --------------------------------------( ) O:0/1 (PUMP_2)`
  },
  {
    id: 'case-traffic-signal',
    title: '4-Way Intersection & Pedestrian Crossing Signal',
    facility: 'City Department of Transportation',
    summary: 'Coordinate North-South and East-West vehicle traffic flows with protected yellow clearance intervals and pedestrian push-button demand.',
    objective: 'Ensure zero conflict (North-South and East-West Greens can never illuminate simultaneously) and provide minimum 3-second yellow clearance intervals before phase transitions.',
    schematicType: 'traffic_light',
    ioList: [
      { type: 'Input', address: 'I:0/0', symbol: 'PB_PED_NS', description: 'North-South Pedestrian Call Pushbutton' },
      { type: 'Input', address: 'I:0/1', symbol: 'PB_PED_EW', description: 'East-West Pedestrian Call Pushbutton' },
      { type: 'Input', address: 'I:0/2', symbol: 'LOOP_EW', description: 'East-West Inductive Vehicle Loop Detector' },
      { type: 'Output', address: 'O:0/0', symbol: 'NS_RED', description: 'North-South Red Signal Heads' },
      { type: 'Output', address: 'O:0/1', symbol: 'NS_YELLOW', description: 'North-South Yellow Signal Heads' },
      { type: 'Output', address: 'O:0/2', symbol: 'NS_GREEN', description: 'North-South Green Signal Heads' },
      { type: 'Output', address: 'O:0/3', symbol: 'EW_RED', description: 'East-West Red Signal Heads' },
      { type: 'Output', address: 'O:0/4', symbol: 'EW_YELLOW', description: 'East-West Yellow Signal Heads' },
      { type: 'Output', address: 'O:0/5', symbol: 'EW_GREEN', description: 'East-West Green Signal Heads' }
    ],
    steps: [
      'Phase 1 (15s): NS Green (O:0/2) ON, EW Red (O:0/3) ON.',
      'Phase 2 (3s): NS Yellow (O:0/1) ON, EW Red (O:0/3) ON.',
      'Phase 3 (1s): All Red Clearance interval (NS Red & EW Red ON).',
      'Phase 4 (15s): EW Green (O:0/5) ON, NS Red (O:0/0) ON.',
      'Phase 5 (3s): EW Yellow (O:0/4) ON, NS Red (O:0/0) ON.',
      'Repeat sequence cyclically with watchdog hardware interlock.'
    ],
    recommendedSolution: `// Implemented using a 37-second Master Timer (T4:0) with Limit comparisons:
// 0 - 15s:   NS_GREEN (O:0/2) and EW_RED (O:0/3)
// 15 - 18s:  NS_YELLOW (O:0/1) and EW_RED (O:0/3)
// 18 - 19s:  All Red Clearance (NS_RED + EW_RED)
// 19 - 34s:  EW_GREEN (O:0/5) and NS_RED (O:0/0)
// 34 - 37s:  EW_YELLOW (O:0/4) and NS_RED (O:0/0)
// 37s DN:    Timer Resets to 0s`
  },
  {
    id: 'case-elevator-control',
    title: '3-Floor Industrial Goods Elevator & Safety Interlock',
    facility: 'Automated Logistics Distribution Hub',
    summary: 'Reliable vertical cargo transport between floors 1, 2, and 3 with door interlocks, leveling sensors, and emergency brakes.',
    objective: 'Manage floor call queueing, enforce mechanical hoist door safety lock confirmation, and smoothly position the cabin at requested floors.',
    schematicType: 'elevator',
    ioList: [
      { type: 'Input', address: 'I:0/0', symbol: 'SW_DOOR', description: 'Hoistway Door Interlock (Closed = 1)' },
      { type: 'Input', address: 'I:0/1', symbol: 'PE_FLOOR1', description: 'Floor 1 Level Optical Switch' },
      { type: 'Input', address: 'I:0/2', symbol: 'PE_FLOOR2', description: 'Floor 2 Level Optical Switch' },
      { type: 'Input', address: 'I:0/3', symbol: 'PE_FLOOR3', description: 'Floor 3 Level Optical Switch' },
      { type: 'Input', address: 'I:0/4', symbol: 'CALL_F1', description: 'Floor 1 Call Pushbutton' },
      { type: 'Input', address: 'I:0/5', symbol: 'CALL_F2', description: 'Floor 2 Call Pushbutton' },
      { type: 'Input', address: 'I:0/6', symbol: 'CALL_F3', description: 'Floor 3 Call Pushbutton' },
      { type: 'Output', address: 'O:0/0', symbol: 'M_UP', description: 'Hoist Motor Up Direction Contactor' },
      { type: 'Output', address: 'O:0/1', symbol: 'M_DOWN', description: 'Hoist Motor Down Direction Contactor' },
      { type: 'Output', address: 'O:0/2', symbol: 'BRAKE_REL', description: 'Electromagnetic Safety Brake Release' }
    ],
    steps: [
      'Step 1: Check Door Interlock (I:0/0). If door is open, drop BRAKE_REL (O:0/2 = FALSE) and disable hoist motor.',
      'Step 2: Compare target floor against current floor sensor (PE_FLOOR1, 2, or 3).',
      'Step 3: If target floor > current floor, energize M_UP (O:0/0) and BRAKE_REL (O:0/2).',
      'Step 4: If target floor < current floor, energize M_DOWN (O:0/1) and BRAKE_REL (O:0/2).',
      'Step 5: When optical leveling sensor of the target floor pulses, de-energize hoist contactors and clamp brake.'
    ],
    recommendedSolution: `// Hoist Motor Up Rung with Door & Reverse Interlocks
|--[ ] I:0/0 (DOOR) --[/] O:0/1 (M_DOWN) --[ ] B3:0/1 (DEMAND_UP) --( ) O:0/0 (M_UP)

// Hoist Motor Down Rung
|--[ ] I:0/0 (DOOR) --[/] O:0/0 (M_UP) ----[ ] B3:0/2 (DEMAND_DN) --( ) O:0/1 (M_DOWN)

// Brake Release Rung (Energizes whenever Up or Down is commanded)
|--+--[ ] O:0/0 (M_UP)----+----------------------------------------( ) O:0/2 (BRAKE_REL)
   +--[ ] O:0/1 (M_DOWN)--+`
  },
  {
    id: 'case-bottle-filling',
    title: 'High-Speed Beverage Bottle Filling & Capping Line',
    facility: 'Apex Beverage Bottling Plant',
    summary: 'Automate indexing starwheel conveyor, volumetric liquid fill valve, nitrogen purge, and screw capping cylinder.',
    objective: 'Synchronize bottle positioning, fill bottles for exactly 2.5 seconds without foam spillover, and divert uncapped bottles.',
    schematicType: 'bottle_filling',
    ioList: [
      { type: 'Input', address: 'I:0/0', symbol: 'PE_BOTTLE', description: 'Bottle Present at Fill Station' },
      { type: 'Input', address: 'I:0/1', symbol: 'PE_CAP_OK', description: 'Vision Sensor (Cap Correctly Placed)' },
      { type: 'Input', address: 'I:0/2', symbol: 'SW_INDEX_POS', description: 'Starwheel Rotary Indexer in Position' },
      { type: 'Output', address: 'O:0/0', symbol: 'M_INDEX', description: 'Starwheel Indexer Motor' },
      { type: 'Output', address: 'O:0/1', symbol: 'VALVE_FILL', description: 'Pneumatic Beverage Fill Nozzle Valve' },
      { type: 'Output', address: 'O:0/2', symbol: 'CYL_CAP', description: 'Capping Ram Solenoid' },
      { type: 'Output', address: 'O:0/3', symbol: 'SOL_REJECT', description: 'Air Jet Reject Diverter' }
    ],
    steps: [
      'Step 1: Rotate starwheel (M_INDEX) until index switch SW_INDEX_POS (I:0/2) signals bottle stationary under nozzle.',
      'Step 2: Verify bottle presence with PE_BOTTLE (I:0/0). (Never dispense liquid if no bottle is present!).',
      'Step 3: Open VALVE_FILL (O:0/1) for 2.5s using TON timer T4:0.',
      'Step 4: Actuate Capping Ram (O:0/2) for 0.8s.',
      'Step 5: Inspection camera checks cap (PE_CAP_OK). If missing, fire SOL_REJECT (O:0/3) to divert bad bottle.'
    ],
    recommendedSolution: `// Safe Dispensing Logic: Bottle Must Be In Position Under Nozzle
|--[ ] I:0/2 (INDEX_OK) --[ ] I:0/0 (BOTTLE) --[/] T4:0.DN --------( ) O:0/1 (VALVE_FILL)
                                                                 +-(TON) T4:0 2.5s

// Capping Solenoid Triggered on Fill Complete
|--[ ] T4:0.DN --------------------------------------------------( ) O:0/2 (CYL_CAP)

// Reject Diverter If Cap Camera Fails
|--[ ] T4:0.DN --[/] I:0/1 (CAP_FAIL) ---------------------------( ) O:0/3 (SOL_REJECT)`
  },
  {
    id: 'case-packaging-plant',
    title: 'Automated Carton Packaging & Case Palletizer',
    facility: 'Global Logistics Fulfillment Center',
    summary: 'Group cartons into packs of 6, seal flaps with hot-melt glue, and sweep completed layers onto shipping pallets.',
    objective: 'Count passing boxes accurately, apply adhesive pattern, compress carton flaps, and trigger layer sweep pusher.',
    schematicType: 'packaging',
    ioList: [
      { type: 'Input', address: 'I:0/0', symbol: 'PE_BOX_IN', description: 'Carton Infeed Photoeye' },
      { type: 'Input', address: 'I:0/1', symbol: 'LS_PUSHER_RET', description: 'Layer Pusher Fully Retracted' },
      { type: 'Input', address: 'I:0/2', symbol: 'LS_PUSHER_EXT', description: 'Layer Pusher Fully Extended' },
      { type: 'Output', address: 'O:0/0', symbol: 'CONV_INFEED', description: 'Infeed Metering Belt Motor' },
      { type: 'Output', address: 'O:0/1', symbol: 'SOL_GLUE', description: 'Hot-Melt Adhesive Extrusion Guns' },
      { type: 'Output', address: 'O:0/2', symbol: 'M_PUSHER', description: 'Layer Sweep Hydraulic Pusher' },
      { type: 'Output', address: 'O:0/3', symbol: 'PALLET_DONE', description: 'Pallet Ready Beacon' }
    ],
    steps: [
      'Step 1: Meter cartons onto packaging bed (CONV_INFEED). Count boxes with Counter C5:0 (Preset = 6).',
      'Step 2: When C5:0 reaches 6, halt infeed conveyor and apply hot-melt glue guns for 1.2s.',
      'Step 3: Extend layer pusher (M_PUSHER) until forward limit switch LS_PUSHER_EXT (I:0/2) is reached.',
      'Step 4: Reverse pusher until retracted limit switch LS_PUSHER_RET (I:0/1) is hit.',
      'Step 5: Reset carton counter C5:0 and increment pallet layer counter C5:1 (Preset = 5 layers).'
    ],
    recommendedSolution: `// Infeed Conveyor Running until 6 Cartons Accumulated
|--[/] C5:0.DN --[ ] I:0/1 (PUSHER_HOME) ------------------------( ) O:0/0 (CONV_INFEED)

// Count Cartons on Rising Edge
|--[ ] I:0/0 (PE_BOX_IN) ----------------------------------------(CTU) C5:0 Pre:6

// Pusher Extend Cycle when 6 Cartons Ready
|--[ ] C5:0.DN --[/] I:0/2 (NOT_EXTENDED) -----------------------( ) O:0/2 (M_PUSHER)`
  },
  {
    id: 'case-conveyor-sorting',
    title: 'Optical Barcode Sorting & Diverter Chute System',
    facility: 'National Postal Sorting Hub',
    summary: 'Sort parcels into Local, Regional, and Air Cargo chutes using high-speed multi-lane diverters and jam protection.',
    objective: 'Decode destination routing, track parcel position along the belt using encoder pulses, and actuate pneumatic diverters at precise milliseconds.',
    schematicType: 'conveyor_sorting',
    ioList: [
      { type: 'Input', address: 'I:0/0', symbol: 'PE_SCAN_ZONE', description: 'Barcode Scan Trigger Eye' },
      { type: 'Input', address: 'I:0/1', symbol: 'ROUTING_CHUTE1', description: 'Scanner Bit: Route to Chute 1 (Local)' },
      { type: 'Input', address: 'I:0/2', symbol: 'ROUTING_CHUTE2', description: 'Scanner Bit: Route to Chute 2 (Express)' },
      { type: 'Input', address: 'I:0/3', symbol: 'PE_JAM_CHUTE1', description: 'Chute 1 Accumulation Jam Sensor' },
      { type: 'Output', address: 'O:0/0', symbol: 'DIVERT_ARM1', description: 'Pneumatic Diverter Paddle 1' },
      { type: 'Output', address: 'O:0/1', symbol: 'DIVERT_ARM2', description: 'Pneumatic Diverter Paddle 2' },
      { type: 'Output', address: 'O:0/2', symbol: 'MAIN_BELT', description: 'Sorting Belt Motor Starter' },
      { type: 'Output', address: 'O:0/3', symbol: 'ALM_JAM', description: 'Chute Jam Alarm Flasher' }
    ],
    steps: [
      'Step 1: Main belt (MAIN_BELT) runs continuously as long as E-stop and Jam sensors are healthy.',
      'Step 2: When parcel enters scan zone, scanner reads 2D matrix and pulses ROUTING_CHUTE1 or ROUTING_CHUTE2.',
      'Step 3: A flight timer counts the transit time for the parcel to travel from scanner to Diverter 1.',
      'Step 4: Actuate DIVERT_ARM1 (O:0/0) for 400ms to sweep package into Chute 1.',
      'Step 5: If PE_JAM_CHUTE1 stays blocked > 3s, halt diverter feed and flash ALM_JAM beacon.'
    ],
    recommendedSolution: `// Diverter 1 Actuation with Flight Delay Timer T4:0
|--[ ] I:0/1 (ROUTE_1) ------------------------------------------(TON) T4:0 0.8s
|--[ ] T4:0.DN --[/] T4:1.DN ------------------------------------( ) O:0/0 (DIVERT_1)
                                                                 +-(TON) T4:1 0.4s

// Chute 1 Jam Detection (3 Second Threshold)
|--[ ] I:0/3 (JAM_SENSOR) ---------------------------------------(TON) T4:2 3.0s
|--[ ] T4:2.DN --------------------------------------------------( ) O:0/3 (ALM_JAM)`
  }
];
