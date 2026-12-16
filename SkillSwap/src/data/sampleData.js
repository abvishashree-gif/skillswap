// Shared labels and demo sign-in details used by the React client.

export const SKILL_CATEGORIES = [
  'Programming',
  'Web Development',
  'UI/UX & Design',
  'Data & Analytics',
  'Graphic & Media',
];

export const SKILL_LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

export const DEPARTMENTS = [
  'Computer Science',
  'Information Technology',
  'Software Engineering',
  'Data Science',
  'Visual Communication',
  'Electronics & Communication',
];

export const YEARS_OF_STUDY = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
  'Postgraduate',
];

export const DEMO_CREDENTIALS = {
  email: 'demo.aarav@skillswap.local',
  password: 'secret1',
};

export const INITIAL_CURRENT_STUDENT = {
  id: 'stu_001',
  fullName: 'Aarav Mehta',
  studentId: 'SS-2026-1042',
  email: 'aarav.mehta@skillswap.edu',
  password: 'Password123!',
  department: 'Computer Science',
  yearOfStudy: '3rd Year',
  bio: 'Full-stack learner passionate about clean React interfaces, Java Spring Boot architecture, and collaborative peer study sessions.',
  avatarBg: '#2563EB',
  avatarAccent: '#7C3AED',
  teachSkills: [
    {
      id: 'sk_101',
      name: 'React.js',
      category: 'Web Development',
      level: 'Advanced',
      description:
        'Component architecture, React Hooks, React Router navigation, and state management for modern SPAs.',
      type: 'teach',
      createdAt: '2026-11-10',
    },
    {
      id: 'sk_102',
      name: 'Java',
      category: 'Programming',
      level: 'Intermediate',
      description:
        'Core Java OOP, Collections framework, exception handling, and building clean REST services.',
      type: 'teach',
      createdAt: '2026-11-14',
    },
    {
      id: 'sk_103',
      name: 'Web Development',
      category: 'Web Development',
      level: 'Advanced',
      description:
        'Semantic HTML5, responsive CSS Grid/Flexbox layouts, and modern JavaScript ES6+ patterns.',
      type: 'teach',
      createdAt: '2026-11-20',
    },
  ],
  learnSkills: [
    {
      id: 'sk_201',
      name: 'UI/UX Design',
      category: 'UI/UX & Design',
      level: 'Beginner',
      description:
        'Want to learn wireframing, design systems, and user-centered prototyping workflows.',
      type: 'learn',
      createdAt: '2026-11-12',
    },
    {
      id: 'sk_202',
      name: 'Data Analytics',
      category: 'Data & Analytics',
      level: 'Intermediate',
      description:
        'Looking to practice exploratory data analysis, dashboard KPIs, and visualization storytelling.',
      type: 'learn',
      createdAt: '2026-11-24',
    },
  ],
};

export const SAMPLE_STUDENTS = [
  {
    id: 'stu_002',
    fullName: 'Priya Sharma',
    studentId: 'SS-2026-1088',
    email: 'priya.sharma@skillswap.edu',
    department: 'Data Science',
    yearOfStudy: '3rd Year',
    bio: 'Data Science junior focused on Python automation, statistical modeling, and turning raw datasets into visual stories.',
    avatarBg: '#7C3AED',
    avatarAccent: '#2563EB',
    rating: 4.9,
    sessionsCompleted: 14,
    teachSkills: [
      {
        id: 'sk_301',
        name: 'Python',
        category: 'Programming',
        level: 'Advanced',
        description:
          'Clean Python scripting, Pandas data pipelines, problem-solving algorithms, and notebook workflows.',
      },
      {
        id: 'sk_302',
        name: 'Data Analytics',
        category: 'Data & Analytics',
        level: 'Advanced',
        description:
          'Exploratory data analysis, SQL querying, KPI design, and clean dashboard reporting.',
      },
    ],
    learnSkills: ['React.js', 'Web Development'],
  },
  {
    id: 'stu_003',
    fullName: 'Rohan Verma',
    studentId: 'SS-2026-1124',
    email: 'rohan.verma@skillswap.edu',
    department: 'Software Engineering',
    yearOfStudy: '4th Year',
    bio: 'Final-year Software Engineering student mentoring peers in backend Java and frontend React project structure.',
    avatarBg: '#172554',
    avatarAccent: '#2563EB',
    rating: 4.8,
    sessionsCompleted: 19,
    teachSkills: [
      {
        id: 'sk_303',
        name: 'Java',
        category: 'Programming',
        level: 'Advanced',
        description:
          'Object-oriented design patterns, clean Java architecture, Maven projects, and Spring Boot readiness.',
      },
      {
        id: 'sk_304',
        name: 'React.js',
        category: 'Web Development',
        level: 'Intermediate',
        description:
          'Reusable component patterns, form validation, and integrating REST APIs cleanly.',
      },
    ],
    learnSkills: ['UI/UX Design', 'Graphic Design'],
  },
  {
    id: 'stu_004',
    fullName: 'Ananya Nair',
    studentId: 'SS-2026-1190',
    email: 'ananya.nair@skillswap.edu',
    department: 'Visual Communication',
    yearOfStudy: '3rd Year',
    bio: 'Product design enthusiast crafting accessible student apps, crisp design tokens, and interactive prototypes.',
    avatarBg: '#2563EB',
    avatarAccent: '#16A34A',
    rating: 5.0,
    sessionsCompleted: 16,
    teachSkills: [
      {
        id: 'sk_305',
        name: 'UI/UX Design',
        category: 'UI/UX & Design',
        level: 'Advanced',
        description:
          'User flows, typography hierarchy, responsive wireframes, and usability heuristic reviews.',
      },
      {
        id: 'sk_306',
        name: 'Graphic Design',
        category: 'Graphic & Media',
        level: 'Intermediate',
        description:
          'Brand identity systems, typography pairing, event posters, and clean vector layouts.',
      },
    ],
    learnSkills: ['Web Development', 'React.js'],
  },
  {
    id: 'stu_005',
    fullName: 'Kabir Patel',
    studentId: 'SS-2026-1205',
    email: 'kabir.patel@skillswap.edu',
    department: 'Information Technology',
    yearOfStudy: '2nd Year',
    bio: 'Frontend builder and digital media creator helping classmates bridge code and visual polish.',
    avatarBg: '#16A34A',
    avatarAccent: '#2563EB',
    rating: 4.7,
    sessionsCompleted: 9,
    teachSkills: [
      {
        id: 'sk_307',
        name: 'Web Development',
        category: 'Web Development',
        level: 'Intermediate',
        description:
          'Responsive CSS layouts, accessible HTML5 forms, and interactive vanilla JavaScript components.',
      },
      {
        id: 'sk_308',
        name: 'Photoshop',
        category: 'Graphic & Media',
        level: 'Advanced',
        description:
          'Layer masking, color grading, UI mockup retouching, and crisp social media graphics.',
      },
    ],
    learnSkills: ['Java', 'Python'],
  },
  {
    id: 'stu_006',
    fullName: 'Sneha Reddy',
    studentId: 'SS-2026-1241',
    email: 'sneha.reddy@skillswap.edu',
    department: 'Computer Science',
    yearOfStudy: '2nd Year',
    bio: 'Passionate about Python fundamentals and helping first-year peers build confidence in coding logic.',
    avatarBg: '#0F172A',
    avatarAccent: '#7C3AED',
    rating: 4.8,
    sessionsCompleted: 11,
    teachSkills: [
      {
        id: 'sk_309',
        name: 'Python',
        category: 'Programming',
        level: 'Intermediate',
        description:
          'Functions, dictionaries, file handling, and beginner-friendly debugging strategies.',
      },
      {
        id: 'sk_310',
        name: 'React.js',
        category: 'Web Development',
        level: 'Beginner',
        description:
          'Getting started with JSX, props, state hooks, and building your first multi-page React app.',
      },
    ],
    learnSkills: ['Data Analytics', 'Photoshop'],
  },
  {
    id: 'stu_007',
    fullName: 'Devansh Joshi',
    studentId: 'SS-2026-1302',
    email: 'devansh.joshi@skillswap.edu',
    department: 'Visual Communication',
    yearOfStudy: '4th Year',
    bio: 'Creative director for campus tech fests. Love teaching Adobe Photoshop workflows and digital branding.',
    avatarBg: '#F59E0B',
    avatarAccent: '#172554',
    rating: 4.9,
    sessionsCompleted: 22,
    teachSkills: [
      {
        id: 'sk_311',
        name: 'Graphic Design',
        category: 'Graphic & Media',
        level: 'Advanced',
        description:
          'Visual storytelling, grid systems, color theory, and print-ready presentation decks.',
      },
      {
        id: 'sk_312',
        name: 'Photoshop',
        category: 'Graphic & Media',
        level: 'Intermediate',
        description:
          'Non-destructive editing, smart objects, compositing, and thumbnail design.',
      },
    ],
    learnSkills: ['Web Development', 'Python'],
  },
  {
    id: 'stu_008',
    fullName: 'Meera Krishnan',
    studentId: 'SS-2026-1356',
    email: 'meera.krishnan@skillswap.edu',
    department: 'Data Science',
    yearOfStudy: 'Postgraduate',
    bio: 'Graduate researcher guiding undergrads on clean analytics notebooks, visual metrics, and UI clarity.',
    avatarBg: '#7C3AED',
    avatarAccent: '#16A34A',
    rating: 4.9,
    sessionsCompleted: 17,
    teachSkills: [
      {
        id: 'sk_313',
        name: 'Data Analytics',
        category: 'Data & Analytics',
        level: 'Intermediate',
        description:
          'Data cleaning, cohort metrics, chart selection, and presenting insights clearly.',
      },
      {
        id: 'sk_314',
        name: 'UI/UX Design',
        category: 'UI/UX & Design',
        level: 'Intermediate',
        description:
          'Designing clear data-heavy dashboards, readable tables, and intuitive navigation flows.',
      },
    ],
    learnSkills: ['Java', 'React.js'],
  },
];

export const INITIAL_EXCHANGE_REQUESTS = [
  {
    id: 'req_101',
    direction: 'received',
    studentId: 'stu_004',
    studentName: 'Ananya Nair',
    department: 'Visual Communication',
    avatarBg: '#2563EB',
    skillTheyTeach: 'UI/UX Design',
    skillTheyWant: 'React.js',
    requestDate: '2026-12-09',
    status: 'Pending',
    note: 'Hi Aarav! I would love to trade UI/UX wireframing feedback for help structuring React Router pages.',
  },
  {
    id: 'req_102',
    direction: 'received',
    studentId: 'stu_006',
    studentName: 'Sneha Reddy',
    department: 'Computer Science',
    avatarBg: '#0F172A',
    skillTheyTeach: 'Python',
    skillTheyWant: 'Web Development',
    requestDate: '2026-12-10',
    status: 'Pending',
    note: 'Can help you with Python scripts in exchange for responsive CSS Grid practice.',
  },
  {
    id: 'req_103',
    direction: 'sent',
    studentId: 'stu_002',
    studentName: 'Priya Sharma',
    department: 'Data Science',
    avatarBg: '#7C3AED',
    skillTheyTeach: 'Data Analytics',
    skillTheyWant: 'React.js',
    requestDate: '2026-12-08',
    status: 'Pending',
    note: 'Interested in learning Data Analytics KPIs — happy to mentor you in React Hooks!',
  },
  {
    id: 'req_104',
    direction: 'sent',
    studentId: 'stu_007',
    studentName: 'Devansh Joshi',
    department: 'Visual Communication',
    avatarBg: '#F59E0B',
    skillTheyTeach: 'Graphic Design',
    skillTheyWant: 'Java',
    requestDate: '2026-12-04',
    status: 'Rejected',
    note: 'Would love a quick crash course on poster layout grids.',
  },
  {
    id: 'req_105',
    direction: 'accepted',
    studentId: 'stu_003',
    studentName: 'Rohan Verma',
    department: 'Software Engineering',
    avatarBg: '#172554',
    skillTheyTeach: 'Java',
    skillTheyWant: 'Web Development',
    requestDate: '2026-12-02',
    status: 'Accepted',
    note: 'Excited to swap Java Spring Boot prep with responsive frontend design patterns.',
  },
  {
    id: 'req_106',
    direction: 'accepted',
    studentId: 'stu_008',
    studentName: 'Meera Krishnan',
    department: 'Data Science',
    avatarBg: '#7C3AED',
    skillTheyTeach: 'Data Analytics',
    skillTheyWant: 'Java',
    requestDate: '2026-12-05',
    status: 'Accepted',
    note: 'Looking forward to our analytics & OOP peer swap sessions!',
  },
];

export const INITIAL_SESSIONS = [
  {
    id: 'ses_201',
    studentId: 'stu_008',
    studentName: 'Meera Krishnan',
    skillName: 'Data Analytics',
    date: '2026-12-14',
    time: '16:00',
    status: 'Upcoming',
    description: 'Exploratory dataset review, KPI metric framing, and dashboard chart best practices.',
  },
  {
    id: 'ses_202',
    studentId: 'stu_003',
    studentName: 'Rohan Verma',
    skillName: 'Java',
    date: '2026-12-16',
    time: '18:30',
    status: 'Upcoming',
    description: 'Structuring REST DTOs and exception handling patterns for our upcoming semester project.',
  },
  {
    id: 'ses_203',
    studentId: 'stu_003',
    studentName: 'Rohan Verma',
    skillName: 'Web Development',
    date: '2026-12-06',
    time: '17:00',
    status: 'Completed',
    description: 'Hands-on responsive CSS Grid dashboard layout walkthrough and mobile breakpoints.',
  },
  {
    id: 'ses_204',
    studentId: 'stu_005',
    studentName: 'Kabir Patel',
    skillName: 'Photoshop',
    date: '2026-12-01',
    time: '15:30',
    status: 'Completed',
    description: 'Smart objects, clean hero illustration exports, and color palette adjustments.',
  },
];

export const INITIAL_FEEDBACK = [
  {
    id: 'fb_301',
    studentId: 'stu_003',
    studentName: 'Rohan Verma',
    sessionId: 'ses_203',
    skillName: 'Web Development',
    rating: 5,
    comment:
      'Super structured session! Breaking down responsive layouts with real CSS variables saved me hours on my project.',
    createdAt: '2026-12-06',
  },
  {
    id: 'fb_302',
    studentId: 'stu_005',
    studentName: 'Kabir Patel',
    sessionId: 'ses_204',
    skillName: 'Photoshop',
    rating: 5,
    comment:
      'Very patient walkthrough of non-destructive layer masks and exporting crisp assets for web apps.',
    createdAt: '2026-12-02',
  },
];

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'not_01',
    title: 'New Exchange Request',
    message: 'Ananya Nair wants to learn React.js and teach UI/UX Design.',
    time: '2 hours ago',
    read: false,
  },
  {
    id: 'not_02',
    title: 'Upcoming Session Reminder',
    message: 'Data Analytics session with Meera Krishnan on Dec 14 at 4:00 PM.',
    time: '1 day ago',
    read: false,
  },
  {
    id: 'not_03',
    title: 'Request Accepted',
    message: 'Rohan Verma accepted your skill exchange request.',
    time: '3 days ago',
    read: true,
  },
];

export const INITIAL_ACTIVITIES = [
  {
    id: 'act_01',
    text: 'Received a new exchange request from Ananya Nair for React.js',
    time: '2 hours ago',
    type: 'request',
  },
  {
    id: 'act_02',
    text: 'Scheduled Data Analytics session with Meera Krishnan',
    time: '1 day ago',
    type: 'session',
  },
  {
    id: 'act_03',
    text: 'Completed Web Development peer session with Rohan Verma',
    time: '6 days ago',
    type: 'completed',
  },
  {
    id: 'act_04',
    text: 'Added Data Analytics to Skills I Want to Learn',
    time: '2 weeks ago',
    type: 'skill',
  },
];

export const WEEKLY_LEARNING_HOURS = [
  { day: 'Mon', hours: 1.5 },
  { day: 'Tue', hours: 2.0 },
  { day: 'Wed', hours: 1.0 },
  { day: 'Thu', hours: 2.5 },
  { day: 'Fri', hours: 2.0 },
  { day: 'Sat', hours: 3.0 },
  { day: 'Sun', hours: 1.5 },
];

export const FAQ_ITEMS = [
  {
    question: 'How does SkillSwap work for students?',
    answer:
      'SkillSwap connects students across campus departments to exchange knowledge directly. List skills you can teach and skills you want to learn, search peers by skill or level, send an exchange request, and schedule a focused peer learning session.',
  },
  {
    question: 'Do I have to pay anything to join a learning session?',
    answer:
      'No. SkillSwap is 100% peer-to-peer skill exchange. Instead of fees, students trade time and expertise — for example, teaching React.js in exchange for learning UI/UX Design or Python.',
  },
  {
    question: 'How do I schedule a session after sending a request?',
    answer:
      'Once an exchange request is accepted in the Exchange Requests tab, visit Learning Sessions, select your exchange partner and skill, pick a convenient date and time, and click Schedule Session.',
  },
  {
    question: 'Can I edit or remove skills on my profile?',
    answer:
      'Yes! Navigate to Manage Skills from the sidebar to add new teachable or learning skills, edit skill levels or descriptions, or remove skills at any time.',
  },
  {
    question: 'How is my data stored right now?',
    answer:
      'In this frontend phase, your profile, skills, exchange requests, sessions, and feedback persist locally in browser localStorage with clean DTO structures ready for Java Spring Boot + MongoDB API integration.',
  },
];

// Helper to build a flattened list of all peer skill offerings for Search Skills
export function getPeerSkillOfferings(students = SAMPLE_STUDENTS) {
  return students.flatMap((student) =>
    student.teachSkills.map((skill) => ({
      ...skill,
      studentId: student.id,
      studentName: student.fullName,
      studentCode: student.studentId,
      department: student.department,
      yearOfStudy: student.yearOfStudy,
      avatarBg: student.avatarBg,
      rating: student.rating,
    }))
  );
}
