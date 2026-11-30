import { Navigate, useLocation } from 'react-router-dom'
import { useAutenticacao } from '../hooks/useAutenticacao'
import { type ReactNode } from 'react'

interface RotaProtegidaProps {
  children: ReactNode
}

export function RotaProtegida({ children }: RotaProtegidaProps) {

  const { usuario, usuarioFirebase, carregando } = useAutenticacao()

  // Página que o usuário tentou abrir (para voltar a ela depois do login)
  const location = useLocation()

  if (carregando) {
    return <div>Carregando segurança...</div> // Evita piscar a tela de login
  }

  if (!usuario || !usuarioFirebase) {
    // Se não encontrar um usuário autenticado, redireciona para o Login
    // O comando replace "limpa o histórico" do navegador impossibilitando o "voltar"
    return <Navigate to='/entrar' replace state={{ from: { pathname: location.pathname } }} />
  }

  if (!usuarioFirebase.emailVerified) {
    // As páginas internas só são liberadas depois da confirmação do e-mail
    return <Navigate to='/verificar-email' replace />
  }

  if (!usuario.onboardingCompleted && location.pathname !== '/onboarding') {
    // Leva o usuário para os primeiros passos enquanto ele não responder as perguntas iniciais
    return <Navigate to='/onboarding' replace />
  }

  // Se houver um usuário autenticado, renderiza o componente filho (a página protegida)
  return children
}
