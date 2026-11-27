const photo = (id) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1000&q=82`;

const packImages = {
  technology: photo("photo-1518770660439-4636190af475"),
  coding: photo("photo-1498050108023-c5249f4df085"),
  finance: photo("photo-1460925895917-afdab827c52f"),
  medical: photo("photo-1576091160399-112ba8d25d1d"),
  startup: photo("photo-1521737711867-e3b97375f902"),
  marketing: photo("photo-1432888622747-4eb9a8efeb07"),
  design: photo("photo-1558655146-d09347e92766"),
  engineering: photo("photo-1581092580497-e0d23cbdf1dc"),
};

const courseImages = [
  [/^genetics \/ nano technology$/i, "photo-1532187863486-abf9dbad1b69"],
  [/^clinical research & trials$/i, "photo-1576091160399-112ba8d25d1d"],
  [/^counselling psychology$/i, "photo-1517841905240-472988babdf9"],
  [/^forensic psychology$/i, "photo-1507679799987-c73779587ccf"],
  [/^neurobiology & brain sciences$/i, "photo-1532938911079-1b06ac7ceec7"],
  [/^biostatistics for life sciences$/i, "photo-1551288049-bebda4e38f71"],
  [/^medical writing & scientific communication$/i, "photo-1455390582262-044cdead277a"],
  [/artificial intelligence|ai for|generative ai/i, "photo-1677442136019-21780ecad995"],
  [/machine learning/i, "photo-1555949963-aa79dcee981c"],
  [/data science|data analytics/i, "photo-1551288049-bebda4e38f71"],
  [/cloud/i, "photo-1451187580459-43490279c0fa"],
  [/cybersecurity|cyber security/i, "photo-1550751827-4bd374c3f58b"],
  [/web development|full stack|api development/i, "photo-1498050108023-c5249f4df085"],
  [/python|java programming|^java$|coders|programming/i, "photo-1515879218367-8466d910aaa4"],
  [/app development|android/i, "photo-1607252650355-f7fd0460ccdb"],
  [/finance|financial|accounting|investment|stock market|trading|excel|risk management/i, "photo-1460925895917-afdab827c52f"],
  [/medical|healthcare|hospital|clinical|neurology|genetics|nanotechnology|nano technology|psychology|forensic|counselling|counseling|trials/i, "photo-1576091160399-112ba8d25d1d"],
  [/marketing|seo|branding|advertising|social media|commerce/i, "photo-1432888622747-4eb9a8efeb07"],
  [/design|vfx|animation|motion graphics/i, "photo-1558655146-d09347e92766"],
  [/engineering|drone|robotics|electric vehicle|space|quantum|iot|blockchain|devops/i, "photo-1581092580497-e0d23cbdf1dc"],
  [/startup|entrepreneur|pitch|founder|lean/i, "photo-1521737711867-e3b97375f902"],
];

const slugify = (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function createCourse([title, duration, rating, level = "Intermediate", bestseller = false], packId) {
  const match = courseImages.find(([pattern]) => pattern.test(title));
  const image = match ? photo(match[1]) : packImages[packId];

  return {
    id: `${packId}-${slugify(title)}`,
    title,
    duration,
    rating,
    level,
    bestseller,
    recordedPrice: 4000,
    livePrice: 6000,
    image,
    description: `Build practical ${title.toLowerCase()} skills with guided lessons, mentor support, and a project you can add to your portfolio.`,
  };
}

function createPack({ id, title, category, subtitle, description, enrolled, rating, image, courses }) {
  return {
    id,
    title,
    category,
    subtitle,
    description,
    enrolled,
    rating,
    image: packImages[image],
    courses: courses.map((course) => createCourse(course, id)),
  };
}

export const careerPacks = [
  createPack({
    id: "tech-career-pack",
    title: "Tech Career Pack",
    category: "Technology",
    subtitle: "Build your next chapter in tech.",
    description: "Combine in-demand technology courses, mentor-led learning, and hands-on projects into a focused path toward your next role.",
    enrolled: "15.2k",
    rating: "4.8",
    image: "technology",
    courses: [
      ["Artificial Intelligence", "1 month", "4.9", "Beginner", true],
      ["Machine Learning (ML)", "1 month", "4.9", "Intermediate", true],
      ["Cloud Computing", "1 month", "4.8", "Intermediate", true],
      ["Cybersecurity", "1 month", "4.8", "Intermediate", true],
      ["Full Stack & Web Development", "1 month", "4.7", "Intermediate", true],
      ["Drone Engineering", "1 month", "4.6", "Intermediate"],
      ["Python & Java Programming", "1 month", "4.5", "Beginner"],
      ["DevOps Engineering", "1 month", "4.7", "Intermediate", true],
      ["Blockchain Technology", "1 month", "4.6", "Advanced"],
      ["Data Science Fundamentals", "1 month", "4.6", "Intermediate", true],
    ],
  }),
  createPack({
    id: "coders-pack",
    title: "Coders Pack",
    category: "Coding",
    subtitle: "Write code that opens doors.",
    description: "Go from core programming concepts to production-ready applications with a practical set of coding courses.",
    enrolled: "12.8k",
    rating: "4.7",
    image: "coding",
    courses: [
      ["Python Programming", "8 weeks", "4.8", "Beginner", true],
      ["Data Analytics", "10 weeks", "4.7", "Intermediate", true],
      ["SQL", "6 weeks", "4.6", "Beginner"],
      ["Full Stack Development", "12 weeks", "4.9", "Intermediate", true],
      ["App Development", "12 weeks", "4.8", "Intermediate", true],
      ["Web Development", "10 weeks", "4.7", "Beginner"],
      ["Data Structures & Algorithms", "12 weeks", "4.9", "Intermediate", true],
      ["Java", "10 weeks", "4.7", "Intermediate"],
      ["Git & Version Control", "4 weeks", "4.5", "Beginner"],
      ["API Development", "8 weeks", "4.6", "Intermediate"],
    ],
  }),
  createPack({
    id: "financial-analyst-pack",
    title: "Financial Analyst Pack",
    category: "Finance",
    subtitle: "Turn financial insight into impact.",
    description: "Develop the analysis, modelling, and market skills used to make confident decisions across modern finance teams.",
    enrolled: "8.9k",
    rating: "4.9",
    image: "finance",
    courses: [
      ["Financial Management", "10 weeks", "4.8", "Intermediate", true],
      ["Stock Market & Trading", "8 weeks", "4.9", "Intermediate", true],
      ["Investment Banking", "12 weeks", "4.9", "Advanced", true],
      ["Financial Modelling", "10 weeks", "4.8", "Intermediate", true],
      ["Accounting & Taxation", "8 weeks", "4.7", "Beginner"],
      ["Advanced Excel", "6 weeks", "4.9", "Intermediate", true],
      ["Communication for Finance Professionals", "4 weeks", "4.6", "Beginner"],
      ["Risk Management", "8 weeks", "4.7", "Advanced"],
      ["Corporate Finance", "10 weeks", "4.8", "Intermediate"],
    ],
  }),
  createPack({
    id: "medical-pack",
    title: "Life Sciences Pack",
    category: "Life Sciences",
    subtitle: "Advance your future in modern life sciences.",
    description: "Build advanced skills across genomics, clinical research, behavioural science, and emerging biotech fields to prepare for impactful roles in the life sciences ecosystem.",
    enrolled: "7.5k",
    rating: "4.8",
    image: "medical",
    courses: [
      ["Genetics / Nano Technology", "12 weeks", "4.9", "Advanced", true],
      ["Clinical Research & Trials", "10 weeks", "4.8", "Advanced", true],
      ["Counselling Psychology", "10 weeks", "4.7", "Intermediate"],
      ["Forensic Psychology", "10 weeks", "4.8", "Intermediate"],
      ["Neurobiology & Brain Sciences", "10 weeks", "4.8", "Advanced"],
      ["Biostatistics for Life Sciences", "8 weeks", "4.7", "Intermediate"],
      ["Medical Writing & Scientific Communication", "8 weeks", "4.6", "Beginner", true],
    ],
  }),
  createPack({
    id: "startup-pack",
    title: "Startup Pack",
    category: "Entrepreneurship",
    subtitle: "Turn a bold idea into a real business.",
    description: "Learn the essentials of building, positioning, funding, and growing a startup, from first idea to first customers.",
    enrolled: "10.3k",
    rating: "4.5",
    image: "startup",
    courses: [
      ["Entrepreneurship", "12 weeks", "4.8", "Intermediate", true],
      ["Digital Marketing", "10 weeks", "4.7", "Beginner", true],
      ["Branding & Advertising", "8 weeks", "4.6", "Beginner", true],
      ["HR Management", "8 weeks", "4.5", "Beginner"],
      ["Finance for Founders", "6 weeks", "4.9", "Intermediate", true],
      ["AI for Startups", "8 weeks", "4.8", "Intermediate", true],
      ["Pitching to Investors", "4 weeks", "4.7", "Advanced"],
      ["Lean Startup Methodology", "6 weeks", "4.6", "Intermediate"],
    ],
  }),
  createPack({
    id: "new-age-technology",
    title: "New Age Technology",
    category: "Future Tech",
    subtitle: "Get hands-on with what comes next.",
    description: "Explore the frontier of technology through connected devices, intelligent systems, and emerging engineering fields.",
    enrolled: "13.7k",
    rating: "4.8",
    image: "engineering",
    courses: [
      ["IoT (Internet of Things)", "10 weeks", "4.7", "Intermediate", true],
      ["Electric Vehicle Engineering", "12 weeks", "4.8", "Intermediate", true],
      ["Cybersecurity", "12 weeks", "4.9", "Intermediate", true],
      ["Space Technology", "10 weeks", "4.7", "Intermediate"],
      ["Generative AI", "8 weeks", "4.9", "Intermediate", true],
      ["Machine Learning", "12 weeks", "4.8", "Intermediate", true],
      ["Quantum Computing", "10 weeks", "4.8", "Advanced"],
      ["Robotics & Automation", "12 weeks", "4.7", "Intermediate", true],
    ],
  }),
  createPack({
    id: "new-age-marketing",
    title: "New Age Marketing",
    category: "Marketing",
    subtitle: "Make modern marketing measurable.",
    description: "Build a versatile marketing toolkit across growth, content, commerce, brand, and analytics.",
    enrolled: "11.2k",
    rating: "4.7",
    image: "marketing",
    courses: [
      ["Social Media Marketing", "8 weeks", "4.8", "Intermediate", true],
      ["Performance Marketing", "10 weeks", "4.9", "Intermediate", true],
      ["D2C Commerce", "8 weeks", "4.6", "Intermediate"],
      ["Branding", "6 weeks", "4.7", "Beginner", true],
      ["AI for Marketers", "6 weeks", "4.8", "Intermediate", true],
      ["Content Creation", "8 weeks", "4.7", "Intermediate", true],
      ["SEO & SEM", "10 weeks", "4.8", "Intermediate", true],
      ["Marketing Analytics", "8 weeks", "4.7", "Advanced"],
    ],
  }),
  createPack({
    id: "design-pack",
    title: "Design Pack",
    category: "Creative & Design",
    subtitle: "Shape experiences people remember.",
    description: "Build visual, motion, and product design skills through creative tools and portfolio-ready projects.",
    enrolled: "9.8k",
    rating: "4.8",
    image: "design",
    courses: [
      ["UI/UX Design", "12 weeks", "4.8", "Intermediate", true],
      ["VFX & Animation", "14 weeks", "4.9", "Intermediate", true],
      ["Graphic Design", "10 weeks", "4.7", "Beginner", true],
      ["AR/VR Design", "12 weeks", "4.8", "Advanced"],
      ["AI Tools for Designers", "6 weeks", "4.9", "Intermediate", true],
      ["Product Design", "10 weeks", "4.7", "Advanced"],
      ["Motion Graphics", "12 weeks", "4.8", "Intermediate", true],
      ["Design Systems", "8 weeks", "4.7", "Advanced"],
    ],
  }),
];

export const customPackCategories = [
  "All fields",
  "Technology",
  "Engineering",
  "Business & Finance",
  "Life Sciences",
  "Creative & Design",
];

const categoryForPack = {
  "tech-career-pack": "Technology",
  "coders-pack": "Technology",
  "financial-analyst-pack": "Business & Finance",
  "medical-pack": "Life Sciences",
  "startup-pack": "Business & Finance",
  "new-age-technology": "Engineering",
  "new-age-marketing": "Creative & Design",
  "design-pack": "Creative & Design",
};

const engineeringTopics = /drone|engineering|robotics|electric vehicle|space technology|quantum|iot \(/i;
const technologyTopics = /cybersecurity|generative ai|machine learning|quantum computing/i;
const customCourseMap = new Map();

careerPacks.forEach((pack) => {
  pack.courses.forEach((course) => {
    const isEngineering = pack.id === "new-age-technology" && engineeringTopics.test(course.title);
    const field = isEngineering
      ? "Engineering"
      : pack.id === "new-age-technology" && technologyTopics.test(course.title)
        ? "Technology"
        : categoryForPack[pack.id];
    const existing = customCourseMap.get(course.title.toLowerCase());
    if (!existing || course.bestseller) {
      customCourseMap.set(course.title.toLowerCase(), { ...course, field });
    }
  });
});

export const flexiblePackCourses = [...customCourseMap.values()];
