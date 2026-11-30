import { MotionConfig } from 'framer-motion'
import { Rotas } from './rotas/Rotas'
import { TemaProvider } from './contextos/TemaContexto'
import { LayoutProvider } from './contextos/LayoutContexto'
import { AutenticacaoProvider } from './contextos/AutenticacaoContexto'

export default function App() {
  return (
    <TemaProvider>
      <AutenticacaoProvider>
        <LayoutProvider>
          {/* Respeita a opção "reduzir movimento" do sistema nas animações */}
          <MotionConfig reducedMotion='user'>
            <Rotas />
          </MotionConfig>
        </LayoutProvider>
      </AutenticacaoProvider>
    </TemaProvider>
  )
}
