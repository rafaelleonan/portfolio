import { getApps, initializeApp } from 'firebase/app'
import { getAuth, type Auth } from 'firebase/auth'
import { getFirestore, type Firestore } from 'firebase/firestore'
import { useRuntimeConfig } from '#imports'

const PLACEHOLDER_MARKERS = ['SUA_API_KEY', 'seu-projeto', 'seu-sender-id', 'seu-app-id']

function isValidConfigValue(value: unknown): value is string {
  if (typeof value !== 'string') return false
  const trimmed = value.trim()
  if (!trimmed) return false
  return !PLACEHOLDER_MARKERS.some((marker) => trimmed.includes(marker))
}

export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()
  const {
    firebaseApiKey,
    firebaseAuthDomain,
    firebaseProjectId,
    firebaseStorageBucket,
    firebaseMessagingSenderId,
    firebaseAppId,
  } = config.public

  const hasValidConfig =
    isValidConfigValue(firebaseApiKey) &&
    isValidConfigValue(firebaseProjectId) &&
    isValidConfigValue(firebaseAppId)

  if (!hasValidConfig) {
    if (import.meta.dev) {
      console.info(
        '[Firebase] Credenciais não configuradas ou em modo placeholder. Operando em modo offline com dados locais de fallback.'
      )
    }
    return {
      provide: {
        firebaseEnabled: false,
        firebaseAuth: null as Auth | null,
        firebaseDb: null as Firestore | null,
      },
    }
  }

  try {
    const firebaseConfig = {
      apiKey: firebaseApiKey,
      authDomain: firebaseAuthDomain,
      projectId: firebaseProjectId,
      storageBucket: firebaseStorageBucket,
      messagingSenderId: firebaseMessagingSenderId,
      appId: firebaseAppId,
    }

    const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig)
    const auth = getAuth(app)
    const db = getFirestore(app)

    return {
      provide: {
        firebaseEnabled: true,
        firebaseAuth: auth as Auth | null,
        firebaseDb: db as Firestore | null,
      },
    }
  } catch (error) {
    console.warn('[Firebase] Falha ao inicializar Firebase SDK. Usando fallback local.', error)
    return {
      provide: {
        firebaseEnabled: false,
        firebaseAuth: null as Auth | null,
        firebaseDb: null as Firestore | null,
      },
    }
  }
})
