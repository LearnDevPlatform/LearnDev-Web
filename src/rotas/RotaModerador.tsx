import { Navigate } from 'react-router-dom'
import { useAutenticacao } from '../hooks/useAutenticacao'
import { type ReactNode } from 'react'

interface RotaModeradorProps {
  children: ReactNode
}

// Autorização: só moderadores e administradores acessam a página de moderação
export function RotaModerador({ children }: RotaModeradorProps) {

  const { usuario, carregando } = useAutenticacao()

  if (carregando) {
    return <div>Verificando permissões...</div>
  }

  if (usuario?.role !== 'moderator' && usuario?.role !== 'admin') {
    return <Navigate to='/dashboard' replace />
  }

  return children
}
