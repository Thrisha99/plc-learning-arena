import { LessonModule } from '../types';

export const ACADEMY_LESSONS: LessonModule[] = [
  {
    id: 'mod-01',
    moduleNumber: 1,
    title: 'PLC Fundamentals',
    category: 'Core Concepts',
    estimatedMinutes: 15,
    xpReward: 100,
    summary: 'Discover why Programmable Logic Controllers replaced hardwired relay panels in automotive factories and revolutionized industrial automation.',
    content: {
      theory: `A Programmable Logic Controller (PLC) is a ruggedized industrial digital computer designed for harsh manufacturing environments (temperature, humidity, dust, electrical noise). Invented in 1968 by Dick Morley (the Modicon 084) for General Motors, PLCs replaced miles of electromechanical relays, timers, and drum sequencers.

### Key Advantages of PLCs over Relay Logic:
1. **Flexibility**: Logic changes require reprogramming in software rather than rewiring hundreds of physical cables.
2. **Reliability & Lifespan**: Solid-state electronics eliminate mechanical contact welding, spring fatigue, and coil burnout.
3. **Diagnostics & Telemetry**: Instant status LEDs, internal software monitoring, and network communication to SCADA/HMI.
4. **Footprint & Energy Efficiency**: A single compact PLC rack replaces entire rooms of electromagnetic control cabinets.

### The IEC 61131-3 Standard
The International Electrotechnical Commission standard defines 5 distinct programming languages for automation:
- **Ladder Diagram (LD)**: Graphic representation modeled on relay schematics (most widely used in North America & UK).
- **Function Block Diagram (FBD)**: Graphic flow of data and logic blocks (common in chemical & process industries).
- **Structured Text (ST)**: High-level Pascal-like textual programming for complex mathematical algorithms and data structures.
- **Instruction List (IL)**: Low-level assembly-like language (now deprecated in edition 3).
- **Sequential Function Chart (SFC)**: State-machine graphical steps and transitions for sequential batch processes.`,
      diagramType: 'svg_relay_vs_plc',
      keyPoints: [
        'Invented in 1968 to replace bulky, failure-prone relay cabinets at General Motors.',
        'Operates continuously under high EMI, shock, dust, and temperature extremes.',
        'Standardized under IEC 61131-3 into 5 core programming languages.',
        'Ladder Diagram remains the dominant language due to electrician familiarity.'
      ]
    },
    quiz: [
      {
        id: 'q1-1',
        question: 'Who invented the first practical PLC (Modicon 084) in 1968?',
        options: ['Thomas Edison', 'Dick Morley', 'Alan Turing', 'Nikola Tesla'],
        correctIndex: 1,
        explanation: 'Dick Morley is considered the father of the PLC, developing the Modicon 084 for General Motors Hydramatic division.'
      },
      {
        id: 'q1-2',
        question: 'Which IEC standard governs PLC architecture and programming languages?',
        options: ['ISO 9001', 'IEEE 802.3', 'IEC 61131-3', 'NFPA 70E'],
        correctIndex: 2,
        explanation: 'IEC 61131-3 defines the global standards for PLC software and programming languages.'
      },
      {
        id: 'q1-3',
        question: 'What was the primary economic motivation for developing PLCs?',
        options: [
          'High cost and downtime of rewiring physical relay panels during automotive model re-tooling',
          'Eliminating electricity from factories',
          'Playing video games on factory floors',
          'Replacing AC induction motors with steam turbines'
        ],
        correctIndex: 0,
        explanation: 'Automotive plants lost weeks re-wiring massive relay cabinets every model changeover year. PLCs solved this through software reconfiguration.'
      }
    ]
  },
  {
    id: 'mod-02',
    moduleNumber: 2,
    title: 'PLC Architecture & Hardware',
    category: 'Hardware',
    estimatedMinutes: 20,
    xpReward: 120,
    summary: 'Master the internal hardware building blocks: CPU, System Memory, Power Supply, Backplane Bus, and Opto-isolated I/O Modules.',
    content: {
      theory: `A complete industrial PLC system consists of five indispensable subsystems mounted on a backplane or DIN rail:

1. **Central Processing Unit (CPU)**:
   The brain executing the real-time operating system (RTOS) and user ladder program. It contains the Arithmetic Logic Unit (ALU), registers, and system clocks.
2. **Memory System**:
   - **ROM/Flash**: Holds firmware and operating system.
   - **RAM**: Holds dynamic I/O tables, timers, registers, and tag database.
   - **Battery-backed or Non-Volatile EEPROM**: Retains user ladder logic during plant power outages.
3. **Power Supply**:
   Steps down commercial AC line voltage (120/240VAC) to regulated, isolated low-voltage DC (typically 24VDC and 5VDC) for internal processor electronics and backplane bus.
4. **Input/Output (I/O) Modules**:
   Provide the bridge between delicate 3.3V/5V microcontroller microchips and violent 24VDC or 120/230VAC field transducers.
5. **Opto-Isolators (Optical Isolation)**:
   Every industrial input channel uses an infrared LED coupled to a phototransistor with no electrical continuity. This protects the CPU from 1000V+ surges, inductive spikes from contactor coils, and ground loops.`,
      diagramType: 'svg_scan_cycle',
      keyPoints: [
        'CPU executes the cyclic ladder logic deterministically.',
        'Opto-couplers safeguard sensitive processor logic from industrial electrical spikes.',
        'Backplane delivers communication data and low-voltage DC power across modules.',
        'Modular chassis systems allow scaling from 16 to thousands of physical I/O points.'
      ]
    },
    quiz: [
      {
        id: 'q2-1',
        question: 'Why do PLC digital input modules use opto-couplers (opto-isolators)?',
        options: [
          'To generate decorative LED light for the cabinet',
          'To electrically isolate sensitive CPU electronics from field voltage surges and noise',
          'To slow down the processor execution speed',
          'To heat up the control cabinet in winter'
        ],
        correctIndex: 1,
        explanation: 'Opto-isolators use photons (light) to transmit signals across an air gap, preventing high voltage spikes from destroying the CPU.'
      },
      {
        id: 'q2-2',
        question: 'What type of memory retains the ladder logic program when power is completely removed?',
        options: ['Dynamic RAM', 'Cache Memory', 'Non-volatile Flash / EEPROM', 'Virtual Page File'],
        correctIndex: 2,
        explanation: 'Non-volatile EEPROM/Flash preserves the ladder logic firmware and program without requiring battery backup.'
      }
    ]
  },
  {
    id: 'mod-03',
    moduleNumber: 3,
    title: 'Inputs & Outputs (Sinking & Sourcing)',
    category: 'Hardware',
    estimatedMinutes: 20,
    xpReward: 120,
    summary: 'Demystify PNP vs NPN field sensors, Sinking vs Sourcing wiring conventions, and Analog (4-20mA, 0-10V) signal handling.',
    content: {
      theory: `Understanding current flow direction is the #1 skill for commissioning field sensors and avoiding blown I/O card fuses:

### Sinking vs. Sourcing Rules:
- **Rule of Thumb**: Current always flows from the **Source (+)** to the **Sink (-)**.
- **Sourcing Device (PNP)**: Provides +24V to the circuit load. Current flows OUT of the sensor into the PLC input. (Industry standard in Europe & modern international plants).
- **Sinking Device (NPN)**: Connects the circuit load to 0V (Ground). Current flows INTO the sensor from the PLC input. (Common in Asian machinery and legacy equipment).

### Golden Compatibility Rule:
- A **PNP (Sourcing)** sensor requires a **Sinking (NPN-compatible)** PLC input module.
- An **NPN (Sinking)** sensor requires a **Sourcing (PNP-compatible)** PLC input module.

### Analog I/O Signals:
- **4-20 mA Current Loop**: The supreme industrial standard. Why 4mA instead of 0mA? If a wire breaks, the reading drops to 0mA, providing instant **Live-Zero broken wire fault detection**! Immune to wire resistance voltage drops over long distances (up to 1 km).
- **0-10 VDC Voltage**: Sensitive to distance and electromagnetic noise; best for short, shielded panel runs.`,
      diagramType: 'svg_sink_source',
      keyPoints: [
        'Sourcing (PNP) supplies +24V; Sinking (NPN) connects to 0V ground.',
        'PNP sensors wire into Sinking input cards; NPN sensors wire into Sourcing input cards.',
        '4-20mA current loops feature "Live Zero" for automatic wire-break diagnosis.',
        'Analog inputs convert continuous physical signals into 12-bit or 16-bit integer values (0-32767).'
      ]
    },
    quiz: [
      {
        id: 'q3-1',
        question: 'Why is 4-20 mA preferred over 0-10 V for long-distance industrial instrumentation?',
        options: [
          'Current is unaffected by line resistance and 4mA provides a "live zero" to detect wire breaks',
          'Voltage is too cheap to use in factories',
          'Current travels faster than light',
          '4-20 mA cables do not require insulation'
        ],
        correctIndex: 0,
        explanation: 'Current does not suffer voltage drop over cable resistance, and 4mA represents 0% measurement; if 0mA is measured, the wire is physically broken.'
      },
      {
        id: 'q3-2',
        question: 'If you have a PNP 3-wire proximity sensor, what kind of PLC input module must you use?',
        options: ['Sourcing Input Card', 'Sinking Input Card', 'Triac Output Card', 'Relay Contact Card'],
        correctIndex: 1,
        explanation: 'A PNP sensor sources current (+24V), so the PLC input must sink that current to common (0V).'
      }
    ]
  },
  {
    id: 'mod-04',
    moduleNumber: 4,
    title: 'PLC Scan Cycle & Determinism',
    category: 'Execution',
    estimatedMinutes: 25,
    xpReward: 150,
    summary: 'Understand the deterministic 4-step scan loop: Input Scan, Program Execution, Output Scan, and Housekeeping.',
    content: {
      theory: `Unlike desktop operating systems that multitask non-deterministically, a PLC executes in an infinite, strictly deterministic loop called the **PLC Scan Cycle**:

### The 4 Phases of the Scan Cycle:
1. **Input Scan (Read Inputs)**:
   The CPU interrogates all physical input channels on the backplane, converts their hardware states into binary bits, and copies them into the **Input Image Table (Memory)**.
2. **Program Execution (Solve Logic)**:
   The CPU evaluates the user ladder diagram rung-by-rung, from left to right and top to bottom. It reads states from the internal memory image table (NOT directly from physical pins) and updates the **Output Image Table**.
3. **Output Scan (Write Outputs)**:
   The calculated values in the Output Image Table are transmitted en-masse across the backplane to switch physical output transistors, triacs, or relays.
4. **Housekeeping & Diagnostics**:
   The processor runs self-diagnostics, clears watchdog timers, updates communication buffers (SCADA/HMI/EtherNet/IP), and checks memory integrity.

### Critical Takeaway:
Physical outputs do NOT change the instant a coil activates in line 2! They only update at the end of the scan cycle during Phase 3. A typical scan takes between 1 ms to 20 ms.`,
      diagramType: 'svg_scan_cycle',
      keyPoints: [
        'The scan cycle executes in 4 distinct phases: Input Read, Program Solve, Output Write, Housekeeping.',
        'Ladder instructions read from memory image tables, not field wiring pins directly.',
        'Scan time is typically 1 to 20 milliseconds; if scan time exceeds watchdog limit, PLC trips into FAULT.',
        'Rung order matters: rungs lower down can overwrite memory bits calculated in earlier rungs.'
      ]
    },
    quiz: [
      {
        id: 'q4-1',
        question: 'In standard PLC operation, when are physical output terminal voltages updated?',
        options: [
          'Immediately as each individual rung is evaluated',
          'At the end of the scan cycle during the Output Scan phase',
          'Only when the operator presses Enter on the keyboard',
          'Once per hour during lunch breaks'
        ],
        correctIndex: 1,
        explanation: 'The CPU buffers output decisions in the Output Image Table and simultaneously writes them to physical modules during the Output Scan phase.'
      },
      {
        id: 'q4-2',
        question: 'What happens if a programming infinite loop causes the scan time to exceed the Watchdog Timer setting?',
        options: [
          'The PLC runs faster to catch up',
          'The PLC initiates a Major Fault and shuts down outputs for machine safety',
          'The PLC reboots into Windows Safe Mode',
          'The PLC sends an email to the plant manager'
        ],
        correctIndex: 1,
        explanation: 'The Watchdog Timer ensures deterministic execution. If scan time exceeds this limit, the PLC assumes a firmware or logic freeze and halts all outputs.'
      }
    ]
  },
  {
    id: 'mod-05',
    moduleNumber: 5,
    title: 'Ladder Logic Basics & Instructions',
    category: 'Programming',
    estimatedMinutes: 25,
    xpReward: 150,
    summary: 'Master rails, rungs, Examine If Closed (XIC), Examine If Open (XIO), Output Energize (OTE), and the classic Seal-In latch.',
    content: {
      theory: `Ladder Logic is read like an electrical schematic:
- **Left Power Rail**: Represents the positive or live voltage supply (+24V or L1).
- **Right Power Rail**: Represents the return or neutral rail (0V or N).
- **Rungs**: Horizontal lines of logic where imaginary "Power Flow" moves from left to right if all conditional contacts are closed.

### Fundamental Bit Instructions:
- **Examine if Closed (XIC / NO Contact) --[ ]--**:
  Evaluates to TRUE if the referenced memory address bit is 1 (ON/Energized).
- **Examine if Open (XIO / NC Contact) --[/]--**:
  Evaluates to TRUE if the referenced memory address bit is 0 (OFF/De-energized).
- **Output Energize (OTE / Coil) --( )--**:
  Sets the target memory bit to 1 if power flow reaches it; sets it to 0 if power flow is broken.
- **Output Latch (OTL) --(L)-- & Output Unlatch (OTU) --(U)--**:
  Retentive coils. OTL sets a bit to 1 that stays 1 even if input conditions drop, until an OTU instruction resets it.

### The Famous 3-Wire Seal-In Circuit:
Because industrial pushbuttons are spring-loaded momentary contacts, pressing "Start" energizes the motor coil. An auxiliary NO contact of that motor coil is wired in a **parallel branch** around the Start button. When the operator releases their finger, power continues to flow through the motor's own contact!`,
      diagramType: 'svg_dol_starter',
      keyPoints: [
        'XIC --[ ]-- checks if a bit is 1; XIO --[/]-- checks if a bit is 0.',
        'OTE --( )-- turns ON when power flow reaches it and turns OFF when power is interrupted.',
        'Parallel branches create OR logic; series connections create AND logic.',
        'A Seal-In circuit uses the output coil address in parallel with a start button to latch power.'
      ]
    },
    quiz: [
      {
        id: 'q5-1',
        question: 'What does the XIO instruction --[/]-- (Examine if Open) test for?',
        options: [
          'Tests if the memory bit is 1',
          'Tests if the memory bit is 0 (De-energized)',
          'Tests if the wire is physically disconnected',
          'Tests if the CPU clock is running'
        ],
        correctIndex: 1,
        explanation: 'XIO is true when its addressed bit is 0. If the input is de-energized, the instruction passes power flow.'
      },
      {
        id: 'q5-2',
        question: 'Why is an auxiliary contact placed in parallel with a Start pushbutton in a motor starter?',
        options: [
          'To generate heat',
          'To keep the motor running after the momentary Start button is released (Seal-In / Latch)',
          'To prevent the Stop button from working',
          'To double the motor speed'
        ],
        correctIndex: 1,
        explanation: 'Momentary pushbuttons return to open when released; the parallel seal-in contact maintains current path to the output coil.'
      }
    ]
  },
  {
    id: 'mod-06',
    moduleNumber: 6,
    title: 'Industrial Timers (TON, TOF, RTO)',
    category: 'Instructions',
    estimatedMinutes: 25,
    xpReward: 150,
    summary: 'Master On-Delay (TON), Off-Delay (TOF), and Retentive (RTO) timers, accumulators, presets, and EN/TT/DN status bits.',
    content: {
      theory: `Time is the most common control variable in industrial machinery. PLC timers count internal clock pulses to measure elapsed time.

### Timer Anatomy:
- **Preset Value (PRE)**: Target time (e.g., 5000 milliseconds or 50 tenths of a second).
- **Accumulated Value (ACC)**: Current elapsed time ticks.
- **Time Base**: Increment multiplier (1.0s, 0.1s, or 0.01s).

### Status Bits:
- **EN (Enable Bit)**: TRUE whenever rung conditions before the timer are TRUE.
- **TT (Timer Timing Bit)**: TRUE while the timer is actively incrementing (ACC < PRE).
- **DN (Done Bit)**: TRUE when the accumulator equals or exceeds the preset (ACC >= PRE).

### The Three Major Timer Types:
1. **TON (Timer On-Delay)**:
   Waits to turn ON. Power must be continuously held on the rung. When preset is reached, DN bit goes TRUE. If power is interrupted before preset, ACC resets to 0 immediately!
2. **TOF (Timer Off-Delay)**:
   Extends operation AFTER input drops. When input turns OFF, the timer runs and keeps output ON until preset expires.
3. **RTO (Retentive Timer On)**:
   Like TON, but retains its ACC value even if power to the rung drops! It requires an explicit **RES (Reset)** instruction to clear ACC to 0.`,
      diagramType: 'svg_timer_timing',
      keyPoints: [
        'TON turns its Done (DN) bit ON only after input remains TRUE for the preset duration.',
        'TOF maintains its Done bit ON while input is TRUE and for the preset duration AFTER input drops.',
        'TT (Timer Timing) bit is active ONLY while the timer is actively counting.',
        'RTO retains its accumulator when rung conditions go false and must be reset with a RES instruction.'
      ]
    },
    quiz: [
      {
        id: 'q6-1',
        question: 'What happens to a standard TON timer accumulator if input power is lost before reaching the preset?',
        options: [
          'It pauses and resumes when power returns',
          'It instantly resets the accumulator to 0',
          'It sets the Done bit immediately',
          'It sounds a high voltage alarm'
        ],
        correctIndex: 1,
        explanation: 'A non-retentive TON timer immediately drops its accumulator back to zero if the rung loses power flow before reaching preset.'
      },
      {
        id: 'q6-2',
        question: 'Which timer bit is TRUE strictly while the timer is actively counting between 0 and preset?',
        options: ['EN (Enable)', 'DN (Done)', 'TT (Timer Timing)', 'OV (Overflow)'],
        correctIndex: 2,
        explanation: 'The TT (Timer Timing) bit is active only while the timer is actively counting up towards its preset value.'
      }
    ]
  },
  {
    id: 'mod-07',
    moduleNumber: 7,
    title: 'Industrial Counters (CTU, CTD, CTUD)',
    category: 'Instructions',
    estimatedMinutes: 20,
    xpReward: 140,
    summary: 'Master Count-Up (CTU), Count-Down (CTD), Bi-directional (CTUD) counters, reset instructions, and batch control.',
    content: {
      theory: `Unlike timers that count time increments, counters respond to external mechanical or sensor events (false-to-true transitions).

### Counter Characteristics:
- **Event Driven**: A counter only increments or decrements on the **rising edge (0 -> 1 transition)** of the rung condition. Holding the sensor ON does NOT cause the counter to keep counting!
- **Retentive by Default**: All PLC counters retain their accumulated count when rung power drops or PLC power is cycled.
- **Reset (RES)**: The only way to clear a counter back to 0 is by energizing a RES instruction mapped to the same counter tag.

### Counter Instructions:
- **CTU (Count Up)**: Increments ACC by 1 on each pulse. When ACC >= PRE, the Done (DN) bit energizes.
- **CTD (Count Down)**: Decrements ACC by 1 on each pulse. Often paired with CTU for parking garages or warehouse inventory.
- **CU / CD Bits**: Active during the active pulse.
- **DN Bit**: Indicates count target reached.`,
      diagramType: 'svg_counter',
      keyPoints: [
        'Counters increment strictly on rising edges (0 to 1 transitions) of input logic.',
        'Counters are retentive by design; they never lose their count on power loss.',
        'A RES instruction is required to return a counter accumulator to 0.',
        'CTUD combines Count-Up and Count-Down sharing a single accumulator and preset.'
      ]
    },
    quiz: [
      {
        id: 'q7-1',
        question: 'How does a CTU counter handle a sensor that remains blocked (stuck ON)?',
        options: [
          'It counts continuously at 1000 counts per second',
          'It counts exactly ONCE on the rising edge and waits for the sensor to turn off before counting again',
          'It generates a hardware error fault',
          'It counts down to negative numbers'
        ],
        correctIndex: 1,
        explanation: 'Counters are transition-triggered (one-shot); they only register a count on the false-to-true transition.'
      },
      {
        id: 'q7-2',
        question: 'How do you reset a counter accumulator back to 0 in ladder logic?',
        options: [
          'Turn off the main factory breaker',
          'Energize a Reset (RES) instruction addressed to the counter',
          'Press the PLC reboot button',
          'Disconnect the sensor wire'
        ],
        correctIndex: 1,
        explanation: 'The RES instruction resets the accumulated value of the specified timer or counter to zero.'
      }
    ]
  },
  {
    id: 'mod-08',
    moduleNumber: 8,
    title: 'Industrial Sensors & Transducers',
    category: 'Instrumentation',
    estimatedMinutes: 20,
    xpReward: 140,
    summary: 'Comprehensive guide to Inductive, Capacitive, Photoelectric, Ultrasonic, Encoders, and Mechanical Limit Switches.',
    content: {
      theory: `Industrial sensors convert real-world physical phenomena (position, pressure, temperature, presence) into electrical signals:

### Sensor Families:
1. **Inductive Proximity Sensors**:
   Uses a high-frequency electromagnetic coil. Detects **ferrous and non-ferrous metals** without physical contact. Immune to dirt, water, oil. Typical range: 2mm to 20mm.
2. **Capacitive Proximity Sensors**:
   Uses an electrostatic field. Detects **both metals and non-metals** (liquids, plastics, wood, grain through plastic hopper walls). Sensitive to moisture and ambient humidity.
3. **Photoelectric Sensors**:
   - *Through-Beam*: Separate emitter and receiver facing each other. Longest range (up to 50m). Most reliable for opaque targets.
   - *Retro-Reflective*: Emitter and receiver in one housing; bounces light off a corner-cube prismatic reflector.
   - *Diffuse*: Bounces light directly off the target surface.
4. **Ultrasonic Sensors**:
   Emits high-frequency acoustic sound waves and measures time-of-flight echo. Excellent for transparent liquids, glass bottles, and dark irregular materials.
5. **Incremental & Absolute Encoders**:
   Mounted on motor shafts to track rotational speed (RPM) and precise multi-axis positioning.`,
      diagramType: 'svg_sink_source',
      keyPoints: [
        'Inductive sensors detect metals; Capacitive sensors detect metals, liquids, and plastics.',
        'Through-beam photo sensors offer the highest optical range and reliability.',
        'Ultrasonic sensors excel at detecting clear transparent bottles and liquid levels.',
        'Mechanical limit switches provide positive break fail-safe contact operation.'
      ]
    },
    quiz: [
      {
        id: 'q8-1',
        question: 'Which sensor technology should be chosen to detect liquid level inside a sealed PVC plastic tank without making contact?',
        options: ['Inductive Proximity Sensor', 'Capacitive Proximity Sensor', 'Magnetic Reed Switch', 'Hall Effect Sensor'],
        correctIndex: 1,
        explanation: 'Capacitive sensors can sense materials with high dielectric constants (water) through low dielectric materials (plastic tank walls).'
      },
      {
        id: 'q8-2',
        question: 'Which photoelectric configuration provides the longest sensing distance and highest optical penetration through dust?',
        options: ['Diffuse Reflective', 'Polarized Retro-Reflective', 'Through-Beam (Opposed Mode)', 'Fiber Optic Diffuse'],
        correctIndex: 2,
        explanation: 'Through-beam uses dedicated emitter and receiver units, transmitting full optical beam energy directly across the gap.'
      }
    ]
  },
  {
    id: 'mod-09',
    moduleNumber: 9,
    title: 'Motors & Industrial Motor Starters',
    category: 'Actuators',
    estimatedMinutes: 25,
    xpReward: 160,
    summary: 'Direct-On-Line (DOL), Star-Delta, Soft Starters, Variable Frequency Drives (VFDs), and Forward/Reverse interlocks.',
    content: {
      theory: `Electric motors consume over 60% of all industrial electrical power. Managing their starting current and torque is critical:

### 1. Direct-On-Line (DOL) Starting:
Applies full line voltage directly to the motor windings.
- High starting torque (150-200%).
- **Huge inrush current spike (6 to 8 times full-load current FLA)**.
- Causes voltage sags on the plant grid; only suitable for small motors (< 5-7.5 kW).

### 2. Star-Delta (Wye-Delta) Starting:
Starts windings in Star configuration (reducing voltage by 1/√3 = 58% and inrush current to 33%), then switches to Delta after 3-5 seconds.

### 3. Soft Starters:
Uses solid-state SCRs (thyristors) to smoothly ramp up AC voltage without mechanical contactor arcing.

### 4. Variable Frequency Drives (VFDs / Inverters):
Converts AC line power to DC bus, then synthesizes variable frequency AC using high-speed IGBT pulse-width modulation (PWM).
- Full variable speed control (0 to 120Hz).
- Precise torque control and energy savings on fans and centrifugal pumps.
- Controlled acceleration and deceleration ramps prevent water hammer in pipe networks.`,
      diagramType: 'svg_dol_starter',
      keyPoints: [
        'DOL starters draw 6-8x inrush current, causing mechanical stress and grid sags.',
        'Star-Delta starters reduce starting current by 67% during initial acceleration.',
        'VFDs control motor speed by varying frequency and voltage ratio (V/Hz control).',
        'Forward and Reverse contactors require electrical cross-interlocking to avoid dead phase shorts.'
      ]
    },
    quiz: [
      {
        id: 'q9-1',
        question: 'Why is electrical interlocking between Forward and Reverse contactors mandatory in PLC ladder logic?',
        options: [
          'To save electricity',
          'To prevent both contactors closing at once, which causes a catastrophic phase-to-phase short circuit',
          'To make the motor turn twice as fast',
          'To prevent motor noise'
        ],
        correctIndex: 1,
        explanation: 'Forward and Reverse interchange two phase lines. If both energize simultaneously, it creates a direct dead short circuit between two 480V phases.'
      },
      {
        id: 'q9-2',
        question: 'What is the primary method a VFD uses to control the speed of an AC induction motor?',
        options: [
          'Adjusting the number of mechanical poles with a gear shifter',
          'Modulating the frequency of the AC voltage supplied to the motor stator',
          'Adding cooling water to the rotor',
          'Changing the physical wire diameter'
        ],
        correctIndex: 1,
        explanation: 'Synchronous speed Ns = (120 * f) / P. By varying frequency (f), the motor speed changes proportionally.'
      }
    ]
  },
  {
    id: 'mod-10',
    moduleNumber: 10,
    title: 'Conveyors & Material Handling Automation',
    category: 'Material Handling',
    estimatedMinutes: 20,
    xpReward: 150,
    summary: 'Belt conveyors, roller conveyors, Zero Pressure Accumulation (ZPA), sorting divert gates, and jam clearance logic.',
    content: {
      theory: `Conveyors form the physical bloodstream of automated factories, distribution warehouses, and packaging lines:

### Conveyor Types & Applications:
1. **Belt Conveyors**: Continuous rubber/fabric loop; handles small irregular items and inclines/declines.
2. **Motorized Driven Roller (MDR) Conveyors**: Individual 24VDC brushless motorized rollers. Ideal for modular Zero Pressure Accumulation (ZPA).
3. **Chain & Slat Conveyors**: Heavy pallets, automotive body skids, hot castings.

### Key Conveyor Control Strategies:
- **Cascaded Interlocking**: Downstream conveyors MUST be running before upstream conveyors start feeding. If a downstream conveyor stops, all upstream conveyors must halt to prevent catastrophic pileups!
- **Jam Detection**: A photo-eye is positioned over the belt. If the sensor remains continuously blocked longer than the time required for a maximum-length box to pass (e.g., > 3.0s), the PLC trips a Jam Fault, sounds an alarm, and halts the infeed belt.
- **Diverter Routing**: Pneumatic pushers, pop-up steering wheels, or sliding shoe sorters divert parcels based on barcode scanner reads.`,
      diagramType: 'svg_conveyor',
      keyPoints: [
        'Conveyor systems must always start downstream-first and stop upstream-first.',
        'Jam detection compares photocell blockage duration against a threshold timer.',
        'Zero Pressure Accumulation (ZPA) holds cartons in discrete zones to prevent box collisions.',
        'Emergency pull-wires along the entire conveyor length provide immediate safety shutdown.'
      ]
    },
    quiz: [
      {
        id: 'q10-1',
        question: 'In a multi-stage material transfer line, which conveyor must start first?',
        options: [
          'The topmost infeed conveyor',
          'The final downstream discharge conveyor',
          'All conveyors must start at the exact same millisecond',
          'The conveyor with the smallest motor'
        ],
        correctIndex: 1,
        explanation: 'Downstream conveyors must be cleared and running first so material has somewhere to go, preventing chute pileups.'
      },
      {
        id: 'q10-2',
        question: 'How is a conveyor package jam detected in PLC ladder logic?',
        options: [
          'Measuring the temperature of the belt',
          'Using a TON timer that counts while a photocell is blocked; if timing exceeds maximum transit time, trip fault',
          'Counting the number of boxes in the factory',
          'Checking ambient factory humidity'
        ],
        correctIndex: 1,
        explanation: 'A normal box blocks the beam for only 0.5 - 1.5s. If blocked for >3s, a box is jammed in place.'
      }
    ]
  },
  {
    id: 'mod-11',
    moduleNumber: 11,
    title: 'SCADA & Industrial Communications',
    category: 'Systems',
    estimatedMinutes: 25,
    xpReward: 160,
    summary: 'Supervisory Control and Data Acquisition (SCADA), HMI design, Modbus TCP/IP, Ethernet/IP, and OPC UA.',
    content: {
      theory: `While PLCs handle microsecond real-time control, human operators and engineers oversee entire plant floors through SCADA (Supervisory Control and Data Acquisition) and HMIs (Human-Machine Interfaces):

### HMI vs. SCADA:
- **HMI (Machine Panel)**: Dedicated touchscreen mounted directly on the electrical cabinet for local machine operators.
- **SCADA (Plant-wide System)**: Centralized server room software gathering data across hundreds of PLCs across multiple buildings, logging to SQL databases, managing plant alarms, and providing historical trend analytics.

### Industrial Communication Protocols:
1. **Modbus TCP / RTU**:
   The oldest open standard (1979). Simple master/slave memory map using 16-bit registers (Coils, Discrete Inputs, Input Registers, Holding Registers).
2. **EtherNet/IP (Industrial Protocol)**:
   Uses Common Industrial Protocol (CIP) over standard TCP/IP and UDP. Dominant protocol for Rockwell / Allen-Bradley ecosystems.
3. **PROFINET**:
   Deterministic real-time Ethernet protocol dominant in Siemens ecosystems.
4. **OPC UA (Open Platform Communications Unified Architecture)**:
   The cross-platform vendor-neutral standard for secure data exchange between shop-floor OT (Operational Technology) and enterprise IT / Cloud systems.`,
      diagramType: 'svg_scan_cycle',
      keyPoints: [
        'HMI provides local machine interaction; SCADA coordinates entire multi-facility plants.',
        'Modbus utilizes 4 primary register types: Coils, Inputs, Input Registers, Holding Registers.',
        'OPC UA provides platform-independent, encrypted semantic data modeling for Industry 4.0.',
        'High-performance HMI design emphasizes situational awareness over cartoon graphics.'
      ]
    },
    quiz: [
      {
        id: 'q11-1',
        question: 'What is the primary advantage of OPC UA in modern industrial facilities?',
        options: [
          'It only works with one specific brand of hardware',
          'It is an open, vendor-neutral standard with built-in encryption that bridges OT and IT networks',
          'It replaces the need for PLCs',
          'It runs on copper telephone lines'
        ],
        correctIndex: 1,
        explanation: 'OPC UA enables seamless, secure communication across heterogeneous equipment from Siemens, Rockwell, Schneider, and cloud ERP systems.'
      },
      {
        id: 'q11-2',
        question: 'In Modbus communication, which register type is read/write and holds 16-bit analog integer values?',
        options: ['Discrete Coils (0xxxx)', 'Discrete Inputs (1xxxx)', 'Input Registers (3xxxx)', 'Holding Registers (4xxxx)'],
        correctIndex: 3,
        explanation: 'Holding Registers (40001 series) are 16-bit read/write registers commonly used for setpoints and configuration parameters.'
      }
    ]
  },
  {
    id: 'mod-12',
    moduleNumber: 12,
    title: 'Industrial Automation & Safety Systems',
    category: 'Safety & Process',
    estimatedMinutes: 25,
    xpReward: 180,
    summary: 'Safety Instrumented Systems (SIS), Safety Integrity Levels (SIL 1-4), Dual-Channel Redundancy, and Emergency Shutdown (ESD).',
    content: {
      theory: `Safety in industrial automation is not merely software—it is a rigorous discipline governed by international standards IEC 61508 and ISO 13849:

### Why Standard PLCs CANNOT Run Safety Circuits:
A standard commercial PLC microprocessor can fail in an ON state (transistor shorted, memory bit stuck high). If an E-Stop is pressed, a failed standard PLC might continue driving a hydraulic press!

### Safety PLCs & Safety Relays:
- **Redundant Dual Processors (1oo2 or 2oo3 Architecture)**: Two independent microprocessors execute the code in lockstep and compare outputs before switching.
- **Pulse Testing**: Safety output modules send microsecond test pulses (too short to trigger coils) to detect wiring cross-shorts and ground faults.
- **Fail-Safe Principle**: Any internal fault, component failure, or cable break MUST de-energize the system into a safe state (gravity stop, spring-return valve shut).

### Safety Integrity Levels (SIL 1 to SIL 4):
- **SIL 1**: Low risk (minor damage, 10^-1 to 10^-2 probability of failure on demand).
- **SIL 2**: Moderate risk (injury potential).
- **SIL 3**: Severe risk (potential fatality; typical for chemical plants, robotic cells, high-speed balers).
- **SIL 4**: Extreme catastrophic risk (nuclear power plants, railway signaling).`,
      diagramType: 'svg_relay_vs_plc',
      keyPoints: [
        'Standard PLCs cannot be used for life-critical safety functions.',
        'Safety PLCs utilize redundant processors (1oo2 / 2oo3) and continuous pulse testing.',
        'The Fail-Safe philosophy dictates that any component or wire break drops the system into a safe shutdown.',
        'SIL ratings (1 through 4) quantify the required risk reduction for hazardous machinery.'
      ]
    },
    quiz: [
      {
        id: 'q12-1',
        question: 'What is the core principle of a "Fail-Safe" control design?',
        options: [
          'The system will never fail under any circumstance',
          'If a wire breaks or power is lost, the machine automatically transitions to its safest de-energized state',
          'The machine continues running at half speed',
          'An alarm horn sounds while the machine speeds up'
        ],
        correctIndex: 1,
        explanation: 'Fail-safe design ensures that any failure of power, wiring, or components immediately brings actuators to a safe halt.'
      },
      {
        id: 'q12-2',
        question: 'Why do safety input cards send invisible microsecond "test pulses" along the E-Stop wiring?',
        options: [
          'To clean dust off the wires',
          'To detect short circuits to +24V or adjacent wire shorts that could bypass the safety button',
          'To measure the length of the wire in meters',
          'To charge internal battery backups'
        ],
        correctIndex: 1,
        explanation: 'Pulse testing verifies that the circuit isn\'t shorted to another live 24V source that would prevent the E-stop from opening.'
      }
    ]
  },
  {
    id: 'mod-13',
    moduleNumber: 13,
    title: 'Industry 4.0, IIoT & Smart Manufacturing',
    category: 'Future Tech',
    estimatedMinutes: 20,
    xpReward: 180,
    summary: 'MQTT Sparkplug B, Cloud Data Lakes, Edge Computing, Predictive Maintenance, and Digital Twin simulations.',
    content: {
      theory: `The Fourth Industrial Revolution (Industry 4.0) fuses traditional OT (Operational Technology) on the factory floor with modern cloud analytics and Artificial Intelligence:

### The Industry 4.0 Architecture:
1. **Edge Gateways & Industrial PCs (IPCs)**:
   Positioned next to the PLC to run lightweight Linux runtimes, execute AI vision inference models, and buffer telemetric time-series data without burdening the PLC scan time.
2. **MQTT & Sparkplug B**:
   Lightweight publish/subscribe messaging protocol designed for constrained industrial bandwidth. Sparkplug B standardizes payload formats and provides continuous state awareness ("birth/death certificates" for factory nodes).
3. **Predictive Maintenance (PdM)**:
   High-frequency vibration accelerometer and thermographic sensors feed machine learning models to detect bearing spalling or gear misalignment weeks before catastrophic failure occurs.
4. **Digital Twins**:
   Physics-accurate 3D virtual replicas of machines running in simulation engines. Engineers test and validate PLC ladder logic (Software-in-the-Loop) months before steel is cut and assembled on the factory floor!`,
      diagramType: 'svg_scan_cycle',
      keyPoints: [
        'MQTT Sparkplug B provides event-driven, bandwidth-efficient OT-to-Cloud telemetry.',
        'Edge Gateways decouple real-time deterministic PLC control from cloud networking.',
        'Predictive Maintenance replaces fixed-interval maintenance with condition-based ML alerts.',
        'Digital Twins allow full virtual commissioning of PLC code before physical machine build.'
      ]
    },
    quiz: [
      {
        id: 'q13-1',
        question: 'What is the primary advantage of MQTT over traditional polling protocols like Modbus in IIoT applications?',
        options: [
          'MQTT only works over satellite links',
          'MQTT is publish/subscribe and event-driven, drastically reducing network bandwidth by transmitting only when data changes',
          'MQTT requires high voltage cables',
          'MQTT does not support numbers'
        ],
        correctIndex: 1,
        explanation: 'MQTT transmits only when values change (report-by-exception), allowing thousands of edge sensors to communicate over low bandwidth.'
      },
      {
        id: 'q13-2',
        question: 'What is "Virtual Commissioning" using a Digital Twin?',
        options: [
          'Hiring remote operators to press buttons',
          'Connecting real or simulated PLC code to a physics-accurate 3D virtual machine to test logic prior to physical build',
          'Replacing mechanical conveyors with virtual reality headsets',
          'Selling factory equipment on online auctions'
        ],
        correctIndex: 1,
        explanation: 'Virtual commissioning validates PLC ladder logic against a virtual dynamic simulation, slashing on-site debugging time by up to 75%.'
      }
    ]
  }
];
