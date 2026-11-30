import { initializeApp } from 'firebase/app'
import { getAuth, setPersistence, browserLocalPersistence } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { initializeAppCheck, ReCaptchaV3Provider } from 'firebase/app-check'

// As credenciais ficam no arquivo .env.local (variáveis com o prefixo VITE_)
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
}

// Inicializa o Firebase
const conexao = initializeApp(firebaseConfig)

// Habilita o serviço de Autenticação e Firestore
export const autenticacao = getAuth(conexao)
export const bancoDados = getFirestore(conexao)

// Configura a persistência uma única vez na inicialização
// Diferente do exemplo da aula (browserSessionPersistence), o LearnDev mantém o usuário
// autenticado mesmo depois de fechar a guia do navegador (browserLocalPersistence)
setPersistence(autenticacao, browserLocalPersistence).catch((error) => {
  console.error('Erro ao configurar persistência:', error)
})

// App Check (opcional): só é ativado quando a chave do reCAPTCHA estiver no .env.local
const chaveAppCheck = import.meta.env.VITE_FIREBASE_APP_CHECK_RECAPTCHA_SITE_KEY

if (chaveAppCheck) {
  initializeAppCheck(conexao, {
    provider: new ReCaptchaV3Provider(chaveAppCheck),
    isTokenAutoRefreshEnabled: true
  })
}
