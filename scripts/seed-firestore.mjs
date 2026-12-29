#!/usr/bin/env node
/**
 * Script temporário de seed idempotente para o Cloud Firestore (rafaelleonan.com.br).
 *
 * Uso:
 *   # Validar sem gravar no Firestore:
 *   node scripts/seed-firestore.mjs --dry-run
 *
 *   # Executar gravação real (com firebase-admin via npx ou instalado localmente como devDependency):
 *   GOOGLE_APPLICATION_CREDENTIALS=/caminho/para/service-account.json \
 *     npx --yes -p firebase-admin node scripts/seed-firestore.mjs
 *
 *   # Ou passando a credencial via flag CLI:
 *   npx --yes -p firebase-admin node scripts/seed-firestore.mjs --credentials=/caminho/para/service-account.json
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createJiti } from 'jiti'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const rootDir = path.resolve(__dirname, '..')

const args = process.argv.slice(2)
const isDryRun = args.includes('--dry-run')
const credentialsArg = args.find((arg) => arg.startsWith('--credentials='))
const credentialsPath =
  credentialsArg?.slice('--credentials='.length).trim() ||
  process.env.GOOGLE_APPLICATION_CREDENTIALS?.trim() ||
  ''

function slugifyId(input) {
  return String(input)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function stripUndefined(value) {
  if (Array.isArray(value)) {
    return value.map(stripUndefined)
  }
  if (value && typeof value === 'object' && !(value instanceof Date)) {
    const out = {}
    for (const [key, val] of Object.entries(value)) {
      if (val !== undefined) {
        out[key] = stripUndefined(val)
      }
    }
    return out
  }
  return value
}

async function loadPortfolioSourceData() {
  const jiti = createJiti(import.meta.url, {
    alias: {
      '~': rootDir,
      '@': rootDir,
    },
  })

  const [
    collectionsMod,
    fallbackMod,
    projectsMod,
    certificatesMod,
    homepageMod,
    aboutMod,
    legalMod,
    translationsMod,
  ] = await Promise.all([
    jiti.import(path.join(rootDir, 'services/firebase/collections.ts')),
    jiti.import(path.join(rootDir, 'data/fallback-data.ts')),
    jiti.import(path.join(rootDir, 'data/mock-projects.ts')),
    jiti.import(path.join(rootDir, 'data/mock-certificates.ts')),
    jiti.import(path.join(rootDir, 'data/mock-homepage.ts')),
    jiti.import(path.join(rootDir, 'data/mock-about.ts')),
    jiti.import(path.join(rootDir, 'data/legal-documents.ts')),
    jiti.import(path.join(rootDir, 'data/translations.ts')),
  ])

  const { FIRESTORE_COLLECTIONS, PROFILE_DOC_ID } = collectionsMod
  const { FALLBACK_PROFILE, FALLBACK_EXPERIENCES, FALLBACK_EDUCATION } = fallbackMod
  const { MockProjects } = projectsMod
  const { MockCertificates } = certificatesMod
  const { MockTechnologies, MockTrajectories } = homepageMod
  const { MockSoftSkills } = aboutMod
  const { FALLBACK_LEGAL_DOCUMENTS } = legalMod
  const {
    PROFILE_TRANSLATIONS,
    EXPERIENCES_TRANSLATIONS,
    EDUCATION_TRANSLATIONS,
    PROJECTS_TRANSLATIONS,
    TECHNOLOGIES_TRANSLATIONS,
    SOFT_SKILLS_TRANSLATIONS,
    LEGAL_DOCUMENTS_TRANSLATIONS,
  } = translationsMod

  return [
    {
      collection: FIRESTORE_COLLECTIONS.PROFILE,
      documents: [
        {
          id: PROFILE_DOC_ID,
          data: stripUndefined({
            ...FALLBACK_PROFILE,
            translations: PROFILE_TRANSLATIONS,
          }),
        },
      ],
    },
    {
      collection: FIRESTORE_COLLECTIONS.EXPERIENCES,
      documents: FALLBACK_EXPERIENCES.map((exp, idx) => ({
        id: exp.id,
        data: stripUndefined({
          ...exp,
          order: exp.order ?? idx + 1,
          translations: EXPERIENCES_TRANSLATIONS[exp.id],
        }),
      })),
    },
    {
      collection: FIRESTORE_COLLECTIONS.EDUCATION,
      documents: FALLBACK_EDUCATION.map((edu, idx) => ({
        id: edu.id,
        data: stripUndefined({
          ...edu,
          order: edu.order ?? idx + 1,
          translations: EDUCATION_TRANSLATIONS[edu.id],
        }),
      })),
    },
    {
      collection: FIRESTORE_COLLECTIONS.PROJECTS,
      documents: MockProjects.map((project, idx) => {
        const docId = project.slug_hash
        if (!docId || /^\d+$/.test(docId)) {
          throw new Error(`Projeto "${project.title}" não possui slug_hash semântico válido.`)
        }
        return {
          id: docId,
          data: stripUndefined({
            ...project,
            current_index: 0,
            order: project.order ?? idx + 1,
            translations: PROJECTS_TRANSLATIONS[docId],
          }),
        }
      }),
    },
    {
      // Fase 1: courses mantém fallback pt-BR (compatível com merge: true para traduções futuras)
      collection: FIRESTORE_COLLECTIONS.COURSES,
      documents: MockCertificates.map((course) => ({
        id: course.id,
        data: stripUndefined(course),
      })),
    },
    {
      collection: FIRESTORE_COLLECTIONS.TECHNOLOGIES,
      documents: MockTechnologies.map((category, idx) => {
        const docId = category.id || slugifyId(category.title)
        return {
          id: docId,
          data: stripUndefined({
            ...category,
            order: category.order ?? idx + 1,
            translations: TECHNOLOGIES_TRANSLATIONS[docId],
          }),
        }
      }),
    },
    {
      // Fase 1: trajectories mantém fallback pt-BR (compatível com merge: true para traduções futuras)
      collection: FIRESTORE_COLLECTIONS.TRAJECTORIES,
      documents: MockTrajectories.map((item) => ({
        id: String(item.year),
        data: stripUndefined(item),
      })),
    },
    {
      collection: FIRESTORE_COLLECTIONS.SOFT_SKILLS,
      documents: MockSoftSkills.map((skill) => ({
        id: skill.id,
        data: stripUndefined({
          ...skill,
          translations: SOFT_SKILLS_TRANSLATIONS[skill.id],
        }),
      })),
    },
    {
      collection: FIRESTORE_COLLECTIONS.LEGAL_DOCUMENTS,
      documents: Object.entries(FALLBACK_LEGAL_DOCUMENTS).map(([slug, doc]) => ({
        id: slug, // 'privacy' e 'terms'
        data: stripUndefined({
          ...doc,
          translations: LEGAL_DOCUMENTS_TRANSLATIONS[slug],
        }),
      })),
    },
  ]
}

function loadServiceAccountJson(filePath) {
  if (!filePath) {
    throw new Error(
      'Credencial não informada. Defina GOOGLE_APPLICATION_CREDENTIALS=/caminho/chave.json ou passe --credentials=/caminho/chave.json.'
    )
  }
  const resolved = path.resolve(filePath)
  if (!fs.existsSync(resolved)) {
    throw new Error(`Arquivo de credenciais não encontrado em: ${resolved}`)
  }
  const raw = fs.readFileSync(resolved, 'utf8')
  const parsed = JSON.parse(raw)
  if (!parsed.project_id || !parsed.private_key || !parsed.client_email) {
    throw new Error('O JSON de credenciais não parece ser uma Service Account válida do Firebase.')
  }
  return { resolved, parsed }
}

async function initFirestoreAdmin(serviceAccount) {
  let adminAppMod
  let adminFirestoreMod

  try {
    adminAppMod = await import('firebase-admin/app')
    adminFirestoreMod = await import('firebase-admin/firestore')
  } catch {
    throw new Error(
      [
        'O pacote "firebase-admin" não está disponível no ambiente atual.',
        'Para manter o bundle do frontend limpo, rode o seed com:',
        '  GOOGLE_APPLICATION_CREDENTIALS=/caminho/chave.json npx --yes -p firebase-admin node scripts/seed-firestore.mjs',
      ].join('\n')
    )
  }

  const { cert, getApps, initializeApp } = adminAppMod
  const { getFirestore } = adminFirestoreMod

  const app =
    getApps().length > 0
      ? getApps()[0]
      : initializeApp({
          credential: cert(serviceAccount),
          projectId: serviceAccount.project_id,
        })

  return getFirestore(app)
}

async function main() {
  console.log('==============================================================')
  console.log(` Firestore Seed — rafaelleonan.com.br (${isDryRun ? 'DRY-RUN' : 'EXECUÇÃO REAL'})`)
  console.log('==============================================================')

  const plan = await loadPortfolioSourceData()
  const totalDocs = plan.reduce((sum, entry) => sum + entry.documents.length, 0)

  if (isDryRun) {
    if (credentialsPath) {
      const { resolved, parsed } = loadServiceAccountJson(credentialsPath)
      console.log(`[dry-run] Credencial validada: ${resolved} (project_id: ${parsed.project_id})`)
    } else {
      console.log('[dry-run] Nenhuma credencial informada (opcional no modo --dry-run).')
    }

    console.log('')
    for (const group of plan) {
      console.log(`• Collection "${group.collection}" — ${group.documents.length} documento(s):`)
      for (const docItem of group.documents) {
        console.log(`    - [UPSERT merge] ${group.collection}/${docItem.id}`)
      }
    }
    console.log('')
    console.log(
      `[dry-run] Validação concluída: ${plan.length} collections, ${totalDocs} documentos prontos para gravação (nada foi alterado no Firestore).`
    )
    return
  }

  const { resolved, parsed } = loadServiceAccountJson(credentialsPath)
  console.log(`Credencial carregada: ${resolved} (project_id: ${parsed.project_id})`)

  const db = await initFirestoreAdmin(parsed)
  let totalCreated = 0
  let totalUpdated = 0

  console.log('')
  for (const group of plan) {
    let created = 0
    let updated = 0

    for (const docItem of group.documents) {
      const docRef = db.collection(group.collection).doc(docItem.id)
      const snapshot = await docRef.get()
      const existed = snapshot.exists

      await docRef.set(docItem.data, { merge: true })

      if (existed) {
        updated += 1
        totalUpdated += 1
        console.log(`  [UPDATED] ${group.collection}/${docItem.id}`)
      } else {
        created += 1
        totalCreated += 1
        console.log(`  [CREATED] ${group.collection}/${docItem.id}`)
      }
    }

    console.log(
      `✔ Collection "${group.collection}": ${created} criado(s), ${updated} atualizado(s) (total: ${group.documents.length})`
    )
  }

  console.log('')
  console.log(
    `Seed finalizado com sucesso! Total: ${totalCreated} criado(s), ${totalUpdated} atualizado(s) em ${plan.length} collections.`
  )
}

main().catch((error) => {
  console.error('\n[ERRO NO SEED]', error instanceof Error ? error.message : error)
  process.exit(1)
})
