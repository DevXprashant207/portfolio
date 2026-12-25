import shotUpHome from '../assets/shot-uphometuition.jpg'
import shotUddeshhya from '../assets/shot-uddeshhya.jpg'
import shotUddeshhyaCert from '../assets/shot-uddeshhya-cert.jpg'
import resumePdf from '../assets/resume.pdf?url'

export const contact = {
  email: 'prashant.thakur.work@gmail.com',
  phone: '+91 94517 40121',
  phoneHref: '+919451740121',
  whatsapp: 'https://wa.me/919451740121',
  whatsappText: 'Hi Prashant — I found your site. I would like to connect about:',
  formEndpoint: 'https://formsubmit.co/ajax/prashant.thakur.work@gmail.com',
  github: 'https://github.com/DevXprashant207',
  linkedin: 'https://www.linkedin.com/in/devxprashant207/',
  medium: 'https://medium.com/@pt264doc',
  x: 'https://twitter.com/DevXprashant207',
  location: 'India',
  availability: 'Open to engineering opportunities and collaborations',
}

export const resumeHref = resumePdf

export const nav = [
  { label: 'Overview', href: '#top' },
  { label: 'Experience', href: '#experience' },
  { label: 'Stack', href: '#stack' },
  { label: 'Projects', href: '#projects' },
  { label: 'Writing', href: '#writing' },
  { label: 'About', href: '#about' },
]

export type ProjectCategory = 'Agentic AI' | 'Full Stack' | 'Backend' | 'Cloud & Infrastructure' | 'Client Projects'

export type Project = {
  slug: string
  index: string
  title: string
  kind: string
  categories: ProjectCategory[]
  status: string
  year: string
  summary: string
  problem: string
  solution: string
  features: string[]
  architecture: string
  decisions: { title: string; body: string }[]
  stack: string[]
  visual: 'marketplace' | 'portal' | 'devflow' | 'booking' | 'apstam' | 'nebula'
  client?: string
  shots?: { src: string; caption: string }[]
  link?: { href: string; label: string }
  demo?: { href: string; label: string }
  experimental?: string[]
}

export const projects: Project[] = [
  {
    slug: 'devflow-ai', index: '01', title: 'DevFlow AI', kind: 'Agentic AI · Developer infrastructure', categories: ['Agentic AI', 'Backend'], status: 'In Development', year: '2026',
    summary: 'An agentic software development lifecycle automation platform designed to turn software requirements into structured, reviewable engineering workflows.',
    problem: 'Software requirements often move through disconnected documents, planning tools, and execution environments. Automating that lifecycle requires reliable state transitions, clear human approval points, and bounded agent execution.',
    solution: 'DevFlow AI brings organization and project management, requirement analysis, PRD workflows, engineering planning, and execution orchestration into a workflow with human oversight.',
    features: ['Organization and project management with role-based access', 'Requirement analysis and PRD generation/review', 'Engineering task and dependency planning', 'Human approval gates', 'Agent queues, retries, pause, resume, and cancellation', 'Execution logs and automated verification'],
    architecture: 'A TypeScript application with a relational project/workflow model and an orchestration layer for queued agent runs, human gates, status transitions, and verification. Isolated execution is experimental.',
    decisions: [
      { title: 'Make workflow state explicit', body: 'Planning, approvals, execution, retries, pause, resume, and cancellation are modeled as visible workflow states so interrupted work can be understood and controlled.' },
      { title: 'Keep humans in the approval loop', body: 'PRD review and execution approval gates provide checkpoints before consequential steps proceed.' },
      { title: 'Treat agent execution as a reliability boundary', body: 'Queues, retries, logs, and verification support are part of orchestration. Isolated sandbox execution remains a prototype and needs careful security evaluation.' },
    ],
    stack: ['TypeScript', 'Node.js', 'React', 'PostgreSQL', 'Prisma', 'Redis', 'Docker', 'LLM APIs'], visual: 'devflow',
    experimental: ['Isolated sandbox execution prototypes; not presented as a production security boundary'],
  },
  {
    slug: 'event-booking', index: '02', title: 'Event Booking System', kind: 'Full-stack engineering · Cloud infrastructure', categories: ['Full Stack', 'Backend', 'Cloud & Infrastructure'], status: 'Status not confirmed', year: '2025',
    summary: 'A full-stack event ticket booking platform with authentication, event discovery, administration, booking and cancellation workflows.',
    problem: 'Event discovery and booking need coordinated user journeys, administrative controls, and consistent persistence for events and ticket reservations.',
    solution: 'A React client uses a REST API backed by Node.js, Express, Prisma, and PostgreSQL. Docker, Nginx, AWS EC2, HTTPS, and GitHub Actions support deployment and delivery.',
    features: ['User authentication', 'Role-based administrative dashboard', 'Event creation, management, search, and filtering', 'Ticket booking and cancellation', 'Automated tests and deployment pipeline'],
    architecture: 'React/Vite frontend → Node.js/Express REST API → Prisma/PostgreSQL, packaged with Docker and served through Nginx on AWS EC2. GitHub Actions supports CI/CD.',
    decisions: [
      { title: 'Use a relational model for bookings', body: 'PostgreSQL and Prisma provide explicit relationships and migrations for event and booking data.' },
      { title: 'Test behavior across API boundaries', body: 'Automated tests and integration coverage support the booking and cancellation flows.' },
      { title: 'Make deployment repeatable', body: 'Containerized services, an Nginx reverse proxy, and GitHub Actions connect local development to the AWS-hosted deployment.' },
    ],
    stack: ['React', 'Vite', 'TypeScript', 'Node.js', 'Express', 'Prisma', 'PostgreSQL', 'Docker', 'Nginx', 'AWS EC2', 'GitHub Actions'], visual: 'booking',
    link: { href: 'https://github.com/DevXprashant207/Event-Booking-System', label: 'GitHub repository' },
  },
  {
    slug: 'apstam', index: '03', title: 'APSTAM Platform', kind: 'Client engineering · Aerospace industry', categories: ['Full Stack', 'Client Projects'], status: 'In Development', year: '2026',
    summary: 'A modular digital platform for an aerospace engineering business, spanning a corporate website and administrative product and content workflows.',
    problem: 'The business needs a maintainable web presence with structured product information and administrative workflows for content, media, careers, and customer enquiries.',
    solution: 'The platform is being developed as a monorepo with a Next.js frontend, backend APIs, PostgreSQL data, and Prisma. Scope includes secure authentication, product and media management, careers and applications, customer enquiries, and database-backed analytics. Public deployment is not confirmed.',
    features: ['Corporate website and responsive product pages', 'Admin product and media management', 'Authentication', 'Careers and job application workflows', 'Customer enquiries and database-backed analytics'],
    architecture: 'A pnpm monorepo with a Next.js/React TypeScript application, REST API boundaries, Prisma data access, and PostgreSQL. The redesigned platform is in development.',
    decisions: [
      { title: 'Structure content around product domains', body: 'Product records support pneumatic, hydraulic, and electrical systems with dedicated management workflows.' },
      { title: 'Build operational workflows alongside the public site', body: 'Authentication, media and product management, careers, job applications, enquiries, and database-backed analytics are part of the platform scope.' },
      { title: 'Keep the codebase modular', body: 'A pnpm monorepo and shared TypeScript tooling organize the application and service boundaries.' },
    ],
    stack: ['Next.js', 'React', 'TypeScript', 'Prisma', 'PostgreSQL', 'REST APIs', 'pnpm', 'Docker'], visual: 'apstam',
  },
  {
    slug: 'nebulahost', index: '04', title: 'NebulaHost', kind: 'Cloud infrastructure · Product engineering', categories: ['Backend', 'Cloud & Infrastructure'], status: 'Status not confirmed', year: '2025',
    summary: 'A deployment platform concept that accepts a public React repository URL and returns a live URL through a multi-service build and publish flow.',
    problem: 'Publishing a static frontend requires connecting repository cloning, builds, artifact storage, and hosting.',
    solution: 'The existing project separates request handling, deployment, and upload services; Redis stores deployment status, and S3 stores static output.',
    features: ['Repository URL intake', 'Build and publish flow for static frontend output', 'Deployment status surfaced through Redis', 'S3-backed artifact hosting'],
    architecture: 'A request handler coordinates deployment and upload services; Redis stores job status and AWS S3 stores static build artifacts.',
    decisions: [
      { title: 'Separate work by failure mode', body: 'Cloning, building, and serving have different failure behavior, so the platform models them across distinct services.' },
      { title: 'Expose long-running job status', body: 'Redis-backed status lets the dashboard poll for deployment progress.' },
      { title: 'Serve static output from object storage', body: 'Static build artifacts are published to S3 rather than requiring a process per deployed site.' },
    ],
    stack: ['Node.js', 'React', 'Redis', 'AWS S3', 'Docker'], visual: 'nebula',
    link: { href: 'https://github.com/DevXprashant207/NebulaHost', label: 'GitHub repository' },
  },
  {
    slug: 'uphometuition', index: '05', title: 'UpHomeTuition', kind: 'Product engineering · Education', categories: ['Full Stack', 'Client Projects'], status: 'Live', year: '2025',
    summary: 'A tutoring platform connecting students with home tutors through tutor discovery, hiring requests, onboarding, and role-based access.',
    problem: 'Matching students to tutors relied on phone calls and message threads, with no shared record of tutor verification or request progress.',
    solution: 'Student and tutor journeys use a shared data model for subjects, grades, locations, profiles, and tracked requests, with an administrative verification surface.',
    decisions: [
      { title: 'Two audiences, one schema', body: 'Different student and tutor experiences use shared records for subjects, grades, location, and availability.' },
      { title: 'Model access by role', body: 'Tutor, student, and administrator permissions are represented in the authentication and access model.' },
      { title: 'Make routine content editable', body: 'Subjects, profiles, and articles are maintained as content rather than fixed page markup.' },
    ],
    stack: ['React', 'Node.js', 'REST APIs', 'Authentication', 'Responsive UI'], visual: 'marketplace',
    features: ['Student and tutor journeys', 'Tutor profiles and onboarding', 'Tutor discovery and tracked requests', 'Role-based access and admin verification', 'Editable content'],
    architecture: 'A React application and Node.js REST API use a shared model for users, tutor profiles, subjects, grades, locations, availability, requests, and administrative workflows.',
    client: 'Built for Saurabh Yadav, founder of UpHomeTuition', shots: [{ src: shotUpHome, caption: 'Existing project screenshot' }],
  },
  {
    slug: 'uddeshhya', index: '06', title: 'Uddeshhya NGO', kind: 'Client engineering · Nonprofit', categories: ['Full Stack', 'Client Projects'], status: 'Live', year: '2024',
    summary: 'A platform for a registered NGO with volunteer registration, a blood donation portal, certificate generation, and editable content.',
    problem: 'Volunteer registrations and certificates were managed manually, creating repeated administrative work for a volunteer-run organization.',
    solution: 'Registration flows create records, certificates are generated from those records, and content modules support updates by the organization team.',
    features: ['Volunteer registration', 'Blood donation portal', 'Certificate generation from registration records', 'Editable organizational content'],
    architecture: 'A React frontend and Node.js services connect registration records with content modules and generated PDF certificates.',
    decisions: [
      { title: 'Derive certificates from registration records', body: 'The certificate is generated from its underlying registration information.' },
      { title: 'Support ongoing content updates', body: 'The team can update relevant pages and content without editing application code.' },
      { title: 'Keep discoverability in scope', body: 'Semantic page structure and metadata support the organization’s public reach.' },
    ],
    stack: ['React', 'Node.js', 'Content modules', 'PDF generation', 'SEO'], visual: 'portal',
    client: 'Built for Uddeshhya', shots: [{ src: shotUddeshhya, caption: 'Existing project screenshot' }, { src: shotUddeshhyaCert, caption: 'Certificate example' }], demo: { href: 'https://uddeshhya.in/', label: 'uddeshhya.in' },
  },
]

export const experiences = [
  { title: 'Software Development Engineer Intern (SDE Intern)', organization: 'Thinq / MoneyLogix', type: 'Internship', dates: 'July 2026 – End date pending confirmation', body: 'Contributions across backend engineering, full-stack development, AI integrations, API development, and software development workflow automation.', contributions: ['Backend engineering', 'Full-stack development', 'AI integrations', 'API development', 'Software development workflow automation'], technologies: ['Backend engineering', 'Full-stack development', 'AI integrations', 'API development', 'Workflow automation'] },
  { title: 'Independent Software Engineer', organization: 'Freelance and client engineering', type: 'Independent', dates: 'Experience across client projects', body: 'End-to-end software development, custom business applications, backend systems and administrative platforms, cloud infrastructure and deployment, and translating client requirements into technical implementations.', contributions: ['End-to-end software development', 'Custom business applications', 'Backend systems and administrative platforms', 'Cloud infrastructure and deployment', 'Translating client requirements into technical implementations'], technologies: ['React', 'Node.js', 'REST APIs', 'PostgreSQL', 'AWS', 'Docker'] },
]

export const expertise = [
  { n: '01', title: 'Agentic AI Systems', body: 'LLM-powered agents, tool calling, orchestration, structured workflows, and human-in-the-loop systems.', tags: ['LLM APIs', 'Tool calling', 'Workflow state'] },
  { n: '02', title: 'Backend Engineering', body: 'REST APIs, authentication, database architecture, caching, service design, and dependable backend infrastructure.', tags: ['Node.js', 'Express', 'PostgreSQL'] },
  { n: '03', title: 'AI & Workflow Automation', body: 'Business process automation, MCP integrations, intelligent workflows, and AI-powered software development systems.', tags: ['MCP', 'Automation', 'Integrations'] },
  { n: '04', title: 'Full-Stack Engineering', body: 'End-to-end application development across modern frontend frameworks, backend services, and relational data.', tags: ['React', 'TypeScript', 'APIs'] },
  { n: '05', title: 'Cloud & DevOps', body: 'Containerized applications, cloud infrastructure, CI/CD pipelines, reverse proxies, and deployment automation.', tags: ['AWS', 'Docker', 'GitHub Actions'] },
  { n: '06', title: 'Reliability, Security & Evaluation', body: 'Test-driven development, integration testing, secure application design, automated verification, and ongoing exploration of AI evaluation.', tags: ['Testing', 'Verification', 'AI evaluation'] },
]

export const building = [
  { title: 'DevFlow AI', body: 'Building an agentic platform for software development lifecycle automation.' },
  { title: 'Forward Deployed AI Engineering', body: 'Exploring how intelligent systems can integrate into business environments to solve operational problems.' },
  { title: 'AI Infrastructure & Agent Reliability', body: 'Exploring execution environments, sandboxing, model evaluation, orchestration, MCP ecosystems, and tool integrations.' },
  { title: 'AI Solutions Venture', body: 'Exploring a future venture deploying custom AI solutions for businesses. This is an early initiative, not an established company.' },
]

export const stack: { group: string; stage: 'hands-on' | 'building' | 'exploring'; items: string[] }[] = [
  { group: 'Programming languages', stage: 'hands-on', items: ['Go', 'TypeScript', 'JavaScript', 'Python', 'C++'] },
  { group: 'Frontend engineering', stage: 'hands-on', items: ['React', 'Next.js', 'Vite', 'Tailwind CSS'] },
  { group: 'Backend & APIs', stage: 'hands-on', items: ['Node.js', 'Express', 'REST APIs'] },
  { group: 'Data & persistence', stage: 'hands-on', items: ['PostgreSQL', 'MySQL', 'Redis', 'Prisma'] },
  { group: 'Applied AI & agent systems', stage: 'building', items: ['LLM APIs', 'AI agents', 'Tool calling', 'MCP', 'Agent orchestration', 'Workflow automation'] },
  { group: 'Cloud infrastructure', stage: 'hands-on', items: ['AWS', 'EC2', 'SSM'] },
  { group: 'DevOps & delivery', stage: 'hands-on', items: ['Docker', 'Nginx', 'Linux', 'GitHub Actions'] },
  { group: 'Testing & reliability', stage: 'hands-on', items: ['Jest', 'Supertest', 'Test-driven development', 'Integration testing', 'Automated verification'] },
  { group: 'Currently exploring', stage: 'exploring', items: ['Google Cloud', 'AI evaluation frameworks', 'Advanced agent orchestration', 'Terraform', 'Secure agent execution infrastructure'] },
]

export const principles = [
  { k: 'Architecture', v: 'Choose clear service and data boundaries before implementation grows around assumptions.' },
  { k: 'Security', v: 'Design access controls and execution constraints into the system from the start.' },
  { k: 'Reliability', v: 'Build software that is testable, maintainable, and ready to operate beyond a demo.' },
  { k: 'Human oversight', v: 'Keep meaningful review and approval points in AI-powered workflows.' },
  { k: 'Outcomes', v: 'Define useful results and ways to verify them before adding complexity.' },
]

export const process = [
  { n: '01', title: 'Understand the Problem', body: 'Clarify the users, constraints, existing systems, and outcome that matters.' },
  { n: '02', title: 'Design the Architecture', body: 'Map data, services, interfaces, trust boundaries, and important trade-offs.' },
  { n: '03', title: 'Plan the Implementation', body: 'Break the design into verifiable steps, dependencies, and review points.' },
  { n: '04', title: 'Build and Integrate', body: 'Implement in small pieces and connect application, data, and external services.' },
  { n: '05', title: 'Test and Evaluate', body: 'Check expected behavior, failure paths, integration boundaries, and AI outputs.' },
  { n: '06', title: 'Deploy and Improve', body: 'Release with operational checks, learn from use, and refine the system.' },
]

export const education = { degree: 'B.Tech in Information Technology', institution: 'KIET Group of Institutions', dates: '2023–2027', note: 'Final-year undergraduate' }

export const notes = ['Agentic AI', 'Backend engineering', 'System design', 'AI evaluation', 'Cloud infrastructure', 'Software development automation', 'Engineering lessons', 'Build-in-public updates']
