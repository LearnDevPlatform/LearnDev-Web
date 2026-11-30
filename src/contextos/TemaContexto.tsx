import { createContext, useEffect, useState, type ReactNode } from 'react'
import { type ModoTemaTipo, type TemaAplicadoTipo } from '../tipos/Comum'

type TemaContextoTipo = {
    tema: ModoTemaTipo
    temaAplicado: TemaAplicadoTipo
    setTema: (tema: ModoTemaTipo) => void
}

interface TemaProviderProps {
    children: ReactNode
}

export const TemaContexto = createContext<TemaContextoTipo | undefined>(undefined)

export function TemaProvider({ children }: TemaProviderProps) {
    // Escolha do usuário (claro, escuro ou sistema), guardada no navegador
    const [tema, setTema] = useState<ModoTemaTipo>(
        (localStorage.getItem('learndev-tema') as ModoTemaTipo) || 'sistema'
    )
    // Tema que está sendo mostrado na tela (claro ou escuro)
    const [temaAplicado, setTemaAplicado] = useState<TemaAplicadoTipo>('claro')

    useEffect(() => {
        // Guarda a escolha para a próxima visita
        localStorage.setItem('learndev-tema', tema)

        // Consulta se o sistema operacional está no modo escuro
        const sistemaEscuro = window.matchMedia('(prefers-color-scheme: dark)')

        const aplicarTema = () => {
            let novoTema: TemaAplicadoTipo = tema === 'escuro' ? 'escuro' : 'claro'
            if (tema === 'sistema' && sistemaEscuro.matches) {
                novoTema = 'escuro'
            }
            setTemaAplicado(novoTema)
            // A classe "dark" no <html> troca os valores das variáveis de cor do global.css
            document.documentElement.classList.toggle('dark', novoTema === 'escuro')
        }

        aplicarTema()

        // Se o usuário escolheu "sistema", acompanha quando o sistema troca de tema
        sistemaEscuro.addEventListener('change', aplicarTema)
        return () => sistemaEscuro.removeEventListener('change', aplicarTema)
    }, [tema])

    return (
        <TemaContexto.Provider value={{ tema, temaAplicado, setTema }}>
            {children}
        </TemaContexto.Provider>
    )
}
