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
  /* The same report as a plain document page; easier for grading. */
  reportStyle: './plain_report/index.html',
}

export const team = [
  { name: 'Ashee B Bansaal', netid: 'ab3235', role: 'Joystick remote: Bluetooth gamepad, Wi-Fi link, receiver', color: 'yolk', mood: 'turn' as const },
  { name: 'Nina Drummond', netid: 'nhd28', role: 'Satellite CAD, flight firmware, ground station, tuning', color: 'tongue', mood: 'search' as const },
  { name: 'Xinrong Zhu', netid: 'xz875', role: 'Wiring and protoboard, OLED faces, touch, CAD refinements', color: 'lilac', mood: 'happy' as const },
]

/* The table of contents, in the order the course asks for. */
export const toc = [
  { id: 'intro', n: '01', label: 'Project Introduction' },
  { id: 'design', n: '02', label: 'High-Level Design' },
  { id: 'hardware', n: '03', label: 'Mechanical & Electrical' },
  { id: 'software', n: '04', label: 'Software Design' },
  { id: 'results', n: '05', label: 'Testing & Results' },
  { id: 'journey', n: '06', label: 'Challenges & Iterations' },
  { id: 'conclusions', n: '07', label: 'Conclusions' },
  { id: 'ai', n: '08', label: 'AI Usage' },
  { id: 'appendix', n: '09', label: 'Appendices & References' },
]

export const tickerWords = ['Reaction wheel', 'Pat me', 'Solar wings', 'OLED face', 'Wi-Fi link', 'Light tracking', '2 × RP2350', 'Bluetooth remote']

/* Big numbers on the intro. These come straight from the code. */
export const stats = [
  { value: 4.3, suffix: '°', label: 'worst final error over a six-step angle-mode run, measured on the bench' },
  { value: 59, suffix: '%', label: 'of the time a moving flashlight stayed within ±10° of its front' },
  { value: 33, suffix: '/33', label: 'protocol and control checks passed in the host test' },
  { value: 99.6, suffix: '%', label: 'estimated Bluetooth telemetry delivery across 83,738 packets' },
]

export const intro = {
  lead: 'While traditional satellites are designed primarily for functionality, ours has a personality.',
  body: [
    'Pat Pat Satellite autonomously orients itself toward a light source, adjusts its solar panels to capture light, and responds to human touch through animated facial expressions and physical gestures.',
    'Powered by a Raspberry Pi Pico 2 W, the satellite integrates a reaction wheel, light sensors, motorized solar panels, an OLED display, and a capacitive touch sensor. We also developed a wireless ground station that allows users to monitor real-time telemetry, control the satellite, and perform system diagnostics through a web interface.',
    'Turning is the tricky part. Pat Pat sits on a bearing, so it has nothing to push against, just like a satellite floating in space. Instead it spins a flywheel on its head one way, and its body turns the other way. Real satellites point themselves with the same trick.',
  ],
  video: { src: 'clips/demo_full.mp4', poster: 'clips/hero_front_poster.jpg', caption: 'Figure 2. Full demonstration, 6 min 27 s.' },
}

/* Parts the 3D teardown points at, top to bottom. */
export const parts = [
  { id: 'wheel', name: 'Reaction wheel', who: 'Nina', text: 'A 3D-printed flywheel with bolts at its rim, spun by an N20 gear motor through a DRV8833 H-bridge. We put the bolts at the rim because mass there adds the most to the wheel\'s moment of inertia, which means a bigger reaction for the same change in wheel speed.' },
  { id: 'top', name: 'Top deck', who: 'Nina', text: 'We redesigned the top so the N20 drops straight into a matching hole in the deck, which put the wheel 30 mm lower. The gearbox rests on the deck and is fixed with hot glue.' },
  { id: 'face', name: 'OLED face + touch', who: 'Xinrong', text: 'The front mount holds the SSD1306 OLED (I²C0, GP0/GP1) and the MTS-101 power switch. The TTP223 touch sensor is glued behind it and senses a finger through the plastic, so there is no button on the outside.' },
  { id: 'body', name: 'Body + electronics', who: 'Nina (CAD), Xinrong (wiring)', text: 'A 120 mm frame styled on a 1U CubeSat holds the Pico 2 W, the MPU-6050 gyro (lying flat so its z-axis measures yaw), the DRV8833 and a 2S LiPo with a 5 V regulator, all on Xinrong\'s soldered protoboard.' },
  { id: 'wings', name: 'Solar wings', who: 'Nina (mounts, tracker), Xinrong (wiring)', text: 'Each side of the frame carries an MG90S servo (GP12/GP13), and only the servo horn passes through the side cover. Each panel tilts ±85° and reads its voltage on an ADC pin (GP27/GP28), so the tracker can climb toward the most light.' },
  { id: 'base', name: 'Base, axle + light sensors', who: 'Nina', text: 'The body turns on two 608-2RS bearings around a fixed 8 mm printed axle that stands in a printed base. Two BH1750 sensors (I²C1, GP10/GP11) sit on 45° chamfers on the front legs of the frame.' },
]

export const design = {
  rationale: 'Pat Pat is a desk pet built like a satellite. We chose this project because sun pointing and reaction-wheel control happen out of sight in orbit and are hard to picture. Pat Pat puts both on a desk, where a flashlight is enough to see them work.',
  physics: [
    {
      title: 'Angular momentum',
      math: 'momentum',
      text: 'With no outside torque, the body and wheel momentum add to a constant, so the torque on the body is the opposite of the torque on the wheel.',
    },
    {
      title: 'Control law',
      math: 'pid',
      text: 'A cascade of two loops at 100 Hz: the outer loop turns the angle error into a body-rate command, the inner PI loop turns the rate error into a torque, and Equation 1 turns that torque into a change in wheel speed. Final gains: Kθ = 1.0 s⁻¹, Kp = 20 s⁻¹, Ki = 2 s⁻², ωmax = 0.3 rad/s.',
    },
    {
      title: 'Finding the light',
      math: 'light',
      text: 'Two BH1750s face forward, each angled 45° outward. With the room light subtracted, the normalized difference r depends only on the light\'s angle, not its distance or brightness. We measured r against angle and stored a 41-point table; the firmware interpolates in it.',
    },
  ],
  tradeoffs: 'We kept the hardware cheap and simple, and made up for it in software: an N20 without an encoder (speed estimated from drive voltage), sealed 608 bearings (a 700 rpm kick frees the stuck body), two lux sensors instead of a sun-sensor IC (calibration table and alpha-beta filter), servos without feedback (open-loop positioning), and cells wired straight to the ADC (32-sample averaging and a 5 mV dead band).',
  existing: 'Reaction-wheel attitude control, differential sun sensing and hill-climbing maximum power point tracking are long-established, published techniques, and we are not aware of any patent that covers our design. The firmware uses the Pico SDK (BSD-3-Clause), lwIP, BTstack and the course protothreads header under their licenses.',
}

export const software = [
  {
    id: 'sw-architecture', n: '4.1', tag: 'Firmware', title: 'Two cores, one job each', color: 'cobalt',
    text: 'Core 0 runs at 100 Hz: it parses commands, combines the gyro rate with the latest light readings, updates the body controller, moves the servos, draws the face and publishes telemetry. Core 1 runs at 5 kHz: it drives GP2 and GP3, staggers the two light-sensor reads and monitors Core 0\'s heartbeat. Each core owns one I²C controller, so an OLED transaction cannot hold the bus the front light sensors need. The excerpt is from the earlier satellite/main.c prototype.',
    file: 'satellite/main.c (earlier prototype) · lines 236–250',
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
    id: 'sw-wireless', n: '4.7', tag: 'Wireless', title: 'Every packet is checked', color: 'yolk',
    text: 'In the alternative X15 link (REMOTE_ENABLE = 1) the remote Pico sends 16-byte UDP commands with a session, a sequence number and a CRC. The decoder checks length, magic bytes, protocol version, CRC, command type and range, and every validly decoded command earns a reply with an acceptance or rejection code.',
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
    id: 'sw-safety', n: '4.7', tag: 'Safety', title: 'One owner, no replays', color: 'tomato',
    text: 'A first session can take ownership immediately; a different session can take over only after more than 2 s of silence. Duplicates and old sequence numbers are rejected. A manual rate command expires after 300 ms without a new SET_RATE, even if heartbeats continue; the wheel unloads after the timeout, and STOP clears the motor run request.',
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
    id: 'sw-face', n: '4.6', tag: 'Expression', title: 'A face that eases, blinks and glances', color: 'tongue',
    text: 'Fixed-point easing moves the eyes between positions; randomized gaze and blink timing make idle movement less repetitive. The default face is face.c; a serial command can select the alternate eye renderer, eyes.c, shown here.',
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
    id: 'sw-remote', n: '4.8', tag: 'Remote', title: 'You feel the pat in your hands', color: 'lilac',
    text: 'The alternative input path: an EasySMX X15 gamepad pairs with a second Pico over Bluetooth HID (Bluepad32), and that Pico relays commands to the satellite over Wi-Fi. Pending STOP events go first, and a pat on the satellite comes back as a rumble.',
    file: 'remote/main.c · lines 179–183, 290–295',
    code: `if (e & GP_B)      { queue_event(CMD_STOP); manual_active = false; }   // STOP first: it wins
if (e & GP_Y)      queue_event(CMD_AUTO);
if (e & GP_A)      queue_event(CMD_DANCE);
if (e & GP_DLEFT)  queue_event(CMD_LEFT);
if (e & GP_DRIGHT) queue_event(CMD_RIGHT);

// Satellite reports a pat (touch sensor): blink green for ~0.6 s.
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
  { mood: 'idle', title: 'Idle', when: 'Eyes glance around at random and blink.' },
  { mood: 'search', title: 'Following the light', when: 'Eyes scan faster, then look toward the light once it is found.' },
  { mood: 'turn', title: 'Turning', when: 'Eyes look in the direction of the turn.' },
  { mood: 'happy', title: 'Locked on', when: 'Happy squint once the light is straight ahead.' },
  { mood: 'worried', title: 'Sleepy', when: 'Dark, or idle with no ground station connected: drooping eyes.' },
  { mood: 'startled', title: 'Patted', when: 'A random happy, confused or tired reaction; annoyed after 5 quick pats.' },
  { mood: 'tired', title: 'Tired', when: 'Half-closed eyes. Each pat adds 5%, each wheel second 1%; on at 80%, off at 40%.' },
  { mood: 'fault', title: 'Motor fault', when: 'Confused, with a question mark.' },
] as const

export const clips = [
  { src: 'clips/pat_face.mp4', poster: 'clips/pat_face_poster.jpg', title: 'Pat it', note: 'A pat shows a random new expression.', color: 'tongue' },
  { src: 'clips/wing_flap.mp4', poster: 'clips/wing_flap_poster.jpg', title: 'Wings', note: 'The servos tilt the solar panels.', color: 'yolk' },
  { src: 'clips/reaction_wheel.mp4', poster: 'clips/reaction_wheel_poster.jpg', title: 'The wheel', note: 'Spin one way, body turns the other.', color: 'cobalt' },
  { src: 'clips/phone_control.mp4', poster: 'clips/phone_control_poster.jpg', title: 'Remote', note: 'Driving it by command.', color: 'lilac' },
  { src: 'clips/light_track.mp4', poster: 'clips/light_track_poster.jpg', title: 'Find the light', note: 'Turns until the flashlight is straight ahead.', color: 'mint' },
]

export const results = {
  lead: 'Everything here was measured on the real hardware unless it says host test. We used a simulated satellite on a laptop, an on-board self-test, and bench runs over Bluetooth with the satellite untethered.',
  metrics: [
    { label: 'Angle mode', value: '4.3', unit: '°', note: 'worst final error over six steps (rms 3.3° to 3.6°), settling in 5 to 10 s' },
    { label: 'Follow the light', value: '59', unit: '%', note: 'of the time within ±10° while the light moved across 205°' },
    { label: 'Telemetry', value: '99.6', unit: '%', note: 'of 83,738 Bluetooth packets delivered over all bench runs' },
    { label: 'Protocol host test', value: '33/33', unit: '', note: 'Wi-Fi command and control checks, run on a laptop' },
  ],
  /* Report Table 11: last two angle-mode runs, final error per step (degrees). */
  angleRuns: [
    { step: 'Step 1', a: 4.3, b: 3.4 }, { step: 'Step 2', a: 4.0, b: 3.6 }, { step: 'Step 3', a: 3.8, b: 2.7 },
    { step: 'Step 4', a: 2.7, b: 4.2 }, { step: 'Step 5', a: 3.5, b: 3.6 }, { step: 'Step 6', a: 3.1, b: 1.5 },
  ],
  usability: 'The satellite runs from one web page, and calibrations are stored on the laptop and sent to the satellite each time it connects. The face shows what the satellite is doing without a laptop. Software guards stop the motor on command and on faults, but they are not substitutes for mechanical guards or an independent power disconnect.',
}

/* Build log: photos in public/media/photos. Dates from the photos themselves. */
export const journey = [
  { img: 'photos/proto_breadboard_servo.jpg', date: 'Dec 6', title: 'First servo on a breadboard', note: 'Every sensor, actuator and interface was checked on its own on a solderless breadboard before integration.', color: 'yolk' },
  { img: 'photos/bench_power_wiring.jpg', date: 'Dec 6', title: 'Bench power', note: 'A 2S 7.4 V pack through a buck converter: 5 V for the Pico, servos and motor driver, with a Schottky diode so USB cannot backfeed.', color: 'lilac' },
  { img: 'photos/imu_mount.jpg', date: 'Dec 6', title: 'IMU on the frame', note: 'The MPU-6050 lies flat on the electronics board, so its z-axis gyro measures yaw.', color: 'mint' },
  { img: 'photos/wiring_nest.jpg', date: 'Dec 7', title: 'The wiring nest', note: 'More parts meant overlapping jumpers that were hard to trace and came loose when the satellite turned, so we moved to a soldered protoboard.', color: 'tomato' },
  { img: 'photos/assembly_face_test.jpg', date: 'Dec 7', title: 'Face meets body', note: 'We redrew the OLED from caliper measurements and test-printed the front panel and eye mask before the full print.', color: 'tongue' },
  { img: 'photos/reaction_wheel_part.jpg', date: 'Dec 11', title: 'Reaction wheel', note: 'Bolts at the rim add the most to the moment of inertia: a bigger reaction for the same change in wheel speed.', color: 'cobalt' },
  { img: 'photos/body_top_open.jpg', date: 'Dec 11', title: 'Lid off', note: 'The N20 drops straight into a matching hole in the deck, putting the wheel 30 mm lower.', color: 'yolk' },
  { img: 'photos/body_with_wing.jpg', date: 'Dec 11', title: 'Wings on', note: 'Only the servo horn passes through the side cover; each panel tilts ±85°.', color: 'lilac' },
]

export const challenges = [
  { title: 'Breadboard to protoboard', text: 'Jumper wires piled up, hid wiring errors and shook loose as the satellite rotated. Soldering onto a protoboard shortened wires, organised power and fit the printed shell.' },
  { title: 'Brushless out, N20 in', text: 'With the flywheel attached, the brushless 2204 gimbal motor could not reach higher speeds and we could not get it working reliably before the deadline, so a 720 rpm N20 gear motor on a DRV8833 took over, with a redesigned, heavier wheel.' },
  { title: 'Wi-Fi vs the onboard LED', text: 'Bluetooth and Wi-Fi share one CYW43 radio, and the onboard LED goes through it too. Joining Wi-Fi first, slowing BLE scans, turning off power saving and only touching the LED on state changes fixed missed packets.' },
  { title: 'Bench fixes', text: 'The gyro read 7% low with the wrong sign; the body stuck on its bearings until an 800 rpm step turned it 175°, so we added the kick controller; wheel vibration hid stillness until we smoothed the gyro; and a loose connector held I²C1 low until we added bus recovery.' },
]

export const conclusions = {
  text: 'Pat Pat turned to every target in a six-step angle-mode sequence within 4.3°, and kept a moving flashlight within ±10° of its front 59% of the time, using cheap parts and software to make up for them. Lower-friction bearings would fix the jerky motion at low speeds, and a faster motor or a heavier wheel would allow longer turns.',
  ip: 'We built on the Raspberry Pi Pico SDK, lwIP, CYW43 and BTstack, the course Protothreads and Bluepad32, whose licences travel with the source. We did no patent search and claim no patentable result; Raspberry Pi, Meta, EasySMX and Xbox are named descriptively. The radio is the stock Pico 2 W module (IEEE 802.11 and Bluetooth); we did no EMC testing of our own.',
}

export const ai = {
  text: 'Ashee used Claude Code to review the firmware during integration and to help write and debug parts of the wireless receiver and bench tests, including encoder logging and the OLED display timeout, and to explore a snap-fit joystick case; she used ChatGPT to draft and revise her software, testing, design-iteration, conclusion and AI-use sections from the firmware and project records. Claude Code wrote both of the simulations we used to test the controller. Xinrong used ChatGPT for the electrical write-up and schematic drafts, then corrected them against the real wiring. AI suggestions were treated as hypotheses and checked by testing.',
  /* Paraphrase of Ashee's encoder-debug session (report 8.1), not a verbatim transcript. */
  transcript: [
    { who: 'us', text: 'Alignment keeps failing: “rotor did not move”.' },
    { who: 'ai', text: 'The rotor appears not to move: try increasing the alignment voltage from 2 V to 4 V.' },
    { who: 'us', text: 'Still failing at 4 V.' },
    { who: 'ai', text: 'Then instrument the encoder: print raw angle, angle change and the magnet-status bits.' },
    { who: 'us', text: 'It reports an almost constant angle, then loses magnetic detection. The exact physical cause was not conclusively isolated.' },
  ],
}

export const appendix = {
  permissions: [
    'The group approves this report for inclusion on the course website.',
    'The group approves the video for inclusion on the course YouTube channel.',
  ],
  /* From report Table 3 (electrical components). Costs still to fill in. */
  parts: [
    { item: 'Raspberry Pi Pico 2 W', qty: 1, cost: 'TODO' },
    { item: 'GA12-N20 geared DC motor, 6 V, 720 rpm', qty: 1, cost: 'TODO' },
    { item: 'DRV8833 motor driver', qty: 1, cost: 'TODO' },
    { item: 'MPU-6050 (GY-521) gyro', qty: 1, cost: 'TODO' },
    { item: 'BH1750 (GY-302) light sensor', qty: 2, cost: '$4.99' },
    { item: 'SSD1306 0.96" OLED, 128 × 64', qty: 1, cost: 'TODO' },
    { item: 'TTP223 touch sensor', qty: 1, cost: 'TODO' },
    { item: 'MG90S micro servo', qty: 2, cost: 'TODO' },
    { item: 'KEJNYT mini polycrystalline solar panel', qty: 4, cost: 'TODO' },
    { item: '2S 7.4 V 2200 mAh LiPo, XT60', qty: 1, cost: 'TODO' },
    { item: 'Pololu S13V30F5 5 V regulator', qty: 1, cost: 'TODO' },
    { item: '1N5819 Schottky diode', qty: 1, cost: 'TODO' },
    { item: 'MTS-101 power switch', qty: 1, cost: 'TODO' },
    { item: '608-2RS turntable bearing', qty: 2, cost: '$0.70' },
    { item: 'PLA filament, M2/M3 screws and nuts, wire, headers', qty: 0, cost: 'TODO' },
    { item: 'EasySMX X15 Bluetooth gamepad + second Pico 2 W (remote)', qty: 1, cost: 'TODO' },
  ],
  references: [
    { label: 'ECE 4760 course page', href: 'https://ece4760.github.io' },
    { label: 'Raspberry Pi Pico SDK', href: 'https://github.com/raspberrypi/pico-sdk' },
    { label: 'SSD1306 datasheet', href: 'https://cdn-shop.adafruit.com/datasheets/SSD1306.pdf' },
  ],
  schematics: 'report/electrical_con.png',
}

/* Live 3D CAD of the real build, on our lab Pi (Workbench Studio). Opens in a new tab.
 * The Pi must be online for the links to work; the pictures are saved copies. */
export const workbench = {
  base: 'https://dorm-pi.tail603a2c.ts.net/projects/ece',
  /* Turn on once the Pi lets this site frame it (frame-ancestors). */
  embed: false,
  note: 'Our CAD assemblies, served from our lab Raspberry Pi. Spin them, open the drawers, follow every wire. Opens in a new tab when the Pi is online.',
  assemblies: [
    { slug: 'final-project', title: 'Final project', meta: '121 parts · 49 wires', img: 'workbench/final_project.jpg', color: 'yolk' },
    { slug: 'v2', title: 'v2 body', meta: '180 parts · 113 wires', img: 'workbench/v2.jpg', color: 'tongue' },
    { slug: 'frame-structure', title: 'Frame structure', meta: '198 parts · 80 wires', img: 'workbench/frame_structure.jpg', color: 'sky' },
    { slug: 'breadboard-build', title: 'Breadboard build', meta: '37 parts · 94 wires', img: 'workbench/breadboard_build.jpg', color: 'mint' },
    { slug: 'drawer-stack', title: 'Stacked drawer', meta: '45 parts · 47 wires', img: 'workbench/drawer_stack.jpg', color: 'lilac' },
  ],
}

/* Appendix: who did what. Ashee's line is as she gave it; Nina's and Xinrong's come from their rows in report Table 24. */
export const workDistribution = [
  {
    name: 'Ashee B Bansaal', netid: 'ab3235', color: 'yolk',
    items: [
      'Software: firmware architecture, motion control, sensor processing, autonomous light tracking, interactive behavior, OLED expressions, wireless communication, the remote controller, gesture-control exploration, and system integration and mode arbitration.',
      'Combined the software written by Xinrong and Nina into the final firmware.',
      'Helped with the hardware wiring.',
      'Did much of the sensor testing.',
      'Designed a CAD enclosure for the joystick remote, which we later dropped.',
    ],
  },
  {
    name: 'Nina Drummond', netid: 'nhd28', color: 'tongue',
    items: [
      'Designed the satellite CAD: frame, drawers, solar-panel mounts, printed axle and stand, and the reaction wheel\'s N20 motor mount and hub.',
      'Chose the parts and the pin map for the satellite electronics.',
      'Wrote the satellite firmware in satellite_combined/src: reaction-wheel driver, pointing and kick controller, light sensors, solar-panel tracker, self-tests, wireless link and over-the-air update.',
      'Built the ground station: the Dashboard, Controller, Calibration, Health and Tests pages, calibration storage and the tuning script.',
      'Testing and tuning: measured the gyro sign and scale, the wheel direction and the light-angle sign; ran the light-angle and solar-panel calibrations; measured the bearing stiction and tuned angle mode.',
    ],
  },
  {
    name: 'Xinrong Zhu', netid: 'xz875', color: 'lilac',
    items: [
      'Wired the satellite and built the final protoboard connecting all components, and assembled the build.',
      'Tested each component after connecting it to the board to verify that it worked.',
      'Programmed the touch sensor and designed the facial expressions for the OLED display.',
      'CAD design: refined the models to fit screws in the flywheel and the touch sensor in the face mount, and adjusted tolerances so the parts fit together.',
    ],
  },
]
