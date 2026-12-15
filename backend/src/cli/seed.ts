import { withDatabase } from './database.js';

const day = (value: string) => new Date(`${value}T00:00:00Z`);

// Adds the starting content. Sections that already hold data are left alone, so this is safe to re-run.
await withDatabase(async (prisma) => {
  const seeded: string[] = [];

  if (!(await prisma.profile.count())) {
    await prisma.profile.create({
      data: {
        id: 1,
        fullName: 'Joseph Banda',
        titles: ['Data Scientist', 'Data Analyst', 'Machine Learning Practitioner', 'Software Developer'],
        summary:
          'I am a Data Science graduand at Mzuzu University with experience in data analysis, research, information systems development, machine learning, database management, and data visualization. I develop data-driven solutions and web-based systems that support decision-making and solve practical problems.',
        about:
          'I am a Data Science graduand based in Lilongwe, Malawi. My work covers the full path from raw data to a working tool: collecting and cleaning data, analysing it, building models, and developing the systems people use to act on the results.\n\nI have worked with tobacco market data at the Malawi Tobacco Commission and supported postgraduate research as a research assistant. I am most interested in practical technology that solves real problems.',
        highlights: [
          'Data analysis and visualization',
          'Machine learning model development',
          'Full-stack information system development',
          'Research and field data collection',
          'Database management',
          'Practical technology solutions',
        ],
        email: 'josebanda2705@gmail.com',
        phone: '+265 888 058 416',
        altPhone: '+265 999 231 915',
        whatsapp: '+265 999 231 915',
        location: 'Lilongwe, Malawi',
      },
    });
    seeded.push('profile');
  }

  if (!(await prisma.siteSetting.count())) {
    await prisma.siteSetting.create({
      data: {
        id: 1,
        siteTitle: 'Joseph Banda',
        seoTitle: 'Joseph Banda | Data Scientist and Software Developer',
        seoDescription:
          'Portfolio of Joseph Banda, a data scientist, data analyst and software developer in Lilongwe, Malawi. Projects, research and experience.',
      },
    });
    seeded.push('settings');
  }

  if (!(await prisma.skillCategory.count())) {
    const groups: [name: string, icon: string, skills: string[]][] = [
      [
        'Data Management & Databases',
        'database',
        ['SQL', 'MySQL', 'PostgreSQL', 'SQLite', 'Data Cleaning and Validation', 'KoboToolbox'],
      ],
      [
        'Data Analysis & Programming',
        'code',
        ['Python', 'Pandas', 'NumPy', 'SPSS', 'Stata', 'Exploratory Data Analysis'],
      ],
      [
        'Machine Learning',
        'brain',
        [
          'Scikit-learn',
          'Data Preprocessing',
          'Feature Engineering',
          'Classification',
          'Model Training',
          'Model Evaluation',
          'Time Series Model Development',
        ],
      ],
      [
        'Data Visualization & Reporting',
        'chart',
        ['Power BI', 'Microsoft Excel', 'Data Summaries', 'Report Writing'],
      ],
      [
        'Software Development',
        'layers',
        [
          'React',
          'Next.js',
          'Node.js',
          'NestJS',
          'TypeScript',
          'Django REST Framework',
          'Web Application Development',
          'UI/UX Design',
        ],
      ],
      [
        'Tools & Security',
        'shield',
        ['Git', 'GitHub', 'Jupyter Notebook', 'Network Security', 'Basic Network Configuration'],
      ],
    ];
    for (const [sortOrder, [name, icon, skills]] of groups.entries()) {
      await prisma.skillCategory.create({
        data: { name, icon, sortOrder, skills: { create: skills.map((skill, index) => ({ name: skill, sortOrder: index })) } },
      });
    }
    seeded.push('skills');
  }

  if (!(await prisma.project.count())) {
    await prisma.project.create({
      data: {
        slug: 'tobacco-commission-market-information-system',
        title: 'Tobacco Commission Market Information System (TCMIS)',
        shortDescription:
          'An information system initiated to address challenges in market report generation, data management, and analysis.',
        description:
          'An information system initiated to address challenges in market report generation, data management, and analysis at the Malawi Tobacco Commission.\n\nMarket data and internal records are confidential and are not shown here.',
        role: 'System Developer',
        organization: 'Malawi Tobacco Commission',
        features: [
          'Market data management',
          'Data validation',
          'Reporting and analytics',
          'Database management',
          'Information system development',
        ],
        category: 'INFORMATION_SYSTEMS',
        publishState: 'PUBLISHED',
        featured: true,
        sortOrder: 0,
      },
    });
    await prisma.project.create({
      data: {
        slug: 'livestock-disease-identification-and-prediction-system',
        title: 'Livestock Disease Identification and Prediction System',
        shortDescription:
          'A machine learning-based livestock disease identification and prediction system designed to support farmers and veterinary officers.',
        description:
          'A machine learning-based livestock disease identification and prediction system designed to support farmers and veterinary officers.',
        role: 'Final Year Project',
        organization: 'Mzuzu University',
        period: '2025–2026',
        features: [
          'Livestock disease dataset preparation',
          'Data cleaning',
          'Machine learning model training',
          'Model evaluation',
          'Disease prediction',
          'Web-based system development',
        ],
        category: 'MACHINE_LEARNING',
        publishState: 'PUBLISHED',
        featured: true,
        sortOrder: 1,
      },
    });
    seeded.push('projects');
  }

  if (!(await prisma.experience.count())) {
    await prisma.experience.create({
      data: {
        title: 'ICT Intern',
        organization: 'Malawi Tobacco Commission',
        department: 'Corporate Planning and Development Department',
        startDate: day('2026-08-01'),
        endDate: day('2026-11-30'),
        responsibilities: [
          'Collected tobacco market data and entered export data.',
          'Maintained accuracy and consistency of records.',
          'Analyzed market data and prepared reports.',
          'Participated in KYG programme data collection.',
        ],
      },
    });
    seeded.push('experience');
  }

  if (!(await prisma.research.count())) {
    await prisma.research.createMany({
      data: [
        {
          title:
            "Youth Unemployment as a National Security Threat: A Case Study of Malawi's Counter-Strategy in Mzuzu City",
          role: 'Research Assistant',
          level: "Master's Research",
          sortOrder: 0,
        },
        {
          title: 'Valorization and Potential of Amaranth Grains for Improved Child Nutrition in Malawi',
          role: 'Research Assistant',
          level: 'PhD Research',
          sortOrder: 1,
        },
        {
          title:
            'Local Ecological Knowledge and Conservation Strategies of Uapaca kirkiana Müll. Arg. in Malawi (Southern Africa): Toward Sustainable Ecosystem Management',
          role: 'Research Assistant',
          level: 'PhD Research',
          sortOrder: 2,
        },
      ],
    });
    seeded.push('research');
  }

  if (!(await prisma.education.count())) {
    await prisma.education.createMany({
      data: [
        {
          qualification: 'Bachelor of Science in Data Science',
          institution: 'Mzuzu University',
          location: 'Malawi',
          startYear: 2023,
          endYear: 2027,
          note: 'Pending graduation, 21 January 2027',
          sortOrder: 0,
        },
        {
          qualification: 'Advanced Diploma in Computer Engineering',
          institution: 'University of Malawi',
          startYear: 2019,
          endYear: 2021,
          sortOrder: 1,
        },
      ],
    });
    seeded.push('education');
  }

  if (!(await prisma.certification.count())) {
    await prisma.certification.createMany({
      data: [
        { title: 'Certificate in Data Analytics for Social Impact Programs', issuer: 'Data for Development', sortOrder: 0 },
        { title: 'Cisco Certificate in Network Security', issuer: 'Cisco', sortOrder: 1 },
        { title: 'Cisco Certificate in Cybersecurity in the Age of AI', issuer: 'Cisco', sortOrder: 2 },
        { title: 'Cybersecurity: Sector-Specific Threats and Defenses', issuer: 'EC-Council', sortOrder: 3 },
        { title: 'UNDP Advocates Programme: Advocacy and Community Engagement', issuer: 'UNDP', sortOrder: 4 },
      ],
    });
    seeded.push('certifications');
  }

  console.log(seeded.length ? `Seeded: ${seeded.join(', ')}` : 'Nothing to seed; content already exists.');
});
