import profilePhotoImg from '../assets/profile-photo.webp';
import agriTechImg from '../assets/projects/agritech-ai.webp';
import earthWatchImg from '../assets/projects/earthwatch.webp';
import type {
  CertificationItem,
  InternshipItem,
  PortfolioProfile,
  ProjectItem,
  SkillCategory,
  SkillItem,
} from '../types/portfolio';

export const PORTFOLIO_PROFILE: PortfolioProfile = {
  name: 'Prakash Chaurasia',
  displayName: 'PRAKASH CHAURASIA',
  headlineRole: 'Aspiring Software Developer',
  rotatingRoles: ['Java Developer', 'Full Stack Developer'],
  location: 'Kushinagar, Uttar Pradesh, India',
  phone: '+91-9369962154',
  phoneHref: 'tel:+919369962154',
  email: 'prakashchaurasia959@gmail.com',
  emailHref: 'mailto:prakashchaurasia959@gmail.com',
  profileImage: profilePhotoImg,
  profileImageAlt: 'Portrait of Prakash Chaurasia in formal dark blazer and tie',
  intro:
    'B.Tech Computer Science and Engineering undergraduate (2023–2027) building reliable Java & Spring Boot backends, interactive React & TypeScript applications, and data-driven full-stack platforms.',
  aboutSummary: [
    'I am Prakash Chaurasia, an Aspiring Software Developer based in Kushinagar, Uttar Pradesh, India, pursuing a B.Tech in Computer Science and Engineering (2023–2027) at Bansal Institute of Engineering and Technology, Lucknow.',
    'My engineering work spans object-oriented backend development with Java and Spring Boot, modern frontend systems with React.js and TypeScript, high-performance API services with FastAPI, and applied machine learning pipelines using TensorFlow and Scikit-learn.',
    'Through hands-on internships and deployed full-stack projects like AgriTech AI and EarthWatch, I focus on clean architecture, responsive interfaces, and practical problem-solving ready for software engineering roles.',
  ],
  links: {
    linkedin: 'https://linkedin.com/in/prakash-chaurasia-a629132a1/',
    github: 'https://github.com/PrakashChaurasia959',
    existingPortfolio: 'https://prakash-chaurasia-portfolio.netlify.app',
    resumePdf: '/Prakash_Chaurasia_Resume.pdf',
  },
  education: {
    degree: 'B.Tech',
    field: 'Computer Science and Engineering',
    period: '2023–2027',
    institution: 'Bansal Institute of Engineering and Technology',
    location: 'Kushinagar, Uttar Pradesh, India',
  },
};

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: 'languages',
    title: 'Programming Languages',
    subtitle: 'Core typed, object-oriented, and query languages',
  },
  {
    id: 'frontend',
    title: 'Frontend Engineering',
    subtitle: 'Interactive UI architecture and semantic web standards',
  },
  {
    id: 'backend',
    title: 'Backend & APIs',
    subtitle: 'Enterprise Java services and modern REST API frameworks',
  },
  {
    id: 'databases',
    title: 'Databases & Persistence',
    subtitle: 'Relational, document, and cloud-hosted data stores',
  },
  {
    id: 'ai-ml',
    title: 'AI & Machine Learning',
    subtitle: 'Predictive modeling and neural inference workflows',
  },
  {
    id: 'tools',
    title: 'DevOps & Developer Tools',
    subtitle: 'Version control, containers, and API verification',
  },
];

export const TECHNICAL_SKILLS: SkillItem[] = [
  // Languages
  {
    name: 'Java',
    category: 'languages',
    focus: 'primary',
    contextLabel: 'Core Role Focus',
    segments: 4,
  },
  {
    name: 'JavaScript',
    category: 'languages',
    focus: 'primary',
    contextLabel: 'Full Stack & MERN',
    segments: 4,
  },
  {
    name: 'TypeScript',
    category: 'languages',
    focus: 'primary',
    contextLabel: 'Deployed Projects',
    segments: 4,
  },
  {
    name: 'SQL',
    category: 'languages',
    focus: 'ecosystem',
    contextLabel: 'Relational Querying',
    segments: 3,
  },

  // Frontend
  {
    name: 'React.js',
    category: 'frontend',
    focus: 'primary',
    contextLabel: 'Primary UI Library',
    segments: 4,
  },
  {
    name: 'HTML5',
    category: 'frontend',
    focus: 'ecosystem',
    contextLabel: 'Semantic Markup',
    segments: 4,
  },
  {
    name: 'CSS3',
    category: 'frontend',
    focus: 'ecosystem',
    contextLabel: 'Responsive Styling',
    segments: 4,
  },

  // Backend & APIs
  {
    name: 'Spring Boot',
    category: 'backend',
    focus: 'primary',
    contextLabel: 'Java Backend Stack',
    segments: 4,
  },
  {
    name: 'FastAPI',
    category: 'backend',
    focus: 'project',
    contextLabel: 'Used in AgriTech AI',
    segments: 3,
  },

  // Databases
  {
    name: 'MongoDB Atlas',
    category: 'databases',
    focus: 'project',
    contextLabel: 'AgriTech AI & MERN',
    segments: 3,
  },
  {
    name: 'MySQL',
    category: 'databases',
    focus: 'ecosystem',
    contextLabel: 'Relational Schema',
    segments: 3,
  },
  {
    name: 'Supabase',
    category: 'databases',
    focus: 'ecosystem',
    contextLabel: 'Cloud Postgres',
    segments: 3,
  },
  {
    name: 'SQLite',
    category: 'databases',
    focus: 'ecosystem',
    contextLabel: 'Embedded Storage',
    segments: 3,
  },

  // AI & Machine Learning
  {
    name: 'Machine Learning',
    category: 'ai-ml',
    focus: 'project',
    contextLabel: 'AgriTech AI Core',
    segments: 3,
  },
  {
    name: 'TensorFlow',
    category: 'ai-ml',
    focus: 'project',
    contextLabel: 'Disease Detection',
    segments: 3,
  },
  {
    name: 'Scikit-learn',
    category: 'ai-ml',
    focus: 'ecosystem',
    contextLabel: 'Predictive Modeling',
    segments: 3,
  },

  // Tools
  {
    name: 'Git',
    category: 'tools',
    focus: 'primary',
    contextLabel: 'Daily Version Control',
    segments: 4,
  },
  {
    name: 'GitHub',
    category: 'tools',
    focus: 'primary',
    contextLabel: 'Source Hosting & CI',
    segments: 4,
  },
  {
    name: 'Docker',
    category: 'tools',
    focus: 'ecosystem',
    contextLabel: 'Containerization',
    segments: 3,
  },
  {
    name: 'Postman',
    category: 'tools',
    focus: 'ecosystem',
    contextLabel: 'API Testing',
    segments: 3,
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'agritech-ai',
    title: 'AgriTech AI',
    subtitle: 'AI-Powered Smart Agriculture Platform',
    description:
      'An end-to-end intelligent agriculture platform combining a typed React frontend with a FastAPI inference backend and TensorFlow models to support crop planning and plant health analysis.',
    image: agriTechImg,
    imageAlt:
      'AgriTech AI dark mode dashboard showing leaf diagnostic neural scan, crop yield forecast graph, and soil weather telemetry',
    technologies: [
      'React.js',
      'TypeScript',
      'Python',
      'FastAPI',
      'MongoDB Atlas',
      'TensorFlow',
      'Machine Learning',
    ],
    features: [
      'Plant disease detection',
      'Crop recommendations',
      'Yield estimation',
      'Weather information',
    ],
    liveUrl: 'https://agri-tech-ai-platform.vercel.app/',
    githubUrl: 'https://github.com/PrakashChaurasia959/AgriTech-AI-Platform',
    accentColor: 'emerald',
  },
  {
    id: 'earthwatch',
    title: 'EarthWatch',
    subtitle: 'Global Environmental Monitoring Platform',
    description:
      'A real-time geospatial telemetry web application built with React, TypeScript, Vite, and Leaflet that visualizes global seismic events and natural disasters from NASA EONET and USGS feeds.',
    image: earthWatchImg,
    imageAlt:
      'EarthWatch global environmental monitoring dark map interface showing seismic epicenter rings and seismograph waveform panel',
    technologies: [
      'React.js',
      'TypeScript',
      'Vite',
      'Leaflet',
      'NASA EONET API',
      'USGS API',
    ],
    features: [
      'Earthquake monitoring',
      'Natural disaster tracking',
      'Interactive maps',
      'Environmental monitoring',
    ],
    liveUrl: 'https://earth-watch-global-monitoring.vercel.app/',
    githubUrl: 'https://github.com/PrakashChaurasia959/EarthWatch-Global-Monitoring',
    accentColor: 'cyan',
  },
];

export const INTERNSHIPS: InternshipItem[] = [
  {
    id: 'cyvanta-2026',
    role: 'Summer Intern',
    organization: 'Cyvanta Tech Quantum (OPC) Pvt. Ltd.',
    location: 'Lucknow',
    period: 'Summer 2026',
    badge: 'Software Engineering',
    summary:
      'Summer internship engagement in Lucknow applying software engineering fundamentals, full-stack web architecture, and collaborative development practices.',
    focusAreas: ['Software Development', 'Full Stack Architecture', 'Git Workflow'],
  },
  {
    id: 'uptec-2025',
    role: 'Full Stack MERN Internship',
    organization: 'UPTEC',
    location: 'Lucknow',
    period: 'September–November 2025',
    badge: 'MERN Stack',
    summary:
      'Hands-on full-stack MERN development internship building component-driven React interfaces, backend REST services, and MongoDB-backed workflows.',
    focusAreas: ['MongoDB', 'Express.js', 'React.js', 'Node.js'],
  },
];

// Add verified certification entries here as earned; kept strictly factual with no placeholders.
export const CERTIFICATIONS: CertificationItem[] = [];
