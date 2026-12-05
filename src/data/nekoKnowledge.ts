// ============================================================
// Client-Side RAG Knowledge Base for Neko AI
// Add or edit entries below to teach Neko AI about new projects,
// PCBs, firmware, videos, or engineering capabilities.
// ============================================================

export interface KnowledgeChunk {
  id: string;
  title: string;
  category: 'Bio' | 'Experience' | 'Project' | 'Skills' | 'Publication' | 'Certification' | 'Contact';
  tags: string[];
  content: string;
}

export const NEKO_KNOWLEDGE_BASE: KnowledgeChunk[] = [
  {
    id: 'bio-overview',
    title: 'About Shadid Al Akib (Kibo)',
    category: 'Bio',
    tags: ['akib', 'kibo', 'shadid', 'bio', 'about', 'education', 'brac', 'university', 'eee', 'dhaka'],
    content:
      'Shadid Al Akib, known as Akib or Kibo, is an Electrical and Electronic Engineer from Dhaka, Bangladesh (Kibo Electronics). He says: "Hi, I am Akib, you can call me Kibo. I am an electrical engineer interested in making robots and systems that interest me." He graduated with Distinction with a B.Sc. in Electrical and Electronic Engineering from BRAC University.',
  },
  {
    id: 'skills-capabilities',
    title: 'Core Engineering Skills & Capabilities',
    category: 'Skills',
    tags: [
      'skills', 'capabilities', 'tools', 'languages', 'hardware', 'pcb', 'firmware', 'ai',
      'robotics', 'c', 'c++', 'python', 'verilog', 'matlab', 'stm32', 'esp32', 'fpga', 'xilinx',
      'jetson', 'raspberry', 'kicad', 'altium', 'eagle', 'vivado', 'rtos', 'pytorch', 'tensorflow',
      'ros', 'gazebo', 'isaac', 'tinyml', 'uart', 'i2c', 'spi', 'pwm', 'adc',
    ],
    content:
      'Programming: Modern C/C++, Python, Verilog, Linux Shell Scripting, MATLAB. Hardware & Protocols: STM32, ESP32-S3, Arduino, Raspberry Pi, NVIDIA Jetson Nano, AMD Xilinx FPGAs, UART, I2C, SPI, PWM, GPIO, ADC, RTOS. PCB & EDA Tools: KiCad, Altium Designer, Autodesk Eagle, Vivado, ST-Link, Proteus, Oscilloscopes, Logic Analyzers. AI, Control & Robotics: TensorFlow, PyTorch, ROS, Gazebo, NVIDIA Isaac Sim, ESPnow, TinyML, Servo System Control.',
  },
  {
    id: 'exp-intelis',
    title: 'Embedded Systems Engineer — Intelis Solutions',
    category: 'Experience',
    tags: ['intelis', 'drone', 'surveillance', 'chittagong', 'port', 'work', 'experience', 'embedded'],
    content:
      "At Intelis Solutions (Chittagong, Bangladesh, Jul 2026 - Present), Akib works as an Embedded Systems Engineer architecting and deploying South Asia's first drone surveillance and emergency response system for the Chittagong maritime shipping port.",
  },
  {
    id: 'exp-diganta',
    title: 'Executive, Electronics & Embedded Systems — BRACU Diganta',
    category: 'Experience',
    tags: ['diganta', 'satellite', 'cansat', 'pcb', 'eagle', 'i2c', 'spi', 'sensors', 'aerospace'],
    content:
      'At BRACU Diganta (May 2025 - Jan 2026), Akib engineered sensor payloads for the "Diganta" micro-satellite using I2C and SPI protocols in compliance with American Astronautical Society CanSat rules, and designed multi-layer PCBs in Autodesk Eagle optimizing signal flow, power distribution, and modularity.',
  },
  {
    id: 'exp-research-ai',
    title: 'Research Fellow — Edge AI Optimization (BRAC University)',
    category: 'Experience',
    tags: ['research', 'ai', 'cnn', 'pruning', 'quantization', 'pytorch', 'jetson', 'raspberry', 'isvlsi', 'edge'],
    content:
      'As a Research Fellow at BRAC University (Jun 2024 - Jul 2025), Akib built a hardware-aware AI optimization framework using PyTorch pruning and quantization to compress CNN models for local execution on Raspberry Pi and NVIDIA Jetson Nano, published at the ISVLSI 2026 conference.',
  },
  {
    id: 'exp-neural-semi',
    title: 'Industrial Attachment — Neural Semiconductors',
    category: 'Experience',
    tags: ['neural', 'semiconductors', 'rtl', 'verilog', 'analog', 'ic', 'vlsi', 'cadence', 'eda'],
    content:
      'At Neural Semiconductors (Jan 2026), Akib gained hands-on experience in digital Register-Transfer Level (RTL) design, logic synthesis, and analog integrated circuit design, layout, and simulation using industry-standard EDA tools.',
  },
  {
    id: 'proj-quadruped',
    title: 'Industrial Surveillance Quadruped (FyDP — Semester Champion)',
    category: 'Project',
    tags: ['quadruped', 'robot', 'fydp', 'champion', 'servo', 'kinematics', 'webots', 'isaac', 'c++', 'pwm'],
    content:
      'Awarded Semester Champion among all final-year design projects at BRAC University. Akib engineered an industrial surveillance quadruped robot with complex servo control architectures, real-time C/C++ closed-loop PWM control, UART/GPIO environmental sensors debugged with logic analyzers, and full simulation validation in Webots and NVIDIA Isaac Sim.',
  },
  {
    id: 'proj-kiboy',
    title: 'Kiboy Handheld Game Console',
    category: 'Project',
    tags: ['kiboy', 'console', 'game', 'arduino', 'nano', 'open source', 'github', 'pcb'],
    content:
      'Kiboy is an open-source Arduino Nano-based portable handheld game console built by Akib, with complete circuit schematics and C++ firmware published on GitHub as an accessible hardware learning platform.',
  },
  {
    id: 'proj-esp32-kit',
    title: 'ESP32 Embedded Training Kit',
    category: 'Project',
    tags: ['esp32', 'training', 'kit', 'education', 'board', 'hardware', 'store'],
    content:
      'A cost-efficient ESP32-based embedded systems training kit designed and manufactured by Akib as an accessible alternative to commercial educational hardware.',
  },
  {
    id: 'proj-soccerbot',
    title: 'Competitive Soccerbot & Robotics Leadership',
    category: 'Project',
    tags: ['soccerbot', 'robot', 'competition', 'pwm', 'interrupts', 'motor', 'club', 'brac'],
    content:
      'As Senior Executive at the BRAC University Electrical and Electronic Club (Nov 2022 - Jun 2026), Akib led the university soccerbot team to a semi-finalist finish among 56 teams at the National Robotics Competition, building low-latency C/C++ motor control using PWM and hardware interrupts while mentoring student research teams.',
  },
  {
    id: 'proj-pcb-tools',
    title: 'Drone PCBs, ESP32 Transmitter, RPi Cyberdeck & Site Viewers',
    category: 'Project',
    tags: [
      'gerber', 'grbr', 'gbr', 'viewer', 'cad', 'step', 'stp', 'drone', 'transmitter',
      'cyberdeck', 'rpi', 'raspberry', 'uav', 'vtol', 'winch', 'iot', 'alu',
    ],
    content:
      'Kibo has designed custom KiCad PCBs inspectable in the live 2D/3D Gerber Viewer: ESP32 Drone Body Mainboard, Drone Camera Daughterboard, ESP32 Multi-Protocol Transmitter, and the modular Raspberry Pi Cyberdeck PCB suite (Hub, ABXY, D-Pad, Shoulder boards). His 3D CAD portfolio includes Quadruped.step, cyberdeck-Cyberdeck.step, Drone Winch System.step, and UAV VTOL Fixedwing.step.',
  },
  {
    id: 'publications',
    title: 'IEEE Publications (ISVLSI 2026 & RAAICON 2026)',
    category: 'Publication',
    tags: ['publication', 'paper', 'ieee', 'isvlsi', 'raaicon', '2026', 'pruning', 'quadruped'],
    content:
      'Publications: (1) ISVLSI 2026: "Hardware-Aware Pruning for Inference on Embedded Systems: Optimizing Deep Neural Networks for Edge Deployment." (2) IEEE RAAICON 2026: "Design and Simulation of a Quadruped Robot with Validation for Inverse-Kinematic using Webots."',
  },
  {
    id: 'certifications',
    title: 'Certifications & Awards',
    category: 'Certification',
    tags: [
      'certificate', 'certification', 'award', 'nrf26', 'nrc', 'robocarnival', 'spectra',
      'traction', 'duke', 'edinburgh', 'rtl', 'neural', 'isvlsi', 'robotics',
    ],
    content:
      "Certifications & Awards: ISVLSI 2026 Paper Publication, National Robotics Fest 2026 (NRF26), National Robotics Competition (NRC) Award, Neural Semiconductors Industrial Attachment, RTL Layout Design, Electronic System Design, Future of Robotics, RoboCarnival Award, Spectra Award, Traction Award, Duke of Edinburgh's International Award, Interactive Cares, and Volunteer Leadership.",
  },
  {
    id: 'contact-links',
    title: 'Contact & Social Links',
    category: 'Contact',
    tags: ['contact', 'email', 'github', 'linkedin', 'youtube', 'hire', 'collaborate', 'reach'],
    content:
      'You can reach Shadid Al Akib (Kibo) at shadidalakib1604@gmail.com. GitHub: https://github.com/KiboTheNeko | LinkedIn: https://www.linkedin.com/in/shadid-al-akib | YouTube: https://www.youtube.com/channel/UCiNWF73EP6k4eNPM72RBIgw | Location: Dhaka, Bangladesh.',
  },
];

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+.#-]+/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1);
}

/**
 * Retrieves the top-K most relevant knowledge chunks for a visitor query.
 */
export function retrieveRelevantContext(query: string, topK = 4): KnowledgeChunk[] {
  const queryTokens = tokenize(query);
  if (queryTokens.length === 0) {
    return NEKO_KNOWLEDGE_BASE.slice(0, topK);
  }

  const scored = NEKO_KNOWLEDGE_BASE.map((chunk) => {
    const titleLower = chunk.title.toLowerCase();
    const contentLower = chunk.content.toLowerCase();
    const tagsLower = chunk.tags.map((t) => t.toLowerCase());
    let score = 0;

    for (const token of queryTokens) {
      if (tagsLower.some((t) => t === token)) score += 6;
      else if (tagsLower.some((t) => t.includes(token) || token.includes(t))) score += 3;

      if (titleLower.includes(token)) score += 4;
      if (contentLower.includes(token)) score += 2;
    }

    // Broad intent boosts so general questions always pull bio + skills + projects
    if (/project|built|build|made|portfolio|work/.test(query.toLowerCase()) && chunk.category === 'Project') {
      score += 2;
    }
    if (/skill|capabilit|can (he|you|akib|kibo)|stack|tool|know/.test(query.toLowerCase()) && chunk.category === 'Skills') {
      score += 5;
    }
    if (/who|about|akib|kibo|intro|background/.test(query.toLowerCase()) && chunk.category === 'Bio') {
      score += 5;
    }

    return { chunk, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const top = scored.filter((s) => s.score > 0).slice(0, topK).map((s) => s.chunk);
  return top.length > 0 ? top : NEKO_KNOWLEDGE_BASE.slice(0, topK);
}
