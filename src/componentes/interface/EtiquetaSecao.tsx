import type { ReactNode } from 'react'
import estilos from './EtiquetaSecao.module.css'

interface SectionTagProps {
    children: ReactNode
}

export function EtiquetaSecao({ children }: SectionTagProps) {
    return (
        <span className={estilos.conteiner}>
            <span className={estilos.rotulo} />
            {children}
        </span>
    )
}
