import { SITE_DOMAIN, SITE_URL } from '~/data/fallback-data'
import type {
  BadgeCategoryTranslation,
  EducationTranslation,
  ExperienceTranslation,
  LegalDocumentSlug,
  LegalDocumentTranslation,
  LocalizedTranslations,
  ProfileTranslation,
  ProjectTranslation,
  SoftSkillTranslation,
} from '~/types/portfolio'

export const PROFILE_TRANSLATIONS: LocalizedTranslations<ProfileTranslation> = {
  en: {
    role: 'Full Stack Developer',
    headline: 'Full Stack Developer • Web, Mobile & Scalable APIs',
    bio: 'I am a full stack developer experienced in back-end applications: RESTful APIs, scheduled jobs (Cron Services), Webhooks, and messaging systems like Kafka and AWS SQS, as well as front-end apps for mobile, web, and desktop. I work with AWS S3, Firebase Firestore, relational databases such as MySQL and PostgreSQL, plus Firebase Authentication, Storage, and Docker/Docker Compose in personal projects.',
    resumeSummary:
      'Full Stack Developer since 2020 (starting in IT in 2017), building and evolving web, mobile, and back-end applications. Solid hands-on experience with Vue.js, TypeScript, Go, Ruby on Rails, Flutter/Dart, PostgreSQL, MySQL, Kafka and AWS SQS messaging, AWS S3 storage, Firebase, and Docker containerization.',
    location: 'Fortaleza, CE - Brazil',
    country: 'Brazil',
  },
  es: {
    role: 'Desarrollador Full Stack',
    headline: 'Desarrollador Full Stack • Web, Móvil y APIs Escalables',
    bio: 'Soy desarrollador full stack con experiencia en aplicaciones back-end: APIs RESTful, servicios programados (Cron Services), Webhooks y mensajería con Kafka y AWS SQS, además de aplicaciones front-end para móvil, web y escritorio. Tengo experiencia con AWS S3, Firebase Firestore, bases de datos relacionales como MySQL y PostgreSQL, además de Firebase Authentication, Storage y Docker/Docker Compose en proyectos personales.',
    resumeSummary:
      'Desarrollador Full Stack desde 2020 (iniciando en el área técnica en 2017), actuando en el desarrollo y evolución de aplicaciones web, móviles y back-end. Sólida experiencia con Vue.js, TypeScript, Go, Ruby on Rails, Flutter/Dart, PostgreSQL, MySQL, mensajería con Kafka y AWS SQS, almacenamiento en AWS S3, Firebase y contenedores con Docker.',
    location: 'Fortaleza, CE - Brasil',
    country: 'Brasil',
  },
}

export const EXPERIENCES_TRANSLATIONS: Record<string, LocalizedTranslations<ExperienceTranslation>> = {
  'fix-pay': {
    en: {
      role: 'Full Stack Developer',
      period: '2020 - Present',
      contractType: 'Full-time (previously Contractor & Intern)',
      location: 'Fortaleza, Brazil',
      summary:
        'Full stack development of new features, payment integrations, architectural improvements, bug fixes, and maintenance of production systems.',
      highlights: [
        'Development and maintenance of RESTful APIs, Cron Services, Webhooks, and asynchronous pipelines with Kafka and AWS SQS.',
        'Building and evolving responsive web interfaces with Vue.js / TypeScript and hybrid mobile apps with Flutter.',
        'Database modeling and query optimization in PostgreSQL, integrated with AWS services (S3, SQS, RDS).',
      ],
    },
    es: {
      role: 'Desarrollador Full Stack',
      period: '2020 - Actualidad',
      contractType: 'Tiempo completo (antes MEI y Prácticas)',
      location: 'Fortaleza, Brasil',
      summary:
        'Desarrollo full stack de nuevas funcionalidades, integraciones de pago, mejoras arquitectónicas, corrección de errores y soporte a sistemas en producción.',
      highlights: [
        'Desarrollo y mantenimiento de APIs RESTful, Cron Services, Webhooks y flujos asíncronos con Kafka y AWS SQS.',
        'Construcción y evolución de interfaces web responsivas con Vue.js / TypeScript y aplicaciones híbridas con Flutter.',
        'Modelado y optimización de consultas en bases relacionales PostgreSQL e integración con servicios AWS (S3, SQS, RDS).',
      ],
    },
  },
  freelancer: {
    en: {
      role: 'Independent Full Stack Developer',
      period: '2021 - 2022 (Available for new projects)',
      contractType: 'Freelance',
      location: 'Remote',
      summary:
        'On-demand full stack development of interfaces, integrations, and features for digital products.',
      highlights: [
        'UI prototyping in Figma and delivery of responsive, user-centered web interfaces.',
        'Implementation of RESTful back-ends and cloud deployment using Docker.',
      ],
    },
    es: {
      role: 'Desarrollador Full Stack Independiente',
      period: '2021 - 2022 (Disponible para nuevos proyectos)',
      contractType: 'Freelance',
      location: 'Remoto',
      summary:
        'Desarrollo full stack bajo demanda de nuevas pantallas, integraciones y funcionalidades para productos digitales.',
      highlights: [
        'Prototipado de pantallas en Figma y entrega de interfaces responsivas enfocadas en la usabilidad.',
        'Implementación de back-ends RESTful y despliegue en la nube con Docker.',
      ],
    },
  },
  geomk: {
    en: {
      role: 'Web Development Intern',
      period: 'Oct/2019 - Nov/2019 (300h)',
      contractType: 'Internship',
      location: 'Fortaleza, Brazil (UFC)',
      summary: 'Full stack development of an electronic time-tracking system and admin dashboards.',
      highlights: [
        'Built back-end with Python 3 and Django 2 integrated with Vue.js 2 front-end dashboards.',
        'Database modeling and attendance record management.',
      ],
    },
    es: {
      role: 'Pasante de Desarrollo Web',
      period: 'Oct/2019 - Nov/2019 (300h)',
      contractType: 'Prácticas',
      location: 'Fortaleza, Brasil (UFC)',
      summary:
        'Desarrollo full stack de un sistema de registro de asistencia electrónico y paneles administrativos.',
      highlights: [
        'Construcción de back-end con Python 3 y Django 2 integrado a interfaces en Vue.js 2.',
        'Modelado de base de datos y control de registros de asistencia.',
      ],
    },
  },
}

export const EDUCATION_TRANSLATIONS: Record<string, LocalizedTranslations<EducationTranslation>> = {
  'ads-unifametro': {
    en: {
      title: 'SYSTEMS ANALYSIS AND DEVELOPMENT',
      level: 'Associate / Technologist Degree',
      status: 'Completed (2nd semester of 2024)',
    },
    es: {
      title: 'ANÁLISIS Y DESARROLLO DE SISTEMAS',
      level: 'Educación Superior Tecnológica',
      status: 'Finalizado (2.º semestre de 2024)',
    },
  },
  'tecnico-ti': {
    en: {
      title: 'IT TECHNICIAN',
      level: 'Technical High School',
      status: 'Completed',
    },
    es: {
      title: 'TÉCNICO EN INFORMÁTICA',
      level: 'Educación Media Técnica',
      status: 'Finalizado',
    },
  },
}

const COMMON_SECTION_TITLES_EN: Record<string, string> = {
  'Sobre o projeto': 'About the project',
  'Por tela': 'By screen',
  'Baixando e executando localmente': 'Downloading and running locally',
  'Tipografia, cores e ícones...': 'Typography, colors, and icons...',
}

const COMMON_SECTION_TITLES_ES: Record<string, string> = {
  'Sobre o projeto': 'Sobre el proyecto',
  'Por tela': 'Por pantalla',
  'Baixando e executando localmente': 'Descargando y ejecutando localmente',
  'Tipografia, cores e ícones...': 'Tipografía, colores e íconos...',
}

export const PROJECTS_TRANSLATIONS: Record<string, LocalizedTranslations<ProjectTranslation>> = {
  'vida-financeira-app-controle-pessoal': {
    en: {
      title: 'VIDA FINANCEIRA',
      description:
        'Web and mobile (Android via Capacitor) personal finance application for tracking bills, installments, financial goals with milestones, payroll-deducted income, and advanced debt payoff & interest simulations (compound interest, late fees, one-time penalties, and IOF). Built with React 19, TypeScript, and Firebase (Authentication, Firestore, and Hosting), featuring a custom domain (vidafinanceira.rafaelleonan.com.br), real-time sync, a Go worker for due-date notifications, and interactive guided tours.',
      architectureSummary:
        'Single-page React 19 + TypeScript application packaged for Android with Capacitor, backed by Firebase Auth/Firestore real-time listeners and a scheduled Go notification worker.',
      sectionTitles: COMMON_SECTION_TITLES_EN,
    },
    es: {
      title: 'VIDA FINANCEIRA',
      description:
        'Aplicación web y móvil (Android vía Capacitor) para control financiero personal, gestión de cuentas, cuotas, objetivos con mini metas, ingresos con descuentos en nómina y simulaciones avanzadas de liquidación de deudas e intereses (interés compuesto, mora, multa única e IOF). Construida con React 19, TypeScript y Firebase (Authentication, Firestore y Hosting), con dominio propio (vidafinanceira.rafaelleonan.com.br), sincronización en tiempo real, worker en Go para notificaciones de vencimiento y tour guiado interactivo.',
      architectureSummary:
        'Aplicación React 19 + TypeScript empaquetada para Android con Capacitor, integrada con Firebase Auth/Firestore en tiempo real y un worker en Go para alertas de vencimiento.',
      sectionTitles: COMMON_SECTION_TITLES_ES,
    },
  },
  'sistema-para-gestao-de-hospitais-a12ca2': {
    en: {
      title: 'HOSPITAL MANAGEMENT SYSTEM',
      description:
        'Planned and built for a university Integrative Practices course using Vue.js 3 on the front-end consuming a Go + Fiber RESTful API backed by PostgreSQL. Both front-end and back-end were containerized with Docker and deployed on AWS EC2 alongside an AWS RDS PostgreSQL database, with Figma prototypes guiding the UI implementation.',
      architectureSummary:
        'Decoupled Vue 3 SPA + Go Fiber REST API with PostgreSQL, Docker containers on AWS EC2/RDS, and UI designed in Figma.',
      sectionTitles: COMMON_SECTION_TITLES_EN,
    },
    es: {
      title: 'SISTEMA DE GESTIÓN HOSPITALARIA',
      description:
        'Planificado y desarrollado para la asignatura universitaria Prácticas Integrativas con Vue.js 3 en el front-end consumiendo una API RESTful en Go con Fiber y base de datos PostgreSQL. Ambos servicios fueron contenerizados con Docker en AWS EC2 junto a PostgreSQL en AWS RDS, con prototipos de pantallas diseñados en Figma.',
      architectureSummary:
        'SPA en Vue 3 desacoplada + API REST en Go/Fiber con PostgreSQL, contenedores Docker en AWS EC2/RDS y diseño en Figma.',
      sectionTitles: COMMON_SECTION_TITLES_ES,
    },
  },
  'app-simulado-enem-b45d23': {
    en: {
      title: 'ENEM MOCK EXAM APP',
      description:
        'Designed in collaboration with Antônio Guilherme to help students prepare for Brazil’s ENEM exam through official past-exam practice and customizable mock tests. The complete visual identity, color system, typography, and component kit were crafted in Figma.',
      architectureSummary:
        'Mobile UX/UI design system and interactive prototype in Figma for customizable exam preparation flows.',
      sectionTitles: COMMON_SECTION_TITLES_EN,
    },
    es: {
      title: 'APP SIMULACRO ENEM',
      description:
        'Diseñado junto a Antônio Guilherme para ayudar a estudiantes a prepararse para el examen ENEM mediante pruebas anteriores y simulacros personalizados. El diseño completo, paleta de colores, tipografía y componentes fue creado en Figma.',
      architectureSummary:
        'Sistema de diseño UX/UI móvil y prototipo interactivo en Figma para flujos personalizados de estudio.',
      sectionTitles: COMMON_SECTION_TITLES_ES,
    },
  },
  'calculadora-de-juros-simples-e-compostos-ca12da': {
    en: {
      title: 'SIMPLE & COMPOUND INTEREST CALCULATOR',
      description:
        'Desktop application built in Java to compute simple and compound interest. Created during my IT Technician program (2017–2019) to practice object-oriented programming and desktop UI.',
      architectureSummary:
        'Standalone Java desktop application implementing simple and compound financial interest formulas.',
      sectionTitles: COMMON_SECTION_TITLES_EN,
    },
    es: {
      title: 'CALCULADORA DE INTERÉS SIMPLE Y COMPUESTO',
      description:
        'Aplicación de escritorio desarrollada en Java para calcular interés simple y compuesto. Creada durante el curso Técnico en Informática (2017–2019) para practicar programación orientada a objetos e interfaces de escritorio.',
      architectureSummary:
        'Aplicación de escritorio en Java con cálculo de fórmulas financieras de interés simple y compuesto.',
      sectionTitles: COMMON_SECTION_TITLES_ES,
    },
  },
  'app-clone-uber-d2aw12': {
    en: {
      title: 'UBER CLONE MOBILE APP',
      description:
        'Mobile app built during a Flutter Mobile Development course to apply core concepts behind ride-hailing apps, featuring Firebase user registration, authentication, and real-time database synchronization.',
      architectureSummary:
        'Cross-platform Flutter app integrated with Firebase Authentication and Realtime/Cloud database for driver and passenger flows.',
      sectionTitles: COMMON_SECTION_TITLES_EN,
    },
    es: {
      title: 'APP CLON DE UBER',
      description:
        'Aplicación móvil desarrollada durante el curso de Flutter para aplicar conceptos clave de apps de movilidad, utilizando Firebase para registro, autenticación de usuarios y base de datos en tiempo real.',
      architectureSummary:
        'App multiplataforma en Flutter integrada con Firebase Authentication y base de datos en tiempo real para flujos de pasajero y conductor.',
      sectionTitles: COMMON_SECTION_TITLES_ES,
    },
  },
  'app-clone-youtube-af3afg': {
    en: {
      title: 'YOUTUBE CLONE MOBILE APP',
      description:
        'Mobile app built during a Flutter Mobile Development course to practice navigation, media feeds, and core UI patterns inspired by YouTube.',
      architectureSummary:
        'Cross-platform Flutter mobile interface replicating YouTube navigation and video feed layouts.',
      sectionTitles: COMMON_SECTION_TITLES_EN,
    },
    es: {
      title: 'APP CLON DE YOUTUBE',
      description:
        'Aplicación móvil desarrollada durante el curso de Flutter para practicar navegación, feeds multimedia y las principales pantallas inspiradas en YouTube.',
      architectureSummary:
        'Interfaz móvil multiplataforma en Flutter replicando la navegación y el feed de videos de YouTube.',
      sectionTitles: COMMON_SECTION_TITLES_ES,
    },
  },
  'app-clone-olx-9aodpa': {
    en: {
      title: 'OLX CLONE MOBILE APP',
      description:
        'Classifieds mobile app developed during a Flutter Mobile Development course, using Firebase for user registration, authentication, ad listings, and real-time storage.',
      architectureSummary:
        'Cross-platform Flutter classifieds marketplace backed by Firebase Authentication, Database, and Storage.',
      sectionTitles: COMMON_SECTION_TITLES_EN,
    },
    es: {
      title: 'APP CLON DE OLX',
      description:
        'Aplicación móvil de clasificados desarrollada durante el curso de Flutter, utilizando Firebase para registro, autenticación, publicación de anuncios y base de datos en tiempo real.',
      architectureSummary:
        'Marketplace móvil multiplataforma en Flutter con Firebase Authentication, base de datos y almacenamiento.',
      sectionTitles: COMMON_SECTION_TITLES_ES,
    },
  },
  'app-clone-whatsapp-d0as9e': {
    en: {
      title: 'WHATSAPP CLONE MOBILE APP',
      description:
        'Real-time messaging mobile app built in Flutter during a Mobile Development course, integrating Firebase Authentication, Cloud Firestore/Realtime storage, contacts, and live chat screens.',
      architectureSummary:
        'Cross-platform Flutter chat application with real-time messaging powered by Firebase Authentication, Firestore, and Storage.',
      sectionTitles: COMMON_SECTION_TITLES_EN,
    },
    es: {
      title: 'APP CLON DE WHATSAPP',
      description:
        'Aplicación móvil de mensajería en tiempo real desarrollada en Flutter durante el curso de desarrollo móvil, integrando Firebase para autenticación, contactos y conversaciones en vivo.',
      architectureSummary:
        'Aplicación de chat multiplataforma en Flutter con mensajería en tiempo real mediante Firebase Authentication, Firestore y Storage.',
      sectionTitles: COMMON_SECTION_TITLES_ES,
    },
  },
  'tela-de-login-animada-92adf4': {
    en: {
      title: 'ANIMATED LOGIN SCREEN WITH FLUTTER',
      description:
        'Clean animated login interface with email and password fields built to explore smooth implicit and explicit animations in Flutter.',
      architectureSummary:
        'Flutter UI showcase exploring smooth transitions and custom animation controllers on authentication forms.',
      sectionTitles: COMMON_SECTION_TITLES_EN,
    },
    es: {
      title: 'PANTALLA DE LOGIN ANIMADA CON FLUTTER',
      description:
        'Interfaz de inicio de sesión limpia con campos de correo y contraseña creada para explorar animaciones fluidas en Flutter.',
      architectureSummary:
        'Demostración de interfaz en Flutter explorando transiciones suaves y controladores de animación en formularios de acceso.',
      sectionTitles: COMMON_SECTION_TITLES_ES,
    },
  },
}

export const TECHNOLOGIES_TRANSLATIONS: Record<string, LocalizedTranslations<BadgeCategoryTranslation>> = {
  linguagens: {
    en: { title: 'Languages' },
    es: { title: 'Lenguajes' },
  },
  'frameworks-e-bibliotecas': {
    en: { title: 'Frameworks & Libraries' },
    es: { title: 'Frameworks y Bibliotecas' },
  },
  'banco-de-dados-e-cloud': {
    en: { title: 'Databases & Cloud' },
    es: { title: 'Bases de Datos y Cloud' },
  },
  'devops-e-ferramentas-de-desenvolvimento': {
    en: { title: 'DevOps & Developer Tools' },
    es: { title: 'DevOps y Herramientas de Desarrollo' },
  },
  'front-end-e-ux-ui': {
    en: { title: 'Front-end & UX/UI' },
    es: { title: 'Front-end y UX/UI' },
  },
  'arquitetura-e-padroes-de-desenvolvimento': {
    en: { title: 'Architecture & Design Patterns' },
    es: { title: 'Arquitectura y Patrones de Desarrollo' },
  },
  'autenticacao-e-armazenamento': {
    en: { title: 'Authentication & Storage' },
    es: { title: 'Autenticación y Almacenamiento' },
  },
  'metodologias-ageis': {
    en: { title: 'Agile Methodologies' },
    es: { title: 'Metodologías Ágiles' },
  },
  'sistemas-operacionais': {
    en: { title: 'Operating Systems' },
    es: { title: 'Sistemas Operativos' },
  },
}

export const SOFT_SKILLS_TRANSLATIONS: Record<string, LocalizedTranslations<SoftSkillTranslation>> = {
  'trabalho-em-equipe': {
    en: {
      label: 'Teamwork',
      description:
        'Collaborating productively with teammates, respecting perspectives, and contributing to collective success.',
    },
    es: {
      label: 'Trabajo en equipo',
      description:
        'Colaborar de forma productiva con el equipo, respetando opiniones y contribuyendo al éxito común.',
    },
  },
  'pensamento-critico': {
    en: {
      label: 'Critical thinking',
      description:
        'Analyzing problems logically and proposing efficient solutions backed by data and hands-on experience.',
    },
    es: {
      label: 'Pensamiento crítico',
      description:
        'Analizar problemas con lógica y proponer soluciones eficientes basadas en datos y experiencia.',
    },
  },
  organizacao: {
    en: {
      label: 'Organization',
      description:
        'Keeping work well structured across codebases, tasks, documentation, and daily responsibilities.',
    },
    es: {
      label: 'Organización',
      description:
        'Mantener el trabajo estructurado en código, tareas y responsabilidades diarias.',
    },
  },
  'gestao-de-tempo': {
    en: {
      label: 'Time management',
      description:
        'Prioritizing tasks effectively and meeting deadlines without compromising engineering quality.',
    },
    es: {
      label: 'Gestión del tiempo',
      description:
        'Priorizar tareas y cumplir plazos de manera eficiente sin comprometer la calidad.',
    },
  },
  empatia: {
    en: {
      label: 'Empathy',
      description:
        'Understanding the needs and constraints of teammates and users to foster a collaborative environment.',
    },
    es: {
      label: 'Empatía',
      description:
        'Comprender las necesidades y limitaciones de los demás para promover un ambiente colaborativo.',
    },
  },
  'escuta-ativa': {
    en: {
      label: 'Active listening',
      description:
        'Listening attentively and accurately interpreting instructions, feedback, and team needs.',
    },
    es: {
      label: 'Escucha activa',
      description:
        'Escuchar con atención e interpretar correctamente instrucciones, comentarios y necesidades del equipo.',
    },
  },
  resiliencia: {
    en: {
      label: 'Resilience',
      description:
        'Handling setbacks, constructive criticism, and shifting contexts without losing focus or motivation.',
    },
    es: {
      label: 'Resiliencia',
      description:
        'Afrontar fallos, críticas y cambios de contexto sin perder la motivación ni la productividad.',
    },
  },
  adaptabilidade: {
    en: {
      label: 'Adaptability',
      description:
        'Quickly adapting to new technologies, methodologies, or changing project requirements.',
    },
    es: {
      label: 'Adaptabilidad',
      description:
        'Adaptarse rápidamente a nuevas tecnologías, metodologías o cambios de alcance.',
    },
  },
  curiosidade: {
    en: {
      label: 'Curiosity',
      description:
        'Continuous drive to learn new technologies, tools, and better approaches to solve complex problems.',
    },
    es: {
      label: 'Curiosidad',
      description:
        'Interés constante por aprender nuevas tecnologías, herramientas y mejores formas de resolver problemas.',
    },
  },
  autogerenciamento: {
    en: {
      label: 'Self-management',
      description:
        'Taking ownership, meeting goals, and sustaining high productivity with autonomy.',
    },
    es: {
      label: 'Autogestión',
      description:
        'Asumir responsabilidad, cumplir metas y mantener la productividad con autonomía.',
    },
  },
  'mentalidade-de-crescimento': {
    en: {
      label: 'Growth mindset',
      description:
        'Pursuing continuous improvement by learning from challenges, mistakes, and feedback.',
    },
    es: {
      label: 'Mentalidad de crecimiento',
      description:
        'Buscar la evolución constante aprendiendo de los desafíos y errores para mejorar cada día.',
    },
  },
}

export const LEGAL_DOCUMENTS_TRANSLATIONS: Record<
  LegalDocumentSlug,
  LocalizedTranslations<LegalDocumentTranslation>
> = {
  privacy: {
    en: {
      title: 'Privacy Policy',
      subtitle: `Personal data handling and cookies — ${SITE_DOMAIN}`,
      updatedAt: '12/23/2026',
      effectiveDate: '12/23/2026',
      summary: `This Privacy Policy explains how personal data is collected, used, stored, and protected when you visit ${SITE_DOMAIN}, in compliance with Brazil’s General Data Protection Law (LGPD — Law No. 13.709/2018).`,
      sections: [
        {
          id: 'informacoes-gerais',
          heading: '1. General Information',
          paragraphs: [
            `This Privacy Policy applies to browsing and interactions on Rafael Leonan’s official website (${SITE_URL}).`,
            'By browsing the site or submitting information through available forms, you acknowledge the practices described herein and may manage your consent preferences at any time.',
          ],
        },
        {
          id: 'dados-coletados',
          heading: '2. Data Collected',
          paragraphs: [
            'Data is only collected when you voluntarily submit a form on the portfolio or consent to analytics cookies:',
          ],
          items: [
            'Via Soft Skills Feedback: name, role (optional), contact channel (email, phone, or link), feedback text, rating (1 to 5), and technical browser/device metadata (userAgent, OS, device type, language, and IP address).',
            'Via Contact / Proposal Form: name, contact channel, message reason, and technical browser/device metadata for anti-spam protection and context.',
            'Via Preference & Analytics Cookies: theme preference (light/dark), language preference, consent choices, and — only when authorized — aggregated Google Analytics 4 (GA4) metrics.',
          ],
        },
        {
          id: 'finalidade-dos-dados',
          heading: '3. Purpose of Processing',
          paragraphs: ['Collected data is used exclusively for legitimate, specific, and transparent purposes:'],
          items: [
            'Displaying voluntarily submitted professional feedback in the Soft Skills section.',
            'Replying to contact inquiries, job opportunities, and freelance proposals.',
            'Ensuring security, abuse prevention, and continuous performance improvements.',
            'Generating aggregated audience analytics via Google Analytics 4 strictly upon prior consent.',
          ],
        },
        {
          id: 'compartilhamento-e-armazenamento',
          heading: '4. Sharing and Storage',
          paragraphs: [
            'Your data is never sold or shared with third parties for advertising. Processing relies only on essential infrastructure providers:',
          ],
          items: [
            'Firebase / Cloud Firestore (Google Cloud): secure storage of voluntarily submitted contact messages and feedback.',
            'Google Analytics 4 (GA4): aggregated traffic analytics with Consent Mode v2 (denied by default until explicit consent).',
            'Browser local cache (localStorage and sessionStorage): used only for public content performance, splash session state, theme, and language preferences.',
          ],
        },
        {
          id: 'cookies-e-consentimento',
          heading: '5. Cookies and Tracking Technologies',
          paragraphs: [
            'We use essential cookies (theme, language, and privacy preferences) and optional cookies split into two independent categories: Analytics (Google Analytics 4) and Forms/Feedback.',
            'You can accept, decline, or customize these categories at any time using the "Manage Privacy" control in the footer or on this page.',
          ],
        },
        {
          id: 'direitos-lgpd',
          heading: '6. Your Rights (LGPD)',
          paragraphs: ['Under Brazil’s LGPD (Art. 18), you may request at any time:'],
          items: [
            'Confirmation of data processing and access to your personal data.',
            'Correction of incomplete, inaccurate, or outdated information.',
            'Anonymization, blocking, or deletion of personal data submitted through forms.',
            'Revocation of cookie and analytics consent at any time.',
          ],
        },
        {
          id: 'seguranca-e-retencao',
          heading: '7. Security and Retention',
          paragraphs: [
            'We enforce HTTPS encryption, restrictive Cloud Firestore security rules (preventing public reading of contact messages), and application security best practices.',
            'Data is retained only as long as necessary for the stated purposes or until deletion is requested by the data subject.',
          ],
        },
        {
          id: 'alteracoes-e-contato',
          heading: '8. Updates and Controller Contact',
          paragraphs: [
            'This Privacy Policy may be updated periodically to reflect technical or legal changes, always displaying the version number and last update date.',
            'To exercise your rights or ask privacy questions, contact directly via email: faelleonan@gmail.com.',
          ],
        },
      ],
    },
    es: {
      title: 'Política de Privacidad',
      subtitle: `Tratamiento de datos personales y cookies — ${SITE_DOMAIN}`,
      updatedAt: '23/12/2026',
      effectiveDate: '23/12/2026',
      summary: `Esta Política de Privacidad describe cómo se recopilan, utilizan, almacenan y protegen los datos personales al acceder al portafolio ${SITE_DOMAIN}, en cumplimiento con la Ley General de Protección de Datos de Brasil (LGPD — Ley n.º 13.709/2018).`,
      sections: [
        {
          id: 'informacoes-gerais',
          heading: '1. Información General',
          paragraphs: [
            `Esta Política de Privacidad se aplica a la navegación e interacciones realizadas en el sitio oficial de Rafael Leonan (${SITE_URL}).`,
            'Al navegar por el sitio o enviar información mediante los formularios disponibles, declaras conocer estas prácticas y podrás gestionar tus preferencias de consentimiento en cualquier momento.',
          ],
        },
        {
          id: 'dados-coletados',
          heading: '2. Datos Recopilados',
          paragraphs: [
            'La recopilación de datos ocurre únicamente cuando interactúas voluntariamente con los formularios del portafolio o autorizas cookies de análisis:',
          ],
          items: [
            'Comentarios de Habilidades Blandas: nombre, cargo (opcional), medio de contacto, texto del comentario, valoración (1 a 5) y metadatos técnicos del navegador/dispositivo.',
            'Formulario de Contacto / Propuestas: nombre, medio de contacto, motivo del mensaje y metadatos técnicos del navegador/dispositivo para prevención de spam.',
            'Cookies de Preferencia y Análisis: tema (claro/oscuro), idioma elegido, consentimiento y, solo cuando se autoriza, métricas agregadas de Google Analytics 4 (GA4).',
          ],
        },
        {
          id: 'finalidade-dos-dados',
          heading: '3. Finalidad del Tratamiento',
          paragraphs: ['Los datos recopilados se utilizan exclusivamente para fines legítimos y transparentes:'],
          items: [
            'Mostrar comentarios profesionales enviados voluntariamente en la sección de Habilidades Blandas.',
            'Responder consultas, oportunidades laborales y propuestas freelance.',
            'Garantizar seguridad, prevención de abusos y mejora continua del rendimiento.',
            'Generar estadísticas agregadas en Google Analytics 4 únicamente con consentimiento previo.',
          ],
        },
        {
          id: 'compartilhamento-e-armazenamento',
          heading: '4. Compartición y Almacenamiento',
          paragraphs: [
            'Tus datos nunca se comercializan ni se ceden a terceros con fines publicitarios. Solo intervienen proveedores esenciales de infraestructura:',
          ],
          items: [
            'Firebase / Cloud Firestore (Google Cloud): almacenamiento seguro de mensajes de contacto y comentarios enviados voluntariamente.',
            'Google Analytics 4 (GA4): análisis estadístico agregado con Consent Mode v2 (bloqueado por defecto hasta autorización expresa).',
            'Caché local del navegador (localStorage y sessionStorage): usado solo para rendimiento de contenido público, estado de la pantalla inicial, tema e idioma.',
          ],
        },
        {
          id: 'cookies-e-consentimento',
          heading: '5. Cookies y Tecnologías de Seguimiento',
          paragraphs: [
            'Utilizamos cookies esenciales (tema, idioma y preferencias de privacidad) y cookies opcionales en dos categorías independientes: Análisis (GA4) y Formularios/Comentarios.',
            'Puedes aceptar, rechazar o personalizar estas categorías en cualquier momento desde "Gestionar Privacidad" en el pie de página o en esta página.',
          ],
        },
        {
          id: 'direitos-lgpd',
          heading: '6. Tus Derechos (LGPD)',
          paragraphs: ['Conforme a la LGPD (art. 18), puedes solicitar en cualquier momento:'],
          items: [
            'Confirmación del tratamiento y acceso a los datos personales recopilados.',
            'Corrección de datos incompletos, inexactos o desactualizados.',
            'Anonimización, bloqueo o eliminación de datos enviados por formularios.',
            'Revocación del consentimiento de cookies y análisis en cualquier momento.',
          ],
        },
        {
          id: 'seguranca-e-retencao',
          heading: '7. Seguridad y Retención',
          paragraphs: [
            'Aplicamos cifrado HTTPS, reglas restrictivas en Cloud Firestore (que impiden la lectura pública de mensajes de contacto) y buenas prácticas de seguridad.',
            'Los datos se conservan solo durante el tiempo necesario para las finalidades descritas o hasta la solicitud de eliminación por parte del titular.',
          ],
        },
        {
          id: 'alteracoes-e-contato',
          heading: '8. Cambios y Contacto del Responsable',
          paragraphs: [
            'Esta Política de Privacidad puede actualizarse periódicamente, manteniendo visibles el número de versión y la fecha de última actualización.',
            'Para ejercer tus derechos o resolver dudas sobre privacidad, escribe directamente a: faelleonan@gmail.com.',
          ],
        },
      ],
    },
  },
  terms: {
    en: {
      title: 'Terms of Use',
      subtitle: `General terms of access and use — ${SITE_DOMAIN}`,
      updatedAt: '12/23/2026',
      effectiveDate: '12/23/2026',
      summary: `These Terms of Use establish the rules and conditions for browsing, viewing portfolio materials, downloading the resume, and interacting with forms on ${SITE_DOMAIN}.`,
      sections: [
        {
          id: 'aceitacao-dos-termos',
          heading: '1. Acceptance of Terms',
          paragraphs: [
            `By accessing and using ${SITE_URL}, you agree to these Terms of Use and our Privacy Policy. If you disagree with any condition, please discontinue use.`,
          ],
        },
        {
          id: 'finalidade-do-site',
          heading: '2. Portfolio Purpose',
          paragraphs: [
            'This website serves an informational and professional purpose, showcasing Rafael Leonan’s career, projects, technical skills, certifications, dynamic resume, and contact channels.',
            'Technical information, architectures, and project demos are presented for illustrative and educational purposes.',
          ],
        },
        {
          id: 'propriedade-intelectual',
          heading: '3. Intellectual Property',
          paragraphs: [
            'All original content published under this domain — including visual identity, copy, layout, code organization, and generated documents — belongs to Rafael Leonan unless otherwise noted or covered by specific open-source repository licenses.',
          ],
          items: [
            'Viewing, sharing links, and downloading the resume/documents for recruitment or professional evaluation is permitted.',
            'Commercial reproduction, redistribution without credit, or unauthorized appropriation of protected content is prohibited.',
            'Third-party trademarks, logos, and technology names belong to their respective owners.',
          ],
        },
        {
          id: 'uso-adequado-e-formularios',
          heading: '4. Acceptable Use and Forms',
          paragraphs: [
            'When submitting contact messages or Soft Skills feedback, you agree to:',
          ],
          items: [
            'Provide truthful information and not impersonate third parties.',
            'Not send offensive, defamatory, unlawful content, spam, or malicious scripts.',
            'Not attempt unauthorized access, automated overload, or vulnerability exploitation.',
          ],
        },
        {
          id: 'links-externos',
          heading: '5. Third-Party Links',
          paragraphs: [
            'This portfolio includes links to external platforms (such as GitHub, LinkedIn, Docker Hub, Figma, Udemy, and Alura). We do not control the content, availability, or privacy policies of those services.',
          ],
        },
        {
          id: 'isencao-e-disponibilidade',
          heading: '6. Availability and Limitation of Liability',
          paragraphs: [
            'We make reasonable efforts to keep this site updated, secure, and available, including offline fallback caching. Nevertheless, the site is provided "as is" and may undergo maintenance or updates without prior notice.',
            'We are not liable for indirect damages arising from temporary unavailability or third-party linked content.',
          ],
        },
        {
          id: 'alteracoes-e-legislacao',
          heading: '7. Changes, Governing Law, and Contact',
          paragraphs: [
            'These Terms of Use may be updated at any time with clear indication of the active version and update date on this page.',
            'This document is governed by the laws of the Federative Republic of Brazil. For questions, contact faelleonan@gmail.com.',
          ],
        },
      ],
    },
    es: {
      title: 'Términos de Uso',
      subtitle: `Condiciones generales de acceso y uso — ${SITE_DOMAIN}`,
      updatedAt: '23/12/2026',
      effectiveDate: '23/12/2026',
      summary: `Estos Términos de Uso establecen las reglas y condiciones para navegar, consultar el portafolio, descargar el currículum e interactuar con los formularios en ${SITE_DOMAIN}.`,
      sections: [
        {
          id: 'aceitacao-dos-termos',
          heading: '1. Aceptación de los Términos',
          paragraphs: [
            `Al acceder y utilizar ${SITE_URL}, aceptas estos Términos de Uso y nuestra Política de Privacidad. Si no estás de acuerdo con alguna condición, te recomendamos interrumpir la navegación.`,
          ],
        },
        {
          id: 'finalidade-do-site',
          heading: '2. Finalidad del Portafolio',
          paragraphs: [
            'Este sitio tiene carácter informativo y profesional, destinado a presentar la trayectoria, proyectos, habilidades técnicas, certificaciones, currículum dinámico y canales de contacto de Rafael Leonan.',
            'Las arquitecturas y demostraciones de proyectos mostradas tienen fines demostrativos y educativos.',
          ],
        },
        {
          id: 'propriedade-intelectual',
          heading: '3. Propiedad Intelectual',
          paragraphs: [
            'Todo el contenido original publicado en este dominio — identidad visual, textos, diseño, código y documentos generados — pertenece a Rafael Leonan, salvo indicación expresa o licencias open-source específicas en los repositorios públicos.',
          ],
          items: [
            'Se permite visualizar, compartir enlaces y descargar el currículum o documentos para evaluación profesional y reclutamiento.',
            'No se permite la reproducción comercial, redistribución sin crédito o apropiación indebida de contenidos protegidos.',
            'Las marcas, logotipos y nombres de tecnologías de terceros pertenecen a sus respectivos titulares.',
          ],
        },
        {
          id: 'uso-adequado-e-formularios',
          heading: '4. Uso Adecuado y Formularios',
          paragraphs: [
            'Al utilizar los formularios de contacto o comentarios de Habilidades Blandas, el usuario se compromete a:',
          ],
          items: [
            'Proporcionar información veraz y no suplantar a terceros.',
            'No enviar contenido ofensivo, difamatorio, ilícito, spam o scripts maliciosos.',
            'No intentar accesos no autorizados, sobrecarga automatizada ni explotación de vulnerabilidades.',
          ],
        },
        {
          id: 'links-externos',
          heading: '5. Enlaces a Servicios de Terceros',
          paragraphs: [
            'El portafolio incluye enlaces a plataformas externas (como GitHub, LinkedIn, Docker Hub, Figma, Udemy y Alura). No tenemos control sobre el contenido, disponibilidad o políticas de privacidad de dichos servicios.',
          ],
        },
        {
          id: 'isencao-e-disponibilidade',
          heading: '6. Disponibilidad y Limitación de Responsabilidad',
          paragraphs: [
            'Realizamos esfuerzos razonables para mantener el sitio actualizado, seguro y disponible, incluyendo caché y respaldo offline. Aun así, el sitio se ofrece "tal cual" y puede someterse a mantenimientos sin aviso previo.',
            'No nos responsabilizamos por daños indirectos derivados de indisponibilidad temporal o del uso de sitios externos enlazados.',
          ],
        },
        {
          id: 'alteracoes-e-legislacao',
          heading: '7. Cambios, Legislación Aplicable y Contacto',
          paragraphs: [
            'Estos Términos de Uso pueden modificarse en cualquier momento indicando claramente la versión vigente y la fecha de actualización.',
            'Este documento se rige por las leyes de la República Federativa de Brasil. Ante cualquier duda, escribe a faelleonan@gmail.com.',
          ],
        },
      ],
    },
  },
}

export function slugifyCategoryKey(title: string): string {
  return String(title)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
