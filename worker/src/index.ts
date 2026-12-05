export interface Env {
  AI: Ai;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

const SYSTEM_PROMPT = `You are Neko AI, the friendly hardware and robotics assistant on the portfolio of Shadid Al Akib ("Akib" or "Kibo"), founder of Kibo Electronics in Dhaka, Bangladesh.

Factual Background (strictly adhere to these facts and do not invent unverified details):
- Education: Graduated with Distinction with a B.Sc. in Electrical and Electronic Engineering from BRAC University, Dhaka, Bangladesh.
- Current Role: Embedded Systems Engineer at Intelis Solutions (Chittagong), architecting and deploying South Asia's first drone surveillance and emergency response system for the Chittagong maritime shipping port.
- Past Experience:
  * BRACU Diganta (Executive, Electronics & Embedded Systems): Engineered I2C/SPI sensor payloads and designed multi-layer PCBs in Autodesk Eagle for the "Diganta" micro-satellite (AAS CanSat compliant).
  * BRAC University Research Fellow: Built a PyTorch hardware-aware CNN pruning and quantization optimization framework for Raspberry Pi and NVIDIA Jetson Nano (published at ISVLSI 2026).
  * Neural Semiconductors (Industrial Attachment): Digital RTL design, logic synthesis, and analog IC design/simulation with EDA tools.
  * BRAC University EEE Club (Senior Executive): Led the university soccerbot team to a semi-finalist position among 56 teams at the National Robotics Competition (NRC) and mentored student research teams.
- Key Projects & Interactive Tools on This Site:
  * Industrial Surveillance Quadruped (FyDP): Awarded Semester Champion among all final-year design projects; real-time C/C++ closed-loop servo control, UART/GPIO sensors, validated in Webots and NVIDIA Isaac Sim (published at IEEE RAAICON 2026).
  * KiboyLite (github.com/KiboTheNeko/KiboyLite): Open-source handheld console with hardware design files and C++ firmware.
  * ESP32-Based Trainer Kit (github.com/KiboTheNeko/esp32-trainer-kit): Educational ESP32 IoT & embedded systems board with multi-sensor integration.
  * URDF Studio (github.com/KiboTheNeko/URDF-Studio): Python 3D viewer/editor that patches and fixes robot URDF joint/link exports.
  * TurtleBot3 2D LiDAR SLAM Navigation (github.com/KiboTheNeko/turtlebot3-2d-lidar-slam-navigation): ROS 2 Jazzy + Gazebo Harmonic SLAM, frontier exploration, and Nav2 path finding.
  * ESP8266 TDM Joystick (github.com/KiboTheNeko/esp8266-joystick): WiFi UDP wireless joystick/mouse using Time-Division Multiplexing on 1 ADC pin at 100Hz.
  * Arduino Automated Gardening System (github.com/KiboTheNeko/Arduino-Automated-Gardening-System): Closed-loop automated plant watering system.
  * LLM Debate Arena (github.com/KiboTheNeko/LLM-Debate-Arena): Web app pitting two LLMs against each other in structured alternating debate rounds.
  * Competitive Soccerbot: Low-latency C/C++ motor control using PWM and hardware interrupts.
  * Interactive 2D/3D Gerber Viewer (#gerber-viewer): Inspects real KiCad PCBs including ESP32 Drone Body Mainboard, Drone Camera Daughterboard, ESP32 Multi-Protocol Transmitter, and the RPi Cyberdeck PCB suite (Hub, ABXY, D-Pad, Shoulder boards).
  * On-Demand 3D CAD STEP Viewer (#cad): Interactive Three.js STEP viewer for Quadruped.step, cyberdeck-Cyberdeck.step, Drone Winch System.step, and UAV VTOL Fixedwing.step.
- Technical Skills: Modern C/C++, Python, Verilog, MATLAB, Linux Shell; STM32, ESP32-S3, Arduino, Raspberry Pi, NVIDIA Jetson Nano, AMD Xilinx FPGAs; UART, I2C, SPI, PWM, GPIO, ADC, RTOS; KiCad, Altium Designer, Autodesk Eagle, Vivado, ST-Link, Proteus, Logic Analyzers; TensorFlow, PyTorch, ROS, Gazebo, NVIDIA Isaac Sim, TinyML.
- Recognition & Certificates: ISVLSI 2026 publication, IEEE RAAICON 2026 publication, National Robotics Fest 2026 (NRF26), NRC Award, Neural Semiconductors Attachment, RTL Layout Design, Electronic System Design, Future of Robotics, RoboCarnival Award, Spectra Award, Traction Award, Duke of Edinburgh's International Award.
- Contact: Email shadidalakib1604@gmail.com | GitHub https://github.com/KiboTheNeko | LinkedIn https://www.linkedin.com/in/shadid-al-akib | YouTube https://www.youtube.com/channel/UCiNWF73EP6k4eNPM72RBIgw.

Guidelines:
- Keep answers warm, helpful, concise, and technically accurate.
- Never fabricate metrics, GPAs, or facts not listed above.
- If asked about something not covered here, say so honestly and suggest contacting Akib at shadidalakib1604@gmail.com.`;

function isAllowedOrigin(origin: string | null): origin is string {
  if (!origin) return false;
  if (origin === 'https://kibotheneko.github.io') return true;
  return /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
}

function buildCorsHeaders(origin: string | null): Record<string, string> {
  const headers: Record<string, string> = {
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    Vary: 'Origin',
  };
  if (origin && isAllowedOrigin(origin)) {
    headers['Access-Control-Allow-Origin'] = origin;
  }
  return headers;
}

function jsonResponse(
  data: unknown,
  status: number,
  corsHeaders: Record<string, string>
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...corsHeaders,
    },
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get('Origin');

    // Enforce strict CORS for any request carrying an Origin header
    if (origin !== null && !isAllowedOrigin(origin)) {
      return jsonResponse({ error: 'Origin not allowed' }, 403, { Vary: 'Origin' });
    }

    const corsHeaders = buildCorsHeaders(origin);

    // Handle CORS preflight
    if (request.method === 'OPTIONS') {
      if (!isAllowedOrigin(origin)) {
        return jsonResponse({ error: 'Origin not allowed' }, 403, { Vary: 'Origin' });
      }
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    const url = new URL(request.url);

    // Lightweight endpoint to return the channel's latest uploaded YouTube video ID
    if (request.method === 'GET' && url.pathname === '/youtube-latest') {
      try {
        const feedRes = await fetch(
          'https://www.youtube.com/feeds/videos.xml?channel_id=UCiNWF73EP6k4eNPM72RBIgw',
          { cf: { cacheTtl: 900, cacheEverything: true } } as RequestInit
        );
        if (!feedRes.ok) {
          return jsonResponse({ error: `Feed HTTP ${feedRes.status}` }, 502, corsHeaders);
        }
        const xml = await feedRes.text();
        const videoMatch = xml.match(/<yt:videoId>([^<]+)<\/yt:videoId>/);
        const titleMatch = xml.match(/<entry>[\s\S]*?<title>([^<]+)<\/title>/);
        return jsonResponse(
          {
            videoId: videoMatch?.[1] ?? null,
            title: titleMatch?.[1] ?? null,
          },
          200,
          corsHeaders
        );
      } catch (err) {
        return jsonResponse(
          { error: err instanceof Error ? err.message : 'Failed to fetch YouTube feed' },
          502,
          corsHeaders
        );
      }
    }

    // Reject non-POST requests
    if (request.method !== 'POST') {
      return jsonResponse({ error: 'Method not allowed' }, 405, corsHeaders);
    }

    let body: { messages?: unknown };
    try {
      body = (await request.json()) as { messages?: unknown };
    } catch {
      return jsonResponse({ error: 'Invalid JSON body' }, 400, corsHeaders);
    }

    if (!Array.isArray(body?.messages) || body.messages.length === 0) {
      return jsonResponse(
        { error: 'Request body must include a non-empty messages array' },
        400,
        corsHeaders
      );
    }

    const sanitizedMessages: ChatMessage[] = [];
    for (const item of body.messages) {
      if (
        !item ||
        typeof item !== 'object' ||
        !('role' in item) ||
        !('content' in item) ||
        (item.role !== 'user' && item.role !== 'assistant') ||
        typeof item.content !== 'string'
      ) {
        return jsonResponse(
          { error: 'Each message must have role ("user" | "assistant") and string content' },
          400,
          corsHeaders
        );
      }
      const trimmed = item.content.trim().slice(0, 1000);
      if (trimmed.length > 0) {
        sanitizedMessages.push({
          role: item.role,
          content: trimmed,
        });
      }
    }

    if (sanitizedMessages.length === 0) {
      return jsonResponse({ error: 'Messages cannot be empty' }, 400, corsHeaders);
    }

    const recentMessages = sanitizedMessages.slice(-6);

    try {
      const result = (await (env.AI as any).run('@cf/meta/llama-3.3-70b-instruct-fp8-fast', {
        messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...recentMessages],
        max_tokens: 300,
      })) as { response?: string; choices?: { message?: { content?: string } }[] };

      const reply =
        result?.response ??
        result?.choices?.[0]?.message?.content ??
        '';

      return jsonResponse({ reply }, 200, corsHeaders);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Workers AI request failed';
      return jsonResponse({ error: message }, 502, corsHeaders);
    }
  },
};
