export const ACHIEVEMENT_CATEGORIES = ['All', 'Hackathon', 'Institutional'];

export const ACHIEVEMENTS = [
  {
    id: 'raksham-iit-delhi',
    event: 'RUNTIME: IIT DELHI RAKSHAM AI CYBERSECURITY HACKATHON',
    date: 'IIT Delhi · Amazon',
    category: 'Hackathon',
    placement: 'TOP 30 / 1,500+ TEAMS',
    imageUrl: '/images/gallery/iit-39.jpg',
    imageAlt: 'Team Runtime at Indian Institute of Technology Delhi',
    members: ['Sehjal Saxena', 'Sambhav Jain', 'Deepak Rawat'],
    description:
      'Top 30 Teams out of 1,500+ participating teams at the RAKSHAM AI Cybersecurity Hackathon Grand Finale hosted at IIT Delhi in collaboration with Amazon.',
    sections: [
      {
        title: 'The Challenge',
        paragraphs: [
          'In our first semester of engineering, Team Runtime took on a national-level cybersecurity challenge at the RAKSHAM AI Cybersecurity Hackathon, hosted at IIT Delhi in collaboration with Amazon.',
          'The challenge focused on building practical AI-powered solutions to emerging cybersecurity threats, including AI-enabled scams, financial fraud, voice cloning, and digital deception. After competing through the online selection round, our team secured a place among the Top 30 teams out of more than 1,500 participating teams, earning the opportunity to take our idea to the grand finale at IIT Delhi.',
        ],
      },
      {
        title: 'The Project: ScriptBreak',
        paragraphs: [
          'We developed ScriptBreak, an on-device AI-powered safety layer designed to identify contextual signs of social engineering during digital payment interactions.',
          'Unlike conventional fraud detection approaches that primarily focus on suspicious transactions or unauthorized access, ScriptBreak explored a different question: What if we could recognize the signs of manipulation before a user authorizes a payment?',
          'Our prototype aimed to identify potentially risky behavioural and contextual signals and introduce proportionate safety interventions before a user entered their UPI PIN.',
          'To demonstrate the concept, we built DemoPay, a synthetic UPI sandbox that allowed us to showcase payment flows, behavioural signals, and risk-based interventions without using real banking credentials or monetary transactions.',
        ],
      },
      {
        title: 'The Experience',
        paragraphs: [
          'Reaching the grand finale brought us into an environment where ideas had to stand up to technical scrutiny, practical constraints, and real-time evaluation.',
          'We worked on developing the prototype, refining the product experience, and preparing to explain not just what our solution did, but why it worked and how it could be applied responsibly.',
          'The experience challenged us to think beyond writing code. It pushed us to consider model behaviour, privacy, usability, evaluation, and how to communicate complex technical decisions clearly.',
          'Although we did not advance to the final winning teams, being selected among the Top 30 was a milestone for us. It gave us an opportunity to build around a real-world problem, test our thinking in a competitive environment, and learn from the questions and feedback we received.',
        ],
      },
      {
        title: 'Team Runtime',
        paragraphs: [
          'Three students who met during their first semester, came together through a shared interest in building, and took their work to a national-level cybersecurity hackathon at IIT Delhi.',
        ],
      },
    ],
    recognitionNote:
      'Selected among the Top 30 teams out of more than 1,500 participating teams nationwide at the RAKSHAM AI Cybersecurity Hackathon, hosted at IIT Delhi in collaboration with Amazon. Competed in the on-campus Grand Finale during our first semester of engineering, presenting ScriptBreak and the DemoPay UPI sandbox under live technical evaluation.',
    statuses: [
      'Grand Finale · IIT Delhi',
      'Hosted with Amazon',
      'First-Semester Milestone',
    ],
    repoUrl: 'https://github.com/sehjalsaxena/script-break',
    repoLabel: 'View ScriptBreak on GitHub',
    caseStudyUrl: '/work/scriptbreak',
  },
  {
    id: 'dice-university-project',
    event: 'RUNTIME: DICE WEBSITE REDESIGN & MOBILE APP DEVELOPMENT',
    date: 'Chitkara University',
    category: 'Institutional',
    placement: 'Institutional Project',
    imageUrl: '/images/achievements/dice-platform-banner.jpg',
    imageAlt: 'DICE Platform — Mobile App and Website',
    imagePosition: 'center center',
    members: ['Sehjal Saxena', 'Sambhav Jain', 'Deepak Rawat'],
    description:
      'Institutional digital platform initiative for the Department of Interdisciplinary Courses in Engineering (DICE), Chitkara University.',
    sections: [
      {
        title: 'The Opportunity',
        paragraphs: [
          'What began as three students coming together through a shared interest in building gradually turned into an opportunity to work on projects within our own university.',
          'Team Runtime was given the opportunity to redesign the website for the Department of Interdisciplinary Courses in Engineering (DICE), Chitkara University, and develop a dedicated mobile application for the department.',
          'The opportunity allowed us to move beyond hackathon prototypes and work on digital experiences intended for a real institutional audience.',
        ],
      },
      {
        title: 'The Project',
        paragraphs: [
          'The website redesign focuses on creating a more structured, modern, and accessible digital experience for DICE, presenting its identity and information through a dedicated web platform.',
          'Alongside the website, we are developing dedicated Android and iOS mobile applications to extend the DICE experience onto mobile devices.',
          'Together, these projects represent our work in web development, mobile engineering, interface design, and building digital platforms around real-world requirements.',
        ],
      },
      {
        title: 'From Opportunity to Implementation',
        paragraphs: [
          'Working on these projects gives us the opportunity to approach development beyond the constraints of a hackathon.',
          'We can think about maintainability, usability, responsive design, implementation decisions, and how a digital product evolves beyond its initial version.',
          'The website has been developed, while the mobile application is currently in development.',
        ],
      },
      {
        title: 'Team Runtime',
        paragraphs: [
          'A collaborative effort bringing together design, development, and engineering to build digital experiences for our university community.',
        ],
      },
      {
        title: 'What It Represents',
        paragraphs: [
          'An opportunity to take our skills beyond prototypes and contribute to real digital platforms within our university.',
        ],
      },
    ],
    recognitionNote:
      'Entrusted by the Department of Interdisciplinary Courses in Engineering (DICE), Chitkara University to rebuild the department’s official web platform and engineer a dedicated Android & iOS companion app & admin portal — taking Team Runtime beyond hackathon prototypes to ship production digital infrastructure for students and faculty.',
    statuses: ['DICE Website: Developed', 'DICE Mobile App: In Development'],
    caseStudies: [
      { label: 'DICE Website Case Study', url: '/work/dice-website' },
      { label: 'DICE App Case Study', url: '/work/dice-mobile-app' },
    ],
  },
];
