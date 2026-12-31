// Sample content. Replace these values with your profile and work before publishing.
export const profile = {
  firstName: 'Fahmi',
  name: 'Fahmi Syihaab',
  role: 'Software Engineer',
  location: 'Surabaya, Indonesia',
  intro: 'I design websites and applications that simplify daily tasks, crafted for a digital experience that is beautiful, functional, and user-centered.',
  // projectsIntro: 'From finding care to getting paid, here’s how I approached two everyday problems.',
  photo: '/images/foto.jpg',
  email: 'fahmisyhb9@gmail.com',
  github: 'https://github.com/fahmi-blip',
  linkedin: 'https://www.linkedin.com/in/fahmi-syihaab/',
  // availability: 'Available for work',
  resumeUrl: '/Fahmi%20Syihaab-resume.pdf',
  skills: ['Product design', 'User research', 'Prototyping', 'Design systems', 'Figma', 'React'],
}

export const experience = [
  {
    date: 'Nov 2026 – Present',
    title: 'Web Development',
    company: 'Airlangga University Veterinary Teaching Hospital',
    location: 'Surabaya, Indonesia · Hybrid',
    description: 'I lead design for health and finance products. I run usability tests, prototype booking and payment flows, and maintain the component library with our engineers.',
  },
  // {
  //   date: 'Mar 2023 – Dec 2024',
  //   title: 'UI/UX Designer',
  //   company: 'Karsa Digital',
  //   location: 'Bandung, Indonesia · Remote',
  //   description: 'I worked with small product teams to turn customer interviews into mobile and web prototypes, then followed the designs through development and release.',
  // },
  // {
  //   date: 'Jul 2022 – Feb 2023',
  //   title: 'Junior Product Designer',
  //   company: 'Ruang Kreatif',
  //   location: 'Jakarta, Indonesia · On-site',
  //   description: 'I designed responsive storefronts for independent retailers and documented reusable patterns for search, product pages, and checkout.',
  // },
  // {
  //   date: 'Jan 2022 – Jun 2022',
  //   title: 'Design Intern',
  //   company: 'Studio Loka',
  //   location: 'Jakarta, Indonesia · On-site',
  //   description: 'I mapped navigation flows, prepared visual assets, and built interactive prototypes for client presentations.',
  // },
  // {
  //   date: 'Aug 2020 – Dec 2021',
  //   title: 'Freelance Web Designer',
  //   company: 'Independent',
  //   location: 'Indonesia · Remote',
  //   description: 'I helped local shops publish their first online catalogs, photographing products and designing pages for mobile customers.',
  // },
]

export const processSteps = [
  {
    id: 'research',
    title: 'User research',
    description: 'I watch people use the product and ask where they get stuck.',
  },
  {
    id: 'design',
    title: 'Flow design',
    description: 'I map each user step to the business rules, then test the flow with a prototype.',
  },
  {
    id: 'build',
    title: 'Development',
    description: 'I build the screens, connect the APIs, and test the app on real devices.',
  },
  {
    id: 'launch',
    title: 'Launch',
    description: 'I release the app, monitor errors, and use feedback to plan the next update.',
  },
]

// Each example uses one row of the project contact sheet. To supply individual
// photos instead, add images: ['/images/one.jpg', '/images/two.jpg', '/images/three.jpg'].
export const projects = [
  {
    id: 'nura', title: 'Nura Health', subtitle: 'Healthcare booking platform', year: '2026', row: 0,
    role: 'Product design, UX research',
    challenge: 'Patients often had to pick a doctor before they could see a single available appointment. For someone who needed care today, that meant opening profile after profile.',
    solution: 'I put the next available appointment on each search result. Patients can filter by specialty and location, compare times, and confirm a visit without losing their place in the list.',
    alt: ['Clinic homepage', 'Desktop appointment search', 'Mobile doctor booking'],
  },
  {
    id: 'orbit', title: 'Orbit', subtitle: 'Invoicing SaaS & mobile app', year: '2025', row: 1,
    role: 'Product design, design systems',
    challenge: 'Independent workers were switching between a spreadsheet and a banking app to see who still owed them money.',
    solution: 'I brought payments, outstanding invoices, and upcoming expenses into a single dashboard. The mobile view keeps the most common follow-up, sending a reminder, one tap away.',
    alt: ['Cash flow dashboard', 'Desktop invoice overview', 'Mobile account summary'],
  },
  {
    id: 'roam', title: 'Roam', subtitle: 'Travel planner for the outdoors', year: '2024', row: 2,
    role: 'UX research, interface design',
    challenge: 'Trip ideas were scattered across saved posts, maps, and messages. Friends could agree on a destination but struggled to turn their lists into a route.',
    solution: 'I designed a shared shortlist that groups places by location. The same saved items become a day-by-day itinerary, so the group can try a different route without starting over.',
    alt: ['Travel homepage', 'Destination discovery on mobile', 'Italian Alps itinerary'],
  },
  {
    id: 'stride', title: 'Stride', subtitle: 'Running tracker & training plans', year: '2023', row: 3,
    role: 'Interaction design, prototyping',
    challenge: 'Runners wanted to check progress mid-run without reading a crowded screen or stopping to navigate menus.',
    solution: 'I built a high-contrast running view around distance and pace. After a run, the screen switches to a route map and a short summary that makes it easy to compare sessions.',
    alt: ['Running progress on mobile', 'Training website', 'Route map'],
  },
]

export const achievements = [
  {
    date: 'September 2026', title: 'Third place, UX Design', issuer: 'IT Convert 2026',
    certificate: '/images/itconvert.png',
  },
  {
    date: 'Aug 2025', title: 'Third place, UIUX Design', issuer: 'DIGICOM (Digital Business Competition)',
    certificate: '/images/WhatsApp Image 2025-09-29 at 13.30.33_b7628bb0.jpg',
  },
  // Other achievements
  // {
  //   date: 'Nov 2024', title: 'Finalist, Mobile Experience', issuer: 'Asia Digital Showcase',
  //   details: 'Selected for the shared trip planning prototype we built for Roam.',
  // },
  // {
  //   date: 'Jun 2023', title: 'Community Choice Award', issuer: 'Bandung Design Weekend',
  //   details: 'Voted a community favorite for a mobile-first running experience.',
  // },
]

// Source: https://www.linkedin.com/in/fahmi-syihaab/details/certifications/
export const certifications = [
  {
    date: 'Aug 2026',
    title: 'MOOC Pelatihan UI/UX',
    certificate: '/images/image.png',
    issuer: 'Pusat Pendidikan dan Pelatihan Kementerian Investasi dan Hilirisasi/BKPM',
    credentialId: '8170/MOOC/KEMINVESHIL-BKPM/2026',
    url: 'https://www.linkedin.com/in/fahmi-syihaab/overlay/Certifications/1125174085/treasury/?profileId=ACoAAFHT50EBAu53uPQIQOb9xcUd71OcAyruxAM',
    linkLabel: 'View on LinkedIn',
  },
  {
    date: 'Aug 2025',
    title: 'Code Generation and Optimization Using IBM Granite',
    issuer: 'IBM',
    url: 'https://www.credly.com/badges/10c849c1-24df-43a3-8155-47e54e7ead0a/linked_in_profile',
    linkLabel: 'View on Credly',
  },
  {
    date: 'Dec 2024',
    title: 'Belajar Membuat Front-End Web untuk Pemula',
    issuer: 'Dicoding Indonesia',
    credentialId: '1OP849938ZQK',
    expires: 'Dec 2027',
    url: 'https://www.dicoding.com/certificates/1OP849938ZQK',
  },
  {
    date: 'Dec 2024',
    title: 'Belajar Dasar Pemrograman JavaScript',
    issuer: 'Dicoding Indonesia',
    credentialId: '4EXG70G6GPRL',
    expires: 'Dec 2027',
    url: 'https://www.dicoding.com/certificates/4EXG70G6GPRL',
  },
  {
    date: 'Dec 2024',
    title: 'Belajar Dasar AI',
    issuer: 'Dicoding Indonesia',
    credentialId: '2VX349QO4ZYQ',
    expires: 'Dec 2027',
    url: 'https://www.dicoding.com/certificates/2VX349QO4ZYQ',
  },
  {
    date: 'Oct 2024',
    title: 'Belajar Dasar Pemrograman Web',
    issuer: 'Dicoding Indonesia',
    credentialId: 'N9ZOYM2K6PG5',
    expires: 'Oct 2027',
    url: 'https://www.dicoding.com/certificates/N9ZOYM2K6PG5',
  },
]

export const education = [
  {
    date: '2018 – 2022',
    title: 'Bachelor of Visual Communication Design',
    company: 'BINUS University',
    location: 'Jakarta, Indonesia',
  },
]
