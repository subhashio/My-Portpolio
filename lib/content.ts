import type { IconName } from "@/components/Icon";

/*
 * Everything the site says lives in this file.
 * Entries marked SAMPLE came with the design and still need real details.
 * "#" marks a link that has no destination yet.
 */

export type Project = {
  // label: your role on the project. category: the filter buttons (SaaS, E-commerce, ...).
  /** Leave out if unknown; the card shows the category instead. */
  date?: string;
  label: string;
  category: string;
  title: string;
  /** Optional badge beside the title, e.g. "In progress". */
  status?: string;
  summary: string;
  stack: string[];
  demoUrl?: string;
  /** `stars` is typed in by hand; update it now and then. */
  repos?: { label: string; url: string; stars?: number }[];
};

export type TimelineEntry = {
  /** Optional: leave out to show only the number on the timeline. */
  period?: string;
  kind: string;
  title: string;
  org: string;
  summary: string;
  tags: string[];
  /** Leave out on a current job ("… – Present"): the card then counts the duration itself. */
  footer?: { label: string; value: string };
};

export type SkillGroup = {
  group: string;
  items: { name: string; icon: IconName; color?: string }[];
};

export const site = {
  url: "https://www.subhashadhikari.dev",
  name: "Subhash Adhikari",
  tagline:
    "Backend-focused engineer building software that works, scales, and lasts.",
  resumeUrl: "/subhash-adhikari-cv.pdf",
};

/** What search engines and link previews show. Carried over from the old site and updated. */
export const seo = {
  title: "Subhash Adhikari | Backend Focused Full Stack Engineer",
  jobTitle: "Backend Focused Full Stack Engineer",
  /** Keep under 160 characters: Bing flags longer ones and Google cuts them off. */
  description:
    "Backend-focused full stack engineer in Nepal building scalable web apps with NestJS, Spring Boot, PostgreSQL and Next.js: clean APIs and secure auth.",
  /** Other names people search for you by. */
  alternateNames: ["Subhash Seenu"],
  keywords: [
    "Subhash Adhikari",
    "Subhash Seenu",
    "seenu yadav",
    "Backend Focused Full Stack Engineer",
    "Full Stack Developer Nepal",
    "Backend Engineer Nepal",
    "Remote Full Stack Developer from Nepal",
    "NestJS Backend Developer",
    "Spring Boot Developer",
    "Node.js Backend Developer",
    "Next.js Developer",
    "PostgreSQL",
    "REST API Development",
    "Backend System Design",
    "Database Design and Modeling",
    "Authentication and Authorization",
    "Role Based Access Control",
    "Multi-tenant SaaS",
    "WebSocket Integration",
    "Scalable Web Applications",
  ],
  knowsAbout: [
    "REST API Development",
    "Backend System Design",
    "Database Design and Modeling",
    "Authentication and Authorization",
    "Role Based Access Control",
    "Multi-tenant SaaS",
    "WebSocket Integration",
    "NestJS",
    "Spring Boot",
    "PostgreSQL",
    "Next.js",
  ],
  /** Google Search Console ownership code. public/googleb73ec97d9cf6ea95.html is the second proof; keep both. */
  googleVerification: "Hneo84Qb0J9k5MFw1yyS-iKL6ebD5bTXqZYjfSTbmXQ",
  googleAnalyticsId: "G-MHLY1LNGY5",
};

export const contact = {
  email: "subhashadhikari.dev@gmail.com",
  github: {
    url: "https://github.com/subhashio",
    handle: "@subhashio",
  },
  linkedin: {
    url: "https://www.linkedin.com/in/subhash-adhikari-045018305/",
    handle: "subhash-adhikari",
  },
  // SAMPLE
  leetcode: { url: "https://leetcode.com/", handle: "@your-handle" },
  instagram: {
    url: "https://www.instagram.com/seenu.subhash/",
    handle: "@seenu.subhash",
  },
  // SAMPLE
  discord: { url: "https://discord.com/" },
};

/** Panels in scroll order. `name` is the menu label. */
export const panels = [
  { id: "hero", name: "Home" },
  { id: "about", name: "About" },
  { id: "projects", name: "Featured projects" },
  { id: "skills", name: "Skills" },
  // Hidden for now; also uncomment <Activity /> in components/Portfolio.tsx.
  // { id: "activity", name: "Coding activity" },
  { id: "work", name: "Experience" },
  { id: "edu", name: "Education" },
  // Hidden for now; also uncomment <Awards /> in components/Portfolio.tsx.
  // { id: "awards", name: "Credentials" },
  { id: "contact", name: "Contact" },
] as const;

// Hidden sections stay valid ids, so their files still compile.
export type PanelId = (typeof panels)[number]["id"] | "activity" | "awards";

/** The hero headline cycles through these; `ghost` is the outlined word behind the photo. */
export const personas = [
  { lines: ["Full stack", "developer"], ghost: "DEVELOPER" },
  { lines: ["Backend", "engineer"], ghost: "ENGINEER" },
];

export const focusAreas = [
  "Backend engineering",
  "API design & integration",
  "Database systems",
  "AI & LLM integration",
  "Cloud & deployment",
];

// **Double asterisks** mark bold text.
export const about = [
  "I’m a **backend-focused full stack engineer** dedicated to turning real-world problems into **reliable, scalable systems.** I specialize in designing **clean APIs, robust backend logic, and system architectures** that power real user experiences.",
  "My approach centers on building **high-performance, scalable solutions** aligned with both user needs and business goals. By prioritizing **system design, performance, data integrity, and long-term maintainability,** I aim to deliver software that not only works well today but continues to scale as products grow.",
  "I work mostly with **NestJS, Spring Boot, PostgreSQL, and Next.js.** I care about the parts users never see but always notice when they break: **secure authentication, reliable data, and code that's easy to maintain.**",
];

export const projects: Project[] = [
  {
    date: "2025 – 2026",
    label: "Full stack developer",
    category: "SaaS",
    title: "HRM System",
    summary:
      "Multi-tenant HR platform that keeps each company's data fully separate, covering employees, attendance, payroll and projects, with role-based access and a drag-and-drop Kanban board.",
    stack: ["Next.js", "NestJS", "PostgreSQL", "Prisma", "Redis", "Docker"],
    demoUrl: "https://hrm.subhashadhikari.dev/",
    repos: [{ label: "GitHub", url: "https://github.com/subhashio/hrm-fyp" }],
  },
  {
    date: "2026",
    label: "Backend developer",
    category: "E-commerce",
    title: "Shopit",
    summary:
      "E-commerce platform with secure checkout, orders and inventory. I built the spin-the-wheel rewards, loyalty, referral, affiliate and support ticketing modules.",
    stack: ["Next.js", "NestJS", "PostgreSQL", "Redis", "BullMQ", "Docker", "Tailwind CSS"],
    demoUrl: "https://shopitnepal.com/",
  },
  {
    date: "2026 – Present",
    label: "Full stack developer",
    category: "SaaS",
    title: "TeamFlow",
    status: "In progress",
    summary:
      "Slack-style chat where every organization runs its own workspace, with member roles, email invites, public and private channels, real-time messaging, file sharing and two-factor login. AI features are coming next.",
    stack: ["Next.js", "NestJS", "PostgreSQL", "Prisma", "Redis", "Docker"],
    repos: [
      {
        label: "Frontend",
        url: "https://github.com/subhashio/teamflow-frontend",
      },
      {
        label: "Backend",
        url: "https://github.com/subhashio/teamflow-backend",
      },
    ],
  },
  {
    label: "Backend developer",
    category: "Fintech",
    title: "Bull House",
    summary:
      "Platform for Nepal's share market with live NEPSE data, analysis and investing courses. I worked on the support ticket system and Telegram-style broadcast channels, which can be read-only or two-way.",
    stack: ["Next.js", "NestJS", "Redis", "BullMQ", "Docker"],
    demoUrl: "https://bullhouseinvestment.com/",
  },
  {
    date: "2026",
    label: "Backend developer",
    category: "Backend",
    title: "Backend Starter Kits",
    summary:
      "NestJS and Spring Boot templates with JWT auth, role-based access, rate limiting, audit logs and job queues. Set up in under 2 minutes.",
    stack: [
      "NestJS",
      "Spring Boot",
      "PostgreSQL",
      "Redis",
      "BullMQ",
      "RabbitMQ",
    ],
    repos: [
      {
        label: "NestJS",
        url: "https://github.com/subhashio/nest-auth-starter-pack",
      },
      {
        label: "Spring Boot",
        url: "https://github.com/subhashio/springboot-modular-monolith-boilerplate",
        stars: 24,
      },
    ],
  },
];

export const skills: SkillGroup[] = [
  {
    group: "Languages",
    items: [
      {
        name: "TypeScript",
        icon: "typescript",
        color: "#3178c6",
      },
      {
        name: "JavaScript",
        icon: "javascript",
        color: "#d4b400",
      },
      {
        name: "Python",
        icon: "python",
        color: "#3776ab",
      },
      {
        name: "Java",
        icon: "java",
        color: "#e76f00",
      },
      {
        name: "C++",
        icon: "cplusplus",
        color: "#00599c",
      },
      {
        name: "HTML/CSS",
        icon: "html5",
        color: "#e34f26",
      },
    ],
  },
  {
    group: "Frontend",
    items: [
      {
        name: "React",
        icon: "react",
        color: "#2bb7da",
      },
      {
        name: "Next.js",
        icon: "nextdotjs",
      },
      {
        name: "Vite",
        icon: "vite",
        color: "#9135ff",
      },
      {
        name: "Tailwind CSS",
        icon: "tailwindcss",
        color: "#06b6d4",
      },
      {
        name: "shadcn/ui",
        icon: "shadcnui",
      },
      {
        name: "Zustand",
        icon: "zustand",
        color: "#7a5230",
      },
    ],
  },
  {
    group: "Backend",
    items: [
      {
        name: "Node.js",
        icon: "nodedotjs",
        color: "#5fa04e",
      },
      {
        name: "Express.js",
        icon: "express",
      },
      {
        name: "FastAPI",
        icon: "fastapi",
        color: "#009688",
      },
      {
        name: "Spring Boot",
        icon: "springboot",
        color: "#6db33f",
      },
      {
        name: "REST APIs",
        icon: "rest",
        color: "#ff4f0f",
      },
      {
        name: "Socket.IO",
        icon: "socketdotio",
      },
    ],
  },
  {
    group: "Databases",
    items: [
      {
        name: "PostgreSQL",
        icon: "postgresql",
        color: "#4169e1",
      },
      {
        name: "MongoDB",
        icon: "mongodb",
        color: "#47a248",
      },
      {
        name: "Redis",
        icon: "redis",
        color: "#ff4438",
      },
      {
        name: "Prisma",
        icon: "prisma",
        color: "#2d3748",
      },
      // {
      //   name: "SQLAlchemy",
      //   icon: "sqlalchemy",
      //   color: "#d71f00",
      // },
    ],
  },
  {
    group: "AI / ML",
    items: [
      {
        name: "YOLOv8",
        icon: "ultralytics",
        color: "#111f68",
      },
      {
        name: "EasyOCR",
        icon: "ocr",
        color: "#0f9d58",
      },
      {
        name: "PyTorch",
        icon: "pytorch",
        color: "#ee4c2c",
      },
      {
        name: "Groq LLM",
        icon: "groq",
        color: "#f55036",
      },
      {
        name: "Gemini API",
        icon: "googlegemini",
        color: "#3186ff",
      },
    ],
  },
  {
    group: "DevOps & Cloud",
    items: [
      {
        name: "Docker",
        icon: "docker",
        color: "#6172ff",
      },
      {
        name: "AWS",
        icon: "aws",
        color: "#ff9900",
      },
      {
        name: "Vercel",
        icon: "vercel",
      },
      {
        name: "Render",
        icon: "render",
      },
      {
        name: "Git Actions",
        icon: "githubactions",
        color: "#2088ff",
      },
      {
        name: "Nginx",
        icon: "nginx",
        color: "#009639",
      },
    ],
  },
  {
    group: "Security & Tools",
    items: [
      {
        name: "JWT",
        icon: "jsonwebtokens",
        color: "#d63aff",
      },
      {
        name: "bcrypt",
        icon: "bcrypt",
        color: "#3a7d44",
      },
      {
        name: "Swagger",
        icon: "swagger",
        color: "#49a51b",
      },
      {
        name: "pytest",
        icon: "pytest",
        color: "#0a9edc",
      },
      {
        name: "Git",
        icon: "git",
        color: "#f03c2e",
      },
    ],
  },
  {
    group: "AI Coding Agents",
    items: [
      {
        name: "Antigravity",
        icon: "antigravity",
        color: "#4285f4",
      },
      {
        name: "Claude",
        icon: "claude",
        color: "#d97757",
      },
      {
        name: "Ollama",
        icon: "ollama",
      },
      {
        name: "Cursor",
        icon: "cursor",
      },
      {
        name: "Zed",
        icon: "zedindustries",
        color: "#084ccf",
      },
      {
        name: "OpenCode",
        icon: "opencode",
      },
    ],
  },
];

// SAMPLE
export const github = {
  contributions: "1,248",
  stats: [
    { value: "231", label: "Active days" },
    { value: "64 days", label: "Longest streak" },
    { value: "9 days", label: "Current streak" },
  ],
};

// SAMPLE
export const leetcode = {
  solved: "410",
  levels: [
    {
      name: "Easy",
      solved: "160",
      total: "980",
      percent: 16,
      color: "var(--pur)",
    },
    {
      name: "Medium",
      solved: "205",
      total: "2,162",
      percent: 9.5,
      color: "var(--acc)",
    },
    {
      name: "Hard",
      solved: "45",
      total: "1,001",
      percent: 4.5,
      color: "var(--ink)",
    },
  ],
  languages: ["Java · 300", "C++ · 80", "SQL · 30"],
  stats: [
    { value: "1,602", label: "Rating" },
    { value: "12", label: "Contests" },
    { value: "190", label: "Active days" },
  ],
};

export const work: TimelineEntry[] = [
  {
    period: "Nov 2026 – Present",
    kind: "Current role",
    title: "Full Stack Developer",
    org: "Mero Event",
    summary:
      "Building SaaS software that Mero Event provides to its clients. I work across the whole stack, from backend APIs and data models to the interfaces clients use, taking features from idea to release.",
    tags: ["NestJS", "Next.js", "PostgreSQL", "Redis", "Docker"],
  },
  {
    period: "Aug 2025 – Jul 2026",
    kind: "Past role",
    title: "Full Stack Developer",
    org: "Protozoahost",
    summary:
      "Led the development team on client products while building backend modules: spin-the-wheel rewards, loyalty, referral, affiliate and ticketing for Shopit, support tickets and broadcast channels for Bull House, and real-time ordering for Spice Of Bombay.",
    tags: ["NestJS", "Next.js", "PostgreSQL", "Redis", "Docker", "WebSockets"],
    footer: { label: "Duration", value: "1 yr" },
  },
  {
    period: "Jun 2025 – Aug 2025",
    kind: "Past role",
    title: "Backend Developer",
    org: "Protozoahost",
    summary:
      "Joined the backend team to build client products: designing REST APIs, business logic and PostgreSQL data models with NestJS, using Redis and Docker in day-to-day development.",
    tags: ["NestJS", "PostgreSQL", "Redis", "Docker"],
    footer: { label: "Duration", value: "3 mos" },
  },
];

export const education: TimelineEntry[] = [
  {
    kind: "Degree",
    title: "BSc (Hons) Computer Science",
    org: "Herald College Kathmandu",
    summary:
      "Studied software engineering, databases, algorithms and networking, and graduated with First Class Honours. My final-year project was a multi-tenant HRM system, now live.",
    tags: [],
    footer: { label: "Grade", value: "First Class Honours" },
  },
  {
    kind: "School",
    title: "Higher Secondary Education (+2), Science",
    org: "Model Multiple College",
    summary:
      "Studied Physics, Chemistry and Mathematics in the Science stream, building the problem-solving and analytical skills I later took into Computer Science.",
    tags: [],
    footer: { label: "Grade", value: "A" },
  },
  {
    kind: "School",
    title: "Secondary Education",
    org: "Siddhartha Shishu Sadan",
    summary:
      "Completed secondary school with a strong foundation in Mathematics, Science and English, the base for my later studies in science and computing.",
    tags: [],
    footer: { label: "Grade", value: "A" },
  },
];

// SAMPLE
export const awards: TimelineEntry[] = [
  {
    kind: "Course certificate",
    title: "Supervised Machine Learning",
    org: "DeepLearning.AI · Coursera",
    summary:
      "Linear and logistic regression, regularisation and model evaluation.",
    tags: ["ML", "Regression"],
  },
  {
    kind: "Hackathon",
    title: "1st Runner-up, National Hackathon",
    org: "Fintech track",
    summary: "Placed 2nd of 400+ teams with a payments reconciliation tool.",
    tags: ["Python", "FastAPI", "React"],
  },
  {
    kind: "Event certificate",
    title: "Capture-the-Flag Finalist",
    org: "Campus Security Club",
    summary: "Top 10 finish in a 24-hour web and crypto CTF.",
    tags: ["Security"],
  },
];

/** Small print under the sample sections. Set to "" once the real details are in. */
export const sampleNotes = {
  projects: "",
  activity:
    "Sample numbers. Type in your own, or fetch them from the GitHub and LeetCode APIs when you host the site.",
};
