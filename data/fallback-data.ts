import type { Education, Experience, Profile } from '~/types/portfolio'

export const SITE_URL = 'https://rafaelleonan.com.br'
export const SITE_DOMAIN = 'rafaelleonan.com.br'

export const FALLBACK_PROFILE: Profile = {
  name: 'Rafael Leonan',
  role: 'Desenvolvedor Full Stack',
  headline: 'Desenvolvedor Full Stack • Web, Mobile & APIs escaláveis',
  bio: 'Sou desenvolvedor full stack com experiência em desenvolvimento de aplicações back-end: APIs RESTful, serviços agendados (Cron Service), Webhooks e serviços de mensageria Kafka e AWS SQS, além de aplicações front-end para mobile, web e desktop. Tenho conhecimento em armazenamento e leitura de dados com AWS S3 e Firebase Firestore, bancos de dados relacionais como MySQL e PostgreSQL, e experiência com Firebase Authentication, Storage e Docker/Docker Compose em projetos pessoais.',
  resumeSummary:
    'Desenvolvedor Full Stack desde 2020 (com início na área técnica em 2017), atuando no desenvolvimento e evolução de aplicações web, mobile e back-end. Experiência sólida com Vue.js, TypeScript, Go, Ruby on Rails, Flutter/Dart, PostgreSQL, MySQL, mensageria com Kafka e AWS SQS, armazenamento em AWS S3, Firebase e conteinerização com Docker.',
  location: 'Fortaleza, CE - Brasil',
  city: 'Fortaleza',
  state: 'CE',
  country: 'Brasil',
  email: 'faelleonan@gmail.com',
  phone: '(85) 9 8449-1127',
  phoneRaw: '+5585984491127',
  website: SITE_URL,
  photoUrl: '/images/1629036542049_2.jpg',
  ogImage: `${SITE_URL}/images/og-image.png`,
  availableForFreelance: true,
  links: [
    {
      id: 'linkedin',
      label: 'LinkedIn',
      value: 'rafael-leonan',
      url: 'https://www.linkedin.com/in/rafael-leonan',
      icon: 'open_in_new',
      type: 'social',
    },
    {
      id: 'github',
      label: 'GitHub',
      value: 'rafaelleonan',
      url: 'https://github.com/rafaelleonan',
      icon: 'open_in_new',
      type: 'social',
    },
    {
      id: 'dockerhub',
      label: 'Docker Hub',
      value: 'rafaelleonan',
      url: 'https://hub.docker.com/u/rafaelleonan',
      icon: 'open_in_new',
      type: 'social',
    },
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      value: '(85) 9 8449-1127',
      url: 'https://wa.me/5585984491127',
      icon: 'sms',
      type: 'contact',
    },
  ],
}

export const FALLBACK_EXPERIENCES: Experience[] = [
  {
    id: 'fix-pay',
    company: 'FIX PAY Administração de Pagamentos LTDA',
    role: 'Desenvolvedor Full Stack',
    period: '2020 - Atual',
    startDate: '2020-01',
    current: true,
    contractType: 'CLT (anteriormente MEI e Estágio)',
    location: 'Fortaleza, CE',
    summary:
      'Desenvolvimento full stack de novas funcionalidades, integrações de pagamento, melhorias arquiteturais, correção de bugs e sustentação de sistemas em produção.',
    highlights: [
      'Desenvolvimento e manutenção de APIs RESTful, Cron Services, Webhooks e pipelines assíncronos com Kafka e AWS SQS.',
      'Construção e evolução de interfaces web responsivas com Vue.js / TypeScript e aplicativos híbridos com Flutter.',
      'Modelagem e otimização de consultas em bancos relacionais PostgreSQL e integração com serviços AWS (S3, SQS, RDS).',
    ],
    technologies: ['Go', 'Ruby on Rails', 'Vue.js', 'TypeScript', 'Flutter', 'PostgreSQL', 'Kafka', 'AWS SQS', 'AWS S3'],
    order: 1,
  },
  {
    id: 'freelancer',
    company: 'Projetos Freelancer',
    role: 'Desenvolvedor Full Stack Independente',
    period: '2021 - 2022 (Disponível para novos projetos)',
    startDate: '2021-01',
    endDate: '2022-12',
    current: false,
    contractType: 'Freelancer',
    location: 'Remoto',
    summary:
      'Desenvolvimento full stack sob demanda de novas telas, integrações e funcionalidades para produtos digitais.',
    highlights: [
      'Prototipação de telas no Figma e entrega de interfaces responsivas com foco em usabilidade.',
      'Implementação de back-ends RESTful e deploy em ambiente cloud com Docker.',
    ],
    technologies: ['Vue.js', 'TypeScript', 'Go', 'Flutter', 'Firebase', 'Docker'],
    order: 2,
  },
  {
    id: 'geomk',
    company: 'GEOMK Desenvolvimento de Programas de Computador LTDA - ME',
    role: 'Estagiário de Desenvolvimento Web',
    period: 'Out/2019 - Nov/2019 (300h)',
    startDate: '2019-10',
    endDate: '2019-11',
    current: false,
    contractType: 'Estágio',
    location: 'Fortaleza, CE (UFC)',
    summary:
      'Desenvolvimento full stack de um sistema de ponto eletrônico e painéis administrativos.',
    highlights: [
      'Construção de back-end com Python 3 e Django 2 integrado a interfaces em Vue.js 2.',
      'Modelagem de banco de dados e controle de registros de ponto.',
    ],
    technologies: ['Python', 'Django', 'Vue.js', 'JavaScript', 'HTML', 'CSS'],
    order: 3,
  },
]

export const FALLBACK_EDUCATION: Education[] = [
  {
    id: 'ads-unifametro',
    title: 'ANÁLISE E DESENVOLVIMENTO DE SISTEMAS',
    institution: 'UNIFAMETRO',
    level: 'Ensino Superior Tecnólogo',
    duration: '2020.2 - 2024.2',
    status: 'Concluído (2º semestre de 2024)',
    image: '/images/ADS-DIPLOMA-1.jpg',
    order: 1,
  },
  {
    id: 'tecnico-ti',
    title: 'TÉCNICO EM INFORMÁTICA',
    institution: 'EEEP DONA CREUSA DO CARMO ROCHA',
    level: 'Ensino Médio Técnico',
    duration: '2017 - 2019',
    status: 'Concluído',
    image: '/images/TI-DIPLOMA.jpg',
    order: 2,
  },
]
