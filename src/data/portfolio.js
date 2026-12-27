export const profile = {
  name: 'Solanki Om Narendra',
  role: 'Artificial Intelligence & Machine Learning Undergraduate',
  roleSecondary: 'Software Engineer',
  bio: "I’m Om, a computer science student at Jain University in Bengaluru. I study AI and machine learning and build software around the models I train. My projects range from face recognition with OpenCV to a nurse alert system that responds to hand gestures. I’m especially interested in how computer vision can make everyday tools easier to use.",
  dob: 'September 4, 2006',
  location: 'Bengaluru',
  email: 'om.n.solanki49@gmail.com',
  resume: '/resume.pdf',
  photo: '/profile.jpg',
  socials: {
    github: 'https://github.com/SOLANKYYY',
    linkedin: 'https://www.linkedin.com/in/solanki-om-b89793330/',
    twitter: 'https://x.com/Om_solanki49',
  },
  languages: [
    { name: 'English', level: 'Professional' },
    { name: 'Hindi', level: 'Full Prof.' },
    { name: 'Gujarati', level: 'Native' },
  ],
}

export const education = [
  {
    institution: 'Jain University, Bengaluru',
    degree: 'B.Tech in CS & AIML',
    period: '2024–Present',
    detail: 'Current Academic Standing:',
    stat: '8.7 SGPA',
    icon: 'graduation-cap',
  },
  {
    institution: 'PP Savani Cambridge Int. School',
    degree: 'Higher Secondary Education (HSC)',
    period: '',
    detail: 'Final Board Result:',
    stat: '75%',
    icon: 'school',
  },
]

export const skillGroups = [
  {
    title: 'AI & ML Core',
    icon: 'brain-circuit',
    skills: [
      'Neural Architectures',
      'NLP',
      'Computer Vision',
      'OpenCV',
      'MediaPipe',
      'TensorFlow',
      'Scikit-learn (LDA, Autoencoders)',
      'Python',
    ],
  },
  {
    title: 'Data & Systems Infrastructure',
    icon: 'server',
    skills: [
      'Data Warehousing',
      'Virtualization',
      'Database Management',
      'Algorithms on Graphs',
      'SQL',
      'MySQL',
      'Linux',
      'Docker',
    ],
  },
  {
    title: 'Programming & Core CS',
    icon: 'code-2',
    skills: [
      'Python (Basics)',
      'Java',
      'HTML',
      'Git',
      'Data Structures & Algorithms (DSA)',
      'Object-Oriented Programming (OOP)',
      'Dynamic Programming',
      'Data Analysis',
    ],
  },
  {
    title: 'Interface & Prototyping',
    icon: 'layout-template',
    skills: [
      'Frontend UI Architectures',
      'React.js',
      'Tailwind CSS',
      'Figma',
    ],
    badgeMap: { 'React.js': 'Learning' },
  },
]

export const experience = [
  {
    title: 'AI Intern',
    org: 'sikka.ai',
    period: 'Jul 2026 – Present',
    detail: 'Developing core machine learning models and computer vision pipelines in an on-site corporate environment.',
  },
  {
    title: 'Tech Team Member',
    org: 'Turing Club',
    period: 'Feb 2026 – Present',
    detail: 'Selected as a core team member to drive technical initiatives and manage web development projects for the Department of Computer Science.',
  },
  {
    title: 'Designer',
    org: 'The Cognito Club',
    period: 'Mar 2025 – Jul 2025',
    detail: 'Contributed to creative UI/UX projects, refining user experiences and digital design architectures.',
  },
]

export const hackathons = [
  {
    title: 'NavaNIEti National Hackathon',
    period: '2026',
    detail: "Built 'ReGenX', a gesture-based contactless nurse alert system using ESP32, hardware sensors, and MQTT protocols.",
  },
  {
    title: 'Smart India Hackathon (SIH)',
    period: '2025',
    detail: 'National Level finalist solving real-world technological problem statements mapped by government ministries.',
  },
  {
    title: 'Inceptrix Hackathon Finalist',
    period: '2024 & 2025',
    detail: 'Consistent back-to-back finalist demonstrating ultra-rapid prototyping, deployment stability, and fast execution.',
  },
]

export const projects = [
  {
    title: 'RetinaBridge',
    description: 'A research prototype that grades retinal photographs and shows which regions influenced the prediction.',
    tags: ['Computer Vision', 'MATLAB', 'ONNX'],
    icon: 'eye',
    impact: 'I exported the trained model from MATLAB to ONNX so a Python service can run it. The dashboard pairs the original photograph with a Grad-CAM overlay and vessel candidates for human review.',
    metrics: [{ label: 'DOMAIN', value: 'Medical imaging' }, { label: 'OUTPUT', value: 'Retinopathy grade' }],
    github: 'https://github.com/SOLANKYYY/RetinaBridge',
    live: 'https://retina-bridge.vercel.app/',
  },
  {
    title: 'Flat & Fork',
    description: 'Flatmates vote on meals, share kitchen duties and arrange handovers when someone is away.',
    tags: ['Next.js', 'Supabase', 'PostgreSQL'],
    icon: 'utensils',
    impact: 'Residents and cooks have separate views of the same plan. If someone is away, a flatmate at home can take over an unfinished duty for that day.',
    metrics: [{ label: 'DOMAIN', value: 'Shared living' }, { label: 'ROLES', value: 'Residents and cooks' }],
    github: 'https://github.com/SOLANKYYY/flat-and-fork',
    live: 'https://flat-and-fork.vercel.app/',
  },
  {
    research: true,
    title: 'CTI Event Classification over Sysmon Logs',
    description: 'Predicting MITRE ATT&CK tactics from Sysmon logs utilizing dimensionality reduction techniques.',
    tags: ['Autoencoders', 'LDA'],
    icon: 'shield-alert',
    impact: 'Maps Windows Sysmon telemetry to MITRE ATT&CK tactics, supporting faster and more structured cyber-threat investigation.',
    metrics: [{ label: 'DOMAIN', value: 'Cybersecurity' }, { label: 'METHOD', value: 'LDA + Autoencoders' }],
    github: 'https://github.com/SOLANKYYY/CTI-Event-Classification-over-Sysmon-Logs',
  },
  {
    title: 'Dual-Threshold Face Recognition',
    description: 'An OpenCV system that checks two confidence thresholds before accepting a face match.',
    tags: ['OpenCV', 'Computer Vision'],
    icon: 'scan-face',
    impact: 'Adds a two-stage confidence check to visual identity verification for more deliberate access decisions.',
    metrics: [{ label: 'DOMAIN', value: 'Computer Vision' }, { label: 'CORE', value: 'Dual Threshold' }],
    github: 'https://github.com/SOLANKYYY/Dual-Threshold-Face-Auth',
  },
  {
    research: true,
    title: 'Health Predictive Analytics',
    description: 'A forecasting experiment that combines differential equations with machine learning to model changes over time.',
    tags: ['ODE', 'ML Forecasting'],
    icon: 'activity',
    impact: 'Combines mathematical disease dynamics with machine learning to explore and forecast health-system behavior.',
    metrics: [{ label: 'DOMAIN', value: 'Health Analytics' }, { label: 'MODEL', value: 'ODE + ML' }],
    github: 'https://github.com/SOLANKYYY/Health-Predictive-Analytics-using-ODE-Modeling-Machine-Learning',
  },
  {
    title: 'Spam Email Detection',
    description: 'NLP-driven classification pipeline that flags spam messages using text vectorization and classic ML models.',
    tags: ['NLP', 'Scikit-learn'],
    icon: 'mail-warning',
    impact: 'Automates message screening with a reproducible natural-language classification workflow.',
    metrics: [{ label: 'DOMAIN', value: 'NLP' }, { label: 'OUTPUT', value: 'Spam Classification' }],
    github: 'https://github.com/SOLANKYYY/Spam-Email-Detection-ML-Project',
  },
  {
    research: true,
    title: 'Same-Data LLM Comparison',
    description: 'Benchmarking framework that runs identical datasets and prompts across multiple LLMs to compare output quality.',
    tags: ['LLMs', 'Benchmarking'],
    icon: 'git-compare',
    impact: 'Makes model comparison more consistent by evaluating multiple LLMs against the same data and prompts.',
    metrics: [{ label: 'DOMAIN', value: 'Generative AI' }, { label: 'METHOD', value: 'Controlled Benchmark' }],
    github: 'https://github.com/SOLANKYYY/same-data-llm-comparison',
  },
  {
    title: 'LeetCode Solutions & DSA Problem Solving',
    description: 'Java solutions organized by problem number and topic, with each implementation alongside its problem statement.',
    tags: ['Algorithms', 'Java'],
    icon: 'code-2',
    impact: 'The topic index makes it easy to revisit techniques such as sliding windows, stacks and backtracking.',
    metrics: [{ label: 'DOMAIN', value: 'Core CS' }, { label: 'LANGUAGE', value: 'Java' }],
    github: 'https://github.com/SOLANKYYY/LeetCode-Solutions',
  },
]

export const contact = {
  tagline: 'Seeking opportunities in Machine Learning and Full-Stack Engineering.',
  formEndpoint: 'https://formspree.io/f/mdalbzlw',
}

export const navLinks = [
  { label: 'Home', href: '#hero' },
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#arsenal' },
  { label: 'Work', href: '#experience' },
  { label: 'Projects', href: '#projects' },
  { label: 'Contact', href: '#contact' },
]
