export const PROJECT_CATEGORIES = ['All', 'Hackathon', 'Web', 'Mobile', 'Hardware'];

export const PROJECTS = [
  {
    id: '01',
    slug: 'scriptbreak',
    number: '01',
    title: 'ScriptBreak',
    tagline: 'Break the scam script before the PIN.',
    subtitle:
      'An on-device, zero-telemetry behavioural intelligence layer for UPI payments that identifies coached-scam dynamics and intervenes before payment authorization.',
    category: 'Hackathon / Cybersecurity / Android',
    filterCategories: ['Hackathon', 'Systems'],
    shortDescription:
      'On-device behavioural intelligence layer for UPI payments that detects coached-scam dynamics in under 1 ms using 24 contextual features and graduated 4-tier interventions.',
    status: 'Developed',
    featured: true,
    organization: 'Team Runtime',
    institution: 'Chitkara University',
    event: 'RAKSHAM AI Cybersecurity Hackathon Grand Finale (IIT Delhi, Amazon & AWS)',
    achievement: 'TOP 30 / 1,500+ TEAMS',
    demoProduct: 'DemoPay',
    platform: 'Android 8.0+ (API 26+)',
    domain: 'AI / Cybersecurity',
    cover: {
      src: '/images/projects/scriptbreak/banner.jpg',
      alt: 'ScriptBreak - Break the scam script before the PIN.',
      caption: 'ScriptBreak / DemoPay'
    },
    technologies: [
      'Kotlin 2.0',
      'Jetpack Compose',
      'Python 3.10+',
      'Scikit-learn',
      'LightGBM',
      'SQLite / Room',
      'Android'
    ],
    links: {
      github: 'https://github.com/sehjalsaxena/script-break'
    },
    metadata: [
      { label: 'Project', value: 'ScriptBreak' },
      { label: 'Demo Product', value: 'DemoPay' },
      { label: 'Platform', value: 'Android 8.0+ (API 26+)' },
      { label: 'Domain', value: 'AI / Cybersecurity' },
      { label: 'Event', value: 'RAKSHAM AI Cybersecurity Hackathon' },
      { label: 'Institution', value: 'IIT Delhi' },
      { label: 'Recognition', value: 'Top 30 among 1,500+ teams' },
      { label: 'Status', value: 'Developed' }
    ],
    heroCopy: [
      'Digital payment fraud does not always involve stolen credentials or unauthorized account access. In coached scams, victims can be manipulated into making payments themselves.',
      'ScriptBreak explores a different approach to payment safety: an on-device behavioural intelligence layer that identifies contextual signs of manipulation and introduces proportionate interventions before the UPI PIN is entered.'
    ],
    problem: {
      heading: "The weakest point isn't always the software. It's the situation.",
      summary:
        'Traditional fraud prevention focuses on account takeovers, stolen credentials, and unknown devices. Coached scams operate differently: a victim uses their own device, their own SIM, and their legitimate payment app while being pressured on an active call or screen-share session.',
      traditional: [
        'Unauthorized access',
        'Stolen credentials',
        'Suspicious devices',
        'Malicious login activity'
      ],
      coached: [
        'Active phone call during payment',
        'Screen-sharing activity',
        'Pasted payment identifiers',
        'Unusual payment velocity',
        'New payee interactions',
        'Contextual signs of coercion'
      ]
    },
    solution: {
      heading: 'Break the script before the PIN.',
      summary:
        'ScriptBreak combines ephemeral device telemetry available at the split-second of payment with contextual payment velocity to estimate the risk of a coached scam. All evaluation runs locally on the device in under 1 ms without recording phone-call audio or reading private messages.',
      highlights: [
        'On-device behavioural signals',
        'Payment velocity and transaction history',
        '24-feature extraction and normalization',
        'LightGBM / gradient-boosted decision-tree model (200 trees, max depth 3, 91 KB JSON)',
        'Pure Kotlin inference with zero native JNI',
        'Safety guardrails and intervention policies',
        'Graduated user interventions'
      ]
    },
    tiers: [
      {
        name: 'NONE',
        description: 'Normal UPI payment flow without interruption. Straight to the PIN screen.'
      },
      {
        name: 'NUDGE',
        description: 'A non-blocking amber contextual warning banner on the Amount screen.'
      },
      {
        name: 'PAUSE',
        description:
          'Full-screen interactive intervention presenting up to 3 plain facts, 2 reflective questions, and an option to involve a trusted family member.'
      },
      {
        name: 'CRITICAL',
        description:
          'Hard resistance screen with a mandatory 10-second reflection countdown, 1930 Cyber Helpline shortcut, and family-contact options.'
      }
    ],
    architectureSteps: [
      { step: '01', title: 'Device & Contextual Signal Collection', detail: 'Audio mode, MediaProjection/DisplayManager, clipboard paste flag, app-switch heuristic, and temporal flags.' },
      { step: '02', title: 'Local Transaction-History Processing', detail: 'SQLite / Room store computes 90-day median, velocity, payee profile, and recent inbound stranger credits.' },
      { step: '03', title: 'Feature Extraction & Normalization', detail: 'Builds a 24-feature normalized vector from device state and local ledger metrics.' },
      { step: '04', title: 'On-Device ML Inference', detail: 'Pure Kotlin scorer evaluates 200 gradient-boosted decision trees in <1 ms.' },
      { step: '05', title: 'Safety Policy & Guardrail Evaluation', detail: 'Applies coaching mandate (C1), blacklist/warned flags (G1/G2), analyst rules (G3), and outlier checks (G5).' },
      { step: '06', title: 'Graduated Intervention in Android UI', detail: 'Dispatches NONE, NUDGE, PAUSE, or CRITICAL experience in Jetpack Compose.' }
    ],
    stackTable: [
      { area: 'Android', technology: 'Kotlin 2.0' },
      { area: 'UI', technology: 'Jetpack Compose' },
      { area: 'Machine Learning', technology: 'Python 3.10+ / Scikit-learn' },
      { area: 'Inference', technology: 'Pure Kotlin' },
      { area: 'ML Model', technology: 'LightGBM / Gradient Boosted Trees' },
      { area: 'Local Storage', technology: 'SQLite / Room' },
      { area: 'Platform', technology: 'Android 8.0+ (API 26+)' },
      { area: 'Testing', technology: 'Android Unit Tests / Python ML Test Suite' }
    ],
    demoPay: {
      heading: 'The product behind the concept',
      description:
        'DemoPay is the synthetic UPI sandbox used to demonstrate ScriptBreak safety interventions. It contains no real monetary instruments or live banking credentials; all training data, payment handles, user profiles, and payment histories are 100% synthetic.',
      qrAssets: [
        { src: '/images/projects/scriptbreak/1_scam_refund_qr.png', label: 'Scam Refund QR', category: 'Critical Intervention' },
        { src: '/images/projects/scriptbreak/2_tv_gupta_electronics_qr.png', label: 'Gupta Electronics QR', category: 'Nudge Intervention' },
        { src: '/images/projects/scriptbreak/3_rent_suresh_qr.png', label: 'Rent Payment QR', category: 'Payment Flow' },
        { src: '/images/projects/scriptbreak/7_electrician_manoj_qr.png', label: 'Electrician Payment QR', category: 'Payment Flow' }
      ]
    },
    privacy: {
      heading: 'Security without surveillance.',
      reads: [
        'Audio mode status (call in progress)',
        'Display recording or casting status',
        'Whether a payment ID was pasted',
        'App lifecycle transitions',
        'System time',
        'Local transaction metadata'
      ],
      neverReads: [
        'Audio recordings',
        'SMS or private messages',
        'Caller IDs or call logs',
        'GPS or physical location',
        'Clipboard contents',
        'External transaction telemetry'
      ]
    },
    testing: {
      disclaimer: 'All benchmark figures below are synthetic evaluation results from the repository test suites, not real-world production deployment outcomes.',
      metrics: [
        { label: 'AI Test Suite', value: '21 / 21 PASSED' },
        { label: 'Android Unit Tests', value: '91 / 91 PASSED' },
        { label: 'Inference Latency', value: '< 1 ms (Pure Kotlin)' },
        { label: 'Model Footprint', value: '91 KB JSON (200 trees)' }
      ]
    },
    teamContributions: [
      {
        name: 'Sehjal Saxena',
        role: 'Application Screens, UI Engineering, Feature Implementation & End-to-End QA'
      },
      {
        name: 'Sambhav Jain',
        role: 'Backend Architecture, Feature-to-Backend Integration & Application Testing'
      },
      {
        name: 'Deepak Rawat',
        role: 'Machine Learning Architecture & AI Risk Model Development'
      }
    ],
    relatedProjects: ['dice-website', 'dice-mobile-app']
  },
  {
    id: '02',
    slug: 'dice-website',
    number: '02',
    title: 'DICE Website',
    tagline: 'Digital platform for an interdisciplinary engineering department.',
    subtitle:
      'A dedicated digital platform developed for the Department of Interdisciplinary Courses in Engineering (DICE), Chitkara University.',
    category: 'Web / University',
    filterCategories: ['Web'],
    shortDescription:
      'Dedicated web platform built for the Department of Interdisciplinary Courses in Engineering (DICE) at Chitkara University to present academic context, programs, and departmental identity.',
    status: 'Developed',
    featured: false,
    organization: 'Department of Interdisciplinary Courses in Engineering (DICE)',
    institution: 'Chitkara University',
    platform: 'Web',
    domain: 'Academic / Institutional Web',
    researchReferenceUrl: 'https://sehjalsaxena.github.io/dice-website/',
    cover: {
      src: '/images/projects/dice-website/cover.jpg',
      alt: 'DICE Website landing page'
    },
    technologies: ['React 19', 'TypeScript 6.0', 'Vite 8.4', 'Tailwind CSS v4', 'Lenis', 'Pages CMS', 'GitHub Actions'],
    links: {
      live: 'https://sehjalsaxena.github.io/dice-website/'
    },
    metadata: [
      { label: 'Project', value: 'DICE Website' },
      { label: 'Organization', value: 'Department of Interdisciplinary Courses in Engineering' },
      { label: 'Institution', value: 'Chitkara University, Rajpura' },
      { label: 'Stack', value: 'React 19 · TypeScript · Vite 8 · Tailwind v4' },
      { label: 'Scale', value: '96 Static Routes · 251 Verified Media Assets' },
      { label: 'Lighthouse', value: '100 Accessibility · 100 SEO · 0.000 CLS' },
      { label: 'Status', value: 'Developed & Deployed' },
      { label: 'Team', value: 'Runtime' }
    ],
    overview: [
      'A ground-up rebuild of the official web platform for the Department of Interdisciplinary Courses in Engineering (DICE) at Chitkara University, Rajpura.',
      'Built around the tactile aesthetic of the physical DICE campus workspace — amber-and-black fascia hazard trim, crisp warm-stone editorial surfaces, rounded 3D DICE vector geometry, and live dot-matrix LED instrumentation.',
      'The platform transforms years of departmental prototypes, funded grants, research telemetry, patents, national hackathons, and student build tracks into a structured, accessible multi-page React application.'
    ],
    rebuildComparison: {
      legacy: [
        'Opaque compiled legacy bundle with hash routing (/#/)',
        'Prototype and event details trapped inside cards or modals',
        'Unoptimized multi-megabyte photos and 14 dead 404 assets',
        'Minimal single-shell metadata without route-level OpenGraph previews'
      ],
      modern: [
        'Modular React 19 + TypeScript 6.0 + Vite 8.4 architecture with BrowserRouter',
        'Dedicated deep-linked routes (/work/:slug, /chronicle/:slug, /research/patents)',
        'Deduplicated kebab-case media library (53.99 MB -> 33.22 MB) & lazy video loading',
        'Build-time prerendered <title>, canonical URLs, JSON-LD & og:image across 96 routes'
      ]
    },
    labOutput: [
      { label: 'Hardware & IoT Prototypes', value: '9' },
      { label: 'Funded Grants (4 Projects)', value: '₹11.5L' },
      { label: 'Field Chronicle Dispatches', value: '56' },
      { label: 'Patents & Indexed Papers', value: '20 / 9' }
    ],
    experiencePoints: [
      {
        title: 'Custom Vector DICE System',
        detail: 'Hand-authored SVG geometry shared across the lab loader, caution-shutter route transitions, brand marks, favicon, and OpenGraph cards.'
      },
      {
        title: 'P10 LED Matrix Visitor Counter',
        detail: 'Light-mode SVG dot-matrix counter on a warm stone perfboard streaming live GoatCounter totals column-by-column.'
      },
      {
        title: 'Global Ctrl+K Quick Search',
        detail: 'Lazy-loaded command dialog indexing prototypes, grants, open tracks, 56 Chronicle entries, 9 papers, and 20 patents.'
      },
      {
        title: 'Zero-Backend Pages CMS',
        detail: 'Pre-wired .pages.yml collections letting faculty and collaborators publish notices, Chronicle wins, tracks, and research visually.'
      }
    ],
    seoPipeline: [
      {
        step: '01',
        title: 'Bundle & Code Splitting',
        detail: 'Vite bundles React 19 with lazy route chunks and transforms base URLs for GitHub Pages deployment.'
      },
      {
        step: '02',
        title: 'Font Preloads & 404 Fallback',
        detail: 'Injects Latin .woff2 font preload links and writes dist/404.html for clean client-side route recovery.'
      },
      {
        step: '03',
        title: '96 Prerendered Static Routes',
        detail: 'Emits route-specific HTML files with baked-in <title>, canonical links, JSON-LD schemas, and dynamic og:image tags.'
      },
      {
        step: '04',
        title: 'Automated CI Verification',
        detail: 'verify-build.mjs validates all 251 media references and checks all 97 generated HTML files before GitHub Actions publishes.'
      }
    ],
    benchmarks: [
      { label: 'Accessibility (Desktop & Mobile)', value: '100 / 100' },
      { label: 'Best Practices', value: '100 / 100' },
      { label: 'SEO (96 Static Routes)', value: '100 / 100' },
      { label: 'Cumulative Layout Shift', value: '0.000 CLS' }
    ],
    teamContributions: [
      {
        name: 'Sehjal Saxena',
        role: 'System Architecture, UI/UX Design, Full-Stack Frontend Engineering, Static SEO Pipeline, Pages CMS & CI/CD'
      },
      {
        name: 'Sambhav Jain',
        role: 'Lighthouse Performance Optimization, Accessibility & Contrast Audits, Media Feedback & Cross-Device QA'
      },
      {
        name: 'Deepak Rawat',
        role: 'Quality Assurance, Metadata Accuracy Checks, OpenGraph & Route Testing, and Cross-Browser Validation'
      }
    ],
    closingStatement:
      'A ground-up institutional web platform for DICE, Chitkara University — engineered for speed, accessibility, and zero-backend maintainability by Team Runtime.',
    relatedProjects: ['scriptbreak', 'dice-mobile-app']
  },
  {
    id: '03',
    slug: 'dice-mobile-app',
    number: '03',
    title: 'DICE Mobile App',
    tagline: 'Official Student Companion & Admin Platform for DICE.',
    subtitle:
      'A two-way real-time Android and iOS companion app and 19-module Admin Web Dashboard built for the Department of Interdisciplinary Courses in Engineering (DICE), Chitkara University.',
    category: 'Mobile / Android & iOS',
    filterCategories: ['Mobile'],
    shortDescription:
      'Official DICE Student Companion App (Android in Kotlin, iOS in Swift) paired with a 19-module Admin Web Dashboard with real-time sync, RBAC, and 2FA.',
    status: 'In Development',
    featured: false,
    organization: 'Department of Interdisciplinary Courses in Engineering (DICE)',
    institution: 'Chitkara University',
    platform: 'Android 8.0+ · iOS (Swift) · Admin Web',
    domain: 'Mobile & Full-Stack Platform',
    cover: {
      src: '/images/projects/dice-mobile-app/banner.jpg',
      alt: 'DICE Mobile App banner'
    },
    technologies: ['Kotlin', 'Jetpack Compose', 'Material 3', 'Swift', 'iOS', 'Responsive Admin Web', 'Real-Time Sync', 'RBAC & TOTP 2FA'],
    links: {},
    metadata: [
      { label: 'Project', value: 'DICE Student Companion & Admin' },
      { label: 'Organization', value: 'Department of Interdisciplinary Courses in Engineering' },
      { label: 'Institution', value: 'Chitkara University, Rajpura' },
      { label: 'Platform', value: 'Android 8.0+ · iOS (Swift) · Web' },
      { label: 'Design System', value: 'Material 3 Adaptive UI' },
      { label: 'Architecture', value: 'Two-Way Real-Time Sync' },
      { label: 'Scope', value: '9 Student Pillars · 19 Admin Modules' },
      { label: 'Status', value: 'In Development' }
    ],
    overview: [
      'The DICE Student Companion & Admin Platform is the official digital ecosystem built for the Department of Interdisciplinary Courses in Engineering (DICE) at Chitkara University, Rajpura, aligned with NEP 2020.',
      'It connects two live experiences in real time: native student companion apps (Android in Kotlin and Jetpack Compose, iOS in Swift) and a responsive 19-module Web Administration Portal for faculty, coordinators, reviewers, and support staff.',
      'Announcements, postponed or cancelled event alerts, open build tracks, project squad assignments, IdeaBox reviews, and help-desk replies synchronize immediately between administrators and student devices.'
    ],
    ecosystemComparison: {
      studentApp: [
        'One-tap Google Sign-In, verified DICE-XX-XXXX UID, and optional 3D DICE launch intro',
        'Unified live search across announcements, events, opportunities, Hall of Fame, and archives',
        'Events hub with Google Calendar export, local reminders, and pinch-to-zoom photo galleries',
        'Explore Hub for open projects, individual/team squad applications, IdeaBox, and support desk'
      ],
      adminWeb: [
        '8-tier Role-Based Access Control (Super Admin, Content Admin, Reviewer, Faculty, Read-Only)',
        '19 modules spanning Content Hub, Announcements scheduler, Events, Squads, and Analytics',
        'Student Telemetry modal, CSV cohort bulk onboarding, and targeted interest notifications',
        'Maintenance mode, global banners, CSV/JSON exports, Audit Log, and TOTP 2FA security'
      ]
    },
    studentPillars: [
      {
        title: 'Identity & Home Dashboard',
        detail: 'Google Sign-In with verified DICE UID, personalized greetings, auto-scrolling featured carousel, and pinned notices.'
      },
      {
        title: 'Global Search & Events',
        detail: 'Unified search with date/sort filters, live postponed/cancelled banners, Google Calendar export, and zoomable event recaps.'
      },
      {
        title: 'Explore Hub & Squads',
        detail: 'Browse opportunities, Hall of Fame wins, open build tracks, and apply solo or as a team to assigned project squads.'
      },
      {
        title: 'Membership, IdeaBox & Alerts',
        detail: '3-step DICE lab application across 10 specialized tracks, IdeaBox ticket tracking, deep-linked push alerts, and help desk.'
      }
    ],
    adminModules: [
      {
        step: '01',
        title: 'Overview & Analytics',
        detail: 'Clickable live KPIs, recent content activity, engagement rankings, cohort breakdowns, and notification delivery stats.'
      },
      {
        step: '02',
        title: 'Content & Media Hub',
        detail: 'Draft, schedule, pin, or auto-archive Announcements, Events, Past Events, Hall of Fame Achievements, Opportunities, and Open Projects.'
      },
      {
        step: '03',
        title: 'Community, Squads & Support',
        detail: 'Student directory with telemetry inspection, CSV bulk DICE Member onboarding, Squad formation, IdeaBox review, and Support replies.'
      },
      {
        step: '04',
        title: 'System Config, Audit & 2FA',
        detail: 'Global banners, feature flags, CSV/JSON data exports, chronological Audit Log, admin account scoping, and TOTP 2FA.'
      }
    ],
    platformStats: [
      { label: 'Student App Pillars', value: '9' },
      { label: 'Admin Web Modules', value: '19' },
      { label: 'RBAC Access Roles', value: '8' },
      { label: 'Specialized Lab Tracks', value: '10' }
    ],
    teamContributions: [
      {
        name: 'Sehjal Saxena',
        role: 'Lead Developer — Android & iOS Apps, Admin Web Portal & UI Architecture'
      },
      {
        name: 'Sambhav Jain',
        role: 'Backend Architecture, Real-Time Sync Integration & Quality Assurance'
      },
      {
        name: 'Deepak Rawat',
        role: 'Quality Assurance, Cross-Device Testing & Feature Validation'
      }
    ],
    closingStatement:
      'A unified mobile and web ecosystem connecting DICE students, mentors, and administrators in real time — built by Team Runtime.',
    relatedProjects: ['scriptbreak', 'dice-website']
  },
  {
    id: '04',
    slug: 'tracked-tank-rover',
    number: '04',
    title: 'Tracked Tank Rover',
    tagline: 'Wi-Fi controlled robotic rover with servo-driven ultrasonic radar.',
    subtitle:
      'A custom-built tracked robotic vehicle combining an ESP8266 NodeMCU, dual-track L298N drive, ultrasonic sensing, servo radar scanning, and a browser-based control interface.',
    category: 'Hardware / Robotics / Embedded',
    filterCategories: ['Hardware'],
    shortDescription:
      'Custom ESP8266 tracked robotic vehicle with Wi-Fi browser control, dual-track L298N drive, servo ultrasonic radar, and 20 cm auto-braking.',
    status: 'Developed',
    featured: false,
    organization: 'Team Runtime',
    institution: 'Chitkara University',
    platform: 'ESP8266 NodeMCU V3 · HTTP SoftAP Web UI',
    domain: 'Hardware & Robotics',
    cover: {
      src: '/images/projects/tracked-tank-rover/cover.jpg',
      alt: 'Tracked Tank Rover on workbench with power supply, ESP8266 NodeMCU, and firmware flashing laptop'
    },
    technologies: [
      'ESP8266 NodeMCU V3',
      'Arduino C++',
      'L298N Dual H-Bridge',
      'HC-SR04 Ultrasonic',
      'SG90 Servo',
      'HTTP SoftAP',
      'HTML5 / CSS3 / JS'
    ],
    links: {},
    metadata: [
      { label: 'Project', value: 'Tracked Tank Rover' },
      { label: 'Categories', value: 'Hardware, Robotics, Embedded' },
      { label: 'Controller', value: 'NodeMCU ESP8266 V3' },
      { label: 'Motor Driver', value: 'L298N Dual H-Bridge' },
      { label: 'Propulsion', value: '2 × 25GA-370 DC Motors' },
      { label: 'Sensing', value: 'HC-SR04 + SG90 Servo Radar' },
      { label: 'Control', value: 'ESP8266 Wi-Fi SoftAP (HTTP)' },
      { label: 'Auto-Brake', value: '20 cm Forward Threshold' }
    ],
    overview: [
      'The Tracked Tank Rover is a custom-built robotic vehicle developed by Runtime, combining a tracked mechanical chassis with embedded electronics and a browser-based control system.',
      'Built around an ESP8266 NodeMCU, the rover features wireless operation, dual-track motor control, ultrasonic distance sensing, and a servo-mounted radar unit. It also incorporates obstacle detection, automatic forward braking, and a basic scan-and-evade routine.',
      'Rather than relying on a dedicated remote controller, the vehicle hosts its own Wi-Fi network and serves a custom control interface that can be accessed directly from a phone or computer browser.',
      'The project brings together mechanical assembly, electronics integration, embedded programming, and web-based interaction in a single working robotic platform.'
    ],
    controlComparison: {
      browserControls: [
        'Forward and reverse movement with left and right turning',
        'Dedicated stop control and adjustable track speed',
        'Live ultrasonic distance monitoring in the browser',
        'Manual radar positioning controls and scan-and-turn command',
        'Headlight toggle and auto-brake toggle'
      ],
      hardwareSubsystems: [
        'NodeMCU ESP8266 V3 hosting a Wi-Fi SoftAP and HTTP web server',
        'L298N dual H-Bridge driving two 25GA-370 DC track motors',
        'HC-SR04 ultrasonic sensor mounted on an SG90 servo radar unit',
        'Front LED headlights toggled directly from the browser UI',
        'Embedded 20 cm forward auto-braking threshold'
      ]
    },
    features: [
      {
        title: 'Wireless Browser Control',
        detail:
          'The ESP8266 creates its own Wi-Fi access point and hosts an HTTP web server with a mobile-friendly interface for driving, speed tuning, radar aiming, headlights, auto-braking, and scan-and-turn.'
      },
      {
        title: 'Tracked Differential Drive',
        detail:
          'Two 25GA-370 DC motors driven through an L298N dual H-Bridge control each track independently for forward movement, reverse movement, and pivot turns.'
      },
      {
        title: 'Servo-Driven Ultrasonic Radar',
        detail:
          'An HC-SR04 ultrasonic sensor mounted on an SG90 servo motor scans different directions—either aimed manually from the browser or swept during a scan sequence to compare side clearance.'
      },
      {
        title: 'Obstacle Detection & Auto-Braking',
        detail:
          'Continuous ultrasonic distance measurements stop forward movement automatically when auto-braking is enabled and an obstacle enters the configured 20 cm threshold.'
      },
      {
        title: 'Scan & Evade',
        detail:
          'A manually triggered obstacle-response routine stops the vehicle, scans left and right, compares measured distances, and pivots toward the side with more space.'
      },
      {
        title: 'Integrated Headlights',
        detail:
          'Front LED bulbs toggled from the browser interface add remote lighting control alongside drive and radar functions.'
      }
    ],
    architectureSteps: [
      {
        step: '01',
        title: 'Browser Controller',
        detail: 'Phone or computer connects to the rover Wi-Fi SoftAP and sends HTTP movement, radar, headlight, and toggle commands.'
      },
      {
        step: '02',
        title: 'ESP8266 Web Server',
        detail: 'NodeMCU ESP8266 V3 processes incoming HTTP requests via ESP8266WiFi and ESP8266WebServer libraries.'
      },
      {
        step: '03',
        title: 'Actuators & Sensing',
        detail: 'PWM outputs drive the L298N track motors, Servo library positions the SG90 radar, and the HC-SR04 measures clearance.'
      },
      {
        step: '04',
        title: 'Live Monitoring & Auto-Brake',
        detail: 'Distance readings return to the browser while embedded logic halts forward drive within the 20 cm threshold.'
      }
    ],
    specifications: [
      { label: 'Main Controller', value: 'NodeMCU ESP8266 V3' },
      { label: 'Motor Driver', value: 'L298N Dual H-Bridge' },
      { label: 'Propulsion', value: '2 × 25GA-370 DC Motors' },
      { label: 'Chassis', value: 'Tracked robotic platform' },
      { label: 'Distance Sensor', value: 'HC-SR04 Ultrasonic Sensor' },
      { label: 'Radar Actuator', value: 'SG90 Servo Motor' },
      { label: 'Lighting', value: 'Front LED Bulbs' },
      { label: 'Programming', value: 'Arduino C++' },
      { label: 'Wireless', value: 'ESP8266 Wi-Fi SoftAP' },
      { label: 'Communication', value: 'HTTP' },
      { label: 'Web Interface', value: 'HTML5, CSS3, Vanilla JavaScript' },
      { label: 'Libraries', value: 'ESP8266WiFi, ESP8266WebServer, Servo' }
    ],
    stackGroups: [
      {
        area: 'Embedded Systems',
        technology: 'Arduino C++ · ESP8266 Core · ESP8266WiFi · ESP8266WebServer · Servo'
      },
      {
        area: 'Web Technologies',
        technology: 'HTML5 · CSS3 · Vanilla JavaScript · HTTP Command Interface'
      },
      {
        area: 'Hardware',
        technology: 'ESP8266 NodeMCU V3 · L298N · HC-SR04 · SG90 · 25GA-370 · Tracked Chassis · LEDs'
      }
    ],
    engineering: [
      'The project involved assembling a tracked robotic chassis, integrating its electronics, configuring motor control, interfacing with ultrasonic and servo hardware, and implementing wireless command handling.',
      'A major part of the development was connecting physical hardware with a browser-based interface, allowing movement, sensing, and control functions to operate through a single system.',
      'The project explores embedded networking, GPIO control, PWM motor driving, sensor interfacing, servo positioning, and the practical challenges of bringing software and physical engineering together.'
    ],
    whatsNext:
      'The current implementation establishes a foundation for wireless robotic control, distance sensing, and basic obstacle-response behavior. Potential future directions include continuous obstacle avoidance, more advanced autonomous navigation, improved radar scanning strategies, and additional sensing capabilities.',
    galleryPhotos: [
      { src: '/images/gallery/tank-02.jpg', category: 'Chassis', label: 'Front View & Headlights' },
      { src: '/images/gallery/tank-03.jpg', category: 'Bench', label: 'Firmware Flashing Setup' },
      { src: '/images/gallery/tank-05.jpg', category: 'Electronics', label: 'Power, ESP8266 & Radar Parts' },
      { src: '/images/gallery/tank-06.jpg', category: 'Assembly', label: 'Hardware Workbench' },
      { src: '/images/gallery/tank-01.jpg', category: 'Bench', label: 'Testing Rig' },
      { src: '/images/gallery/tank-04.jpg', category: 'Bench', label: 'Wiring & Control Bench' }
    ],
    closingStatement:
      'A hands-on exploration of robotics, embedded systems, and the intersection of software and physical engineering.',
    relatedProjects: ['scriptbreak', 'dice-mobile-app']
  }
];
