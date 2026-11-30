import type { ReactNode } from 'react'
import estilos from './Selo.module.css'

const styles = {
    blue: estilos.estiloAzul,
    yellow: estilos.estiloAmarelo,
    green: estilos.estiloVerde,
    purple: estilos.estiloRoxo,
    gray: estilos.estiloCinza
}

type BadgeColor = keyof typeof styles

interface BadgeProps {
    children: ReactNode
    color?: BadgeColor
    className?: string
}

export function Selo({ children, color = 'blue', className }: BadgeProps) {
    return (
        <span className={[estilos.conteiner, styles[color], className].filter(Boolean).join(' ')}>
            {children}
        </span>
    )
}
