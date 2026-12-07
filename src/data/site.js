import {
  faCubes,
  faGraduationCap,
  faCode,
  faGlobe,
  faWarehouse,
  faRobot,
  faHeadset,
  faStore,
} from "@fortawesome/free-solid-svg-icons"
import {
  faReact,
  faLaravel,
  faNodeJs,
  faPython,
  faAws,
  faDocker,
  faFlutter,
  faFigma,
  faPhp,
  faGitAlt,
  faStripe,
  faWordpress,
  faLinkedinIn,
  faFacebookF,
  faGithub,
  faWhatsapp,
} from "@fortawesome/free-brands-svg-icons"

// Central content layer — edit copy here, not inside components.

export const nav = [
  { label: "What we build", href: "#build" },
  { label: "How we work", href: "#process" },
  { label: "Products", href: "#products" },
  { label: "Gallery", href: "#gallery" },
]

export const services = [
  {
    id: "erp",
    label: "ERP",
    title: "ERP systems",
    icon: faCubes,
    summary:
      "One system for stock, sales, accounts and people — built around the way your branches already work, not the other way round.",
    includes: [
      "Inventory and warehouse control",
      "Accounting, VAT and invoicing",
      "HR, attendance and payroll",
      "Purchasing and supplier management",
      "Multi-branch reporting",
    ],
    example: "Naba ERP",
    image: "/images/svc-erp.webp",
  },
  {
    id: "lms",
    label: "LMS",
    title: "Learning platforms",
    icon: faGraduationCap,
    summary:
      "Course delivery, live classes and student records for schools, colleges and training companies — in one place students actually enjoy using.",
    includes: [
      "Courses, lessons and live classes",
      "Quizzes, exams and grading",
      "Student, teacher and parent portals",
      "Admissions and fee collection",
      "Certificates and progress reports",
    ],
    example: "Student information systems",
    image: "/images/svc-lms.webp",
  },
  {
    id: "custom",
    label: "Custom software",
    title: "Custom software",
    icon: faCode,
    summary:
      "When nothing off the shelf fits, we design and build it: internal tools, SaaS products, client portals and AI features that save real hours.",
    includes: [
      "SaaS products and multi-tenant platforms",
      "Workflow automation and internal tools",
      "Client and partner portals",
      "AI assistants and document processing",
      "APIs and third-party integrations",
    ],
    example: "TallyBoi",
    image: "/images/svc-custom.webp",
  },
  {
    id: "web",
    label: "Websites",
    title: "Custom websites",
    icon: faGlobe,
    summary:
      "Fast, hand-built websites and online stores that load quickly, rank well and are easy for your team to update.",
    includes: [
      "Company and brand websites",
      "E-commerce and online stores",
      "Booking and appointment systems",
      "Content management your team can use",
      "SEO, analytics and performance tuning",
    ],
    example: "Ambala Shop",
    image: "/images/svc-web.webp",
  },
]

export const process = [
  {
    title: "Discover",
    body: "We sit with the people who will use the system, map the workflow and agree on what success looks like.",
    duration: "1–2 weeks",
    image: "/images/step-discover.webp",
  },
  {
    title: "Design",
    body: "Clickable prototypes and a technical plan. You see and test the product before a line of production code.",
    duration: "2–3 weeks",
    image: "/images/step-design.webp",
  },
  {
    title: "Build",
    body: "Two-week sprints with a working demo at the end of each one, so you always know where things stand.",
    duration: "6–16 weeks",
    image: "/images/step-build.webp",
  },
  {
    title: "Launch and support",
    body: "Data migration, staff training, go-live and ongoing support through our ticketing desk.",
    duration: "Ongoing",
    image: "/images/step-launch.webp",
  },
]

export const products = [
  {
    name: "Naba ERP",
    icon: faWarehouse,
    body: "Inventory, accounting and HR for retail and distribution businesses.",
    tag: "ERP",
    image: "/images/naba.webp",
  },
  {
    name: "TallyBoi",
    icon: faRobot,
    body: "Multi-tenant business platform for small and medium enterprises, with AI built in.",
    tag: "SaaS",
    image: "/images/tallyboi.webp",
  },
  {
    name: "Ambala Shop",
    icon: faStore,
    body: "Online storefront with catalogue, orders, payments and delivery tracking.",
    tag: "E-commerce",
    image: "/images/shop.webp",
  },
  {
    name: "Ambala Support",
    icon: faHeadset,
    body: "Client support desk with per-product teams and Slack integration.",
    tag: "Support",
    image: "/images/support.webp",
  },
]

export const stack = [
  { name: "React", icon: faReact },
  { name: "Laravel", icon: faLaravel },
  { name: "Node.js", icon: faNodeJs },
  { name: "Python", icon: faPython },
  { name: "PHP", icon: faPhp },
  { name: "Flutter", icon: faFlutter },
  { name: "AWS", icon: faAws },
  { name: "Docker", icon: faDocker },
  { name: "Figma", icon: faFigma },
  { name: "Git", icon: faGitAlt },
  { name: "Stripe", icon: faStripe },
  { name: "WordPress", icon: faWordpress },
]

export const offices = [
  { city: "Dhaka", country: "Bangladesh", role: "Headquarters and engineering", tz: "Asia/Dhaka" },
  { city: "United Kingdom", country: "Europe", role: "Client partnerships", tz: "Europe/London" },
  { city: "Ghana", country: "West Africa", role: "Regional delivery", tz: "Africa/Accra" },
]

export const contact = {
  email: "hello@ambalait.com",
  address: "Shyamoli, Dhaka, Bangladesh",
}

export const socials = [
  { label: "LinkedIn", icon: faLinkedinIn, href: "#" },
  { label: "Facebook", icon: faFacebookF, href: "#" },
  { label: "GitHub", icon: faGithub, href: "#" },
  { label: "WhatsApp", icon: faWhatsapp, href: "#" },
]

// Photos from ambalait.com/gallery: retreats, client signings, launches and office life.
export const gallery = Array.from({ length: 26 }, (_, i) => `/gallery/life-${String(i + 1).padStart(2, "0")}.webp`)
