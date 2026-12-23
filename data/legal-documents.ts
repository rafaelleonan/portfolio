import type { LegalDocument, LegalDocumentSlug } from '~/types/portfolio'
import { SITE_DOMAIN, SITE_URL } from '~/data/fallback-data'

export const FALLBACK_PRIVACY_POLICY: LegalDocument = {
  slug: 'privacy',
  title: 'Política de Privacidade',
  subtitle: `Tratamento de dados pessoais e cookies — ${SITE_DOMAIN}`,
  version: '2.0',
  updatedAt: '23/12/2026',
  effectiveDate: '23/12/2026',
  summary: `Esta Política de Privacidade descreve como os dados pessoais são coletados, utilizados, armazenados e protegidos ao acessar o portfólio ${SITE_DOMAIN}, em conformidade com a Lei Geral de Proteção de Dados Pessoais (LGPD — Lei nº 13.709/2018).`,
  contactEmail: 'faelleonan@gmail.com',
  sections: [
    {
      id: 'informacoes-gerais',
      heading: '1. Informações Gerais',
      paragraphs: [
        `Esta Política de Privacidade aplica-se à navegação e às interações realizadas no site oficial de Rafael Leonan (${SITE_URL}).`,
        'Ao navegar pelo site ou enviar informações por meio dos formulários disponíveis, você declara estar ciente das práticas descritas neste documento e poderá gerenciar suas preferências de consentimento a qualquer momento.',
      ],
    },
    {
      id: 'dados-coletados',
      heading: '2. Dados Coletados',
      paragraphs: [
        'A coleta de dados ocorre apenas quando você interage voluntariamente com os formulários do portfólio ou consente com cookies de análise:',
      ],
      items: [
        'Via Feedbacks de Soft Skills: nome, cargo (opcional), meio de contato (e-mail, telefone ou link), texto de feedback, avaliação (1 a 5) e metadados técnicos do navegador/dispositivo (userAgent, sistema operacional, tipo de dispositivo, idioma e endereço IP).',
        'Via Formulário de Contato / Propostas: nome, meio de contato (e-mail, telefone ou link), motivo do contato e metadados técnicos do navegador/dispositivo para prevenção de spam e contexto de atendimento.',
        'Via Cookies de Preferência e Análise: preferências de tema (claro/escuro), escolhas de consentimento e, somente quando autorizado, métricas agregadas de acesso no Google Analytics 4 (GA4).',
      ],
    },
    {
      id: 'finalidade-dos-dados',
      heading: '3. Finalidade do Tratamento',
      paragraphs: [
        'Os dados coletados são utilizados exclusivamente para finalidades legítimas, específicas e transparentes:',
      ],
      items: [
        'Exibir feedbacks profissionais submetidos voluntariamente na seção de Soft Skills.',
        'Responder solicitações de contato, propostas comerciais, vagas e projetos freelancer.',
        'Garantir segurança, prevenção contra abusos e melhoria contínua de performance e conteúdo.',
        'Gerar estatísticas agregadas de audiência via Google Analytics 4, exclusivamente mediante consentimento prévio.',
      ],
    },
    {
      id: 'compartilhamento-e-armazenamento',
      heading: '4. Compartilhamento e Armazenamento',
      paragraphs: [
        'Seus dados não são comercializados nem cedidos a terceiros para fins publicitários. O processamento técnico pode envolver apenas provedores essenciais de infraestrutura:',
      ],
      items: [
        'Firebase / Cloud Firestore (Google Cloud): armazenamento seguro de mensagens de contato e feedbacks enviados voluntariamente.',
        'Google Analytics 4 (GA4): análise estatística agregada com Consent Mode v2 (bloqueado por padrão até autorização expressa).',
        'Cache local no navegador (localStorage e sessionStorage): utilizado apenas para performance de carregamento de conteúdo público, estado de sessão da tela inicial e preferências de tema.',
      ],
    },
    {
      id: 'cookies-e-consentimento',
      heading: '5. Cookies e Tecnologias de Rastreamento',
      paragraphs: [
        'Utilizamos cookies essenciais (tema e registro de preferências de privacidade) e cookies opcionais divididos em duas categorias independentes: Análise (Google Analytics 4) e Envio de Formulários/Feedbacks.',
        'Você pode aceitar, recusar ou personalizar essas categorias a qualquer momento através do controle "Gerenciar Privacidade" disponível no rodapé e nesta página.',
      ],
    },
    {
      id: 'direitos-lgpd',
      heading: '6. Seus Direitos (LGPD)',
      paragraphs: [
        'Nos termos da LGPD (art. 18), você pode solicitar a qualquer momento:',
      ],
      items: [
        'Confirmação da existência de tratamento e acesso aos dados pessoais coletados.',
        'Correção de dados incompletos, inexatos ou desatualizados.',
        'Anonimização, bloqueio ou eliminação de dados pessoais enviados pelos formulários.',
        'Revogação do consentimento de cookies e análise de tráfego a qualquer tempo.',
      ],
    },
    {
      id: 'seguranca-e-retencao',
      heading: '7. Segurança e Retenção',
      paragraphs: [
        'Adotamos conexões criptografadas via HTTPS, regras restritivas de acesso no Cloud Firestore (impedindo leitura pública de mensagens de contato) e boas práticas de segurança de aplicação.',
        'Os dados são mantidos apenas pelo período necessário ao cumprimento das finalidades descritas ou até solicitação de exclusão pelo titular.',
      ],
    },
    {
      id: 'alteracoes-e-contato',
      heading: '8. Alterações e Contato do Controlador',
      paragraphs: [
        'Esta Política de Privacidade pode ser atualizada periodicamente para refletir evoluções técnicas ou legais, mantendo sempre visíveis o número de versão e a data da última atualização.',
        'Para exercer seus direitos ou tirar dúvidas sobre privacidade, entre em contato diretamente pelo e-mail: faelleonan@gmail.com.',
      ],
    },
  ],
}

export const FALLBACK_TERMS_OF_USE: LegalDocument = {
  slug: 'terms',
  title: 'Termos de Uso',
  subtitle: `Condições gerais de acesso e uso — ${SITE_DOMAIN}`,
  version: '1.0',
  updatedAt: '23/12/2026',
  effectiveDate: '23/12/2026',
  summary: `Estes Termos de Uso estabelecem as regras e condições para navegação, consulta de portfólio, download de currículo e interação com formulários no site ${SITE_DOMAIN}.`,
  contactEmail: 'faelleonan@gmail.com',
  sections: [
    {
      id: 'aceitacao-dos-termos',
      heading: '1. Aceitação dos Termos',
      paragraphs: [
        `Ao acessar e utilizar o site ${SITE_URL}, você concorda com estes Termos de Uso e com a nossa Política de Privacidade. Caso não concorde com alguma condição, recomendamos interromper a navegação.`,
      ],
    },
    {
      id: 'finalidade-do-site',
      heading: '2. Finalidade do Portfólio',
      paragraphs: [
        'Este site tem caráter informativo e profissional, destinando-se à apresentação da trajetória, projetos, habilidades técnicas, certificações, currículo dinâmico e canais de contato de Rafael Leonan.',
        'As informações técnicas, arquiteturas e demonstrações de projetos exibidas têm propósito demonstrativo e educacional.',
      ],
    },
    {
      id: 'propriedade-intelectual',
      heading: '3. Propriedade Intelectual',
      paragraphs: [
        'Todo o conteúdo autoral publicado neste domínio — incluindo identidade visual, textos, layout, organização de código e documentos gerados — pertence a Rafael Leonan, salvo quando expressamente indicado em sentido contrário ou vinculado a licenças open-source específicas nos repositórios públicos.',
      ],
      items: [
        'É permitida a visualização, compartilhamento de links e download do currículo/documentos para fins de avaliação profissional ou recrutamento.',
        'Não é permitida a reprodução comercial, redistribuição sem crédito ou apropriação indevida de conteúdos protegidos.',
        'Marcas, logotipos e nomes de tecnologias de terceiros citados pertencem aos seus respectivos titulares.',
      ],
    },
    {
      id: 'uso-adequado-e-formularios',
      heading: '4. Uso Adequado e Interações',
      paragraphs: [
        'Ao utilizar os formulários de contato ou envio de feedbacks de Soft Skills, o usuário compromete-se a:',
      ],
      items: [
        'Fornecer informações verdadeiras e não se passar por terceiros.',
        'Não enviar conteúdo ofensivo, difamatório, ilícito, spam ou scripts maliciosos.',
        'Não realizar tentativas de acesso não autorizado, sobrecarga automatizada ou exploração de vulnerabilidades.',
      ],
    },
    {
      id: 'links-externos',
      heading: '5. Links para Serviços de Terceiros',
      paragraphs: [
        'O portfólio contém links para plataformas externas (como GitHub, LinkedIn, Docker Hub, Figma, Udemy e Alura). Não temos controle sobre o conteúdo, disponibilidade ou políticas de privacidade desses serviços externos.',
      ],
    },
    {
      id: 'isencao-e-disponibilidade',
      heading: '6. Disponibilidade e Limitação de Responsabilidade',
      paragraphs: [
        'Empregamos esforços razoáveis para manter o site atualizado, seguro e disponível, inclusive com mecanismos de cache e fallback offline. Ainda assim, o site é fornecido "como está", podendo sofrer manutenções temporárias ou atualizações de conteúdo sem aviso prévio.',
        'Não nos responsabilizamos por danos indiretos decorrentes de indisponibilidade momentânea ou do uso de informações externas vinculadas.',
      ],
    },
    {
      id: 'alteracoes-e-legislacao',
      heading: '7. Alterações, Legislação Aplicável e Contato',
      paragraphs: [
        'Estes Termos de Uso podem ser modificados a qualquer momento, com indicação clara da versão vigente e data de atualização nesta página.',
        'Este documento é regido pelas leis da República Federativa do Brasil. Em caso de dúvidas, entre em contato pelo e-mail faelleonan@gmail.com.',
      ],
    },
  ],
}

export const FALLBACK_LEGAL_DOCUMENTS: Record<LegalDocumentSlug, LegalDocument> = {
  privacy: FALLBACK_PRIVACY_POLICY,
  terms: FALLBACK_TERMS_OF_USE,
}
