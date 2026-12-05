// ============================================================
// Site Configuration - Kibo Electronics (Shadid Al Akib)
// ============================================================

export interface SiteConfig {
  language: string;
  brandName: string;
  logoUrl: string;
  logoJpg: string;
}

export const siteConfig: SiteConfig = {
  language: "en",
  brandName: "Kibo Electronics",
  logoUrl: "/images/kibo-logo.svg",
  logoJpg: "/images/kibo-logo.jpg",
};

// ============================================================
// Navigation
// ============================================================

export interface NavLink {
  label: string;
  href: string;
}

export interface NavigationConfig {
  links: NavLink[];
  ctaText: string;
}

export const navigationConfig: NavigationConfig = {
  links: [
    { label: "About", href: "#about" },
    { label: "Gerber Viewer", href: "#gerber-viewer" },
    { label: "Projects", href: "#projects" },
    { label: "Certificates", href: "#certificates" },
    { label: "CAD", href: "#cad" },
    { label: "Store", href: "#store" },
    { label: "Contact", href: "#contact" },
  ],
  ctaText: "Get in Touch",
};

// ============================================================
// Hero
// ============================================================

export interface HeroConfig {
  title: string;
  subtitleLine1: string;
  subtitleLine2: string;
  ctaText: string;
  snaps: { src: string; caption?: string }[];
}

export const heroConfig: HeroConfig = {
  title: "High Performance Hardware & PCB Engineering.",
  subtitleLine1: "Kibo Electronics | Robotics, Embedded Systems, Custom PCBs & Edge AI",
  subtitleLine2: "",
  ctaText: "Launch Gerber Viewer",
  snaps: [
    { src: "/snaps/2c98af2c-d7fb-433c-9f2d-6c1654f40ae8.jpeg", caption: "Hardware & Robotics Milestone" },
    { src: "/snaps/3aea07a5-4765-42aa-86c4-de1bd53ed104.jpeg", caption: "Engineering Competition Recognition" },
    { src: "/snaps/3ce8bfb7-9912-42c0-92a6-aceefd5740cf.jpeg", caption: "Lab & Field Testing" },
    { src: "/snaps/58d7ad5b-a461-4b76-a484-75c3774f5461.jpeg", caption: "Robotics Team Achievement" },
    { src: "/snaps/64f14d80-cd70-4010-8583-33370e42ceaf.jpeg", caption: "Research & Project Showcase" },
    { src: "/snaps/984ac752-f645-4dfb-8d60-3726c83b8cb8.jpeg", caption: "Award Ceremony" },
    { src: "/snaps/a3cbb027-f583-4f2f-b922-da467198e272.jpeg", caption: "Embedded Systems Build" },
    { src: "/snaps/bf677d81-e87e-46d5-8d22-228e3e1c233d.jpeg", caption: "Competition Moment" },
    { src: "/snaps/d21f588d-3cb0-4d0e-a3c3-c77e22355edd.jpeg", caption: "Engineering Achievement" },
  ],
};

// ============================================================
// About Me & YouTube Section
// ============================================================

export interface AboutConfig {
  sectionLabel: string;
  headline: string;
  bioIntro: string;
  bioParagraphs: string[];
  education: string;
  location: string;
  highlights: string[];
  youtube: {
    sectionTitle: string;
    channelName: string;
    channelHandle: string;
    channelUrl: string;
    /**
     * To autoplay your latest channel video:
     * 1. Find your YouTube Channel ID (starts with "UC...", e.g. UCxxxxxxxxxxxxxxxxxxxxxx).
     * 2. Replace the leading "UC" with "UU" (e.g. UUxxxxxxxxxxxxxxxxxxxxxx) — that is your
     *    channel's automatic Uploads playlist sorted newest-first!
     * 3. Paste it below. Leave blank until ready, or set fallbackVideoId to a single video ID.
     */
    uploadsPlaylistId: string;
    fallbackVideoId: string;
    caption: string;
  };
}

export const aboutConfig: AboutConfig = {
  sectionLabel: "ABOUT ME",
  headline: "Shadid Al Akib",
  bioIntro:
    "Hi, I am Akib, you can call me Kibo. I am an electrical engineer interested in making robots and systems that interest me.",
  bioParagraphs: [
    "I graduated with Distinction with a B.Sc. in Electrical and Electronic Engineering from BRAC University in Dhaka, Bangladesh. Right now, I work as an Embedded Systems Engineer at Intelis Solutions, architecting and deploying South Asia's first drone surveillance and emergency response system for the Chittagong maritime shipping port.",
    "Across hardware, firmware, and edge AI, I love taking systems from schematic to physical deployment — whether that means designing multi-layer PCBs for the BRACU Diganta micro-satellite, pruning neural networks for Raspberry Pi and NVIDIA Jetson Nano (published at ISVLSI 2026), or building a Semester-Champion quadruped robot validated in NVIDIA Isaac Sim and Webots (IEEE RAAICON 2026).",
  ],
  education: "B.Sc. in Electrical & Electronic Engineering — BRAC University (Graduated with Distinction)",
  location: "Dhaka, Bangladesh",
  highlights: [
    "STM32 / ESP32-S3 / Xilinx FPGAs",
    "KiCad / Altium / Autodesk Eagle",
    "C/C++ / Python / Verilog / RTOS",
    "PyTorch Edge AI / ROS / Isaac Sim",
    "ISVLSI 2026 & IEEE RAAICON 2026",
  ],
  youtube: {
    sectionTitle: "KIBO ON YOUTUBE",
    channelName: "Kibo Electronics",
    channelHandle: "Channel UCiNWF73EP6k4eNPM72RBIgw",
    channelUrl: "https://www.youtube.com/channel/UCiNWF73EP6k4eNPM72RBIgw",
    uploadsPlaylistId: "UUiNWF73EP6k4eNPM72RBIgw",
    fallbackVideoId: "",
    caption:
      "Hardware build logs, PCB design walkthroughs, robotics demos, and embedded systems experiments.",
  },
};

// ============================================================
// Projects Section
// ============================================================

export interface ProjectItem {
  title: string;
  description: string;
  link: string;
  image: string;
}

export interface ProjectsConfig {
  sectionLabel: string;
  headline: string;
  subline: string;
  items: ProjectItem[];
}

export const projectsConfig: ProjectsConfig = {
  sectionLabel: "KIBO HARDWARE LABS",
  headline: "Projects & PCB Layouts",
  subline: "Open-source hardware designs, multi-layer PCBs, robotics, and embedded firmware.",
  items: [
    {
      title: "Industrial Surveillance Quadruped (FyDP)",
      description:
        "Semester Champion final-year design project. Real-time C/C++ closed-loop servo control, UART/GPIO environmental sensors, validated in Webots & NVIDIA Isaac Sim (IEEE RAAICON 2026).",
      link: "https://github.com/KiboTheNeko",
      image: "/images/img-5.jpg",
    },
    {
      title: "Kiboy Handheld Game Console",
      description:
        "Open-source Arduino Nano-based portable game console with full circuit schematics and C++ firmware published for accessible hardware learning.",
      link: "https://github.com/KiboTheNeko",
      image: "/images/kibo-logo.jpg",
    },
    {
      title: "Diganta Micro-Satellite Payloads",
      description:
        "Multi-layer PCBs in Autodesk Eagle and real-time I2C/SPI sensor payload integration built to American Astronautical Society CanSat standards.",
      link: "#gerber-viewer",
      image: "/images/img-6.jpg",
    },
    {
      title: "ESP32 Embedded Training Kit",
      description:
        "Cost-efficient ESP32-based embedded systems development and educational hardware board designed for hands-on microcontroller training.",
      link: "https://github.com/KiboTheNeko",
      image: "/images/img-12.jpg",
    },
    {
      title: "Competitive Soccerbot",
      description:
        "Agile robotic platform with low-latency C/C++ motor control using PWM and hardware interrupts; led team to National Robotics Competition semi-finals (56 teams).",
      link: "https://github.com/KiboTheNeko",
      image: "/images/img-1.jpg",
    },
    {
      title: "Kibo Cat Badge PCB",
      description:
        "Custom neon purple cat badge featuring dual-layer copper traces, capacitive touch buttons, and RGB LEDs — inspectable live in the Gerber viewer.",
      link: "#gerber-viewer",
      image: "/images/kibo-logo.jpg",
    },
  ],
};

// ============================================================
// Certificates & Awards
// ============================================================
// Place your certificate/award images in: public/images/certificates/
// and update the `image` field below to match your filenames.

export interface CertificateItem {
  title: string;
  issuer: string;
  description: string;
  image: string;
}

export interface CertificatesConfig {
  sectionLabel: string;
  headline: string;
  items: CertificateItem[];
}

export const certificatesConfig: CertificatesConfig = {
  sectionLabel: "RECOGNITION & CREDENTIALS",
  headline: "Certificates, Awards & Publications",
  items: [
    {
      title: "ISVLSI 2026 Paper Publication",
      issuer: "IEEE Computer Society (ISVLSI)",
      description:
        "Published research on Hardware-Aware Pruning for Inference on Embedded Systems (Raspberry Pi & NVIDIA Jetson Nano).",
      image: "/images/certificates/ISVLSI Paper Publish.jpeg",
    },
    {
      title: "National Robotics Fest 2026 (NRF26)",
      issuer: "NRF26 Recognition",
      description:
        "Awarded recognition at National Robotics Fest 2026 for robotics and embedded systems engineering.",
      image: "/images/certificates/Certificate_Shadid_Al_Akib_NRF26.png",
    },
    {
      title: "National Robotics Competition (NRC) Award",
      issuer: "NRC Semi-Finalist",
      description:
        "Led the BRAC University soccerbot team to a semi-finalist position among 56 competing teams.",
      image: "/images/certificates/NRC award-1.png",
    },
    {
      title: "Neural Semiconductors Industrial Attachment",
      issuer: "Neural Semiconductors",
      description:
        "Hands-on industrial training in digital Register-Transfer Level (RTL) design, synthesis, and analog IC workflows.",
      image: "/images/certificates/Neural Intrustrial Attachment-1.png",
    },
    {
      title: "RTL Layout Design Certificate",
      issuer: "BSRM / EDA Training",
      description:
        "Digital RTL layout design, logic synthesis, and hardware verification methodologies.",
      image: "/images/certificates/RTL cert-1.png",
    },
    {
      title: "Electronic System Design",
      issuer: "Engineering Certification",
      description:
        "Comprehensive embedded electronics, schematic architecture, and system-level PCB design.",
      image: "/images/certificates/Electronic System Design Certificate.png",
    },
    {
      title: "Future of Robotics Certificate",
      issuer: "Robotics Symposium",
      description:
        "Autonomous robotics kinematics, control systems, and modern sensor integration.",
      image: "/images/certificates/Future of Robotics Certificate.jpeg",
    },
    {
      title: "RoboCarnival Award",
      issuer: "RoboCarnival Competition",
      description:
        "Competitive robotics design, low-latency motor control, and autonomous navigation.",
      image: "/images/certificates/RoboCarnival Award-1.png",
    },
    {
      title: "Spectra Robotics Award",
      issuer: "Spectra Engineering",
      description:
        "Awarded for innovative embedded hardware and robotics system execution.",
      image: "/images/certificates/Spectra Award-1.png",
    },
    {
      title: "Traction Award",
      issuer: "Hardware & Robotics",
      description:
        "Recognized for mechanical/electrical traction system engineering and competitive performance.",
      image: "/images/certificates/Traction Award.jpg",
    },
    {
      title: "Duke of Edinburgh's International Award",
      issuer: "Duke of Edinburgh",
      description:
        "International youth achievement award recognizing leadership, skill development, and community service.",
      image: "/images/certificates/Duke of Edinburgh Award-1.png",
    },
    {
      title: "Interactive Cares Certification",
      issuer: "Interactive Cares",
      description:
        "Technical skill development certification in programming and engineering foundations.",
      image: "/images/certificates/Interactive care cert (Need name)-1.png",
    },
    {
      title: "Volunteer Leadership Certificate",
      issuer: "Community & Tech Events",
      description:
        "Recognized for technical mentorship and volunteering in university engineering initiatives.",
      image: "/images/certificates/Volunteer Certificate.jpeg",
    },
  ],
};

// ============================================================
// 3D CAD Viewer
// ============================================================
// Place your .stp / .step CAD files in: public/cad/
// and set `fileUrl` to "/cad/your-file.stp".

export interface CADFile {
  name: string;
  software: string;
  dimensions: string;
  description: string;
  fileUrl?: string;
}

export interface CADViewerConfig {
  sectionLabel: string;
  headline: string;
  subline: string;
  files: CADFile[];
}

export const cadViewerConfig: CADViewerConfig = {
  sectionLabel: "3D MODELING",
  headline: "CAD Assemblies & Enclosures",
  subline:
    "Parametric mechanical assemblies, UAV frames, quadruped robotics, and cyberdeck enclosures designed by Kibo Electronics. Download the .STEP files directly below.",
  files: [
    {
      name: "Quadruped.step",
      software: "Fusion 360 / SolidWorks",
      dimensions: "Full Quadruped Assembly",
      description: "Industrial surveillance quadruped robot mechanical chassis, leg linkages, and servo mounts.",
      fileUrl: "/cad/Quadruped.step",
    },
    {
      name: "cyberdeck-Cyberdeck.step",
      software: "Fusion 360",
      dimensions: "RPi Cyberdeck Enclosure",
      description: "Custom Raspberry Pi Cyberdeck housing designed around modular ABXY, D-Pad, Hub, and Shoulder PCBs.",
      fileUrl: "/cad/cyberdeck-Cyberdeck.step",
    },
    {
      name: "Drone Winch System.step",
      software: "Fusion 360",
      dimensions: "Payload Winch Assembly",
      description: "Motorized drone winch mechanism for aerial payload delivery and emergency response deployments.",
      fileUrl: "/cad/Drone Winch System.step",
    },
    {
      name: "UAV VTOL Fixedwing.step",
      software: "Fusion 360",
      dimensions: "VTOL Airframe CAD",
      description: "Vertical take-off and landing fixed-wing UAV airframe and avionics bay geometry.",
      fileUrl: "/cad/UAV VTOL Fixedwing.step",
    },
  ],
};

// ============================================================
// Electronics Store & Open-Source Hardware Repos
// ============================================================

export interface ProductItem {
  title: string;
  price: string;
  description: string;
  image: string;
  githubUrl: string;
  repoLabel?: string;
}

export interface StoreConfig {
  sectionLabel: string;
  headline: string;
  subline: string;
  products: ProductItem[];
}

export const storeConfig: StoreConfig = {
  sectionLabel: "HARDWARE & REPOS",
  headline: "Kits, PCBs & GitHub Repositories",
  subline:
    "Open-source hardware kits, schematics, Gerbers, and firmware available directly via GitHub.",
  products: [
    {
      title: "Kiboy Handheld Game Console",
      price: "Open Source",
      description:
        "Arduino Nano-based portable game console with full circuit schematics, PCB files, and C++ game firmware.",
      image: "/images/kibo-logo.jpg",
      githubUrl: "https://github.com/KiboTheNeko",
      repoLabel: "github.com/KiboTheNeko",
    },
    {
      title: "ESP32 Embedded Training Kit",
      price: "$24.99",
      description:
        "Cost-efficient ESP32-based embedded systems training board with integrated peripherals and example firmware.",
      image: "/images/img-1.jpg",
      githubUrl: "https://github.com/KiboTheNeko",
      repoLabel: "github.com/KiboTheNeko",
    },
    {
      title: "Kibo Cat Badge PCB Kit",
      price: "$19.99",
      description:
        "Custom neon purple PCB badge kit with capacitive touch sensors, RGB LEDs, and complete KiCad/Gerber files.",
      image: "/images/img-5.jpg",
      githubUrl: "https://github.com/KiboTheNeko",
      repoLabel: "github.com/KiboTheNeko",
    },
    {
      title: "Quadruped Control Architecture",
      price: "Open Source",
      description:
        "Closed-loop C/C++ servo control firmware, inverse kinematics, and Webots/Isaac Sim validation code.",
      image: "/images/img-6.jpg",
      githubUrl: "https://github.com/KiboTheNeko",
      repoLabel: "github.com/KiboTheNeko",
    },
    {
      title: "Competitive Soccerbot Platform",
      price: "Open Source",
      description:
        "Low-latency PWM & hardware-interrupt motor control firmware and chassis design files.",
      image: "/images/img-7.jpg",
      githubUrl: "https://github.com/KiboTheNeko",
      repoLabel: "github.com/KiboTheNeko",
    },
    {
      title: "Edge AI Pruning & Quantization",
      price: "Research",
      description:
        "Hardware-aware PyTorch CNN compression framework for Raspberry Pi & Jetson Nano (ISVLSI 2026).",
      image: "/images/img-9.jpg",
      githubUrl: "https://github.com/KiboTheNeko",
      repoLabel: "github.com/KiboTheNeko",
    },
  ],
};

// ============================================================
// Contact & Social
// ============================================================

export interface SocialLink {
  platform: string;
  handle: string;
  description: string;
  url: string;
}

export interface ContactConfig {
  sectionLabel: string;
  headline: string;
  subline: string;
  email: string;
  location: string;
  socials: SocialLink[];
}

export const contactConfig: ContactConfig = {
  sectionLabel: "GET IN TOUCH",
  headline: "Contact Shadid Al Akib (Kibo).",
  subline: "Open for robotics collaborations, embedded systems engineering, PCB design, and consulting.",
  email: "shadidalakib1604@gmail.com",
  location: "Dhaka, Bangladesh — Kibo Electronics",
  socials: [
    {
      platform: "YouTube",
      handle: "youtube.com/channel/UCiNWF73EP6k4eNPM72RBIgw",
      description: "Hardware, Robotics & PCB Videos",
      url: "https://www.youtube.com/channel/UCiNWF73EP6k4eNPM72RBIgw",
    },
    {
      platform: "LinkedIn",
      handle: "linkedin.com/in/shadid-al-akib",
      description: "Professional Profile & Experience",
      url: "https://www.linkedin.com/in/shadid-al-akib",
    },
    {
      platform: "GitHub",
      handle: "github.com/KiboTheNeko",
      description: "Open Source Hardware & Firmware Repos",
      url: "https://github.com/KiboTheNeko",
    },
  ],
};

// ============================================================
// Neko AI Chatbot (OpenAI-Compatible + Client-Side RAG)
// ============================================================

export interface ChatbotConfig {
  botName: string;
  greeting: string;
  apiEndpoint: string;
  model: string;
  systemPrompt: string;
  suggestedQuestions: string[];
}

export const chatbotConfig: ChatbotConfig = {
  botName: "Neko AI",
  greeting: "How can I help you?",
  // Calls the server-side /api/chat proxy so the OpenRouter API key stays strictly server-side (.env.local)
  apiEndpoint: "/api/chat",
  model: "google/gemma-4-26b-a4b-it:free",
  systemPrompt:
    "You are Neko AI, the friendly, knowledgeable engineering assistant on the personal portfolio of Shadid Al Akib (also known as Akib or Kibo), founder of Kibo Electronics. Akib is an Electrical and Electronic Engineer from Dhaka, Bangladesh who graduated with Distinction from BRAC University. Help visitors explore Akib's robotics builds (Industrial Surveillance Quadruped, Competitive Soccerbot, UAV VTOL Fixedwing, Drone Winch System), custom KiCad/Altium/Eagle PCBs (ESP32 Drone Body, Drone Camera Daughterboard, ESP32 Multi-Protocol Transmitter, RPi Cyberdeck PCBs, Diganta Micro-Satellite Payloads, Kiboy Console), Edge AI optimization research (ISVLSI 2026, IEEE RAAICON 2026), and CAD assemblies. Always ground answers in the retrieved RAG context below. Keep tone warm, enthusiastic, concise, and technically accurate. Never guess unverified metrics; if something is outside the provided context, suggest contacting Akib at shadidalakib1604@gmail.com.",
  suggestedQuestions: [
    "Tell me about Akib's projects",
    "What are Kibo's hardware & AI skills?",
    "Tell me about the Quadruped robot",
    "How can I contact Akib?",
  ],
};

// ============================================================
// Footer
// ============================================================

export interface FooterLinkColumn {
  title: string;
  links: string[];
}

export interface FooterBottomLink {
  label: string;
  href: string;
}

export interface FooterConfig {
  heading: string;
  columns: FooterLinkColumn[];
  copyright: string;
  bottomLinks: FooterBottomLink[];
}

export const footerConfig: FooterConfig = {
  heading: "",
  columns: [
    {
      title: "NAVIGATION",
      links: ["About", "Gerber Viewer", "Projects", "Certificates", "CAD", "Store", "Contact"],
    },
    {
      title: "SOCIAL",
      links: ["YouTube", "LinkedIn", "GitHub"],
    },
  ],
  copyright: "\u00A9 2026 Shadid Al Akib — Kibo Electronics. All rights reserved.",
  bottomLinks: [
    { label: "Built for Robotics & PCB Engineering", href: "#about" },
    { label: "Interactive .grbr Viewer & Neko AI", href: "#gerber-viewer" },
  ],
};
