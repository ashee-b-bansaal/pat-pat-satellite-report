/*
 * ============================================================================
 *  EVERY WORD ON THE SITE LIVES IN THIS FILE.
 *  To change text, edit the strings below and save. No other file needs touching.
 *
 *  - A string that starts with "TODO:" shows up on the page as a dashed
 *    "still to write" box, so nothing unfinished can slip through unnoticed.
 *  - Photos and videos live in public/media/. Paths below are relative to it.
 * ============================================================================
 */

export const site = {
  title: 'Pat Pat Satellite',
  course: 'ECE 4760 · Digital Systems Design Using Microcontrollers',
  term: 'Cornell University · Fall 2026',
  soundbite: 'An interactive desktop satellite that combines the light-tracking capabilities of a satellite with the personality of a robotic pet.',
  repo: 'https://github.com/sharonxrzhu/pat_pat_satellite',
  reportRepo: 'https://github.com/ashee-b-bansaal/pat-pat-satellite-report',
  courseSite: 'https://ece4760.github.io',
}

export const team = [
  { name: 'Ashee B Bansaal', netid: 'ab3235', role: 'Wi-Fi remote, link protocol, receiver', color: 'yolk', mood: 'turn' as const },
  { name: 'Nina Drummond', netid: 'nhd28', role: 'Motor, light sensing, pointing control', color: 'tongue', mood: 'search' as const },
  { name: 'Xinrong Zhu', netid: 'xz875', role: 'CAD, electrical design, OLED face, touch', color: 'lilac', mood: 'happy' as const },
]

/* The table of contents, in the order the course asks for. */
export const toc = [
  { id: 'intro', n: '01', label: 'Introduction' },
  { id: 'design', n: '02', label: 'High-level design' },
  { id: 'hardware', n: '03', label: 'Hardware' },
  { id: 'software', n: '04', label: 'Software' },
  { id: 'results', n: '05', label: 'Results' },
  { id: 'journey', n: '06', label: 'Challenges' },
  { id: 'conclusions', n: '07', label: 'Conclusions' },
  { id: 'ai', n: '08', label: 'AI usage' },
  { id: 'appendix', n: '09', label: 'Appendices' },
]

export const tickerWords = ['Reaction wheel', 'Pat me', 'Solar wings', 'OLED face', 'Wi-Fi link', 'Light tracking', '2 × RP2350', 'Bluetooth remote']

/* Big numbers on the intro. These come straight from the code. */
export const stats = [
  { value: 2, suffix: '', label: 'Pico 2 W boards talking over Wi-Fi' },
  { value: 16, suffix: ' B', label: 'per command packet, CRC-checked' },
  { value: 33, suffix: '', label: 'unit tests run on a laptop' },
  { value: 300, suffix: ' ms', label: 'to stop safely when the remote drops' },
]

export const intro = {
  title: 'Meet the\nsatellite',
  lead: 'While traditional satellites are designed primarily for functionality, ours has a personality.',
  body: 'Pat Pat Satellite autonomously orients itself toward a light source, adjusts its solar panels to capture light, and responds to human touch through animated facial expressions and physical gestures. A Raspberry Pi Pico 2 W ties together a reaction wheel, light sensors, motorized solar panels, an OLED display and a capacitive touch sensor, and a Bluetooth gamepad drives it through a second Pico over Wi-Fi.',
  video: { src: 'clips/demo_full.mp4', poster: 'clips/hero_front_poster.jpg', caption: 'Figure 2. Full demonstration, 6 min 27 s.' },
}

/* Parts the 3D teardown points at, top to bottom. */
export const parts = [
  { id: 'wheel', name: 'Reaction wheel', who: 'Nina', text: 'Accelerating the flywheel one way turns the body the other way. The final build drives it with a 720 rpm N20 gear motor through a DRV8833 H-bridge, after the first brushless gimbal motor could not accelerate the heavy wheel.' },
  { id: 'top', name: 'Top deck', who: 'Xinrong', text: 'TODO: The 3D-printed top deck that holds the motor mount and closes the body.' },
  { id: 'face', name: 'OLED face + touch', who: 'Xinrong', text: 'A 128 × 64 SSD1306 OLED on I²C0 (GP0/GP1) shows the face, and a TTP223 capacitive touch sensor on GP9 feels the pat.' },
  { id: 'body', name: 'Body + electronics', who: 'Everyone', text: 'A Pico 2 W, an MPU6050 gyro, the DRV8833 motor driver and a 2S 7.4 V pack stepped down to 5 V, moved from a breadboard to a soldered protoboard so it survives turning.' },
  { id: 'wings', name: 'Solar wings', who: 'Xinrong', text: 'Two MG90S servos (GP12/GP13) tilt each wing independently. Two solar panels per wing report their voltage on ADC pins GP27/GP28, so the wings can chase the light.' },
  { id: 'base', name: 'Rotating base', who: 'Nina', text: 'The stand and bearing the satellite turns on. Two BH1750 light sensors (I²C1, GP10/GP11) on either side tell it which way the light is.' },
]

export const design = {
  rationale: 'TODO: Why we designed it this way, and why each feature made the cut.',
  physics: [
    {
      title: 'Angular momentum',
      math: 'momentum',
      text: 'With no outside torque, the body and wheel momentum add to a constant, so the torque on the body is the opposite of the torque on the wheel.',
    },
    {
      title: 'Control law',
      math: 'pid',
      text: 'A rate loop compares the wanted body rate with the gyro, and integrates the needed body torque into an opposite-signed wheel speed command.',
    },
    {
      title: 'Finding the light',
      math: 'light',
      text: 'Two front sensors aimed ±45° give L − R ∝ sin θ and L + R ∝ cos θ; subtracting the ambient reading b gives the angle to the light.',
    },
  ],
  tradeoffs: 'TODO: Hardware vs software trade-offs: Wi-Fi vs Bluetooth on one radio chip, two boards vs one, printed vs bought parts.',
  existing: 'TODO: Existing products, patents, copyrights and trademarks that relate to the project.',
}

export const software = [
  {
    id: 'sw-architecture', tag: 'Firmware', title: 'Two cores, one job each', color: 'cobalt',
    text: 'TODO: Core 0 runs Wi-Fi and the protothreads (control at 100 Hz, telemetry at 10 Hz); core 1 draws the face and drives the servos. They share one thread-safe snapshot.',
    file: 'satellite/main.c · lines 236–250',
    code: `queue_init(&rx_q, sizeof(rx_item_t), 32);
critical_section_init(&snap_lock);
ctl_init(&ctl);
motion_init();
multicore_launch_core1(core1_main);   // face starts sleepy until the remote connects

if (start_access_point()) {
    while (1) { motion_update(MODE_IDLE, 0); sleep_ms(100); }   // fail safe
}

pt_add_thread(thread_control);
pt_add_thread(thread_telemetry);
pt_add_thread(thread_status);
pt_schedule_start;`,
  },
  {
    id: 'sw-wireless', tag: 'Wireless', title: 'Every packet is checked', color: 'yolk',
    text: 'TODO: 16-byte UDP commands with a session, a sequence number and a CRC. The satellite answers every one with an 18-byte ACK.',
    file: 'common/protocol.c · lines 14–23',
    code: `// Check value: pp_crc16("123456789") == 0x29B1
uint16_t pp_crc16(const uint8_t *data, size_t len) {
    uint16_t crc = 0xFFFF;
    for (size_t i = 0; i < len; i++) {
        crc ^= (uint16_t)data[i] << 8;
        for (int b = 0; b < 8; b++)
            crc = (crc & 0x8000) ? (uint16_t)((crc << 1) ^ 0x1021) : (uint16_t)(crc << 1);
    }
    return crc;
}`,
  },
  {
    id: 'sw-safety', tag: 'Safety', title: 'One owner, no replays', color: 'tomato',
    text: 'TODO: The first remote to talk owns the satellite; stale or repeated packets are refused. With no valid manual command for 300 ms it stops, and with no packet at all for 500 ms the link counts as lost.',
    file: 'satellite/control.c · lines 33–53',
    code: `pp_result_t ctl_apply(ctl_t *c, const pp_cmd_msg_t *m, uint64_t now) {
    // 1. Ownership: first remote to talk owns the satellite. A different session
    //    can take over only after the owner has been silent for 2 s (e.g. the
    //    remote rebooted). Never silently steal an active session.
    if (c->owner == 0 || now - c->last_rx_us > PP_OWNER_RELEASE_US) {
        if (c->owner != m->session) {
            c->owner = m->session;
            c->last_seq = m->seq - 1;
            go(c, c->mode == MODE_AUTO ? MODE_AUTO : MODE_IDLE, 0, now); // no stale resume
        }
    } else if (m->session != c->owner) {
        c->rx_rejected++;
        return RES_NOT_OWNER;
    }

    // 2. Freshness: drop duplicates and out-of-order packets.
    if (!pp_seq_newer(m->seq, c->last_seq)) {
        c->rx_rejected++;
        return RES_STALE_SEQ;
    }`,
  },
  {
    id: 'sw-face', tag: 'Expression', title: 'A face that eases, blinks and glances', color: 'tongue',
    text: 'TODO: Eight moods drawn pixel by pixel. Shapes ease toward their target, blinks come at uneven times, and the eye on the side it looks toward grows a little.',
    file: 'satellite_combined/src/eyes.c · lines 145–160',
    code: `for (int side = 0; side < 2; side++) {
    shape_t *s = &t[side];
    *s = (shape_t){.x = gaze * GAZE_PIXELS, .y = gy, .w = EYE_W, .h = EYE_H, .r = EYE_R};
    // Curious: the eye on the side being looked at grows, the other shrinks a little
    float toward = side ? gaze : -gaze; // +1 when looking this eye's way
    if (mood != MOOD_HAPPY && mood != MOOD_STARTLED) {
        s->h += 6.0f * fmaxf(toward, 0.0f) - 4.0f * fmaxf(-toward, 0.0f);
        s->w += 3.0f * fmaxf(toward, 0.0f);
    }
    switch (mood) {
    case MOOD_TURN:
        s->h += 2.0f;
        break;
    case MOOD_HAPPY:
        s->smile = 1.0f;
        break;`,
  },
  {
    id: 'sw-remote', tag: 'Remote', title: 'You feel the pat in your hands', color: 'lilac',
    text: 'TODO: An Xbox-layout controller pairs over Bluetooth with the remote Pico, which relays over Wi-Fi. STOP always wins, and when someone pats the satellite the controller rumbles.',
    file: 'remote/main.c · lines 179–183, 290–295',
    code: `if (e & GP_B)      { queue_event(CMD_STOP); manual_active = false; }   // STOP first: it wins
if (e & GP_Y)      queue_event(CMD_AUTO);
if (e & GP_A)      queue_event(CMD_DANCE);
if (e & GP_DLEFT)  queue_event(CMD_LEFT);
if (e & GP_DRIGHT) queue_event(CMD_RIGHT);

// Satellite reports a pat (Xinrong's touch sensor): blink green for ~0.6 s.
bool patted = linked && (last_tlm.flags & PP_FLAG_PATTED);
static bool was_patted;
if (patted && !was_patted) {
    printf("[%llu ms] satellite was patted!\\n", now / 1000);
    gamepad_rumble(250, 60, 200);              // you feel the pat in your hands
}`,
  },
]

/* The interactive "send a command" bench. Labels only; behaviour is in the code. */
export const controllerMap = [
  { cmd: 'STOP', button: 'B', color: 'tomato', mode: 'IDLE', mood: 'idle' },
  { cmd: 'AUTO', button: 'Y', color: 'yolk', mode: 'AUTO', mood: 'search' },
  { cmd: 'DANCE', button: 'A', color: 'tongue', mode: 'DANCE', mood: 'happy' },
  { cmd: 'LEFT', button: '◀', color: 'lilac', mode: 'NUDGE', mood: 'turn' },
  { cmd: 'RIGHT', button: '▶', color: 'lilac', mode: 'NUDGE', mood: 'turn' },
] as const

export const modes = [
  { mood: 'idle', title: 'Idle', when: 'Nothing to do. Glances around now and then.' },
  { mood: 'search', title: 'Search', when: 'Sweeping side to side, looking for the light.' },
  { mood: 'turn', title: 'Turn', when: 'Wide open, turning toward the light or the remote.' },
  { mood: 'happy', title: 'Happy', when: 'Facing the light, or someone just patted it.' },
  { mood: 'worried', title: 'Worried', when: 'Searched a long time and still no light.' },
  { mood: 'startled', title: 'Startled', when: 'The wheel is spinning fast. Too surprised to blink.' },
  { mood: 'tired', title: 'Tired', when: 'Too many pats and wheel time: a tiredness score, not the battery.' },
  { mood: 'fault', title: 'Fault', when: 'Motor fault. Motion is locked out.' },
] as const

export const clips = [
  { src: 'clips/pat_face.mp4', poster: 'clips/pat_face_poster.jpg', title: 'Pat it', note: 'Touch the face, it smiles back.', color: 'tongue' },
  { src: 'clips/wing_flap.mp4', poster: 'clips/wing_flap_poster.jpg', title: 'Wings', note: 'Servos fold the solar panels.', color: 'yolk' },
  { src: 'clips/reaction_wheel.mp4', poster: 'clips/reaction_wheel_poster.jpg', title: 'The wheel', note: 'Spin one way, body turns the other.', color: 'cobalt' },
  { src: 'clips/phone_control.mp4', poster: 'clips/phone_control_poster.jpg', title: 'Remote', note: 'Driving it from across the bench.', color: 'lilac' },
  { src: 'clips/light_track.mp4', poster: 'clips/light_track_poster.jpg', title: 'Find the light', note: 'Turning toward a torch.', color: 'mint' },
]

export const results = {
  lead: 'We tested in stages, like Labs 1–3: each component on its own, then one peripheral at a time, then the software logic on a laptop, then the assembly. A serial bench program let us test subsystems without the full motor controller.',
  metrics: [
    { label: 'Protocol tests', value: '33/33', unit: '', note: 'host checks: CRC, packets, timeouts, modes' },
    { label: 'Simulation checks', value: '99.9', unit: '%', note: '4,050 of 4,055 pass: pointing + wing controllers on a laptop model' },
    { label: 'Encoder span', value: '1', unit: 'count', note: '≈0.088°: the magnet never tracked the rotor' },
    { label: 'Failsafe', value: '300', unit: 'ms', note: 'stale manual command → zero rate' },
  ],
  /* Report Table, Section 5.2: simulated peak wheel speed (rpm), seed 0. */
  simulation: [
    { scenario: '60° step', sealed: 1005, open: 140 },
    { scenario: '−90° step', sealed: 1165, open: 184 },
    { scenario: 'Light behind', sealed: 1721, open: 418 },
  ],
  usability: 'A familiar gamepad for deliberate control, OLED reactions for direct feedback, and touch and light as menu-free ways to interact; controller rumble and LEDs add feedback. Software guards reject stale commands and lock out motion on a fault, but they are not a substitute for a wheel guard or a physical power switch. Our evidence is demos and team use, not a formal user study.',
}

/* Build log: photos in public/media/photos. Dates from the photos themselves. */
export const journey = [
  { img: 'photos/proto_breadboard_servo.jpg', date: 'Dec 6', title: 'First servo on a breadboard', note: 'Every sensor, actuator and interface was checked on its own on a solderless breadboard before integration.', color: 'yolk' },
  { img: 'photos/bench_power_wiring.jpg', date: 'Dec 6', title: 'Bench power', note: 'A 2S 7.4 V pack through a buck converter: 5 V for the Pico, servos and motor driver, with a Schottky diode so USB cannot backfeed.', color: 'lilac' },
  { img: 'photos/imu_mount.jpg', date: 'Dec 6', title: 'IMU on the frame', note: 'TODO: mounting the sensors.', color: 'mint' },
  { img: 'photos/wiring_nest.jpg', date: 'Dec 7', title: 'The wiring nest', note: 'More parts meant overlapping jumpers that were hard to trace and came loose when the satellite turned, so we moved to a soldered protoboard.', color: 'tomato' },
  { img: 'photos/assembly_face_test.jpg', date: 'Dec 7', title: 'Face meets body', note: 'TODO: first time the OLED face ran inside the shell.', color: 'tongue' },
  { img: 'photos/reaction_wheel_part.jpg', date: 'Dec 11', title: 'Reaction wheel', note: 'TODO: why the bolts are on the rim.', color: 'cobalt' },
  { img: 'photos/body_top_open.jpg', date: 'Dec 11', title: 'Lid off', note: 'TODO: motor mount inside the top deck.', color: 'yolk' },
  { img: 'photos/body_with_wing.jpg', date: 'Dec 11', title: 'Wings on', note: 'TODO: the final shell with its solar panels.', color: 'lilac' },
]

export const challenges = [
  { title: 'Breadboard to protoboard', text: 'Jumper wires piled up, hid wiring errors and shook loose as the satellite rotated. Soldering onto a protoboard shortened wires, organised power and fit the printed shell.' },
  { title: 'Brushless out, N20 in', text: 'The 2204 gimbal motor skipped and finally failed trying to spin up the heavy flywheel. Torque comes from the wheel’s acceleration, not top speed, so a geared 720 rpm N20 on a DRV8833 took over.' },
  { title: 'Wi-Fi vs the onboard LED', text: 'Bluetooth and Wi-Fi share one CYW43 radio, and the onboard LED goes through it too. Joining Wi-Fi first, slowing BLE scans, turning off power saving and only touching the LED on state changes fixed missed packets.' },
  { title: 'The magnet that never moved', text: 'The encoder answered on I²C but read 1281–1282 counts (112.6°) while the rotor turned, then lost the magnet. Raising alignment voltage did not help; the coupling was the problem, so the bench program kept open-loop tests going.' },
]

export const conclusions = {
  text: 'The assembled prototype combines the printed housing and turntable, OLED eyes, touch sensing, movable solar wings, a reaction wheel and a wireless remote, tied together by a common command format, two-core firmware and a staged test bench. Full physical pointing performance was not established: the encoder coupling limited closed-loop validation. Next time we would verify wheel feedback before integrating the motor controller, log calibrated pointing steps, and benchmark the radio after every change.',
  ip: 'We built on the Raspberry Pi Pico SDK, lwIP, CYW43 and BTstack, the course Protothreads and Bluepad32, whose licences travel with the source. We did no patent search and claim no patentable result; Raspberry Pi, Meta, EasySMX and Xbox are named descriptively. The radio is the stock Pico 2 W module (IEEE 802.11 and Bluetooth); we did no EMC testing of our own.',
}

export const ai = {
  text: 'Ashee used Claude Code for firmware, debugging, bench diagnostics and CAD; Xinrong used ChatGPT for the electrical write-up and schematic drafts, then corrected them against the real wiring. AI suggestions were treated as hypotheses and checked by testing.',
  /* A short, real excerpt of how we used an AI assistant while debugging. Edit freely. */
  transcript: [
    { who: 'us', text: 'Alignment keeps failing: “rotor did not move”.' },
    { who: 'ai', text: 'Raising the alignment voltage from 2 V to 4 V to rule out weak drag.' },
    { who: 'ai', text: 'Still failing at 4 V, so voltage isn’t the cause.' },
    { who: 'ai', text: 'The angle stays at 112.6° ±0.1°. The chip is fine; the magnet just never moves. Check it sits on the part that spins.' },
    { who: 'us', text: 'Hand-turning it for 20 s, the field faded and the magnet bit dropped out. It’s the magnet coupling, not the code. We kept the open-loop bench running and wrote it up.' },
  ],
}

export const appendix = {
  permissions: [
    'TODO: The group approves / does not approve this report for inclusion on the course website.',
    'TODO: The group approves / does not approve the video for inclusion on the course YouTube channel.',
  ],
  /* From report Table 3 (electrical components). Costs still to fill in. */
  parts: [
    { item: 'Raspberry Pi Pico 2 W (satellite + remote)', qty: 2, cost: 'TODO' },
    { item: 'N20 6 V 720 rpm DC gear motor', qty: 1, cost: 'TODO' },
    { item: 'DRV8833 motor driver', qty: 1, cost: 'TODO' },
    { item: 'MPU6050 IMU', qty: 1, cost: 'TODO' },
    { item: 'BH1750 light sensor', qty: 2, cost: 'TODO' },
    { item: 'MG90S servo', qty: 2, cost: 'TODO' },
    { item: 'KEJNYT mini polycrystalline solar panel', qty: 4, cost: 'TODO' },
    { item: 'SSD1306 128 × 64 OLED', qty: 1, cost: 'TODO' },
    { item: 'TTP223 touch sensor', qty: 1, cost: 'TODO' },
    { item: '2S 7.4 V battery pack', qty: 1, cost: 'TODO' },
    { item: 'Pololu 5 V step-down regulator', qty: 1, cost: 'TODO' },
    { item: '1N5819 Schottky diode', qty: 1, cost: 'TODO' },
    { item: 'EasySMX X15 Bluetooth gamepad', qty: 1, cost: 'TODO' },
  ],
  references: [
    { label: 'ECE 4760 course page', href: 'https://ece4760.github.io' },
    { label: 'Raspberry Pi Pico SDK', href: 'https://github.com/raspberrypi/pico-sdk' },
    { label: 'Bluepad32', href: 'https://github.com/ricardoquesada/bluepad32' },
    { label: 'SSD1306 datasheet', href: 'TODO' },
    { label: 'AS5600 datasheet', href: 'TODO' },
  ],
  schematics: 'report/electrical_con.png',
}

/* Live 3D CAD of the real build, on our lab Pi (Workbench Studio). Opens in a new tab.
 * The Pi must be online for the links to work; the pictures are saved copies. */
export const workbench = {
  base: 'https://dorm-pi.tail603a2c.ts.net/projects/ece',
  note: 'Live 3D models of the real build, served from our lab Raspberry Pi. Spin them, open the drawers, follow every wire.',
  assemblies: [
    { slug: 'final-project', title: 'Final project', meta: '121 parts · 49 wires', img: 'workbench/final_project.jpg', color: 'yolk' },
    { slug: 'v2', title: 'v2 body', meta: '180 parts · 113 wires', img: 'workbench/v2.jpg', color: 'tongue' },
    { slug: 'frame-structure', title: 'Frame structure', meta: '198 parts · 80 wires', img: 'workbench/frame_structure.jpg', color: 'sky' },
    { slug: 'breadboard-build', title: 'Breadboard build', meta: '37 parts · 94 wires', img: 'workbench/breadboard_build.jpg', color: 'mint' },
    { slug: 'drawer-stack', title: 'Stacked drawer', meta: '45 parts · 47 wires', img: 'workbench/drawer_stack.jpg', color: 'lilac' },
  ],
}
