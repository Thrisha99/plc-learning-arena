import { InterviewQuestion } from '../types';

export const INTERVIEW_QUESTIONS: InterviewQuestion[] = [
  // Category 1: Hardware & Wiring
  {
    id: 'iq-01',
    category: 'Hardware & Wiring',
    difficulty: 'Easy',
    question: 'What is the primary difference between a Sinking and a Sourcing digital input module?',
    options: [
      'Sinking modules provide +24V to field sensors; Sourcing modules connect to 0V ground',
      'Sinking modules connect the circuit to 0V ground (current flows into module); Sourcing modules supply +24V current out of the module',
      'Sinking modules are only used for analog current loops',
      'There is no technical difference; they are marketing terms'
    ],
    correctIndex: 1,
    explanation: 'A sinking input card provides a path to 0V (ground), requiring a sourcing (PNP) sensor to deliver +24V into the input terminal.'
  },
  {
    id: 'iq-02',
    category: 'Hardware & Wiring',
    difficulty: 'Medium',
    question: 'Why is an external flyback diode (freewheeling diode) connected reverse-biased across an inductive DC solenoid coil switched by a transistor PLC output?',
    options: [
      'To make the solenoid actuate faster',
      'To suppress high-voltage back-EMF inductive spikes (L * di/dt) that would otherwise destroy the switching transistor',
      'To provide backup power during AC outages',
      'To illuminate the electrical cabinet'
    ],
    correctIndex: 1,
    explanation: 'When an inductive coil is suddenly de-energized, magnetic field collapse generates a reverse voltage spike of hundreds of volts. The diode clamps this spike safely.'
  },
  {
    id: 'iq-03',
    category: 'Hardware & Wiring',
    difficulty: 'Easy',
    question: 'In industrial 4-20 mA instrumentation, what does a reading of 0.0 mA signify to the PLC analog input?',
    options: [
      'The process variable is exactly 0% (e.g. empty tank)',
      'The transmitter is operating in power-saving mode',
      'A wire break, disconnected cable, or transmitter power loss (fault condition)',
      'The sensor reading is 100% full scale'
    ],
    correctIndex: 2,
    explanation: '4 mA represents 0% measurement (Live Zero). A reading below 3.6 mA (and specifically 0 mA) unambiguously indicates a broken wire or power failure.'
  },
  {
    id: 'iq-04',
    category: 'Hardware & Wiring',
    difficulty: 'Hard',
    question: 'When wiring a thermocouple to an analog PLC module, what critical phenomenon must the input card compensate for at the terminal block?',
    options: [
      'Cold Junction Compensation (CJC) for the parasitic thermoelectric voltage created where thermocouple wires join copper terminals',
      'Magnetic hysteresis of the copper chassis',
      'Phase angle shift between voltage and current',
      'Atmospheric pressure variations'
    ],
    correctIndex: 0,
    explanation: 'Joining dissimilar metals at the terminal strip creates a secondary thermocouple (Seebeck effect). Cold Junction Compensation measures terminal temperature and subtracts this error.'
  },
  {
    id: 'iq-05',
    category: 'Hardware & Wiring',
    difficulty: 'Medium',
    question: 'What is the function of an interposing relay between a PLC digital output card and a 200HP motor contactor?',
    options: [
      'To increase network communication speed',
      'To isolate the sensitive low-current PLC output transistor/triac from the high inrush coil current of the massive contactor',
      'To convert DC voltage into 3-phase AC power directly',
      'To invert the ladder logic scan direction'
    ],
    correctIndex: 1,
    explanation: 'Large contactor coils draw 2-10 Amps inrush, which exceeds standard PLC transistor card ratings (0.5A). A small interposing relay safely switches this load.'
  },

  // Category 2: Ladder Logic
  {
    id: 'iq-06',
    category: 'Ladder Logic',
    difficulty: 'Easy',
    question: 'In PLC Ladder Logic, how does an Examine If Open (XIO) instruction --[/]-- evaluate if its mapped bit is 0 (de-energized)?',
    options: [
      'It evaluates to FALSE and blocks power flow',
      'It evaluates to TRUE and passes power flow',
      'It toggles the bit to 1',
      'It causes a PLC syntax error'
    ],
    correctIndex: 1,
    explanation: 'XIO tests for zero. If the bit is 0, the condition is satisfied (TRUE) and imaginary power flow passes through.'
  },
  {
    id: 'iq-07',
    category: 'Ladder Logic',
    difficulty: 'Medium',
    question: 'Why should the same output coil address (e.g., O:0/0) NEVER be programmed on multiple rungs in a ladder program (duplicate coils)?',
    options: [
      'The PLC memory will quickly run out',
      'Only the last rung evaluated will determine the final state written to the physical output, creating subtle race condition bugs',
      'The CPU will permanently burn out its silicon chip',
      'The program will refuse to compile'
    ],
    correctIndex: 1,
    explanation: 'During the scan cycle, earlier rungs may turn O:0/0 ON, but if a later rung evaluates to FALSE, it overwrites the Output Image Table with 0 before physical write occurs.'
  },
  {
    id: 'iq-08',
    category: 'Ladder Logic',
    difficulty: 'Medium',
    question: 'How does a physical Normally Closed (NC) emergency stop button affect the choice of ladder instruction in software?',
    options: [
      'You must always use an XIO --[/]-- instruction',
      'Because physical NC button holds the circuit closed (TRUE / 1) in safe state, you test it with an XIC --[ ]-- instruction to pass power when healthy',
      'PLCs cannot read Normally Closed buttons',
      'You must wire two buttons in series'
    ],
    correctIndex: 1,
    explanation: 'Under normal conditions, an NC push button supplies 24V (bit = 1). Using an XIC --[ ]-- instruction evaluates to TRUE, allowing power flow. If the button is pushed (or wire breaks), the bit becomes 0 and XIC blocks power.'
  },
  {
    id: 'iq-09',
    category: 'Ladder Logic',
    difficulty: 'Hard',
    question: 'What is the purpose of a One-Shot (OSR / ONS / R_TRIG) instruction in ladder logic?',
    options: [
      'To permanently turn on an output that cannot be turned off',
      'To allow logic downstream to be executed for exactly ONE scan cycle when an input transitions from false to true',
      'To reset the CPU hardware clock',
      'To fire an electrical surge into the motor'
    ],
    correctIndex: 1,
    explanation: 'One-shots prevent continuous execution while a button or sensor remains held, firing an output pulse for exactly one scan (crucial for counters, math, or toggles).'
  },
  {
    id: 'iq-10',
    category: 'Ladder Logic',
    difficulty: 'Hard',
    question: 'Explain why Latch (OTL) and Unlatch (OTU) instructions must be used with caution compared to standard seal-in circuits.',
    options: [
      'OTL instructions consume more electricity',
      'OTL is retentive across power cycles; if machine power is restored after a blackout, a latched motor may restart unexpectedly without operator intervention',
      'OTL cannot be simulated on modern computers',
      'OTL can only be triggered once per lifetime of the PLC'
    ],
    correctIndex: 1,
    explanation: 'Latched bits remain set in non-volatile memory through power outages. A standard seal-in drops out on power loss, preventing hazardous unintended restarts.'
  },

  // Category 3: SCADA & Protocols
  {
    id: 'iq-11',
    category: 'SCADA & Protocols',
    difficulty: 'Easy',
    question: 'What are the four primary data tables in standard Modbus communication protocol?',
    options: [
      'Integers, Floats, Strings, Booleans',
      'Discrete Inputs (Read-Only bits), Coils (Read/Write bits), Input Registers (Read-Only 16-bit words), Holding Registers (Read/Write 16-bit words)',
      'TCP, UDP, IP, ICMP',
      'Master, Slave, Client, Server'
    ],
    correctIndex: 1,
    explanation: 'Modbus organizes all data into 1-bit Coils/Discrete Inputs and 16-bit Input/Holding Registers.'
  },
  {
    id: 'iq-12',
    category: 'SCADA & Protocols',
    difficulty: 'Medium',
    question: 'What is the fundamental difference between standard Ethernet (IEEE 802.3 CSMA/CD) and industrial Ethernet protocols like PROFINET IRT or EtherCAT?',
    options: [
      'Industrial protocols use round RJ45 connectors instead of rectangular ones',
      'Standard Ethernet is probabilistic with potential packet collision retransmissions; industrial real-time protocols enforce strict deterministic microsecond time slots',
      'Standard Ethernet cannot carry 24V power',
      'Industrial Ethernet only works without routers'
    ],
    correctIndex: 1,
    explanation: 'Commercial Ethernet cannot guarantee arrival time due to collisions and buffering. Industrial protocols use dedicated time-sliced scheduling for motion control synchronization.'
  },
  {
    id: 'iq-13',
    category: 'SCADA & Protocols',
    difficulty: 'Hard',
    question: 'In modern SCADA architectures, why is MQTT Sparkplug B replacing traditional OPC DA and polling-based architectures?',
    options: [
      'MQTT eliminates the need for software licenses',
      'MQTT uses publish/subscribe report-by-exception, transmitting data only when values change and drastically reducing cellular/satellite network bandwidth',
      'MQTT works without internet connections',
      'MQTT increases the physical scan cycle speed of PLCs'
    ],
    correctIndex: 1,
    explanation: 'Traditional SCADA polled thousands of registers every 500ms even if nothing changed. MQTT publishes only on state changes with timestamped telemetry.'
  },

  // Category 4: Troubleshooting & Safety
  {
    id: 'iq-14',
    category: 'Troubleshooting & Safety',
    difficulty: 'Easy',
    question: 'During machine commissioning, a motor fails to start. What is the first systematic troubleshooting step a control engineer should take?',
    options: [
      'Immediately reprogram the entire PLC logic from scratch',
      'Check the physical input LED on the PLC module to verify the Start pushbutton signal is arriving at the terminal block',
      'Replace the 480V electric motor',
      'Order new sensors from the supplier'
    ],
    correctIndex: 1,
    explanation: 'Always verify physical hardware signals first: if the input LED lights up, field wiring and sensor are good, narrowing the problem to logic or output contactors.'
  },
  {
    id: 'iq-15',
    category: 'Troubleshooting & Safety',
    difficulty: 'Medium',
    question: 'What is the purpose of a Safety Integrity Level (SIL) calculation per IEC 61508 / 62061?',
    options: [
      'To calculate the monetary profit of a factory',
      'To quantify the required risk reduction and probability of failure on demand (PFD) for a safety-instrumented loop',
      'To measure how loud the alarm horn is in decibels',
      'To test how waterproof the control cabinet is'
    ],
    correctIndex: 1,
    explanation: 'SIL (1 to 4) defines the mathematical probability that a safety function will correctly intervene when a hazardous event occurs.'
  },
  {
    id: 'iq-16',
    category: 'Troubleshooting & Safety',
    difficulty: 'Hard',
    question: 'What causes a "Watchdog Timer Fault" on a PLC CPU, and how can it be resolved?',
    options: [
      'The battery on the real-time clock died',
      'The ladder program scan time exceeded the maximum allowable timeout, often caused by an unconstrained loop (JMP/LBL) or excessive nested subroutines',
      'A field limit switch opened during operation',
      'The operator pressed the E-Stop button'
    ],
    correctIndex: 1,
    explanation: 'The watchdog timer must be reset every scan cycle. If ladder execution hangs in an infinite loop or excessive communications, the watchdog trips to protect personnel.'
  }
];
