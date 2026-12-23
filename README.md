# Portfólio — Rafael Leonan (`rafaelleonan.com.br`)

Portfólio oficial desenvolvido com **Nuxt 3 (Vue 3 Composition API)**, **TypeScript**, **Vite** e **SCSS puro** (sem frameworks CSS), preparado para **Firebase Hosting + Cloud Firestore** com geração estática prerenderizada (SSG) e currículo em PDF gerado dinamicamente.

## Funcionalidades principais

- **Dados dinâmicos via Cloud Firestore com resiliência**: leitura das collections `profile`, `projects`, `courses`, `experiences`, `education`, `technologies`, `trajectories` e `soft_skills` com **cache local em `localStorage` (TTL 15 min) + fallback estático automático** caso o Firestore esteja offline ou sem credenciais.
- **Detalhes completos de projeto (`/projects/:slug`)**: slug semântico com sufixo curto (ex.: `/projects/sistema-para-gestao-de-hospitais-a12ca2`), galeria interativa com miniaturas e modal de zoom, resumo técnico/arquitetura, stack, links externos, seções ricas, cópia de comandos e fallback 404 amigável.
- **SplashScreen 1x por sessão com progresso real**: acompanha etapas reais (inicialização/tema, sincronização de dados, pré-carregamento de assets críticos e finalização) sem piscar/alternar com a home, rodando uma única vez por sessão via `sessionStorage` + banco de frases pt-BR sem repetição consecutiva.
- **Background animado GPU-friendly**: baseado em `transform`/`opacity`, respeitando `prefers-reduced-motion` e otimizado para mobile.
- **Currículo e Documentos Legais dinâmicos em PDF (`/resume`, `/privacy`, `/terms`)**: renderizados em HTML limpo para SEO a partir da fonte tipada/Firestore e exportados sob demanda via `jsPDF` (A4 com cabeçalho, quebra de página automática, versão/data e rodapé com `https://rafaelleonan.com.br`).
- **SEO, Open Graph, GA4 e Prerender**: `canonical`, `og:*`, `twitter:*`, `robots.txt`, `sitemap.xml`, JSON-LD (`Person`, `WebSite`, `ItemList`, `BreadcrumbList`, `SoftwareSourceCode`), GA4 com Consent Mode v2 via `NUXT_PUBLIC_GA_ID` e prerender estático no build (`nuxt generate`).

## Variáveis de ambiente

Copie `.env.example` para `.env` e preencha suas credenciais do Firebase (o projeto aceita tanto `NUXT_PUBLIC_FIREBASE_*` quanto `VITE_FIREBASE_*`):

```bash
cp .env.example .env
```

## Scripts

```bash
# Instalar dependências (Node 20+)
npm install

# Ambiente de desenvolvimento
npm run dev

# Checagem TypeScript
npm run typecheck

# Gerar build estático prerenderizado (.output/public)
npm run generate

# Pré-visualizar build local
npm run preview

# Deploy manual no Firebase Hosting
npm run deploy:hosting
```

## Estrutura do Firestore

- Regras de segurança: [firestore.rules](./firestore.rules)
- Exemplo de schema das collections: [services/firebase/schema.example.json](./services/firebase/schema.example.json)

## Deploy (GitHub Pages & Firebase Hosting)

- **GitHub Pages (automático na `main`)**: o workflow [.github/workflows/deploy-github-pages.yml](./.github/workflows/deploy-github-pages.yml) executa `typecheck`, `nuxt generate`, garante `CNAME` (`rafaelleonan.com.br`) e `.nojekyll` em `.output/public` e publica com `actions/deploy-pages@v4`. Configure os secrets `NUXT_PUBLIC_FIREBASE_*` e `NUXT_PUBLIC_GA_ID` no repositório.
- **Firebase Hosting (opcional/manual)**: o workflow [.github/workflows/firebase-hosting-deploy.yml](./.github/workflows/firebase-hosting-deploy.yml) pode ser disparado via `workflow_dispatch` (ou `npm run deploy:hosting`) usando [firebase.json](./firebase.json).
