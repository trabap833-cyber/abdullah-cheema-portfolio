import { PortfolioData } from '../types/portfolio';

export const INITIAL_PORTFOLIO_DATA: PortfolioData = {
  profile: {
    name: 'Abdullah Cheema',
    title: 'Vibe Coder & Digital Developer',
    tagline: 'I Turn Ideas Into Websites, Apps & Digital Experiences.',
    availabilityText: 'Available for select web, app & custom software projects',
    available: true,
    bio: 'Abdullah Cheema creates modern websites, mobile applications, and AI-powered digital solutions built around clarity, performance, and real-world usefulness. Combining creative problem-solving with contemporary development workflows, he turns early concepts into structured, responsive, and maintainable digital products—from public-facing web experiences and local business platforms to custom admin dashboards and interactive applications.',
    photoUrl: '',
    specializations: [
      'Web Development',
      'Android App Development',
      'AI-Assisted Development',
      'Vibe Coding',
      'Custom Software Solutions',
      'Database & Authentication Systems',
      'Admin Dashboards',
      'Responsive Website Design',
    ],
    skills: [
      'Website Development',
      'Mobile App Development',
      'AI-Assisted Development',
      'Vibe Coding',
      'Frontend Development',
      'Backend Integration',
      'Firebase',
      'Database Management',
      'Responsive Design',
      'GitHub & Deployment',
    ],
    socialLinks: {
      github: '',
      linkedin: '',
      instagram: '',
      x: '',
      youtube: '',
    },
  },
  contact: {
    name: 'Abdullah Cheema',
    whatsappNumber: '03054337813',
    whatsappUrl: 'https://wa.me/923054337813',
    email: 'trabap833@gmail.com',
  },
  services: [
    {
      id: 'website-development',
      title: 'Website Development',
      description:
        'Fast, modern websites engineered for clarity, strong presentation, and smooth navigation across every device.',
      iconKey: 'globe',
      order: 1,
    },
    {
      id: 'android-app-development',
      title: 'Android App Development',
      description:
        'Focused Android mobile experiences designed around intuitive touch interaction, clean screens, and dependable daily utility.',
      iconKey: 'smartphone',
      order: 2,
    },
    {
      id: 'ai-powered-applications',
      title: 'AI-Powered Applications',
      description:
        'Thoughtful digital products enhanced with intelligent workflows, automation, and helpful user-facing assistance.',
      iconKey: 'sparkles',
      order: 3,
    },
    {
      id: 'vibe-coding',
      title: 'Vibe Coding',
      description:
        'Rapid idea-to-product execution that blends creative direction, iterative prototyping, and practical problem-solving.',
      iconKey: 'code',
      order: 4,
    },
    {
      id: 'custom-software-solutions',
      title: 'Custom Software Solutions',
      description:
        'Tailored tools and web platforms built specifically around a business workflow, community need, or unique product idea.',
      iconKey: 'layers',
      order: 5,
    },
    {
      id: 'admin-dashboards',
      title: 'Admin Dashboards',
      description:
        'Organized management panels that let owners update content, track records, and control day-to-day operations securely.',
      iconKey: 'layout-dashboard',
      order: 6,
    },
    {
      id: 'database-integration',
      title: 'Database Integration',
      description:
        'Structured data modeling, authentication flows, and persistent cloud storage to keep application records reliable and protected.',
      iconKey: 'database',
      order: 7,
    },
    {
      id: 'responsive-web-design',
      title: 'Responsive Web Design',
      description:
        'Layouts crafted to look balanced and remain effortless to use across Android, iPhone, tablets, and wide desktop screens.',
      iconKey: 'monitor-smartphone',
      order: 8,
    },
  ],
  projects: [
    {
      id: 'noor-ul-quran',
      slug: 'noor-ul-quran',
      title: 'Noor-ul-Quran',
      category: 'Digital Reading Platform',
      shortDescription:
        'A calm, focused digital experience centered on accessible Quran reading and study across mobile and desktop screens.',
      overview:
        'Noor-ul-Quran is envisioned as a clean, distraction-free reading and learning experience designed for comfortable daily engagement. The design emphasizes calm visual contrast, clear navigation, and responsive presentation for phones, tablets, and desktop browsers.',
      status: 'In Development',
      technologies: [],
      features: [
        'Distraction-free reading layout crafted for eye comfort',
        'Structured navigation across chapters and study views',
        'Responsive design tailored for mobile and tablet reading',
        'Planned bookmarking and personal reading progress tracking',
      ],
      developmentDetails:
        'Currently in active planning and interface refinement. Verified technology stack details and live preview links will be published directly from the Admin Dashboard once finalized.',
      thumbnailUrl: '/src/assets/images/project_noor_ul_quran_1798350069484.jpg',
      visualKey: 'noor-ul-quran',
      gallery: ['/src/assets/images/project_noor_ul_quran_1798350069484.jpg'],
      liveUrl: '',
      order: 1,
    },
    {
      id: 'birthday-reminder',
      slug: 'birthday-reminder',
      title: 'Birthday Reminder',
      category: 'Personal Utility App',
      shortDescription:
        'A thoughtful personal reminder tool to keep track of upcoming birthdays and meaningful dates without clutter.',
      overview:
        'Birthday Reminder focuses on one clear goal: making it effortless to remember important dates for family, friends, and colleagues. Rather than overwhelming users with heavy calendar menus, the layout highlights upcoming milestones cleanly.',
      status: 'In Development',
      technologies: [],
      features: [
        'Clean timeline highlighting upcoming birthdays',
        'Quick entry flow for adding names and birth dates',
        'Simple categorization for family, friends, and work',
        'Designed for quick glance readability on mobile devices',
      ],
      developmentDetails:
        'Core interface concepts and reminder workflows are actively being refined. Verified implementation details and a live link can be attached via the Admin Dashboard upon release.',
      thumbnailUrl: '',
      visualKey: 'birthday-reminder',
      gallery: [],
      liveUrl: '',
      order: 2,
    },
    {
      id: 'big-bite-tandoori-pizza',
      slug: 'big-bite-tandoori-pizza',
      title: 'Big Bite Tandoori Pizza',
      category: 'Food & Hospitality Web',
      shortDescription:
        'A bold, appetite-driven restaurant showcase crafted for local diners to browse menu offerings and connect quickly.',
      overview:
        'Big Bite Tandoori Pizza is designed to give a local food brand an inviting, modern online storefront. Strong culinary photography, crisp menu organization, and frictionless mobile contact paths help visitors explore dishes and reach out quickly.',
      status: 'Active Build',
      technologies: [],
      features: [
        'Editorial food presentation highlighting signature tandoori flavors',
        'Mobile-first menu layout for quick browsing on phones',
        'Clear ordering and inquiry touchpoints for local customers',
        'Easy future expansion for seasonal deals and specials',
      ],
      developmentDetails:
        'Visual presentation and responsive menu layouts are in progress. Verified deployment links and exact stack details are intentionally left blank until confirmed.',
      thumbnailUrl: '/src/assets/images/project_big_bite_pizza_1798350071356.jpg',
      visualKey: 'big-bite-pizza',
      gallery: ['/src/assets/images/project_big_bite_pizza_1798350071356.jpg'],
      liveUrl: '',
      order: 3,
    },
    {
      id: 'maroot-aims-academy',
      slug: 'maroot-aims-academy',
      title: 'Maroot AIMS Academy',
      category: 'Education Website',
      shortDescription:
        'A structured digital presence for an educational academy focused on clear program discovery and student communication.',
      overview:
        'Maroot AIMS Academy is designed to present academic offerings, announcements, and admissions pathways with credibility and clarity. The layout prioritizes approachable typography and straightforward navigation for students and parents.',
      status: 'In Development',
      technologies: [],
      features: [
        'Structured academic programs and course overview sections',
        'Clear admissions and inquiry information flow',
        'Mobile-responsive layout accessible across entry-level smartphones',
        'Designed for straightforward content updates via admin controls',
      ],
      developmentDetails:
        'Page architecture and visual styling are under active development. No unverified URLs or completed-launch claims are listed here.',
      thumbnailUrl: '/src/assets/images/project_maroot_aims_academy_1798350067897.jpg',
      visualKey: 'maroot-aims',
      gallery: ['/src/assets/images/project_maroot_aims_academy_1798350067897.jpg'],
      liveUrl: '',
      order: 4,
    },
    {
      id: 'ms-lassani-vocational-training-institute',
      slug: 'ms-lassani-vocational-training-institute',
      title: 'MS Lassani Vocational Training Institute',
      category: 'Institutional Web Platform',
      shortDescription:
        'An institutional web portal shaped for practical skill programs, training information, and prospective trainee inquiries.',
      overview:
        'MS Lassani Vocational Training Institute provides a clear, organized digital home for vocational training programs. Built for readability and trust, the structure helps prospective learners understand available trades and connect directly with the institute.',
      status: 'In Development',
      technologies: [],
      features: [
        'Clear breakdown of vocational tracks and practical training details',
        'Direct inquiry pathways tailored for prospective trainees',
        'Structured institutional layout with accessible typography',
        'Prepared for future schedule and cohort updates',
      ],
      developmentDetails:
        'Structure and content flows are in progress. Verified technology tags and live deployment links will be added when published.',
      thumbnailUrl: '',
      visualKey: 'ms-lassani',
      gallery: [],
      liveUrl: '',
      order: 5,
    },
    {
      id: 'swiftdrop-local-delivery',
      slug: 'swiftdrop-local-delivery',
      title: 'SwiftDrop Local Delivery',
      category: 'Logistics & Delivery Concept',
      shortDescription:
        'A streamlined local delivery concept focused on quick parcel requests, clear drop-off details, and smooth dispatch flow.',
      overview:
        'SwiftDrop Local Delivery explores a clean, modern digital experience for neighborhood parcel and errand coordination. It focuses on lowering friction between sender requests, rider clarity, and delivery status communication.',
      status: 'Prototype',
      technologies: [],
      features: [
        'Simplified pickup and drop-off request flow',
        'High-contrast mobile interface suitable for on-the-go use',
        'Status overview layout designed for clear tracking',
        'Modular foundation ready for future backend dispatch integration',
      ],
      developmentDetails:
        'Currently structured as a product prototype and interface exploration. Live routing, deployment links, and verified stack notes can be added from Admin as milestones ship.',
      thumbnailUrl: '/src/assets/images/project_swiftdrop_delivery_1798350072250.jpg',
      visualKey: 'swiftdrop',
      gallery: ['/src/assets/images/project_swiftdrop_delivery_1798350072250.jpg'],
      liveUrl: '',
      order: 6,
    },
    {
      id: 'my-ai-assistant',
      slug: 'my-ai-assistant',
      title: 'MY AI Assistant',
      category: 'AI-Assisted Application',
      shortDescription:
        'A personal AI-assisted workspace concept centered on clean conversations, quick task drafting, and focused productivity.',
      overview:
        'MY AI Assistant is an exploration in designing a calm, uncluttered assistant interface that prioritizes readability, structured answers, and practical daily workflows without visual noise.',
      status: 'Prototype',
      technologies: [],
      features: [
        'Focused conversational workspace with crisp typography',
        'Structured prompt and task organization concepts',
        'Responsive design balanced for desktop and handheld use',
        'Adaptable architecture for future server-side integrations',
      ],
      developmentDetails:
        'In active prototyping to refine interaction rhythm and user ergonomics. Only verified integrations and URLs will be added once live.',
      thumbnailUrl: '',
      visualKey: 'my-ai-assistant',
      gallery: [],
      liveUrl: '',
      order: 7,
    },
    {
      id: 'open-world-game-development',
      slug: 'open-world-game-development',
      title: 'Open World Game Development',
      category: 'Interactive 3D & Game Exploration',
      shortDescription:
        'An ongoing creative exploration into atmospheric open-world environments, terrain mood, and interactive traversal.',
      overview:
        'Open World Game Development represents creative experimentation with expansive twilight landscapes, environmental storytelling, lighting depth, and world-building systems developed iteratively over time.',
      status: 'Planning',
      technologies: [],
      features: [
        'Atmospheric twilight valley and terrain composition studies',
        'Environmental lighting and depth mood exploration',
        'Iterative world-building and traversal design notes',
        'Gallery-ready showcase for capturing visual milestones',
      ],
      developmentDetails:
        'An exploratory, long-term creative project in the planning and early concept stage. Updates, screenshots, and verified engine details can be managed via the Admin Dashboard.',
      thumbnailUrl: '/src/assets/images/project_open_world_game_1798350071497.jpg',
      visualKey: 'open-world-game',
      gallery: ['/src/assets/images/project_open_world_game_1798350071497.jpg'],
      liveUrl: '',
      order: 8,
    },
  ],
};
