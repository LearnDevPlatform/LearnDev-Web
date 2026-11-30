import { createContext, useEffect, useState, type ReactNode } from 'react'
import { type UsuarioTipo } from '../tipos/Usuario'
import { autenticacao, bancoDados } from '../firebase/FirebaseConexao'
import { onAuthStateChanged, type User } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'

type AutenticacaoContextoTipo = {
  usuario: UsuarioTipo | null
  usuarioFirebase: User | null
  carregando: boolean
  atualizarUsuario: () => Promise<User | null>
}

interface AutenticacaoProviderProps {
  children: ReactNode
}

export const AutenticacaoContexto = createContext<AutenticacaoContextoTipo | undefined>(undefined)

export function AutenticacaoProvider({ children }: AutenticacaoProviderProps) {
  // Estado compartilhado no contexto com os dados do usuário gravados no Firestore
  const [usuario, setUsuario] = useState<UsuarioTipo | null>(null)
  // Usuário do Authentication (necessário para saber se o e-mail já foi confirmado)
  const [usuarioFirebase, setUsuarioFirebase] = useState<User | null>(null)
  // Utilizado para que os componentes protegidos esperem a checagem do Firebase
  const [carregando, setCarregando] = useState(true)

  // Consulta o documento do usuário no Firestore
  // No LearnDev o documento da coleção "users" tem o mesmo código (UID) do Authentication
  const buscarUsuario = async (usuarioAtual: User) => {
    const usuarioReferencia = doc(bancoDados, 'users', usuarioAtual.uid)
    const usuarioEncontrado = await getDoc(usuarioReferencia)

    if (usuarioEncontrado.exists()) {
      const dados = usuarioEncontrado.data()

      const usuarioDados: UsuarioTipo = {
        id: usuarioEncontrado.id,
        displayName: dados.displayName,
        username: dados.username,
        usernameNormalized: dados.usernameNormalized,
        photoURL: dados.photoURL,
        bio: dados.bio,
        role: dados.role,
        emailVerified: dados.emailVerified,
        onboardingCompleted: dados.onboardingCompleted,
        experienceLevel: dados.experienceLevel,
        learningGoal: dados.learningGoal,
        showLearningInfo: dados.showLearningInfo,
        createdAt: dados.createdAt,
        updatedAt: dados.updatedAt
      }

      setUsuario(usuarioDados)
    } else {
      console.error('Nenhum documento cadastrado no Firestore para a credencial Authentication:', usuarioAtual.uid)
      setUsuario(null)
    }
  }

  useEffect(() => {
    // Observa o Firebase em segundo plano verificando se exite um usuário autenticado
    const unsubscribe = onAuthStateChanged(autenticacao, async (usuarioAtual) => {
      // O "carregamento" fica ativo durante a busca no Firestore
      setCarregando(true)

      try {
        // Se encontrar um usuario no authentication
        if (usuarioAtual) {
          setUsuarioFirebase(usuarioAtual)
          await buscarUsuario(usuarioAtual)
        } else {
          setUsuarioFirebase(null)
          setUsuario(null)
        }
      } catch (error) {
        console.error('Erro ao buscar dados do usuário no Firestore:', error)
        setUsuario(null)
      } finally {
        // Libera o bloqueio de "carregamento" (com sucesso ou erro)
        setCarregando(false)
      }
    })

    return () => unsubscribe()
  }, [])

  // Recarrega o usuário (usado depois de confirmar o e-mail ou alterar o perfil)
  const atualizarUsuario = async (): Promise<User | null> => {
    const usuarioAtual = autenticacao.currentUser

    if (!usuarioAtual) {
      setUsuarioFirebase(null)
      setUsuario(null)
      return null
    }

    try {
      // Busca no Firebase a situação atual da conta (ex.: e-mail confirmado)
      await usuarioAtual.reload()
      await usuarioAtual.getIdToken(true)
      setUsuarioFirebase(usuarioAtual)
      // Ao gravar os novos dados do Firestore no estado, as páginas são atualizadas
      await buscarUsuario(usuarioAtual)
    } catch (error) {
      console.error('Erro ao atualizar os dados do usuário:', error)
    }

    return autenticacao.currentUser
  }

  return (
    <AutenticacaoContexto.Provider value={{ usuario, usuarioFirebase, carregando, atualizarUsuario }}>
      {children}
    </AutenticacaoContexto.Provider>
  )
}
