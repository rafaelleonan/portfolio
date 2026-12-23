import {
  signInAnonymously,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  FacebookAuthProvider,
  GithubAuthProvider,
  OAuthProvider,
  TwitterAuthProvider,
  signOut,
  type Auth,
  type AuthProvider,
} from 'firebase/auth'
import {
  getDoc,
  setDoc,
  doc,
  getDocs,
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  type DocumentData,
  type Firestore,
  type QuerySnapshot,
  type UpdateData,
} from 'firebase/firestore'

export const useFirebase = () => {
  const nuxtApp = useNuxtApp()
  const auth = (nuxtApp.$firebaseAuth ?? null) as Auth | null
  const db = (nuxtApp.$firebaseDb ?? null) as Firestore | null
  const isEnabled = Boolean(nuxtApp.$firebaseEnabled && db)

  const ensureAuth = (): Auth => {
    if (!auth) {
      throw new Error('Firebase Auth não está configurado neste ambiente.')
    }
    return auth
  }

  const ensureDb = (): Firestore => {
    if (!db) {
      throw new Error('Firebase Firestore não está configurado neste ambiente.')
    }
    return db
  }

  const loginAnonymously = async () => signInAnonymously(ensureAuth())
  const loginWithProvider = async (provider: AuthProvider) =>
    signInWithPopup(ensureAuth(), provider)

  const loginWithGoogle = async () => loginWithProvider(new GoogleAuthProvider())
  const loginWithFacebook = async () => loginWithProvider(new FacebookAuthProvider())
  const loginWithGithub = async () => loginWithProvider(new GithubAuthProvider())
  const loginWithMicrosoft = async () => loginWithProvider(new OAuthProvider('microsoft.com'))
  const loginWithApple = async () => loginWithProvider(new OAuthProvider('apple.com'))
  const loginWithTwitter = async () => loginWithProvider(new TwitterAuthProvider())
  const loginWithYahoo = async () => loginWithProvider(new OAuthProvider('yahoo.com'))

  const loginWithEmail = async (email: string, password: string) =>
    signInWithEmailAndPassword(ensureAuth(), email, password)

  const registerWithEmail = async (email: string, password: string) =>
    createUserWithEmailAndPassword(ensureAuth(), email, password)

  const logout = async () => signOut(ensureAuth())

  const createDocument = async (
    path: string,
    data: Record<string, unknown>,
    id?: string
  ): Promise<void> => {
    const firestore = ensureDb()
    if (id) {
      await setDoc(doc(firestore, path, id), data)
    } else {
      await addDoc(collection(firestore, path), data)
    }
  }

  const getDocument = async (path: string, id: string): Promise<DocumentData | null> => {
    const ref = doc(ensureDb(), path, id)
    const snapshot = await getDoc(ref)
    return snapshot.exists() ? snapshot.data() : null
  }

  const getCollection = async (path: string): Promise<QuerySnapshot<DocumentData>> =>
    getDocs(collection(ensureDb(), path))

  const updateDocument = async (
    path: string,
    id: string,
    data: UpdateData<DocumentData>
  ): Promise<void> => {
    await updateDoc(doc(ensureDb(), path, id), data)
  }

  const deleteDocument = async (path: string, id: string): Promise<void> => {
    await deleteDoc(doc(ensureDb(), path, id))
  }

  return {
    auth,
    db,
    isEnabled,
    loginAnonymously,
    loginWithGoogle,
    loginWithFacebook,
    loginWithGithub,
    loginWithMicrosoft,
    loginWithApple,
    loginWithTwitter,
    loginWithYahoo,
    loginWithEmail,
    registerWithEmail,
    logout,
    createDocument,
    getDocument,
    getCollection,
    updateDocument,
    deleteDocument,
  }
}
