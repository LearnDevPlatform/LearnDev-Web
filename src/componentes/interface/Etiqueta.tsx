import type { ReactNode } from 'react'
import estilos from './Etiqueta.module.css'

interface ChipProps {
    children: ReactNode
}

export function Etiqueta({ children }: ChipProps) {
    return <span className={estilos.conteiner}>{children}</span>
}
