// Context-aware Demo Mode AI Engine used automatically when GEMINI_API_KEY is not configured.
// Produces realistic, deterministic-yet-tailored responses for live hackathon demonstrations.

export function buildDemoCareerRecommendations(profile) {
  const interests = profile?.interests || ['AI & Machine Learning'];
  const goal = profile?.careerGoals || 'Break into an impactful tech career';
  const skills = (profile?.skills || []).map((s) => s.name).join(', ') || 'foundational problem solving';

  const primaryInterest = interests[0] || 'AI & Machine Learning';

  const summary = `Based on your background (${profile?.educationLevel || 'Student'}), ${profile?.weeklyHours || 10} hrs/week availability, and interest in ${interests.join(', ')}, you have strong momentum starting from ${skills}. Focusing on ${primaryInterest} gives you high industry demand and clear portfolio milestones toward: "${goal}".`;

  const careerRationales = {
    'ai-ml-engineer': {
      fitScore: interests.includes('AI & Machine Learning') ? 96 : 82,
      rationale: 'High alignment with your AI interest and logical problem-solving profile. Strong entry path via Python, PyTorch, and deployed LLM/ML demos.',
      firstStep: 'Master Python data structures + NumPy, then train and deploy a small scikit-learn classifier.',
    },
    'genai-engineer': {
      fitScore: interests.includes('AI & Machine Learning') || interests.includes('Software Development') ? 94 : 78,
      rationale: 'Combines modern software engineering with practical LLM orchestration, RAG pipelines, and prompt evaluation—ideal for building impressive hackathon-grade portfolios fast.',
      firstStep: 'Build a retrieval-augmented Q&A app using embeddings and structured JSON tool outputs.',
    },
    'data-scientist': {
      fitScore: interests.includes('Data Science') || interests.includes('AI & Machine Learning') ? 91 : 76,
      rationale: 'Great blend of statistical reasoning, storytelling with visualizations, and predictive modeling across business and tech domains.',
      firstStep: 'Run exploratory data analysis on a real-world dataset using Pandas and build interactive charts.',
    },
    'fullstack-developer': {
      fitScore: interests.includes('Software Development') ? 95 : 80,
      rationale: 'Gives you end-to-end product creation superpowers—from responsive React interfaces to scalable APIs and databases.',
      firstStep: 'Ship a TypeScript + React full-stack CRUD app with persistent state and clean REST endpoints.',
    },
    'product-designer': {
      fitScore: interests.includes('UI/UX & Product Design') ? 94 : 72,
      rationale: 'Ideal if you love shaping intuitive user journeys, design systems, and bridging user empathy with AI-powered products.',
      firstStep: 'Redesign an everyday student workflow in Figma with clear user flows and component tokens.',
    },
    'cybersecurity-analyst': {
      fitScore: interests.includes('Cybersecurity') ? 95 : 74,
      rationale: 'Growing demand for defensive security analysts who understand networks, threat modeling, and cloud hardening.',
      firstStep: 'Complete TryHackMe pre-security labs and practice packet analysis with Wireshark.',
    },
    'robotics-engineer': {
      fitScore: interests.includes('Robotics & Embedded') ? 95 : 71,
      rationale: 'Bridges computer vision, control systems, and embedded C++/Python for autonomous hardware and simulation.',
      firstStep: 'Simulate a mobile robot navigation loop in Python or ROS 2.',
    },
    'ai-product-manager': {
      fitScore: interests.includes('Product & Business') ? 93 : 79,
      rationale: 'Leverages strategic thinking, user research, and AI literacy to guide engineering teams from problem to shipped value.',
      firstStep: 'Write a 1-page AI product spec with success metrics, edge cases, and user onboarding flows.',
    },
  };

  return {
    mode: 'demo',
    summary,
    recommendations: careerRationales,
  };
}

export function buildDemoSkillGapAnalysis({ career, gaps, profile }) {
  const careerTitle = career?.title || 'AI / Machine Learning Engineer';
  const weeklyHours = profile?.weeklyHours || 10;

  const priorityExplanations = (gaps || []).slice(0, 6).map((gap, index) => {
    const gapSize = Math.max(0, gap.required - gap.current);
    const priorityLabel = index < 2 ? 'Learn First (Critical)' : index < 4 ? 'High Priority' : 'Accelerate Next';

    return {
      skill: gap.skill,
      priority: priorityLabel,
      whyImportant: getSkillImportanceText(gap.skill, careerTitle),
      fastestPath: `Dedicate ~${Math.max(2, Math.round(weeklyHours * 0.35))} hrs/week to hands-on drills + 1 mini deliverable to close this ${gapSize}-point gap in ${Math.max(2, Math.ceil(gapSize / 15))} weeks.`,
    };
  });

  return {
    mode: 'demo',
    headline: `Targeted Gap Strategy for ${careerTitle}`,
    overview: `You already bring valuable momentum, and closing your top ${Math.min(3, priorityExplanations.length)} critical gaps will unlock ${careerTitle} internship and junior project readiness. At ${weeklyHours} hrs/week, focusing sequentially prevents overwhelm.`,
    explanations: priorityExplanations,
  };
}

function getSkillImportanceText(skill, careerTitle) {
  const map = {
    Python: `Python is the core lingua franca of ${careerTitle}—nearly every ML library, data pipeline, and automation script relies on fluent Pythonic patterns.`,
    'Machine Learning': `Supervised and unsupervised ML fundamentals let you choose the right model, avoid overfitting, and evaluate real-world trade-offs beyond calling black-box APIs.`,
    'Deep Learning & PyTorch': `PyTorch powers modern neural networks, computer vision, and fine-tuning workflows—essential for moving from basic analytics to cutting-edge AI engineering.`,
    'Data Structures & Algorithms': `Clean problem-solving with trees, hash maps, and complexity analysis directly determines technical interview performance and scalable code quality.`,
    'Prompt Engineering & LLMs': `Modern AI products combine foundation models with structured outputs, RAG retrieval, and evaluation harnesses to stay reliable in production.`,
    'Mathematics & Linear Algebra': `Vectors, matrices, gradients, and probability give you the intuition to debug training instability, embeddings, and loss functions.`,
    'Git & MLOps Basics': `Version control, reproducible environments, and API deployment turn notebook experiments into real software employers can test.`,
    'SQL & Data Modeling': `Real-world datasets live in relational and analytical stores; strong SQL lets you clean, join, and validate training data independently.`,
    'TypeScript & React': `TypeScript and React enable you to ship fast, type-safe, interactive web interfaces that bring AI and backend services to users.`,
    'APIs & Backend Architecture': `Understanding REST design, auth, rate limits, and async workers ensures your applications are secure, resilient, and production-ready.`,
    'System Design': `System design connects caching, databases, queues, and observability so your apps scale cleanly under real user traffic.`,
    'Statistics & Experimentation': `Hypothesis testing, confidence intervals, and A/B testing ensure your insights reflect real signal rather than noise.`,
    'Data Visualization': `Executive-ready charts and clear narrative dashboards turn raw metrics into decisions stakeholders actually act on.`,
    'UI Systems & Figma': `Component tokens, auto-layout, and accessible contrast ratios create cohesive, developer-ready product interfaces.`,
    'User Research & Prototyping': `Validating assumptions with clickable prototypes saves weeks of wasted engineering effort.`,
    'Network Security': `Packet flow, firewalls, DNS, and TLS fundamentals form the foundation of detecting and stopping intrusions.`,
    'Linux & Scripting': `Almost all cloud servers and security toolchains run on Linux; shell + Python scripting automates triage and auditing.`,
    'Threat Modeling & SIEM': `Log correlation and structured threat modeling help analysts spot attacker patterns early and respond decisively.`,
    'ROS 2 & Simulation': `Simulation-first robotics lets you test perception and navigation safely before touching physical hardware.`,
    'Control Systems & C++': `Real-time PID loops and low-latency C++ keep autonomous actuators responsive and stable.`,
    'Product Strategy & Metrics': `Defining North Star metrics, user funnels, and scope trade-offs separates impactful products from feature bloat.`,
  };

  return (
    map[skill] ||
    `${skill} is a core pillar for ${careerTitle}, directly enabling you to build end-to-end deliverables and stand out in technical evaluations.`
  );
}

export function buildDemoRoadmap({ career, gaps, profile }) {
  const careerTitle = career?.title || 'AI / Machine Learning Engineer';
  const weeklyHours = Number(profile?.weeklyHours) || 10;
  const topGaps = (gaps || []).map((g) => g.skill);

  const skill1 = topGaps[0] || career?.requiredSkills?.[0]?.name || 'Python';
  const skill2 = topGaps[1] || career?.requiredSkills?.[1]?.name || 'Mathematics & Linear Algebra';
  const skill3 = topGaps[2] || career?.requiredSkills?.[2]?.name || 'Machine Learning';
  const skill4 = topGaps[3] || career?.requiredSkills?.[3]?.name || 'Deep Learning & PyTorch';
  const skill5 = topGaps[4] || career?.requiredSkills?.[4]?.name || 'Prompt Engineering & LLMs';
  const skill6 = topGaps[5] || career?.requiredSkills?.[5]?.name || 'Git & MLOps Basics';

  const weeks = [
    {
      week: 1,
      month: 1,
      phase: 'Month 1: Core Foundations',
      title: `${skill1} Essentials & Development Workflow`,
      focusSkill: skill1,
      estimatedHours: weeklyHours,
      topics: [
        `Core syntax, idioms, and environment setup for ${skill1}`,
        'Clean modular code structure and debugging workflows',
        'Git branching, commits, and reproducible project setup',
      ],
      resources: [
        { title: `${skill1} Official Interactive Guide`, type: 'Docs', url: 'https://docs.python.org/3/tutorial/' },
        { title: 'CS50 / MIT Missing Semester Workflow', type: 'Course', url: 'https://missing.csail.mit.edu/' },
      ],
      exercises: [
        `Complete 8 focused coding drills targeting ${skill1} data manipulation`,
        'Set up a clean GitHub repository with README and environment file',
      ],
      miniProject: `Build a CLI ${careerTitle.split(' ')[0]} Toolkit Script with clean logging and unit tests`,
      status: 'pending',
    },
    {
      week: 2,
      month: 1,
      phase: 'Month 1: Core Foundations',
      title: `Applied ${skill1} & Data Handling`,
      focusSkill: skill1,
      estimatedHours: weeklyHours,
      topics: [
        'Working with structured JSON, CSV, and API payloads',
        'Error handling, edge-case validation, and performance basics',
        'Writing testable utility modules',
      ],
      resources: [
        { title: 'Real-World Data Handling Patterns', type: 'Guide', url: 'https://realpython.com/' },
        { title: 'Interactive Problem Solving Track', type: 'Practice', url: 'https://exercism.org/' },
      ],
      exercises: [
        'Parse and clean a noisy public dataset (1,000+ rows)',
        'Write 5 automated assertions validating output schema',
      ],
      miniProject: 'Automated Dataset Quality Auditor & Summary Report Generator',
      status: 'pending',
    },
    {
      week: 3,
      month: 1,
      phase: 'Month 1: Core Foundations',
      title: `${skill2} Intuition for ${careerTitle}`,
      focusSkill: skill2,
      estimatedHours: weeklyHours,
      topics: [
        `Core mental models behind ${skill2}`,
        'Translating formulas and theory into runnable code',
        'Visualizing behavior and diagnosing failure modes',
      ],
      resources: [
        { title: '3Blue1Brown Visual Intuition Series', type: 'Video', url: 'https://www.3blue1brown.com/' },
        { title: 'Khan Academy Applied Foundations', type: 'Course', url: 'https://www.khanacademy.org/' },
      ],
      exercises: [
        `Implement 3 core ${skill2} operations from scratch without high-level helpers`,
        'Plot how parameter changes affect output stability',
      ],
      miniProject: `Interactive ${skill2} Visualizer Notebook`,
      status: 'pending',
    },
    {
      week: 4,
      month: 1,
      phase: 'Month 1: Core Foundations',
      title: 'Month 1 Integration & Assessment Checkpoint',
      focusSkill: skill2,
      estimatedHours: weeklyHours,
      topics: [
        `Combining ${skill1} and ${skill2} in one coherent pipeline`,
        'Code review checklist and documentation standards',
        'Portfolio storytelling for technical reviewers',
      ],
      resources: [
        { title: 'Google Engineering Practices Guide', type: 'Docs', url: 'https://google.github.io/eng-practices/' },
      ],
      exercises: [
        'Refactor Week 1–3 code into a clean, reusable package',
        'Retake SkillPilot Skill Assessment to benchmark Month 1 growth',
      ],
      miniProject: 'Month 1 Capstone: End-to-End Foundations Pipeline with Visual Report',
      status: 'pending',
    },
    {
      week: 5,
      month: 2,
      phase: 'Month 2: Core Engineering & Applied Modeling',
      title: `Breaking Into ${skill3}`,
      focusSkill: skill3,
      estimatedHours: weeklyHours,
      topics: [
        `Core workflows and patterns in ${skill3}`,
        'Baselines, validation splits, and avoiding common pitfalls',
        'Measuring accuracy, latency, and reliability',
      ],
      resources: [
        { title: 'Scikit-Learn / Core Applied Guide', type: 'Docs', url: 'https://scikit-learn.org/stable/user_guide.html' },
        { title: 'Kaggle Learn Hands-On Micro-Courses', type: 'Lab', url: 'https://www.kaggle.com/learn' },
      ],
      exercises: [
        'Train a baseline solution first before tuning parameters',
        'Compare 3 different approaches in a structured experiment table',
      ],
      miniProject: `Baseline ${skill3} Predictor / Analyzer with Error Breakdown`,
      status: 'pending',
    },
    {
      week: 6,
      month: 2,
      phase: 'Month 2: Core Engineering & Applied Modeling',
      title: `Intermediate ${skill3} & Feature/Architecture Craft`,
      focusSkill: skill3,
      estimatedHours: weeklyHours,
      topics: [
        'Iterative error analysis and systematic improvements',
        'Handling imbalanced, missing, or noisy inputs',
        'Saving and loading artifacts cleanly',
      ],
      resources: [
        { title: 'Made With ML — End-to-End Engineering', type: 'Course', url: 'https://madewithml.com/' },
      ],
      exercises: [
        'Perform error analysis on the top 15 worst predictions/cases',
        'Improve baseline metric by at least 10% through targeted iteration',
      ],
      miniProject: 'Iterative Experiment Tracker & Error Diagnosis Dashboard',
      status: 'pending',
    },
    {
      week: 7,
      month: 2,
      phase: 'Month 2: Core Engineering & Applied Modeling',
      title: `Deep Dive: ${skill4}`,
      focusSkill: skill4,
      estimatedHours: weeklyHours,
      topics: [
        `Core building blocks of ${skill4}`,
        'Training loops, optimization, and debugging internals',
        'Transfer learning and modern pre-trained components',
      ],
      resources: [
        { title: 'PyTorch Official 60-Minute Blitz / Core Docs', type: 'Docs', url: 'https://pytorch.org/tutorials/' },
        { title: 'Fast.ai Practical Deep Learning', type: 'Course', url: 'https://course.fast.ai/' },
      ],
      exercises: [
        'Trace tensor shapes / module interfaces step-by-step',
        'Fine-tune a pre-trained model or architecture on a custom mini-dataset',
      ],
      miniProject: `Custom ${skill4} Classifier or Smart Detector Prototype`,
      status: 'pending',
    },
    {
      week: 8,
      month: 2,
      phase: 'Month 2: Core Engineering & Applied Modeling',
      title: `Applied ${skill5} & Real-World Integration`,
      focusSkill: skill5,
      estimatedHours: weeklyHours,
      topics: [
        `Designing reliable workflows with ${skill5}`,
        'Structured outputs, guardrails, and automated evaluation',
        'Connecting models/services into user-facing interfaces',
      ],
      resources: [
        { title: 'Google Gemini API Developer Docs', type: 'Docs', url: 'https://ai.google.dev/docs' },
        { title: 'Prompting & Evaluation Best Practices', type: 'Guide', url: 'https://ai.google.dev/gemini-api/docs/prompting-strategies' },
      ],
      exercises: [
        'Design a 10-case evaluation suite testing edge cases and formatting',
        'Implement graceful fallback handling when external calls fail',
      ],
      miniProject: 'Context-Aware AI Assistant Endpoint with Evaluation Harness',
      status: 'pending',
    },
    {
      week: 9,
      month: 3,
      phase: 'Month 3: Production Deployment & Career Readiness',
      title: `Production Craft: ${skill6}`,
      focusSkill: skill6,
      estimatedHours: weeklyHours,
      topics: [
        `Packaging projects with ${skill6}`,
        'API wrappers, environment secrets, and health checks',
        'Monitoring latency, logs, and user-facing error states',
      ],
      resources: [
        { title: 'Full Stack Deep Learning / MLOps Guide', type: 'Course', url: 'https://fullstackdeeplearning.com/' },
      ],
      exercises: [
        'Wrap your Week 7/8 model or pipeline behind a clean REST API',
        'Add environment-variable configuration and zero-secret frontend isolation',
      ],
      miniProject: 'Container-Ready API Service with Automated Smoke Tests',
      status: 'pending',
    },
    {
      week: 10,
      month: 3,
      phase: 'Month 3: Production Deployment & Career Readiness',
      title: 'Capstone Architecture & End-to-End Build (Part 1)',
      focusSkill: skill3,
      estimatedHours: weeklyHours,
      topics: [
        `Scoping a portfolio-worthy ${careerTitle} capstone`,
        'Designing clean UX + real AI/data backend integration',
        'Incremental milestone delivery and testing',
      ],
      resources: [
        { title: 'Awesome Portfolio Case Studies Guide', type: 'Guide', url: 'https://github.com/' },
      ],
      exercises: [
        'Write a 1-page architecture & problem-statement README',
        'Implement core backend pipeline and primary user workflow',
      ],
      miniProject: `Capstone Milestone 1: Core Engine for ${careerTitle} Flagship App`,
      status: 'pending',
    },
    {
      week: 11,
      month: 3,
      phase: 'Month 3: Production Deployment & Career Readiness',
      title: 'Capstone Polish, Benchmarks & Live Demo (Part 2)',
      focusSkill: skill5,
      estimatedHours: weeklyHours,
      topics: [
        'Benchmarking accuracy, latency, and usability',
        'Recording a crisp 2-minute architecture walkthrough',
        'Writing metrics-driven resume bullet points',
      ],
      resources: [
        { title: 'Tech Interview Handbook — Resume & Projects', type: 'Guide', url: 'https://www.techinterviewhandbook.org/' },
      ],
      exercises: [
        'Conduct user testing with 2 peers and fix top 3 UX friction points',
        'Publish live demo + architecture diagram in GitHub README',
      ],
      miniProject: `Capstone Launch: Live Deployed ${careerTitle} Portfolio Project`,
      status: 'pending',
    },
    {
      week: 12,
      month: 3,
      phase: 'Month 3: Production Deployment & Career Readiness',
      title: 'Mock Interviews, Portfolio Review & Applications',
      focusSkill: skill1,
      estimatedHours: weeklyHours,
      topics: [
        `Targeted technical & behavioral prep for ${careerTitle}`,
        'Explaining trade-offs from your capstone projects confidently',
        'Building a weekly outreach and application cadence',
      ],
      resources: [
        { title: 'NeetCode / Structured Interview Prep', type: 'Practice', url: 'https://neetcode.io/' },
      ],
      exercises: [
        'Complete 2 timed mock technical explanations of your projects',
        'Apply to 5 targeted internships or entry-level roles with tailored portfolio links',
      ],
      miniProject: 'Career Launch Kit: Portfolio Site, Tailored Resume & Mock Review',
      status: 'pending',
    },
  ];

  return {
    mode: 'demo',
    careerId: career?.id || 'ai-ml-engineer',
    careerTitle,
    totalWeeks: 12,
    weeklyHours,
    generatedAt: new Date().toISOString(),
    summary: `Personalized 12-week roadmap for ${careerTitle} paced at ${weeklyHours} hrs/week, prioritizing ${skill1}, ${skill2}, and ${skill3} first before building production-ready projects.`,
    milestones: weeks,
  };
}

export function buildDemoProjects({ career, level, gaps }) {
  const careerTitle = career?.title || 'AI / Machine Learning Engineer';
  const topSkill = gaps?.[0]?.skill || career?.requiredSkills?.[0]?.name || 'Python';
  const secondSkill = gaps?.[1]?.skill || career?.requiredSkills?.[1]?.name || 'Machine Learning';

  return {
    mode: 'demo',
    projects: [
      {
        id: `ai-custom-1-${Date.now()}`,
        title: `Smart ${careerTitle.split(' ')[0]} Diagnostic Companion`,
        difficulty: level || 'Beginner',
        estimatedDuration: '1-2 Weeks (8-12 hrs)',
        requiredSkills: [topSkill, 'Git & Documentation'],
        expectedOutcome: `A clean, shareable repository demonstrating real-world ${topSkill} fundamentals with automated validation checks.`,
        connectedWeek: 2,
        description: `Build an interactive diagnostic tool tailored to ${careerTitle} workflows that validates inputs, computes benchmark metrics, and exports a readable report.`,
        status: 'not_started',
      },
      {
        id: `ai-custom-2-${Date.now()}`,
        title: `${secondSkill} Interactive Explorer & Benchmark App`,
        difficulty: 'Intermediate',
        estimatedDuration: '2-3 Weeks (16-24 hrs)',
        requiredSkills: [topSkill, secondSkill, 'Data Visualization'],
        expectedOutcome: `A portfolio centerpiece with live comparison charts showing how different ${secondSkill} strategies perform on real datasets.`,
        connectedWeek: 6,
        description: `Create a visual workbench where users can compare baseline vs tuned approaches in ${secondSkill}, complete with error breakdown and clear takeaways.`,
        status: 'not_started',
      },
    ],
  };
}

export function buildDemoMentorReply({ message, context }) {
  const lower = (message || '').toLowerCase();
  const name = context?.profile?.name || 'there';
  const careerTitle = context?.targetCareer?.title || 'AI / Machine Learning Engineer';
  const topGap = context?.topGaps?.[0]?.skill || 'Machine Learning';
  const secondGap = context?.topGaps?.[1]?.skill || 'Deep Learning & PyTorch';
  const completedWeeks = context?.completedMilestones ?? 0;
  const totalWeeks = context?.totalMilestones ?? 12;
  const weeklyHours = context?.profile?.weeklyHours ?? 10;

  if (lower.includes('week') || lower.includes('focus') || lower.includes('next')) {
    return {
      mode: 'demo',
      reply: `Great question, ${name}! Right now you've completed **${completedWeeks} of ${totalWeeks} weeks** toward **${careerTitle}**.\n\n**Your #1 priority right now:**\n1. **Close your top gap in ${topGap}** — spend ~60% of your ${weeklyHours} hrs/week on hands-on exercises rather than passive video watching.\n2. **Pair it with a tiny deliverable** — turn this week's topic into a working mini-project in GitHub so you build proof-of-work.\n3. **Next up:** Once ${topGap} feels comfortable, transition straight into **${secondGap}**.\n\nWould you like me to break your next study session into a 60-minute step-by-step plan?`,
    };
  }

  if (lower.includes('gap') || lower.includes('missing') || lower.includes('skill')) {
    return {
      mode: 'demo',
      reply: `Looking at your **${careerTitle}** readiness profile, your highest-leverage gaps are **${topGap}** and **${secondGap}**.\n\n**Why tackle ${topGap} first?**\n- It unlocks almost every downstream project in your roadmap.\n- Hiring managers and hackathon teammates look for practical fluency here before advanced frameworks.\n\n**Recommended action:** Open **My Roadmap** and focus on your current active milestone, then build the linked Beginner/Intermediate project to lock the skill in.`,
    };
  }

  if (lower.includes('project') || lower.includes('portfolio') || lower.includes('resume')) {
    return {
      mode: 'demo',
      reply: `For **${careerTitle}**, quality beats quantity every time. Aim for **3 strong projects**:\n\n1. **Foundations Project (Beginner):** Shows clean code, data handling, and documentation.\n2. **Core Applied Project (Intermediate):** Tackles **${topGap}** on a real problem with measurable benchmarks.\n3. **Flagship Capstone (Advanced):** Deployed end-to-end with an interactive UI, clear architecture diagram, and real evaluation metrics.\n\nCheck the **Projects** tab—each recommended project links directly to the roadmap week where you'll have the skills to build it!`,
    };
  }

  if (lower.includes('interview') || lower.includes('internship') || lower.includes('job')) {
    return {
      mode: 'demo',
      reply: `To land your first **${careerTitle}** internship or entry role:\n\n- **Proof of work:** Have 2–3 deployed projects with live demos and concise READMEs explaining *why* you made each technical choice.\n- **Speak in trade-offs:** Interviewers love hearing how you evaluated baselines, handled edge cases, and improved results.\n- **Steady cadence:** Keep completing your weekly milestones (${completedWeeks}/${totalWeeks} done so far!)—consistency at ${weeklyHours} hrs/week compounds fast.\n\nAsk me anytime to quiz you on ${topGap} or review a project idea!`,
    };
  }

  return {
    mode: 'demo',
    reply: `Hi ${name}! As your AI Career Mentor for **${careerTitle}**, here is where you stand:\n\n- **Roadmap Progress:** ${completedWeeks}/${totalWeeks} milestones completed (${weeklyHours} hrs/week pace)\n- **Top Priority Skill Gap:** ${topGap}\n- **Recommended Focus:** Practice ${topGap} through small, measurable mini-projects and verify growth in **Skill Assessment**.\n\nYou can ask me:\n- *"What should I focus on this week?"*\n- *"Why is ${topGap} important for ${careerTitle}?"*\n- *"How do I make my portfolio stand out for internships?"*`,
  };
}
