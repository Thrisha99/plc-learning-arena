import { Challenge } from '../types';

export const CURATED_CHALLENGES: Challenge[] = [
  // ==========================================
  // CATEGORY 1: PLC BASICS (1 - 6)
  // ==========================================
  {
    id: 'plc-01',
    title: 'Direct Lamp Control',
    category: 'PLC Basics',
    difficulty: 'easy',
    xpReward: 50,
    description: 'Create ladder logic to illuminate an indicator lamp (O:0/0) when a momentary normally-open start push button (I:0/0) is held down.',
    requirements: [
      'When I:0/0 is TRUE, output O:0/0 must be TRUE.',
      'When I:0/0 is FALSE, output O:0/0 must be FALSE.'
    ],
    inputs: [{ name: 'Push Button', tag: 'I:0/0', type: 'digital', description: 'Momentary NO Start Button' }],
    outputs: [{ name: 'Pilot Lamp', tag: 'O:0/0', type: 'digital', description: 'Green Panel Indicator Lamp' }],
    testCases: [
      { id: 'tc1', name: 'Button Released', inputs: { 'I:0/0': false }, expectedOutputs: { 'O:0/0': false }, description: 'Lamp remains OFF when button is not pressed' },
      { id: 'tc2', name: 'Button Pressed', inputs: { 'I:0/0': true }, expectedOutputs: { 'O:0/0': true }, description: 'Lamp energizes when button is held' },
      { id: 'tc3', name: 'Button Released Again', inputs: { 'I:0/0': false }, expectedOutputs: { 'O:0/0': false }, description: 'Lamp de-energizes immediately' }
    ],
    hints: ['Use a single NO Contact --[ ]-- mapped to I:0/0 feeding an Output Coil --( )-- at O:0/0.']
  },
  {
    id: 'plc-02',
    title: 'Dual Hand Safety Control',
    category: 'PLC Basics',
    difficulty: 'easy',
    xpReward: 50,
    description: 'Implement a two-hand safety anti-tie down interlocking logic for a metal stamping press. Both Left Hand Button (I:0/0) AND Right Hand Button (I:0/1) must be pressed simultaneously to engage the Press Solenoid (O:0/0).',
    requirements: [
      'Both I:0/0 and I:0/1 must be pressed for O:0/0 to activate.',
      'Releasing either button immediately shuts off O:0/0.'
    ],
    inputs: [
      { name: 'Left Hand PB', tag: 'I:0/0', type: 'digital', description: 'Left Operator Button' },
      { name: 'Right Hand PB', tag: 'I:0/1', type: 'digital', description: 'Right Operator Button' }
    ],
    outputs: [{ name: 'Press Solenoid', tag: 'O:0/0', type: 'digital', description: 'Hydraulic Stamping Ram Solenoid' }],
    testCases: [
      { id: 'tc1', name: 'Neither pressed', inputs: { 'I:0/0': false, 'I:0/1': false }, expectedOutputs: { 'O:0/0': false }, description: 'Safe state' },
      { id: 'tc2', name: 'Left only', inputs: { 'I:0/0': true, 'I:0/1': false }, expectedOutputs: { 'O:0/0': false }, description: 'Single button cannot trigger press' },
      { id: 'tc3', name: 'Right only', inputs: { 'I:0/0': false, 'I:0/1': true }, expectedOutputs: { 'O:0/0': false }, description: 'Single button cannot trigger press' },
      { id: 'tc4', name: 'Both engaged', inputs: { 'I:0/0': true, 'I:0/1': true }, expectedOutputs: { 'O:0/0': true }, description: 'Both hands safe, press actuates' }
    ],
    hints: ['Connect two NO contacts in series (AND logic) on rung 0.']
  },
  {
    id: 'plc-03',
    title: 'Inverted Safety Interlock (NC Logic)',
    category: 'PLC Basics',
    difficulty: 'easy',
    xpReward: 50,
    description: 'A cooling fan (O:0/1) should run continuously unless the High Temperature Thermal Switch (I:0/2) trips OPEN. Note that physical thermal switch is NC (closed under normal conditions = TRUE).',
    requirements: [
      'When Thermal Switch I:0/2 is TRUE (healthy), Fan O:0/1 is ON.',
      'When Thermal Switch I:0/2 is FALSE (tripped open), Fan O:0/1 must shut OFF.'
    ],
    inputs: [{ name: 'Thermal Switch', tag: 'I:0/2', type: 'digital', description: 'Fail-Safe NC Overheat Sensor' }],
    outputs: [{ name: 'Cooling Fan', tag: 'O:0/1', type: 'digital', description: 'Exhaust Fan Contactor' }],
    testCases: [
      { id: 'tc1', name: 'Normal Temp', inputs: { 'I:0/2': true }, expectedOutputs: { 'O:0/1': true }, description: 'Healthy closed contact runs the fan' },
      { id: 'tc2', name: 'Overheat Trip', inputs: { 'I:0/2': false }, expectedOutputs: { 'O:0/1': false }, description: 'Wire break or overheat shuts fan off' }
    ],
    hints: ['In PLC ladder logic, if the physical field device is NC and closed, testing it with a NO contact --[ ]-- evaluates to TRUE.']
  },
  {
    id: 'plc-04',
    title: 'Emergency Stop Override Relay',
    category: 'PLC Basics',
    difficulty: 'medium',
    xpReward: 100,
    description: 'A machine Master Control Relay (O:0/2) can only be active if the Emergency Stop E-Stop Mushroom (I:0/3) is healthy (closed = TRUE) AND the Safety Gate Switch (I:0/4) is closed (TRUE).',
    requirements: [
      'Master Control Relay O:0/2 energizes only if E-Stop I:0/3 is TRUE and Gate I:0/4 is TRUE.',
      'If either E-stop or Gate opens, O:0/2 de-energizes instantly.'
    ],
    inputs: [
      { name: 'E-Stop Button', tag: 'I:0/3', type: 'digital', description: 'Field NC E-Stop contact' },
      { name: 'Gate Interlock', tag: 'I:0/4', type: 'digital', description: 'Safety gate magnetic switch' }
    ],
    outputs: [{ name: 'Master Relay', tag: 'O:0/2', type: 'digital', description: 'MCR Safety Contactor' }],
    testCases: [
      { id: 'tc1', name: 'Gate Open', inputs: { 'I:0/3': true, 'I:0/4': false }, expectedOutputs: { 'O:0/2': false }, description: 'Open gate prevents MCR' },
      { id: 'tc2', name: 'All Closed Safe', inputs: { 'I:0/3': true, 'I:0/4': true }, expectedOutputs: { 'O:0/2': true }, description: 'Normal operation' },
      { id: 'tc3', name: 'E-Stop Hit', inputs: { 'I:0/3': false, 'I:0/4': true }, expectedOutputs: { 'O:0/2': false }, description: 'E-Stop breaks circuit' }
    ],
    hints: ['Place I:0/3 and I:0/4 in series before coil O:0/2.']
  },
  {
    id: 'plc-05',
    title: 'OR Selector Circuit (Local / Remote)',
    category: 'PLC Basics',
    difficulty: 'easy',
    xpReward: 50,
    description: 'An alarm siren (O:0/3) must sound if triggered from the Local Operator Panel Button (I:0/0) OR the SCADA Remote Input (I:0/5).',
    requirements: ['If I:0/0 is TRUE OR I:0/5 is TRUE, O:0/3 is TRUE. If both are FALSE, O:0/3 is FALSE.'],
    inputs: [
      { name: 'Local Alarm PB', tag: 'I:0/0', type: 'digital', description: 'Field manual alarm PB' },
      { name: 'Remote SCADA Bit', tag: 'I:0/5', type: 'digital', description: 'SCADA remote trigger' }
    ],
    outputs: [{ name: 'Alarm Siren', tag: 'O:0/3', type: 'digital', description: 'Audible Hooter' }],
    testCases: [
      { id: 'tc1', name: 'Idle', inputs: { 'I:0/0': false, 'I:0/5': false }, expectedOutputs: { 'O:0/3': false }, description: 'Quiet' },
      { id: 'tc2', name: 'Local Active', inputs: { 'I:0/0': true, 'I:0/5': false }, expectedOutputs: { 'O:0/3': true }, description: 'Local PB sounds horn' },
      { id: 'tc3', name: 'Remote Active', inputs: { 'I:0/0': false, 'I:0/5': true }, expectedOutputs: { 'O:0/3': true }, description: 'Remote bit sounds horn' },
      { id: 'tc4', name: 'Both Active', inputs: { 'I:0/0': true, 'I:0/5': true }, expectedOutputs: { 'O:0/3': true }, description: 'Horn active' }
    ],
    hints: ['Use parallel ladder branch (OR logic) with I:0/0 on top and I:0/5 on the branch below.']
  },
  {
    id: 'plc-06',
    title: 'Exclusive OR (XOR) Dual Station Control',
    category: 'PLC Basics',
    difficulty: 'medium',
    xpReward: 100,
    description: 'Create a hallway lighting circuit where either switch Station 1 (I:0/0) or Station 2 (I:0/1) will toggle the light (O:0/0), but turning both to the same state turns the light OFF.',
    requirements: ['Light O:0/0 = (I:0/0 AND NOT I:0/1) OR (NOT I:0/0 AND I:0/1)'],
    inputs: [
      { name: 'Switch A', tag: 'I:0/0', type: 'digital', description: 'Station 1 Toggle' },
      { name: 'Switch B', tag: 'I:0/1', type: 'digital', description: 'Station 2 Toggle' }
    ],
    outputs: [{ name: 'Hallway Light', tag: 'O:0/0', type: 'digital', description: 'Ceiling Lamp' }],
    testCases: [
      { id: 'tc1', name: 'Both Low', inputs: { 'I:0/0': false, 'I:0/1': false }, expectedOutputs: { 'O:0/0': false }, description: 'Light OFF' },
      { id: 'tc2', name: 'A High', inputs: { 'I:0/0': true, 'I:0/1': false }, expectedOutputs: { 'O:0/0': true }, description: 'Light ON' },
      { id: 'tc3', name: 'Both High', inputs: { 'I:0/0': true, 'I:0/1': true }, expectedOutputs: { 'O:0/0': false }, description: 'Light OFF' },
      { id: 'tc4', name: 'B High', inputs: { 'I:0/0': false, 'I:0/1': true }, expectedOutputs: { 'O:0/0': true }, description: 'Light ON' }
    ],
    hints: ['Build an XOR rung: Top branch (I:0/0 NO and I:0/1 NC), parallel branch (I:0/0 NC and I:0/1 NO).']
  },

  // ==========================================
  // CATEGORY 2: LADDER LOGIC (7 - 13)
  // ==========================================
  {
    id: 'plc-07',
    title: 'Classic Motor Start-Stop Seal-In (3-Wire)',
    category: 'Ladder Logic',
    difficulty: 'easy',
    xpReward: 50,
    description: 'Implement standard 3-wire motor latching. Pressing momentary Start (I:0/0) seals in the Motor (O:0/0) through its auxiliary contact. Pressing Stop (I:0/1, field NC wired as normally open in software logic or standard Stop convention) unseals the motor.',
    requirements: [
      'Pressing Start I:0/0 latches Motor O:0/0.',
      'Releasing Start I:0/0 keeps Motor O:0/0 ON.',
      'Pressing Stop I:0/1 unlatches Motor O:0/0.'
    ],
    inputs: [
      { name: 'Start PB', tag: 'I:0/0', type: 'digital', description: 'Momentary NO Start Button' },
      { name: 'Stop PB', tag: 'I:0/1', type: 'digital', description: 'Momentary NC Stop Button (1=pressed)' }
    ],
    outputs: [{ name: 'Main Motor Contactor', tag: 'O:0/0', type: 'digital', description: 'Motor Coil M1' }],
    testCases: [
      { id: 'tc1', name: 'Idle State', inputs: { 'I:0/0': false, 'I:0/1': false }, expectedOutputs: { 'O:0/0': false }, description: 'Motor is off initially' },
      { id: 'tc2', name: 'Start Button Pushed', inputs: { 'I:0/0': true, 'I:0/1': false }, expectedOutputs: { 'O:0/0': true }, description: 'Motor energizes' },
      { id: 'tc3', name: 'Start Released (Seal-In)', inputs: { 'I:0/0': false, 'I:0/1': false }, expectedOutputs: { 'O:0/0': true }, description: 'Motor stays sealed ON' },
      { id: 'tc4', name: 'Stop Pressed', inputs: { 'I:0/0': false, 'I:0/1': true }, expectedOutputs: { 'O:0/0': false }, description: 'Motor drops out' }
    ],
    hints: ['Create an OR branch around Start I:0/0 with contact O:0/0, followed by NC contact of Stop I:0/1.']
  },
  {
    id: 'plc-08',
    title: 'Forward / Reverse Motor Interlocking',
    category: 'Ladder Logic',
    difficulty: 'medium',
    xpReward: 100,
    description: 'Prevent dangerous dead short phase-to-phase faults. Motor Forward (O:0/0) and Motor Reverse (O:0/1) must be electrically interlocked so both can NEVER be energized simultaneously.',
    requirements: [
      'Forward O:0/0 requires Forward PB (I:0/0) AND Reverse contact (O:0/1) to be OFF.',
      'Reverse O:0/1 requires Reverse PB (I:0/1) AND Forward contact (O:0/0) to be OFF.',
      'If both buttons pressed, neither motor runs.'
    ],
    inputs: [
      { name: 'Fwd PB', tag: 'I:0/0', type: 'digital', description: 'Forward Command PB' },
      { name: 'Rev PB', tag: 'I:0/1', type: 'digital', description: 'Reverse Command PB' }
    ],
    outputs: [
      { name: 'Fwd Contactor', tag: 'O:0/0', type: 'digital', description: 'Motor Forward Coil' },
      { name: 'Rev Contactor', tag: 'O:0/1', type: 'digital', description: 'Motor Reverse Coil' }
    ],
    testCases: [
      { id: 'tc1', name: 'Fwd Command', inputs: { 'I:0/0': true, 'I:0/1': false }, expectedOutputs: { 'O:0/0': true, 'O:0/1': false }, description: 'Forward runs' },
      { id: 'tc2', name: 'Both Pressed (Fault Prevention)', inputs: { 'I:0/0': true, 'I:0/1': true }, expectedOutputs: { 'O:0/0': false, 'O:0/1': false }, description: 'Interlock inhibits both' },
      { id: 'tc3', name: 'Rev Command', inputs: { 'I:0/0': false, 'I:0/1': true }, expectedOutputs: { 'O:0/0': false, 'O:0/1': true }, description: 'Reverse runs' }
    ],
    hints: ['Use an NC contact of O:0/1 in the Forward rung, and an NC contact of O:0/0 in the Reverse rung.']
  },
  {
    id: 'plc-09',
    title: 'Latch & Unlatch Retentive Coil Control',
    category: 'Ladder Logic',
    difficulty: 'medium',
    xpReward: 100,
    description: 'Use Latch --(L)-- and Unlatch --(U)-- instructions to control a pump memory bit (B3:0/0). Set PB (I:0/0) latches the bit; Reset PB (I:0/1) unlatches it. Reset must have priority if both are active.',
    requirements: [
      'I:0/0 sets B3:0/0.',
      'I:0/1 clears B3:0/0.',
      'If both I:0/0 and I:0/1 are ON, B3:0/0 must be FALSE (Reset Priority).'
    ],
    inputs: [
      { name: 'Set PB', tag: 'I:0/0', type: 'digital', description: 'Set Latch Pushbutton' },
      { name: 'Reset PB', tag: 'I:0/1', type: 'digital', description: 'Reset Unlatch Pushbutton' }
    ],
    outputs: [{ name: 'Pump State', tag: 'B3:0/0', type: 'digital', description: 'Internal Latched Relay' }],
    testCases: [
      { id: 'tc1', name: 'Set Pulses', inputs: { 'I:0/0': true, 'I:0/1': false }, expectedOutputs: { 'B3:0/0': true }, description: 'Latch sets memory bit' },
      { id: 'tc2', name: 'Set Released', inputs: { 'I:0/0': false, 'I:0/1': false }, expectedOutputs: { 'B3:0/0': true }, description: 'Bit stays latched high' },
      { id: 'tc3', name: 'Reset Active', inputs: { 'I:0/0': false, 'I:0/1': true }, expectedOutputs: { 'B3:0/0': false }, description: 'Unlatch clears bit' },
      { id: 'tc4', name: 'Both Active (Reset Priority)', inputs: { 'I:0/0': true, 'I:0/1': true }, expectedOutputs: { 'B3:0/0': false }, description: 'Reset rung placed after latch enforces reset priority' }
    ],
    hints: ['In PLC ladder scans, the last rung evaluated overrides previous assignments for the same address. Place Unlatch below Latch.']
  },
  {
    id: 'plc-10',
    title: 'One-Shot Rising Edge Pulse (OSR / R_TRIG)',
    category: 'Ladder Logic',
    difficulty: 'hard',
    xpReward: 200,
    description: 'Design a one-shot edge detector. When Part Sensor (I:0/0) transitions from 0 to 1, fire a Strobe Output (O:0/0) for exactly ONE scan cycle, even if the sensor stays blocked for seconds.',
    requirements: [
      'O:0/0 goes TRUE for only 1 scan when I:0/0 transitions 0 -> 1.',
      'O:0/0 must not remain TRUE while I:0/0 stays 1.'
    ],
    inputs: [{ name: 'Part Sensor', tag: 'I:0/0', type: 'digital', description: 'Photoelectric Sensor' }],
    outputs: [{ name: 'Strobe Pulse', tag: 'O:0/0', type: 'digital', description: 'Single Scan Output' }],
    testCases: [
      { id: 'tc1', name: 'Sensor Low', inputs: { 'I:0/0': false }, expectedOutputs: { 'O:0/0': false }, description: 'No pulse' },
      { id: 'tc2', name: 'Leading Edge', inputs: { 'I:0/0': true }, expectedOutputs: { 'O:0/0': true }, description: 'Single scan pulse fires' },
      { id: 'tc3', name: 'Sensor Remains High', inputs: { 'I:0/0': true }, expectedOutputs: { 'O:0/0': false }, description: 'Pulse is extinguished immediately' }
    ],
    hints: ['Store the previous scan state in a memory bit M0.0: Pulse = Input AND NOT(M0.0), followed by M0.0 = Input.']
  },
  {
    id: 'plc-11',
    title: 'Single Pushbutton Toggle (Flip-Flop)',
    category: 'Ladder Logic',
    difficulty: 'hard',
    xpReward: 200,
    description: 'A single momentary push button (I:0/0) toggles an industrial work light (O:0/0). Press 1 -> Light turns ON. Press 2 -> Light turns OFF.',
    requirements: [
      'Each press of I:0/0 inverts the state of O:0/0.',
      'Holding the button does not cause rapid oscillation (chattering).'
    ],
    inputs: [{ name: 'Toggle PB', tag: 'I:0/0', type: 'digital', description: 'Single Push Button' }],
    outputs: [{ name: 'Work Light', tag: 'O:0/0', type: 'digital', description: 'Toggled Light Contactor' }],
    testCases: [
      { id: 'tc1', name: 'Initial State', inputs: { 'I:0/0': false }, expectedOutputs: { 'O:0/0': false }, description: 'OFF' },
      { id: 'tc2', name: 'First Press', inputs: { 'I:0/0': true }, expectedOutputs: { 'O:0/0': true }, description: 'Turns ON' },
      { id: 'tc3', name: 'Button Released', inputs: { 'I:0/0': false }, expectedOutputs: { 'O:0/0': true }, description: 'Stays ON' },
      { id: 'tc4', name: 'Second Press', inputs: { 'I:0/0': true }, expectedOutputs: { 'O:0/0': false }, description: 'Turns OFF' }
    ],
    hints: ['Combine a rising edge detector with a memory latch/unlatch conditional on current light state.']
  },
  {
    id: 'plc-12',
    title: 'Sequential Interlock (Step 1 then Step 2)',
    category: 'Ladder Logic',
    difficulty: 'medium',
    xpReward: 100,
    description: 'In an oil refinery, Lubrication Pump (O:0/0) MUST be confirmed running before Main Compressor (O:0/1) is permitted to start via Compressor Start PB (I:0/1).',
    requirements: [
      'Compressor O:0/1 can only be ON if Lube Pump O:0/0 is ON.',
      'If Lube Pump O:0/0 stops, Compressor O:0/1 must stop immediately.'
    ],
    inputs: [
      { name: 'Lube Run Status', tag: 'I:0/0', type: 'digital', description: 'Lube Pump Aux Contact' },
      { name: 'Compressor PB', tag: 'I:0/1', type: 'digital', description: 'Compressor Start PB' }
    ],
    outputs: [{ name: 'Compressor Run', tag: 'O:0/1', type: 'digital', description: 'Compressor Motor Starter' }],
    testCases: [
      { id: 'tc1', name: 'Compressor PB without Lube', inputs: { 'I:0/0': false, 'I:0/1': true }, expectedOutputs: { 'O:0/1': false }, description: 'Interlock prevents start' },
      { id: 'tc2', name: 'Lube Running + Compressor PB', inputs: { 'I:0/0': true, 'I:0/1': true }, expectedOutputs: { 'O:0/1': true }, description: 'Compressor starts safely' },
      { id: 'tc3', name: 'Lube Fails', inputs: { 'I:0/0': false, 'I:0/1': true }, expectedOutputs: { 'O:0/1': false }, description: 'Immediate trip of compressor' }
    ],
    hints: ['Series contact of I:0/0 in the compressor rung.']
  },
  {
    id: 'plc-13',
    title: 'Cascading Motor Stop (Downstream First)',
    category: 'Ladder Logic',
    difficulty: 'hard',
    xpReward: 200,
    description: 'On a dual-stage transfer system, Conveyor B (O:0/1) receives material from Conveyor A (O:0/0). Stopping Conveyor B must immediately force Conveyor A to stop to avoid material pileups.',
    requirements: [
      'Conveyor A (O:0/0) can only run if Conveyor B (O:0/1) is running.',
      'If Conveyor B stops, Conveyor A stops on the next scan.'
    ],
    inputs: [
      { name: 'Conv A Start', tag: 'I:0/0', type: 'digital', description: 'Conveyor A Start' },
      { name: 'Conv B Run', tag: 'I:0/1', type: 'digital', description: 'Conveyor B Status' }
    ],
    outputs: [{ name: 'Conv A Motor', tag: 'O:0/0', type: 'digital', description: 'Upstream Conveyor' }],
    testCases: [
      { id: 'tc1', name: 'Downstream Stopped', inputs: { 'I:0/0': true, 'I:0/1': false }, expectedOutputs: { 'O:0/0': false }, description: 'Cannot feed stopped conveyor' },
      { id: 'tc2', name: 'Downstream Running', inputs: { 'I:0/0': true, 'I:0/1': true }, expectedOutputs: { 'O:0/0': true }, description: 'Conveyor A feeds smoothly' }
    ],
    hints: ['Check I:0/1 (Conv B Run) as an enable permissive for Conv A.']
  },

  // ==========================================
  // CATEGORY 3: TIMERS (14 - 20)
  // ==========================================
  {
    id: 'plc-14',
    title: 'Pre-Start Warning Horn (TON On-Delay)',
    category: 'Timers',
    difficulty: 'medium',
    xpReward: 100,
    description: 'Before a large industrial baler starts, an acoustic horn must sound. When Start PB (I:0/0) is pressed, Timer T4:0 starts timing (Preset: 5s). Warning Horn (O:0/0) sounds immediately while timing. When Done (T4:0.DN) goes TRUE, Main Baler Motor (O:0/1) starts and Horn stops.',
    requirements: [
      'While T4:0 is timing (TT bit), Horn O:0/0 is ON.',
      'When T4:0 is Done (DN bit), Motor O:0/1 is ON and Horn O:0/0 turns OFF.',
      'Releasing I:0/0 resets the timer.'
    ],
    inputs: [{ name: 'Baler Start PB', tag: 'I:0/0', type: 'digital', description: 'Main Start PB' }],
    outputs: [
      { name: 'Warning Horn', tag: 'O:0/0', type: 'digital', description: 'Pre-start alarm' },
      { name: 'Baler Motor', tag: 'O:0/1', type: 'digital', description: 'Hydraulic Baler Motor' }
    ],
    testCases: [
      { id: 'tc1', name: 'Not Started', inputs: { 'I:0/0': false }, expectedOutputs: { 'O:0/0': false, 'O:0/1': false }, description: 'Idle' },
      { id: 'tc2', name: 'Start Active (Timing phase)', inputs: { 'I:0/0': true, 'T4:0.DN': false, 'T4:0.TT': true }, expectedOutputs: { 'O:0/0': true, 'O:0/1': false }, description: 'Horn sounds warning' },
      { id: 'tc3', name: 'Timer Done', inputs: { 'I:0/0': true, 'T4:0.DN': true, 'T4:0.TT': false }, expectedOutputs: { 'O:0/0': false, 'O:0/1': true }, description: 'Baler motor engages' }
    ],
    hints: ['Connect T4:0.TT to Horn O:0/0, and T4:0.DN to Motor O:0/1.']
  },
  {
    id: 'plc-15',
    title: 'Exhaust Fan Run-On (TOF Off-Delay)',
    category: 'Timers',
    difficulty: 'medium',
    xpReward: 100,
    description: 'A paint spray booth fan (O:0/0) must run while spray gun trigger (I:0/0) is active, and continue running for 10 seconds AFTER the trigger is released to evacuate toxic solvent fumes.',
    requirements: [
      'While I:0/0 is TRUE, Fan O:0/0 is TRUE.',
      'When I:0/0 turns FALSE, Fan O:0/0 remains TRUE until TOF timer T4:1 reaches preset.',
      'Once T4:1.DN drops FALSE, Fan turns OFF.'
    ],
    inputs: [{ name: 'Spray Trigger', tag: 'I:0/0', type: 'digital', description: 'Gun Pressure Switch' }],
    outputs: [{ name: 'Exhaust Fan', tag: 'O:0/0', type: 'digital', description: 'Booth Ventilation Contactor' }],
    testCases: [
      { id: 'tc1', name: 'Trigger Active', inputs: { 'I:0/0': true, 'T4:1.DN': true }, expectedOutputs: { 'O:0/0': true }, description: 'Fan runs during spraying' },
      { id: 'tc2', name: 'Trigger Released (Fume purge)', inputs: { 'I:0/0': false, 'T4:1.DN': true }, expectedOutputs: { 'O:0/0': true }, description: 'Fan continues running' },
      { id: 'tc3', name: 'Purge Complete', inputs: { 'I:0/0': false, 'T4:1.DN': false }, expectedOutputs: { 'O:0/0': false }, description: 'Fan shuts off cleanly' }
    ],
    hints: ['Feed I:0/0 into a TOF instruction T4:1 and drive coil O:0/0 from T4:1.DN.']
  },
  {
    id: 'plc-16',
    title: 'Star-Delta Motor Transition Timer',
    category: 'Timers',
    difficulty: 'hard',
    xpReward: 200,
    description: 'Control a high-power squirrel-cage induction motor starter. On Start (I:0/0), Star Contactor (O:0/0) and Main Contactor (O:0/2) energize. After 5 seconds, Star drops out, and Delta Contactor (O:0/1) energizes.',
    requirements: [
      'Main Contactor O:0/2 remains ON during entire operation.',
      'Star O:0/0 is ON only while timer T4:2 is timing (acc < 5s).',
      'Delta O:0/1 energizes only when timer T4:2 is DONE (acc >= 5s).',
      'Star and Delta must NEVER be ON at the same time.'
    ],
    inputs: [{ name: 'Start PB', tag: 'I:0/0', type: 'digital', description: 'Master Start' }],
    outputs: [
      { name: 'Star Contactor', tag: 'O:0/0', type: 'digital', description: 'Y Contactor' },
      { name: 'Delta Contactor', tag: 'O:0/1', type: 'digital', description: 'Delta Contactor' },
      { name: 'Main Contactor', tag: 'O:0/2', type: 'digital', description: 'Line Contactor' }
    ],
    testCases: [
      { id: 'tc1', name: 'Start (Star Mode)', inputs: { 'I:0/0': true, 'T4:2.DN': false }, expectedOutputs: { 'O:0/0': true, 'O:0/1': false, 'O:0/2': true }, description: 'Reduced voltage start in Star' },
      { id: 'tc2', name: 'Transition (Delta Mode)', inputs: { 'I:0/0': true, 'T4:2.DN': true }, expectedOutputs: { 'O:0/0': false, 'O:0/1': true, 'O:0/2': true }, description: 'Full voltage run in Delta' },
      { id: 'tc3', name: 'Stop', inputs: { 'I:0/0': false, 'T4:2.DN': false }, expectedOutputs: { 'O:0/0': false, 'O:0/1': false, 'O:0/2': false }, description: 'All contactors de-energized' }
    ],
    hints: ['Rung 1: I:0/0 -> TON T4:2 and O:0/2. Rung 2: I:0/0 AND NOT(T4:2.DN) -> Star O:0/0. Rung 3: I:0/0 AND T4:2.DN -> Delta O:0/1.']
  },
  {
    id: 'plc-17',
    title: 'Dual-Timer Flashing Beacon (1Hz Oscillator)',
    category: 'Timers',
    difficulty: 'hard',
    xpReward: 200,
    description: 'Implement a repeating pulse generator using two interconnected TON timers (T4:3 ON timer, T4:4 OFF timer) to flash an obstruction strobe (O:0/0) at 1 second ON and 1 second OFF whenever Master Switch (I:0/0) is closed.',
    requirements: [
      'When I:0/0 is TRUE, Beacon O:0/0 alternates 1s ON and 1s OFF indefinitely.',
      'When I:0/0 is FALSE, Beacon O:0/0 is OFF and timers reset.'
    ],
    inputs: [{ name: 'Strobe Enable', tag: 'I:0/0', type: 'digital', description: 'System Run Switch' }],
    outputs: [{ name: 'Warning Strobe', tag: 'O:0/0', type: 'digital', description: 'Yellow Xenon Flasher' }],
    testCases: [
      { id: 'tc1', name: 'Disabled', inputs: { 'I:0/0': false, 'T4:3.DN': false, 'T4:4.DN': false }, expectedOutputs: { 'O:0/0': false }, description: 'Dark' },
      { id: 'tc2', name: 'ON Phase', inputs: { 'I:0/0': true, 'T4:3.DN': false, 'T4:4.DN': false }, expectedOutputs: { 'O:0/0': true }, description: 'Flash ON period' },
      { id: 'tc3', name: 'OFF Phase', inputs: { 'I:0/0': true, 'T4:3.DN': true, 'T4:4.DN': false }, expectedOutputs: { 'O:0/0': false }, description: 'Flash OFF period' }
    ],
    hints: ['Timer 1 enables when Timer 2 is NOT done. Timer 2 runs when Timer 1 is done. Strobe is energized while Timer 1 is timing.']
  },
  {
    id: 'plc-18',
    title: 'Pneumatic Cylinder Dwell Timer',
    category: 'Timers',
    difficulty: 'medium',
    xpReward: 100,
    description: 'A hot heat-staking stamping press must advance when Part In Place (I:0/0) is confirmed, dwell for 3 seconds under pressure, and then retract (O:0/1).',
    requirements: [
      'Extend Solenoid O:0/0 fires when Part In Place I:0/0 is TRUE and T4:5 is NOT done.',
      'When T4:5 is Done, Extend Solenoid O:0/0 drops and Retract Solenoid O:0/1 activates.'
    ],
    inputs: [{ name: 'Part Present', tag: 'I:0/0', type: 'digital', description: 'Jig clamp sensor' }],
    outputs: [
      { name: 'Extend Solenoid', tag: 'O:0/0', type: 'digital', description: 'Valve A' },
      { name: 'Retract Solenoid', tag: 'O:0/1', type: 'digital', description: 'Valve B' }
    ],
    testCases: [
      { id: 'tc1', name: 'Extending & Dwell', inputs: { 'I:0/0': true, 'T4:5.DN': false }, expectedOutputs: { 'O:0/0': true, 'O:0/1': false }, description: 'Pressing' },
      { id: 'tc2', name: 'Dwell Elapsed', inputs: { 'I:0/0': true, 'T4:5.DN': true }, expectedOutputs: { 'O:0/0': false, 'O:0/1': true }, description: 'Retracting' }
    ],
    hints: ['Use T4:5.DN normally closed to cut Extend, and normally open to energize Retract.']
  },
  {
    id: 'plc-19',
    title: 'Conveyor Jam Detection Timer',
    category: 'Timers',
    difficulty: 'medium',
    xpReward: 100,
    description: 'If a package continuously blocks a photocell (I:0/0) for more than 4 seconds while Conveyor Run (I:0/1) is active, trigger Conveyor Jam Alarm (O:0/0) and stop Conveyor Drive (O:0/1).',
    requirements: [
      'Normal conveyor runs O:0/1 = TRUE if I:0/1 is TRUE and Jam Alarm O:0/0 is FALSE.',
      'If I:0/0 is blocked for > 4s, Jam Alarm O:0/0 latches TRUE and Conveyor O:0/1 trips FALSE.'
    ],
    inputs: [
      { name: 'Photo Sensor', tag: 'I:0/0', type: 'digital', description: 'Discharge Eye' },
      { name: 'Conveyor Run Command', tag: 'I:0/1', type: 'digital', description: 'Line Run PB' }
    ],
    outputs: [
      { name: 'Jam Alarm', tag: 'O:0/0', type: 'digital', description: 'Red Fault Light' },
      { name: 'Conveyor Drive', tag: 'O:0/1', type: 'digital', description: 'Motor Starter' }
    ],
    testCases: [
      { id: 'tc1', name: 'Normal Passing Box', inputs: { 'I:0/0': true, 'I:0/1': true, 'T4:6.DN': false }, expectedOutputs: { 'O:0/0': false, 'O:0/1': true }, description: 'Box passing through' },
      { id: 'tc2', name: 'Box Jammed (>4s)', inputs: { 'I:0/0': true, 'I:0/1': true, 'T4:6.DN': true }, expectedOutputs: { 'O:0/0': true, 'O:0/1': false }, description: 'Jam detected, safety shutdown' }
    ],
    hints: ['Timer T4:6 counts when I:0/0 is true. T4:6.DN sets Jam Alarm.']
  },
  {
    id: 'plc-20',
    title: 'Lubrication Interval Pulse Generator',
    category: 'Timers',
    difficulty: 'hard',
    xpReward: 200,
    description: 'An automatic CNC guide rail lubricator must pump oil (O:0/0) for 10 seconds every 1 hour (simulated as 10s OFF, 2s ON) while CNC Spindle (I:0/0) is running.',
    requirements: [
      'While Spindle I:0/0 is OFF, Lube Pump O:0/0 is OFF.',
      'While Spindle I:0/0 is ON, cycle between rest period (Pump OFF) and active squirt (Pump ON).'
    ],
    inputs: [{ name: 'Spindle Running', tag: 'I:0/0', type: 'digital', description: 'CNC Interlock Status' }],
    outputs: [{ name: 'Oil Injector Pump', tag: 'O:0/0', type: 'digital', description: 'Hydraulic Metering Solenoid' }],
    testCases: [
      { id: 'tc1', name: 'Spindle Off', inputs: { 'I:0/0': false, 'T4:7.DN': false }, expectedOutputs: { 'O:0/0': false }, description: 'No lube when stopped' },
      { id: 'tc2', name: 'Lube Squirt Active', inputs: { 'I:0/0': true, 'T4:7.DN': true, 'T4:8.DN': false }, expectedOutputs: { 'O:0/0': true }, description: 'Injecting oil' }
    ],
    hints: ['Use self-resetting cascading timers to build the cycle.']
  },

  // ==========================================
  // CATEGORY 4: COUNTERS (21 - 27)
  // ==========================================
  {
    id: 'plc-21',
    title: 'Batch Part Counter (CTU Batch = 10)',
    category: 'Counters',
    difficulty: 'medium',
    xpReward: 100,
    description: 'Count manufactured parts passing sensor (I:0/0). When count reaches 10, stop Infeed Conveyor (O:0/0) and turn on "Batch Complete" Light (O:0/1). Reset PB (I:0/1) resets count to 0.',
    requirements: [
      'Each low-to-high transition of I:0/0 increments Counter C5:0.',
      'When C5:0.DN is TRUE (ACC >= 10), O:0/0 is FALSE and O:0/1 is TRUE.',
      'I:0/1 executes RES C5:0.'
    ],
    inputs: [
      { name: 'Part Sensor', tag: 'I:0/0', type: 'digital', description: 'Optical Through-Beam Sensor' },
      { name: 'Batch Reset PB', tag: 'I:0/1', type: 'digital', description: 'Operator Reset Button' }
    ],
    outputs: [
      { name: 'Infeed Conveyor', tag: 'O:0/0', type: 'digital', description: 'Motor' },
      { name: 'Batch Done Lamp', tag: 'O:0/1', type: 'digital', description: 'Blue Indicator' }
    ],
    testCases: [
      { id: 'tc1', name: 'Counting in progress', inputs: { 'I:0/0': false, 'I:0/1': false, 'C5:0.DN': false }, expectedOutputs: { 'O:0/0': true, 'O:0/1': false }, description: 'Conveyor moving' },
      { id: 'tc2', name: 'Batch of 10 Reached', inputs: { 'I:0/0': true, 'I:0/1': false, 'C5:0.DN': true }, expectedOutputs: { 'O:0/0': false, 'O:0/1': true }, description: 'Batch done, line pauses' }
    ],
    hints: ['Use CTU with Preset 10. NC of C5:0.DN drives Infeed Conveyor O:0/0. NO of C5:0.DN drives Done Lamp O:0/1.']
  },
  {
    id: 'plc-22',
    title: 'Multi-Level Car Parking Counter (CTUD)',
    category: 'Counters',
    difficulty: 'hard',
    xpReward: 200,
    description: 'A multi-story parking garage has a capacity of 50 cars. Entrance Sensor (I:0/0) counts UP. Exit Sensor (I:0/1) counts DOWN. When capacity is full (C5:1.DN = TRUE), "LOT FULL" Sign (O:0/0) lights up and Entrance Barrier Motor (O:0/1) is disabled.',
    requirements: [
      'I:0/0 increments C5:1 (CU).',
      'I:0/1 decrements C5:1 (CD).',
      'If C5:1.DN is TRUE (ACC >= 50), LOT FULL Sign O:0/0 is ON.',
      'Barrier Motor O:0/1 can only open if Lot is NOT full (NOT C5:1.DN).'
    ],
    inputs: [
      { name: 'Entry Loop', tag: 'I:0/0', type: 'digital', description: 'Entrance Inductive Loop' },
      { name: 'Exit Loop', tag: 'I:0/1', type: 'digital', description: 'Exit Inductive Loop' }
    ],
    outputs: [
      { name: 'Lot Full Sign', tag: 'O:0/0', type: 'digital', description: 'Red Neon Display' },
      { name: 'Barrier Enable', tag: 'O:0/1', type: 'digital', description: 'Gate Motor Relays' }
    ],
    testCases: [
      { id: 'tc1', name: 'Spaces Available', inputs: { 'I:0/0': false, 'I:0/1': false, 'C5:1.DN': false }, expectedOutputs: { 'O:0/0': false, 'O:0/1': true }, description: 'Barrier allowed to raise' },
      { id: 'tc2', name: 'Lot at 50 Cars', inputs: { 'I:0/0': false, 'I:0/1': false, 'C5:1.DN': true }, expectedOutputs: { 'O:0/0': true, 'O:0/1': false }, description: 'Lot full, gate locked' }
    ],
    hints: ['Use an Up/Down Counter (CTUD) at address C5:1 with Preset 50.']
  },
  {
    id: 'plc-23',
    title: 'Defective Product Diverter Counter',
    category: 'Counters',
    difficulty: 'medium',
    xpReward: 100,
    description: 'When Quality Reject Camera (I:0/0) detects a defective can, energize Diverter Solenoid (O:0/0) immediately to kick it into the scrap bin, and increment Scrap Counter C5:2.',
    requirements: [
      'I:0/0 fires Diverter Solenoid O:0/0.',
      'Counter C5:2 increments on each reject pulse.'
    ],
    inputs: [
      { name: 'Reject Vision Strobe', tag: 'I:0/0', type: 'digital', description: 'Cognex Vision Camera Strobe' },
      { name: 'Shift Reset PB', tag: 'I:0/1', type: 'digital', description: 'Shift Reset PB' }
    ],
    outputs: [{ name: 'Pneumatic Reject Diverter', tag: 'O:0/0', type: 'digital', description: 'Air Blow Solenoid' }],
    testCases: [
      { id: 'tc1', name: 'Pass Can', inputs: { 'I:0/0': false }, expectedOutputs: { 'O:0/0': false }, description: 'Can continues on line' },
      { id: 'tc2', name: 'Reject Can', inputs: { 'I:0/0': true }, expectedOutputs: { 'O:0/0': true }, description: 'Pneumatic blow kick activated' }
    ],
    hints: ['Map I:0/0 directly to O:0/0 and simultaneously to CTU C5:2.']
  },
  {
    id: 'plc-24',
    title: 'Tool Wear Maintenance Counter',
    category: 'Counters',
    difficulty: 'hard',
    xpReward: 200,
    description: 'A CNC drill bit must be replaced every 500 holes drilled. Each drill cycle completion (I:0/0) increments counter C5:3. When count reaches 500, lock out Cycle Start (O:0/0) and illuminate Tool Change Warning Lamp (O:0/1).',
    requirements: [
      'Counter C5:3 preset = 500.',
      'When C5:3.DN is FALSE, CNC Cycle Permissive O:0/0 is TRUE.',
      'When C5:3.DN is TRUE, CNC Cycle Permissive O:0/0 is FALSE and Warning Lamp O:0/1 is TRUE.'
    ],
    inputs: [
      { name: 'Drill Cycle Finished', tag: 'I:0/0', type: 'digital', description: 'Spindle Retracted Sensor' },
      { name: 'Tool Changed Acknowledge', tag: 'I:0/1', type: 'digital', description: 'Key Switch Reset' }
    ],
    outputs: [
      { name: 'CNC Permissive', tag: 'O:0/0', type: 'digital', description: 'CNC Interlock Enable' },
      { name: 'Tool Warning Lamp', tag: 'O:0/1', type: 'digital', description: 'Amber Flashing Lamp' }
    ],
    testCases: [
      { id: 'tc1', name: 'Normal Tool Life', inputs: { 'I:0/0': false, 'C5:3.DN': false }, expectedOutputs: { 'O:0/0': true, 'O:0/1': false }, description: 'Safe to machine' },
      { id: 'tc2', name: '500 Cycles Met', inputs: { 'I:0/0': false, 'C5:3.DN': true }, expectedOutputs: { 'O:0/0': false, 'O:0/1': true }, description: 'Machining locked out for blade swap' }
    ],
    hints: ['Check C5:3.DN with NC contact for permissive O:0/0 and NO contact for warning O:0/1.']
  },
  {
    id: 'plc-25',
    title: 'Automatic Palletizer Layer Stacker',
    category: 'Counters',
    difficulty: 'expert',
    xpReward: 500,
    description: 'Stack boxes onto a pallet. Count 4 boxes per layer (C5:4). When layer is complete, trigger Pusher Ram (O:0/0). Count 5 layers per pallet (C5:5). When 5 layers are reached, eject the full pallet (O:0/1) and reset both counters.',
    requirements: [
      'Box Sensor (I:0/0) triggers C5:4 (preset 4).',
      'C5:4.DN triggers Pusher Ram O:0/0 and increments C5:5 (preset 5).',
      'When C5:5.DN is reached, trigger Pallet Eject O:0/1 and reset C5:4 and C5:5.'
    ],
    inputs: [
      { name: 'Box Infeed Sensor', tag: 'I:0/0', type: 'digital', description: 'Photoelectric Sensor' },
      { name: 'Pallet Cleared Switch', tag: 'I:0/1', type: 'digital', description: 'Discharge Turntable Switch' }
    ],
    outputs: [
      { name: 'Layer Pusher Ram', tag: 'O:0/0', type: 'digital', description: 'Hydraulic Sweep Cylinder' },
      { name: 'Pallet Discharge', tag: 'O:0/1', type: 'digital', description: 'Motorized Roller Conveyor' }
    ],
    testCases: [
      { id: 'tc1', name: 'Layer Incomplete', inputs: { 'C5:4.DN': false, 'C5:5.DN': false }, expectedOutputs: { 'O:0/0': false, 'O:0/1': false }, description: 'Accumulating boxes' },
      { id: 'tc2', name: 'Layer Complete (4 boxes)', inputs: { 'C5:4.DN': true, 'C5:5.DN': false }, expectedOutputs: { 'O:0/0': true, 'O:0/1': false }, description: 'Pusher pushes layer' },
      { id: 'tc3', name: 'Pallet Complete (5 layers)', inputs: { 'C5:4.DN': true, 'C5:5.DN': true }, expectedOutputs: { 'O:0/0': false, 'O:0/1': true }, description: 'Pallet discharged to wrapper' }
    ],
    hints: ['Cascade two CTU counters: the done bit of C5:4 feeds the count input of C5:5.']
  },
  {
    id: 'plc-26',
    title: 'Inspection Reject Rate Threshold Trip',
    category: 'Counters',
    difficulty: 'hard',
    xpReward: 200,
    description: 'If 3 consecutive bad parts are flagged by Quality Sensor (I:0/0) without a good part (I:0/1) in between, halt the machine line (O:0/0) for operator investigation.',
    requirements: [
      'Bad Part I:0/0 increments C5:6 (preset 3).',
      'Good Part I:0/1 RESETS counter C5:6 to 0.',
      'If C5:6.DN is TRUE, Line Emergency Trip O:0/0 is TRUE.'
    ],
    inputs: [
      { name: 'Bad Part Flag', tag: 'I:0/0', type: 'digital', description: 'Reject sensor' },
      { name: 'Good Part Flag', tag: 'I:0/1', type: 'digital', description: 'Good sensor' }
    ],
    outputs: [{ name: 'Line Trip Relay', tag: 'O:0/0', type: 'digital', description: 'Safety shutdown' }],
    testCases: [
      { id: 'tc1', name: 'Good parts passing', inputs: { 'I:0/0': false, 'I:0/1': true, 'C5:6.DN': false }, expectedOutputs: { 'O:0/0': false }, description: 'Line running normal' },
      { id: 'tc2', name: '3 Bad Parts in a Row', inputs: { 'I:0/0': true, 'I:0/1': false, 'C5:6.DN': true }, expectedOutputs: { 'O:0/0': true }, description: 'Line trip tripped' }
    ],
    hints: ['CTU C5:6 preset 3. Good part I:0/1 resets C5:6 immediately. C5:6.DN sets O:0/0.']
  },
  {
    id: 'plc-27',
    title: 'High-Speed Encoder Cam Pulse Counter',
    category: 'Counters',
    difficulty: 'hard',
    xpReward: 200,
    description: 'An incremental optical encoder generates 360 pulses per mechanical revolution. When the encoder count C5:7 reaches index mark 180 (top dead center), trigger Glue Injection Valve (O:0/0) until index mark 200.',
    requirements: [
      'Glue Valve O:0/0 turns ON when Encoder count is between 180 and 200.',
      'Otherwise, Glue Valve O:0/0 is OFF.'
    ],
    inputs: [{ name: 'Encoder In Window Flag', tag: 'I:0/0', type: 'digital', description: 'Comparison window active' }],
    outputs: [{ name: 'Glue Injection Valve', tag: 'O:0/0', type: 'digital', description: 'Hot Melt Dispenser' }],
    testCases: [
      { id: 'tc1', name: 'Outside window', inputs: { 'I:0/0': false }, expectedOutputs: { 'O:0/0': false }, description: 'Glue off' },
      { id: 'tc2', name: 'Inside window', inputs: { 'I:0/0': true }, expectedOutputs: { 'O:0/0': true }, description: 'Precise glue squirt' }
    ],
    hints: ['Use limit comparison instructions (LIM) or window flag contact mapped to coil O:0/0.']
  },

  // ==========================================
  // CATEGORY 5: SENSORS (28 - 34)
  // ==========================================
  {
    id: 'plc-28',
    title: 'Inductive Proximity Metal Sorter',
    category: 'Sensors',
    difficulty: 'easy',
    xpReward: 50,
    description: 'Parts on a conveyor pass an inductive proximity sensor (I:0/0) which only senses metallic parts, and a diffuse optical sensor (I:0/1) which detects all parts. When a part is metallic (both I:0/0 and I:0/1 TRUE), activate Metal Diverter Gate (O:0/0).',
    requirements: [
      'If Metal Sensor I:0/0 is TRUE AND Optical Sensor I:0/1 is TRUE, Diverter O:0/0 is TRUE.',
      'If only Optical Sensor I:0/1 is TRUE (plastic part), Diverter O:0/0 is FALSE.'
    ],
    inputs: [
      { name: 'Inductive Sensor', tag: 'I:0/0', type: 'digital', description: 'Detects ferrous metal' },
      { name: 'Optical Sensor', tag: 'I:0/1', type: 'digital', description: 'Detects any object' }
    ],
    outputs: [{ name: 'Metal Diverter', tag: 'O:0/0', type: 'digital', description: 'Pneumatic Deflector' }],
    testCases: [
      { id: 'tc1', name: 'Plastic Block', inputs: { 'I:0/0': false, 'I:0/1': true }, expectedOutputs: { 'O:0/0': false }, description: 'Plastic travels straight' },
      { id: 'tc2', name: 'Steel Block', inputs: { 'I:0/0': true, 'I:0/1': true }, expectedOutputs: { 'O:0/0': true }, description: 'Steel diverted to metal bin' }
    ],
    hints: ['Connect I:0/0 and I:0/1 in series to coil O:0/0.']
  },
  {
    id: 'plc-29',
    title: 'Dual Limit Switch End-of-Travel Interlock',
    category: 'Sensors',
    difficulty: 'medium',
    xpReward: 100,
    description: 'A linear gantry actuator travels between Forward Limit Switch (I:0/0) and Reverse Limit Switch (I:0/1). When Forward Limit is hit, Forward Motor (O:0/0) must immediately stop. When Reverse Limit is hit, Reverse Motor (O:0/1) must immediately stop.',
    requirements: [
      'Forward Motor O:0/0 can only run if Fwd PB (I:0/2) is pressed AND Forward Limit (I:0/0) is FALSE (not struck).',
      'Reverse Motor O:0/1 can only run if Rev PB (I:0/3) is pressed AND Reverse Limit (I:0/1) is FALSE.'
    ],
    inputs: [
      { name: 'Forward Limit Switch', tag: 'I:0/0', type: 'digital', description: 'Max Forward Over-travel' },
      { name: 'Reverse Limit Switch', tag: 'I:0/1', type: 'digital', description: 'Max Reverse Over-travel' },
      { name: 'Fwd PB', tag: 'I:0/2', type: 'digital', description: 'Operator Fwd' },
      { name: 'Rev PB', tag: 'I:0/3', type: 'digital', description: 'Operator Rev' }
    ],
    outputs: [
      { name: 'Fwd Motor', tag: 'O:0/0', type: 'digital', description: 'Gantry Forward Drive' },
      { name: 'Rev Motor', tag: 'O:0/1', type: 'digital', description: 'Gantry Reverse Drive' }
    ],
    testCases: [
      { id: 'tc1', name: 'Drive Forward Mid-stroke', inputs: { 'I:0/0': false, 'I:0/1': false, 'I:0/2': true, 'I:0/3': false }, expectedOutputs: { 'O:0/0': true, 'O:0/1': false }, description: 'Moving forward' },
      { id: 'tc2', name: 'Forward Limit Reached', inputs: { 'I:0/0': true, 'I:0/1': false, 'I:0/2': true, 'I:0/3': false }, expectedOutputs: { 'O:0/0': false, 'O:0/1': false }, description: 'Limit switch halts forward motion' },
      { id: 'tc3', name: 'Back Away in Reverse', inputs: { 'I:0/0': true, 'I:0/1': false, 'I:0/2': false, 'I:0/3': true }, expectedOutputs: { 'O:0/0': false, 'O:0/1': true }, description: 'Allowed to reverse off limit' }
    ],
    hints: ['Place NC contact of I:0/0 in the Forward rung, and NC contact of I:0/1 in the Reverse rung.']
  },
  {
    id: 'plc-30',
    title: 'Safety Light Curtain Guarding Logic',
    category: 'Sensors',
    difficulty: 'hard',
    xpReward: 200,
    description: 'An optical safety light curtain guards a robotic weld cell. Light Curtain OSSD Signal (I:0/0) is TRUE when clear. If an operator breaks the light beam (I:0/0 = FALSE), Robot Cycle Permissive (O:0/0) must immediately drop out, requiring a Manual Reset PB (I:0/1) to resume.',
    requirements: [
      'If Light Curtain I:0/0 goes FALSE, Robot Permissive O:0/0 drops out immediately.',
      'Even when curtain clears (I:0/0 returns TRUE), O:0/0 must NOT re-energize until Manual Reset I:0/1 is pressed.'
    ],
    inputs: [
      { name: 'Light Curtain OSSD', tag: 'I:0/0', type: 'digital', description: 'Safety Light Curtain output' },
      { name: 'Safety Reset PB', tag: 'I:0/1', type: 'digital', description: 'Blue Reset Button' }
    ],
    outputs: [{ name: 'Robot Permissive', tag: 'O:0/0', type: 'digital', description: 'Safety Master Relay' }],
    testCases: [
      { id: 'tc1', name: 'Normal Working', inputs: { 'I:0/0': true, 'I:0/1': true }, expectedOutputs: { 'O:0/0': true }, description: 'System enabled after reset' },
      { id: 'tc2', name: 'Beam Broken', inputs: { 'I:0/0': false, 'I:0/1': false }, expectedOutputs: { 'O:0/0': false }, description: 'Emergency safety shutdown' },
      { id: 'tc3', name: 'Beam Restored without Reset', inputs: { 'I:0/0': true, 'I:0/1': false }, expectedOutputs: { 'O:0/0': false }, description: 'Requires deliberate manual reset' }
    ],
    hints: ['Implement a seal-in circuit on O:0/0: (Reset I:0/1 OR O:0/0) AND Curtain I:0/0.']
  },
  {
    id: 'plc-31',
    title: 'Ultrasonic Liquid Level High-Low Pump Control',
    category: 'Sensors',
    difficulty: 'medium',
    xpReward: 100,
    description: 'Control a drainage sump pump using Low Level Float (I:0/0) and High Level Float (I:0/1). When water rises to High Level (I:0/1), Sump Pump (O:0/0) starts and continues running until water drops below Low Level (I:0/0).',
    requirements: [
      'Pump O:0/0 starts when High Float I:0/1 is TRUE.',
      'Pump O:0/0 keeps running until Low Float I:0/0 becomes FALSE.',
      'If water is below Low Float, Pump cannot run.'
    ],
    inputs: [
      { name: 'Low Level Float', tag: 'I:0/0', type: 'digital', description: 'Bottom Float (TRUE = water present)' },
      { name: 'High Level Float', tag: 'I:0/1', type: 'digital', description: 'Top Float (TRUE = tank full)' }
    ],
    outputs: [{ name: 'Sump Pump Motor', tag: 'O:0/0', type: 'digital', description: 'Submersible Pump' }],
    testCases: [
      { id: 'tc1', name: 'Dry Tank', inputs: { 'I:0/0': false, 'I:0/1': false }, expectedOutputs: { 'O:0/0': false }, description: 'Pump OFF' },
      { id: 'tc2', name: 'Water Reaches High Float', inputs: { 'I:0/0': true, 'I:0/1': true }, expectedOutputs: { 'O:0/0': true }, description: 'Pump starts pumping down' },
      { id: 'tc3', name: 'Water Falling (Between High & Low)', inputs: { 'I:0/0': true, 'I:0/1': false }, expectedOutputs: { 'O:0/0': true }, description: 'Pump continues draining' },
      { id: 'tc4', name: 'Water Below Low Float', inputs: { 'I:0/0': false, 'I:0/1': false }, expectedOutputs: { 'O:0/0': false }, description: 'Pump stops, prevents dry run' }
    ],
    hints: ['Seal-in circuit: (High I:0/1 OR Pump O:0/0) AND Low I:0/0.']
  },
  {
    id: 'plc-32',
    title: 'Capacitive Level Sensor Empty Hopper Alarm',
    category: 'Sensors',
    difficulty: 'easy',
    xpReward: 50,
    description: 'A grain hopper has a capacitive sensor (I:0/0) at the bottom. When grain covers the sensor, I:0/0 is TRUE. When hopper runs empty, I:0/0 drops to FALSE. Flash Low Grain Alarm (O:0/0) when empty.',
    requirements: [
      'When I:0/0 is FALSE (empty), Alarm O:0/0 is TRUE.',
      'When I:0/0 is TRUE (grain present), Alarm O:0/0 is FALSE.'
    ],
    inputs: [{ name: 'Hopper Grain Sensor', tag: 'I:0/0', type: 'digital', description: 'Capacitive Sensor' }],
    outputs: [{ name: 'Low Grain Alarm', tag: 'O:0/0', type: 'digital', description: 'Control Room Warning' }],
    testCases: [
      { id: 'tc1', name: 'Hopper Full', inputs: { 'I:0/0': true }, expectedOutputs: { 'O:0/0': false }, description: 'Normal state' },
      { id: 'tc2', name: 'Hopper Empty', inputs: { 'I:0/0': false }, expectedOutputs: { 'O:0/0': true }, description: 'Low level alarm trips' }
    ],
    hints: ['Use an NC contact of I:0/0 feeding output coil O:0/0.']
  },
  {
    id: 'plc-33',
    title: 'Rotary Cam Limit Switch Sequencing',
    category: 'Sensors',
    difficulty: 'hard',
    xpReward: 200,
    description: 'On a mechanical stamping press, Cam Switch 1 (I:0/0) closes during 0-90 degrees to clamp sheet metal (O:0/0). Cam Switch 2 (I:0/1) closes during 90-180 degrees to lubricate the die (O:0/1). Cam Switch 3 (I:0/2) closes during 270-360 degrees to trigger scrap air eject (O:0/2).',
    requirements: [
      'Clamp O:0/0 energizes only when I:0/0 is TRUE.',
      'Lube O:0/1 energizes only when I:0/1 is TRUE.',
      'Air Eject O:0/2 energizes only when I:0/2 is TRUE.'
    ],
    inputs: [
      { name: 'Cam 1 (0-90 deg)', tag: 'I:0/0', type: 'digital', description: 'Clamp Cam' },
      { name: 'Cam 2 (90-180 deg)', tag: 'I:0/1', type: 'digital', description: 'Lube Cam' },
      { name: 'Cam 3 (270-360 deg)', tag: 'I:0/2', type: 'digital', description: 'Eject Cam' }
    ],
    outputs: [
      { name: 'Clamp Cylinder', tag: 'O:0/0', type: 'digital', description: 'Workpiece Clamp' },
      { name: 'Die Lubricator', tag: 'O:0/1', type: 'digital', description: 'Oil spray' },
      { name: 'Scrap Air Eject', tag: 'O:0/2', type: 'digital', description: 'Blowout valve' }
    ],
    testCases: [
      { id: 'tc1', name: 'Position 45 deg', inputs: { 'I:0/0': true, 'I:0/1': false, 'I:0/2': false }, expectedOutputs: { 'O:0/0': true, 'O:0/1': false, 'O:0/2': false }, description: 'Clamp active' },
      { id: 'tc2', name: 'Position 120 deg', inputs: { 'I:0/0': false, 'I:0/1': true, 'I:0/2': false }, expectedOutputs: { 'O:0/0': false, 'O:0/1': true, 'O:0/2': false }, description: 'Lubrication active' },
      { id: 'tc3', name: 'Position 300 deg', inputs: { 'I:0/0': false, 'I:0/1': false, 'I:0/2': true }, expectedOutputs: { 'O:0/0': false, 'O:0/1': false, 'O:0/2': true }, description: 'Air eject active' }
    ],
    hints: ['Create 3 independent rungs mapping each cam switch to its respective actuator.']
  },
  {
    id: 'plc-34',
    title: 'Analog Temperature Window Comparator',
    category: 'Sensors',
    difficulty: 'hard',
    xpReward: 200,
    description: 'An analog RTD temperature sensor feeds an industrial curing oven. When temperature is in the optimum cure band (In Band Flag I:0/0 is TRUE), Green Process Light (O:0/0) is ON. If Under-Temp (I:0/1), Heater (O:0/1) is ON. If Over-Temp (I:0/2), Cooling Blower (O:0/2) is ON.',
    requirements: [
      'In Band I:0/0 -> Process Light O:0/0 = TRUE.',
      'Under-Temp I:0/1 -> Heater O:0/1 = TRUE.',
      'Over-Temp I:0/2 -> Cooling Fan O:0/2 = TRUE.'
    ],
    inputs: [
      { name: 'In Range Flag', tag: 'I:0/0', type: 'digital', description: '60C - 80C Band' },
      { name: 'Under Temp Flag', tag: 'I:0/1', type: 'digital', description: '< 60C' },
      { name: 'Over Temp Flag', tag: 'I:0/2', type: 'digital', description: '> 80C' }
    ],
    outputs: [
      { name: 'Process OK Lamp', tag: 'O:0/0', type: 'digital', description: 'Green LED' },
      { name: 'Heater Relay', tag: 'O:0/1', type: 'digital', description: 'Heating Elements' },
      { name: 'Cooling Blower', tag: 'O:0/2', type: 'digital', description: 'Exhaust Fan' }
    ],
    testCases: [
      { id: 'tc1', name: 'Under Temp', inputs: { 'I:0/0': false, 'I:0/1': true, 'I:0/2': false }, expectedOutputs: { 'O:0/0': false, 'O:0/1': true, 'O:0/2': false }, description: 'Heating' },
      { id: 'tc2', name: 'At Target Temp', inputs: { 'I:0/0': true, 'I:0/1': false, 'I:0/2': false }, expectedOutputs: { 'O:0/0': true, 'O:0/1': false, 'O:0/2': false }, description: 'Optimum cure' },
      { id: 'tc3', name: 'Over Temp', inputs: { 'I:0/0': false, 'I:0/1': false, 'I:0/2': true }, expectedOutputs: { 'O:0/0': false, 'O:0/1': false, 'O:0/2': true }, description: 'Cooling down' }
    ],
    hints: ['Drive each output directly from the respective comparator status flag.']
  },

  // ==========================================
  // CATEGORY 6: MOTORS (35 - 40)
  // ==========================================
  {
    id: 'plc-35',
    title: 'DOL Motor Starter with Overload Fault Trip',
    category: 'Motors',
    difficulty: 'easy',
    xpReward: 50,
    description: 'Standard Direct-On-Line (DOL) motor starter. Start PB (I:0/0), Stop PB (I:0/1). A bimetallic thermal overload relay contact (I:0/2) is closed in normal condition (TRUE). If an overload occurs (I:0/2 = FALSE), motor (O:0/0) must trip immediately and Overload Light (O:0/1) must illuminate.',
    requirements: [
      'Motor O:0/0 runs when started, seals in, and stops if I:0/1 is pressed or Overload I:0/2 trips.',
      'Overload Light O:0/1 is TRUE when Overload I:0/2 is FALSE (tripped).'
    ],
    inputs: [
      { name: 'Start PB', tag: 'I:0/0', type: 'digital', description: 'NO Start' },
      { name: 'Stop PB', tag: 'I:0/1', type: 'digital', description: 'NC Stop in field (1=pressed)' },
      { name: 'Thermal Overload (NC)', tag: 'I:0/2', type: 'digital', description: 'Healthy = TRUE, Tripped = FALSE' }
    ],
    outputs: [
      { name: 'Motor Contactor', tag: 'O:0/0', type: 'digital', description: 'Main 3-phase starter' },
      { name: 'Overload Alarm Lamp', tag: 'O:0/1', type: 'digital', description: 'Red Fault Light' }
    ],
    testCases: [
      { id: 'tc1', name: 'Normal Start', inputs: { 'I:0/0': true, 'I:0/1': false, 'I:0/2': true }, expectedOutputs: { 'O:0/0': true, 'O:0/1': false }, description: 'Motor runs' },
      { id: 'tc2', name: 'Overload Trips', inputs: { 'I:0/0': false, 'I:0/1': false, 'I:0/2': false }, expectedOutputs: { 'O:0/0': false, 'O:0/1': true }, description: 'Motor halts, fault light turns ON' }
    ],
    hints: ['Include I:0/2 as a series permissive in the motor rung. Use NC of I:0/2 to light O:0/1.']
  },
  {
    id: 'plc-36',
    title: 'Two-Speed Dahlander Motor Controller',
    category: 'Motors',
    difficulty: 'medium',
    xpReward: 100,
    description: 'Control a two-speed industrial ventilation motor. Speed 1 PB (I:0/0) engages Low Speed Contactor (O:0/0). Speed 2 PB (I:0/1) engages High Speed Contactor (O:0/1). Low and High must be mechanically and electrically interlocked so both never energize together.',
    requirements: [
      'Low Speed O:0/0 requires I:0/0 and NOT(O:0/1).',
      'High Speed O:0/1 requires I:0/1 and NOT(O:0/0).'
    ],
    inputs: [
      { name: 'Low Speed PB', tag: 'I:0/0', type: 'digital', description: 'Low Speed Selector' },
      { name: 'High Speed PB', tag: 'I:0/1', type: 'digital', description: 'High Speed Selector' }
    ],
    outputs: [
      { name: 'Low Contactor', tag: 'O:0/0', type: 'digital', description: '4-pole winding' },
      { name: 'High Contactor', tag: 'O:0/1', type: 'digital', description: '2-pole winding' }
    ],
    testCases: [
      { id: 'tc1', name: 'Select Low', inputs: { 'I:0/0': true, 'I:0/1': false }, expectedOutputs: { 'O:0/0': true, 'O:0/1': false }, description: 'Low speed active' },
      { id: 'tc2', name: 'Select High', inputs: { 'I:0/0': false, 'I:0/1': true }, expectedOutputs: { 'O:0/0': false, 'O:0/1': true }, description: 'High speed active' },
      { id: 'tc3', name: 'Both Pressed', inputs: { 'I:0/0': true, 'I:0/1': true }, expectedOutputs: { 'O:0/0': false, 'O:0/1': false }, description: 'Interlock inhibits' }
    ],
    hints: ['Cross-interlock using NC contacts of opposing coils.']
  },
  {
    id: 'plc-37',
    title: 'VFD Speed Preset Selection Logic',
    category: 'Motors',
    difficulty: 'medium',
    xpReward: 100,
    description: 'A Variable Frequency Drive (VFD) has two digital preset inputs, DIN1 (O:0/0) and DIN2 (O:0/1), creating 4 speed stages. Decode operator 3-position selector switch (I:0/0 = Slow, I:0/1 = Medium, I:0/2 = Fast).',
    requirements: [
      'Slow (I:0/0): DIN1 = TRUE, DIN2 = FALSE.',
      'Medium (I:0/1): DIN1 = FALSE, DIN2 = TRUE.',
      'Fast (I:0/2): DIN1 = TRUE, DIN2 = TRUE.'
    ],
    inputs: [
      { name: 'Slow Switch', tag: 'I:0/0', type: 'digital', description: '15 Hz' },
      { name: 'Medium Switch', tag: 'I:0/1', type: 'digital', description: '30 Hz' },
      { name: 'Fast Switch', tag: 'I:0/2', type: 'digital', description: '60 Hz' }
    ],
    outputs: [
      { name: 'VFD DIN1', tag: 'O:0/0', type: 'digital', description: 'Bit 0' },
      { name: 'VFD DIN2', tag: 'O:0/1', type: 'digital', description: 'Bit 1' }
    ],
    testCases: [
      { id: 'tc1', name: 'Slow Mode', inputs: { 'I:0/0': true, 'I:0/1': false, 'I:0/2': false }, expectedOutputs: { 'O:0/0': true, 'O:0/1': false }, description: 'Preset 1' },
      { id: 'tc2', name: 'Medium Mode', inputs: { 'I:0/0': false, 'I:0/1': true, 'I:0/2': false }, expectedOutputs: { 'O:0/0': false, 'O:0/1': true }, description: 'Preset 2' },
      { id: 'tc3', name: 'Fast Mode', inputs: { 'I:0/0': false, 'I:0/1': false, 'I:0/2': true }, expectedOutputs: { 'O:0/0': true, 'O:0/1': true }, description: 'Preset 3' }
    ],
    hints: ['DIN1 is ON if (Slow OR Fast). DIN2 is ON if (Medium OR Fast).']
  },
  {
    id: 'plc-38',
    title: 'Motor Jog / Run Mode Selector',
    category: 'Motors',
    difficulty: 'medium',
    xpReward: 100,
    description: 'A machine spindle has a RUN mode (latched via Start PB I:0/0 and Stop PB I:0/1) and a JOG mode (momentary motion only while Jog PB I:0/2 is held down, ignoring seal-in). Mode switch I:0/3 selects Jog mode.',
    requirements: [
      'In Run Mode (I:0/3 = FALSE): Start I:0/0 seals in Motor O:0/0 until Stop I:0/1.',
      'In Jog Mode (I:0/3 = TRUE): Motor O:0/0 runs ONLY while Jog I:0/2 is pressed.'
    ],
    inputs: [
      { name: 'Start PB', tag: 'I:0/0', type: 'digital', description: 'Run Start' },
      { name: 'Stop PB', tag: 'I:0/1', type: 'digital', description: 'Stop PB' },
      { name: 'Jog PB', tag: 'I:0/2', type: 'digital', description: 'Jog PB' },
      { name: 'Jog Mode Selector', tag: 'I:0/3', type: 'digital', description: 'Selector Switch' }
    ],
    outputs: [{ name: 'Spindle Motor', tag: 'O:0/0', type: 'digital', description: 'Main Motor' }],
    testCases: [
      { id: 'tc1', name: 'Jog Pulse', inputs: { 'I:0/0': false, 'I:0/1': false, 'I:0/2': true, 'I:0/3': true }, expectedOutputs: { 'O:0/0': true }, description: 'Jog runs while held' },
      { id: 'tc2', name: 'Jog Release', inputs: { 'I:0/0': false, 'I:0/1': false, 'I:0/2': false, 'I:0/3': true }, expectedOutputs: { 'O:0/0': false }, description: 'Jog stops immediately' },
      { id: 'tc3', name: 'Run Mode Start', inputs: { 'I:0/0': true, 'I:0/1': false, 'I:0/2': false, 'I:0/3': false }, expectedOutputs: { 'O:0/0': true }, description: 'Latched continuous run' }
    ],
    hints: ['Use an NC contact of Jog Mode I:0/3 in series with the seal-in contact.']
  },
  {
    id: 'plc-39',
    title: 'DC Injection Braking Controller',
    category: 'Motors',
    difficulty: 'hard',
    xpReward: 200,
    description: 'When AC motor Stop PB (I:0/1) is pushed, AC Line Contactor (O:0/0) drops out immediately, and DC Injection Contactor (O:0/1) energizes for 2 seconds to rapidly brake the spinning high-inertia saw blade.',
    requirements: [
      'Stop PB I:0/1 de-energizes AC Contactor O:0/0.',
      'DC Brake O:0/1 energizes only while Brake Timer T4:9 is timing (TT bit).',
      'AC Contactor and DC Brake must NEVER be ON together.'
    ],
    inputs: [
      { name: 'Run PB', tag: 'I:0/0', type: 'digital', description: 'Saw Run' },
      { name: 'Stop PB', tag: 'I:0/1', type: 'digital', description: 'Saw Stop' }
    ],
    outputs: [
      { name: 'AC Line Contactor', tag: 'O:0/0', type: 'digital', description: '400V 3-Phase' },
      { name: 'DC Brake Contactor', tag: 'O:0/1', type: 'digital', description: 'Rectified DC Current' }
    ],
    testCases: [
      { id: 'tc1', name: 'Saw Running', inputs: { 'I:0/0': true, 'I:0/1': false, 'T4:9.TT': false }, expectedOutputs: { 'O:0/0': true, 'O:0/1': false }, description: 'Sawing' },
      { id: 'tc2', name: 'Stop Pressed (Braking)', inputs: { 'I:0/0': false, 'I:0/1': true, 'T4:9.TT': true }, expectedOutputs: { 'O:0/0': false, 'O:0/1': true }, description: 'DC brake slows blade' },
      { id: 'tc3', name: 'Braking Finished', inputs: { 'I:0/0': false, 'I:0/1': false, 'T4:9.TT': false }, expectedOutputs: { 'O:0/0': false, 'O:0/1': false }, description: 'Blade stationary' }
    ],
    hints: ['Timer T4:9 triggers on Stop. Connect T4:9.TT to DC Brake O:0/1 with interlock NOT(O:0/0).']
  },
  {
    id: 'plc-40',
    title: 'Automatic Duty Alternation (Lead-Lag Pumps)',
    category: 'Motors',
    difficulty: 'expert',
    xpReward: 500,
    description: 'Two identical condenser water pumps (Pump 1 O:0/0, Pump 2 O:0/1) should alternate every time a call for cooling (I:0/0) occurs to ensure equal mechanical bearing wear.',
    requirements: [
      'Each new rising edge of Cooling Call I:0/0 alternates the active pump between O:0/0 and O:0/1.',
      'Only one pump runs at any given time.'
    ],
    inputs: [{ name: 'Cooling Demand', tag: 'I:0/0', type: 'digital', description: 'Thermostat Call' }],
    outputs: [
      { name: 'Pump 1 Motor', tag: 'O:0/0', type: 'digital', description: 'Lead/Lag Pump 1' },
      { name: 'Pump 2 Motor', tag: 'O:0/1', type: 'digital', description: 'Lead/Lag Pump 2' }
    ],
    testCases: [
      { id: 'tc1', name: 'Cycle 1 Call', inputs: { 'I:0/0': true, 'M0.0': false }, expectedOutputs: { 'O:0/0': true, 'O:0/1': false }, description: 'Pump 1 runs' },
      { id: 'tc2', name: 'Cooling Satisfied', inputs: { 'I:0/0': false, 'M0.0': false }, expectedOutputs: { 'O:0/0': false, 'O:0/1': false }, description: 'All off' },
      { id: 'tc3', name: 'Cycle 2 Call (Alternated)', inputs: { 'I:0/0': true, 'M0.0': true }, expectedOutputs: { 'O:0/0': false, 'O:0/1': true }, description: 'Pump 2 runs' }
    ],
    hints: ['Use an alternating toggle bit (flip-flop) clocked on the rising edge of I:0/0.']
  },

  // ==========================================
  // CATEGORY 7: CONVEYORS (41 - 45)
  // ==========================================
  {
    id: 'plc-41',
    title: 'Sequential Conveyor Startup (C3 -> C2 -> C1)',
    category: 'Conveyors',
    difficulty: 'medium',
    xpReward: 100,
    description: 'To prevent bulk material pileup at transition chutes, 3 conveyor belts must start in reverse sequence: Discharge Conveyor 3 (O:0/2) starts first, followed 2s later by Middle Conveyor 2 (O:0/1), followed 2s later by Feed Conveyor 1 (O:0/0).',
    requirements: [
      'Start PB I:0/0 starts Conveyor 3 O:0/2 immediately.',
      'When Timer 1 T4:10 is done, Conveyor 2 O:0/1 starts.',
      'When Timer 2 T4:11 is done, Conveyor 1 O:0/0 starts.'
    ],
    inputs: [{ name: 'Sequence Start', tag: 'I:0/0', type: 'digital', description: 'Master Line Start' }],
    outputs: [
      { name: 'Conv 1 (Infeed)', tag: 'O:0/0', type: 'digital', description: 'Upstream Belt' },
      { name: 'Conv 2 (Middle)', tag: 'O:0/1', type: 'digital', description: 'Transfer Belt' },
      { name: 'Conv 3 (Discharge)', tag: 'O:0/2', type: 'digital', description: 'Downstream Belt' }
    ],
    testCases: [
      { id: 'tc1', name: 'Initial Start', inputs: { 'I:0/0': true, 'T4:10.DN': false, 'T4:11.DN': false }, expectedOutputs: { 'O:0/0': false, 'O:0/1': false, 'O:0/2': true }, description: 'Only downstream runs' },
      { id: 'tc2', name: 'T1 Elapsed', inputs: { 'I:0/0': true, 'T4:10.DN': true, 'T4:11.DN': false }, expectedOutputs: { 'O:0/0': false, 'O:0/1': true, 'O:0/2': true }, description: 'Middle belt starts' },
      { id: 'tc3', name: 'T2 Elapsed (Full line running)', inputs: { 'I:0/0': true, 'T4:10.DN': true, 'T4:11.DN': true }, expectedOutputs: { 'O:0/0': true, 'O:0/1': true, 'O:0/2': true }, description: 'All conveyors active' }
    ],
    hints: ['Conveyor 3 = I:0/0. Conveyor 2 = I:0/0 AND T4:10.DN. Conveyor 1 = I:0/0 AND T4:11.DN.']
  },
  {
    id: 'plc-42',
    title: 'Zero-Pressure Accumulation (ZPA) Zone Control',
    category: 'Conveyors',
    difficulty: 'hard',
    xpReward: 200,
    description: 'In a warehouse roller conveyor, Zone 1 Motor (O:0/0) moves cartons into Zone 2. If Zone 2 Photocell (I:0/1) is blocked, Zone 1 Motor O:0/0 must stop when carton hits Zone 1 Photocell (I:0/0) to prevent package collisions.',
    requirements: [
      'Zone 1 Motor O:0/0 runs if Zone 1 Sensor I:0/0 is clear.',
      'If Zone 1 Sensor I:0/0 is blocked AND Zone 2 Sensor I:0/1 is blocked, Zone 1 Motor O:0/0 stops (hold carton).'
    ],
    inputs: [
      { name: 'Zone 1 Photocell', tag: 'I:0/0', type: 'digital', description: 'Local Zone Sensor' },
      { name: 'Zone 2 Photocell', tag: 'I:0/1', type: 'digital', description: 'Downstream Sensor' }
    ],
    outputs: [{ name: 'Zone 1 Motor', tag: 'O:0/0', type: 'digital', description: 'Zone 1 Roller Motor' }],
    testCases: [
      { id: 'tc1', name: 'Free Flowing', inputs: { 'I:0/0': false, 'I:0/1': false }, expectedOutputs: { 'O:0/0': true }, description: 'Clear track, roller runs' },
      { id: 'tc2', name: 'Z2 Occupied, Z1 Box Arrives', inputs: { 'I:0/0': true, 'I:0/1': true }, expectedOutputs: { 'O:0/0': false }, description: 'Zero pressure stop to avoid crash' }
    ],
    hints: ['Zone 1 Motor = NOT(I:0/0 AND I:0/1).']
  },
  {
    id: 'plc-43',
    title: 'Bi-Directional Sorting Transfer Table',
    category: 'Conveyors',
    difficulty: 'medium',
    xpReward: 100,
    description: 'A 90-degree transfer belt can divert cartons Left (O:0/0) or Right (O:0/1) based on Barcode Scanner signals (I:0/0 = Sort Left, I:0/1 = Sort Right). When carton is confirmed handed off (I:0/2), motor stops.',
    requirements: [
      'I:0/0 triggers Left Transfer O:0/0.',
      'I:0/1 triggers Right Transfer O:0/1.',
      'Clearance sensor I:0/2 resets both.'
    ],
    inputs: [
      { name: 'Sort Left Strobe', tag: 'I:0/0', type: 'digital', description: 'Barcode routing Left' },
      { name: 'Sort Right Strobe', tag: 'I:0/1', type: 'digital', description: 'Barcode routing Right' },
      { name: 'Exit Sensor', tag: 'I:0/2', type: 'digital', description: 'Carton left station' }
    ],
    outputs: [
      { name: 'Transfer Motor Left', tag: 'O:0/0', type: 'digital', description: 'CCW rotation' },
      { name: 'Transfer Motor Right', tag: 'O:0/1', type: 'digital', description: 'CW rotation' }
    ],
    testCases: [
      { id: 'tc1', name: 'Route Left', inputs: { 'I:0/0': true, 'I:0/1': false, 'I:0/2': false }, expectedOutputs: { 'O:0/0': true, 'O:0/1': false }, description: 'Transferring Left' },
      { id: 'tc2', name: 'Route Right', inputs: { 'I:0/0': false, 'I:0/1': true, 'I:0/2': false }, expectedOutputs: { 'O:0/0': false, 'O:0/1': true }, description: 'Transferring Right' },
      { id: 'tc3', name: 'Box Cleared', inputs: { 'I:0/0': false, 'I:0/1': false, 'I:0/2': true }, expectedOutputs: { 'O:0/0': false, 'O:0/1': false }, description: 'Station ready for next' }
    ],
    hints: ['Use latch/unlatch or seal-in broken by exit sensor I:0/2.']
  },
  {
    id: 'plc-44',
    title: 'Conveyor Speed Matching with Pulse Tachometer',
    category: 'Conveyors',
    difficulty: 'hard',
    xpReward: 200,
    description: 'Ensure synchronization between Master Conveyor and Slave Conveyor. If Slave Speed Tachometer Flag (I:0/0) falls behind Master Synchronized Window (I:0/1), engage Slave Speed Boost Solenoid (O:0/0).',
    requirements: [
      'If Master is Running (I:0/1 = TRUE) AND Slave Lagging (I:0/0 = FALSE), Speed Boost O:0/0 is TRUE.',
      'When synchronized (both TRUE), Boost O:0/0 is FALSE.'
    ],
    inputs: [
      { name: 'Slave Tach Synced', tag: 'I:0/0', type: 'digital', description: 'Tachometer phase lock' },
      { name: 'Master Run Status', tag: 'I:0/1', type: 'digital', description: 'Master line speed' }
    ],
    outputs: [{ name: 'Slave VFD Speed Boost', tag: 'O:0/0', type: 'digital', description: 'Auxiliary VFD trim' }],
    testCases: [
      { id: 'tc1', name: 'Slave Lagging', inputs: { 'I:0/0': false, 'I:0/1': true }, expectedOutputs: { 'O:0/0': true }, description: 'Boost engaged' },
      { id: 'tc2', name: 'In Sync', inputs: { 'I:0/0': true, 'I:0/1': true }, expectedOutputs: { 'O:0/0': false }, description: 'Cruising in lock' }
    ],
    hints: ['Boost = I:0/1 AND NOT(I:0/0).']
  },
  {
    id: 'plc-45',
    title: 'Emergency Pull-Cord Conveyor Safety Circuit',
    category: 'Conveyors',
    difficulty: 'medium',
    xpReward: 100,
    description: 'Along a 50-meter conveyor, safety pull-wire switch (I:0/0) is mechanically held closed (TRUE). If an operator pulls the cable (I:0/0 = FALSE), latch Conveyor Stop (O:0/0 = FALSE) and flash Safety Strobe (O:0/1 = TRUE) until Line Reset Key (I:0/1) is turned.',
    requirements: [
      'Healthy state: I:0/0 TRUE -> Conveyor O:0/0 can run.',
      'Pull Cord trip: I:0/0 FALSE -> Conveyor O:0/0 halts, Strobe O:0/1 activates.',
      'Requires Reset I:0/1 to clear.'
    ],
    inputs: [
      { name: 'Pull Cord Switch (NC)', tag: 'I:0/0', type: 'digital', description: 'Cable switch (closed=healthy)' },
      { name: 'Key Reset Switch', tag: 'I:0/1', type: 'digital', description: 'Supervisor reset key' }
    ],
    outputs: [
      { name: 'Conveyor Run Permissive', tag: 'O:0/0', type: 'digital', description: 'Main Drive Contactor' },
      { name: 'Pull Cord Tripped Strobe', tag: 'O:0/1', type: 'digital', description: 'Strobe Horn' }
    ],
    testCases: [
      { id: 'tc1', name: 'Normal Operation', inputs: { 'I:0/0': true, 'I:0/1': true }, expectedOutputs: { 'O:0/0': true, 'O:0/1': false }, description: 'Running safely' },
      { id: 'tc2', name: 'Cord Pulled', inputs: { 'I:0/0': false, 'I:0/1': false }, expectedOutputs: { 'O:0/0': false, 'O:0/1': true }, description: 'Emergency shutdown' }
    ],
    hints: ['Use pull cord I:0/0 as series permissive. Inverted I:0/0 drives strobe O:0/1.']
  },

  // ==========================================
  // CATEGORY 8: INDUSTRIAL AUTOMATION (46 - 50)
  // ==========================================
  {
    id: 'plc-46',
    title: 'Water Filtration Backwash Cycle Sequencer',
    category: 'Industrial Automation',
    difficulty: 'hard',
    xpReward: 200,
    description: 'When Differential Pressure Switch (I:0/0) indicates clogged filter media, initiate automated backwash: Close Inflow Valve (O:0/0), Open Drain Valve (O:0/1), and Start Backwash Pump (O:0/2) for 15 seconds.',
    requirements: [
      'Normal filtration (I:0/0 = FALSE): Inflow O:0/0 is ON, Drain O:0/1 is OFF, Backwash O:0/2 is OFF.',
      'Backwash Mode (I:0/0 = TRUE): Inflow O:0/0 is OFF, Drain O:0/1 is ON, Backwash O:0/2 is ON.'
    ],
    inputs: [{ name: 'Diff Pressure Switch', tag: 'I:0/0', type: 'digital', description: 'Delta P > 1.5 Bar' }],
    outputs: [
      { name: 'Raw Inflow Valve', tag: 'O:0/0', type: 'digital', description: 'Inlet Butterfly Valve' },
      { name: 'Sludge Drain Valve', tag: 'O:0/1', type: 'digital', description: 'Backwash Drain' },
      { name: 'Backwash Pump', tag: 'O:0/2', type: 'digital', description: 'High Volume Pump' }
    ],
    testCases: [
      { id: 'tc1', name: 'Normal Filtration', inputs: { 'I:0/0': false }, expectedOutputs: { 'O:0/0': true, 'O:0/1': false, 'O:0/2': false }, description: 'Filtering water' },
      { id: 'tc2', name: 'High Differential Pressure', inputs: { 'I:0/0': true }, expectedOutputs: { 'O:0/0': false, 'O:0/1': true, 'O:0/2': true }, description: 'Backwashing media' }
    ],
    hints: ['Inflow Valve = NOT(I:0/0). Drain and Pump = I:0/0.']
  },
  {
    id: 'plc-47',
    title: 'Automatic Traffic Light Intersection Controller',
    category: 'Industrial Automation',
    difficulty: 'expert',
    xpReward: 500,
    description: 'Manage a 2-phase traffic signal: North-South (NS) and East-West (EW). When NS Green (O:0/0) is active, EW must be Red (O:0/3). When EW Green (O:0/2) is active, NS must be Red (O:0/1). Include yellow clearance interval.',
    requirements: [
      'Phase 1: NS Green O:0/0 = TRUE, EW Red O:0/3 = TRUE.',
      'Phase 2: NS Red O:0/1 = TRUE, EW Green O:0/2 = TRUE.',
      'NS and EW Green lights must NEVER illuminate at the same time.'
    ],
    inputs: [{ name: 'Phase Selector Clock', tag: 'I:0/0', type: 'digital', description: 'Cycle Clock (0=NS phase, 1=EW phase)' }],
    outputs: [
      { name: 'NS Green', tag: 'O:0/0', type: 'digital', description: 'North-South Go' },
      { name: 'NS Red', tag: 'O:0/1', type: 'digital', description: 'North-South Stop' },
      { name: 'EW Green', tag: 'O:0/2', type: 'digital', description: 'East-West Go' },
      { name: 'EW Red', tag: 'O:0/3', type: 'digital', description: 'East-West Stop' }
    ],
    testCases: [
      { id: 'tc1', name: 'NS Phase Active', inputs: { 'I:0/0': false }, expectedOutputs: { 'O:0/0': true, 'O:0/1': false, 'O:0/2': false, 'O:0/3': true }, description: 'NS vehicles pass' },
      { id: 'tc2', name: 'EW Phase Active', inputs: { 'I:0/0': true }, expectedOutputs: { 'O:0/0': false, 'O:0/1': true, 'O:0/2': true, 'O:0/3': false }, description: 'EW vehicles pass' }
    ],
    hints: ['NS Green = NOT(I:0/0), EW Red = NOT(I:0/0). NS Red = I:0/0, EW Green = I:0/0.']
  },
  {
    id: 'plc-48',
    title: 'Chemical Reactor Temperature & Agitator Safety Interlock',
    category: 'Industrial Automation',
    difficulty: 'expert',
    xpReward: 500,
    description: 'In an exothermic chemical batch reactor, Heating Jacket (O:0/0) CANNOT be enabled unless Agitator Impeller (I:0/0) is confirmed spinning, Reactor Vessel Pressure (I:0/1) is below 3 Bar (TRUE = safe), and Emergency Dump Valve (O:0/1) is closed.',
    requirements: [
      'Heating Jacket O:0/0 requires: Agitator I:0/0 TRUE AND Pressure I:0/1 TRUE.',
      'If Pressure I:0/1 goes FALSE (Over-pressure spike), immediately shut off Heating O:0/0 and open Emergency Dump Valve O:0/1.'
    ],
    inputs: [
      { name: 'Agitator Feedback', tag: 'I:0/0', type: 'digital', description: 'Rotation Sensor' },
      { name: 'Pressure Safe Switch', tag: 'I:0/1', type: 'digital', description: 'Under 3 Bar = TRUE' }
    ],
    outputs: [
      { name: 'Steam Heating Valve', tag: 'O:0/0', type: 'digital', description: 'Heating Jacket Control' },
      { name: 'Emergency Blowdown Valve', tag: 'O:0/1', type: 'digital', description: 'Quench Tank Dump' }
    ],
    testCases: [
      { id: 'tc1', name: 'Optimal Batching', inputs: { 'I:0/0': true, 'I:0/1': true }, expectedOutputs: { 'O:0/0': true, 'O:0/1': false }, description: 'Safe reaction cooking' },
      { id: 'tc2', name: 'Agitator Lost', inputs: { 'I:0/0': false, 'I:0/1': true }, expectedOutputs: { 'O:0/0': false, 'O:0/1': false }, description: 'Heating cut to avoid hotspot' },
      { id: 'tc3', name: 'Overpressure Runaway', inputs: { 'I:0/0': true, 'I:0/1': false }, expectedOutputs: { 'O:0/0': false, 'O:0/1': true }, description: 'Emergency blowdown opens' }
    ],
    hints: ['Heater = I:0/0 AND I:0/1. Blowdown = NOT(I:0/1).']
  },
  {
    id: 'plc-49',
    title: '3-Floor Freight Elevator Interlock Controller',
    category: 'Industrial Automation',
    difficulty: 'expert',
    xpReward: 500,
    description: 'Control a freight lift. Motor Up (O:0/0) and Motor Down (O:0/1) can ONLY engage if Door Interlock Switch (I:0/0) is locked shut (TRUE) AND Hoist Cable Slack Switch (I:0/1) is healthy (TRUE).',
    requirements: [
      'Motor Up O:0/0 runs if Call Up I:0/2 is TRUE, Door I:0/0 is TRUE, Slack I:0/1 is TRUE, and NOT(Motor Down O:0/1).',
      'Motor Down O:0/1 runs if Call Down I:0/3 is TRUE, Door I:0/0 is TRUE, Slack I:0/1 is TRUE, and NOT(Motor Up O:0/0).'
    ],
    inputs: [
      { name: 'Door Closed & Locked', tag: 'I:0/0', type: 'digital', description: 'Interlock Contact' },
      { name: 'Slack Cable Switch', tag: 'I:0/1', type: 'digital', description: 'Safety Switch' },
      { name: 'Call Up PB', tag: 'I:0/2', type: 'digital', description: 'Lift Up' },
      { name: 'Call Down PB', tag: 'I:0/3', type: 'digital', description: 'Lift Down' }
    ],
    outputs: [
      { name: 'Hoist Motor UP', tag: 'O:0/0', type: 'digital', description: 'Ascend Contactor' },
      { name: 'Hoist Motor DOWN', tag: 'O:0/1', type: 'digital', description: 'Descend Contactor' }
    ],
    testCases: [
      { id: 'tc1', name: 'Door Open Attempt', inputs: { 'I:0/0': false, 'I:0/1': true, 'I:0/2': true, 'I:0/3': false }, expectedOutputs: { 'O:0/0': false, 'O:0/1': false }, description: 'Open door prevents motion' },
      { id: 'tc2', name: 'Safe Hoist Up', inputs: { 'I:0/0': true, 'I:0/1': true, 'I:0/2': true, 'I:0/3': false }, expectedOutputs: { 'O:0/0': true, 'O:0/1': false }, description: 'Elevator lifts safely' },
      { id: 'tc3', name: 'Safe Hoist Down', inputs: { 'I:0/0': true, 'I:0/1': true, 'I:0/2': false, 'I:0/3': true }, expectedOutputs: { 'O:0/0': false, 'O:0/1': true }, description: 'Elevator lowers safely' }
    ],
    hints: ['Series interlocks on both rungs with mutual cross-interlocking.']
  },
  {
    id: 'plc-50',
    title: 'Emergency Trip Matrix (Master Safety Shutdown)',
    category: 'Industrial Automation',
    difficulty: 'expert',
    xpReward: 500,
    description: 'An offshore oil & gas separation train has 4 trip initiators: High-High Pressure (I:0/0), High-High Liquid Level (I:0/1), Toxic Gas LEL Sensor (I:0/2), and Manual ESD Station (I:0/3). If ANY trip occurs (any becomes TRUE), drop Emergency Shutdown Valve ESDV (O:0/0) and trigger Plant Flare Solenoid (O:0/1).',
    requirements: [
      'Healthy state: all inputs FALSE -> ESDV O:0/0 is OPEN (TRUE), Flare Valve O:0/1 is CLOSED (FALSE).',
      'If ANY input is TRUE -> ESDV O:0/0 is CLOSED (FALSE), Flare Valve O:0/1 is OPEN (TRUE).'
    ],
    inputs: [
      { name: 'P-HH Trip', tag: 'I:0/0', type: 'digital', description: 'High Pressure Spike' },
      { name: 'L-HH Trip', tag: 'I:0/1', type: 'digital', description: 'Separator Overflow' },
      { name: 'Gas LEL Trip', tag: 'I:0/2', type: 'digital', description: 'Flammable Gas' },
      { name: 'Manual ESD PB', tag: 'I:0/3', type: 'digital', description: 'Control Room ESD' }
    ],
    outputs: [
      { name: 'Main Production ESDV', tag: 'O:0/0', type: 'digital', description: 'Fail-Closed Isolation Valve' },
      { name: 'Depressurization Flare Valve', tag: 'O:0/1', type: 'digital', description: 'Fail-Open Blowdown' }
    ],
    testCases: [
      { id: 'tc1', name: 'All Parameters Normal', inputs: { 'I:0/0': false, 'I:0/1': false, 'I:0/2': false, 'I:0/3': false }, expectedOutputs: { 'O:0/0': true, 'O:0/1': false }, description: 'Production online' },
      { id: 'tc2', name: 'Overpressure Trip', inputs: { 'I:0/0': true, 'I:0/1': false, 'I:0/2': false, 'I:0/3': false }, expectedOutputs: { 'O:0/0': false, 'O:0/1': true }, description: 'Process isolated, gas flared' },
      { id: 'tc3', name: 'Gas Cloud Detected', inputs: { 'I:0/0': false, 'I:0/1': false, 'I:0/2': true, 'I:0/3': false }, expectedOutputs: { 'O:0/0': false, 'O:0/1': true }, description: 'Safety trip initiated' }
    ],
    hints: ['ESDV O:0/0 = NOT(I:0/0 OR I:0/1 OR I:0/2 OR I:0/3). Flare O:0/1 = (I:0/0 OR I:0/1 OR I:0/2 OR I:0/3).']
  }
];
