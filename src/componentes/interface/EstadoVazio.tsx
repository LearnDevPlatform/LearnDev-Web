import { LuInbox } from 'react-icons/lu'
import type { ReactNode } from 'react'
import type { IconType } from 'react-icons'
import estilos from './EstadoVazio.module.css'

interface EmptyStateProps {
    icon?: IconType
    title: ReactNode
    description: ReactNode
    action?: ReactNode
}

export function EstadoVazio({
    icon: Icon = LuInbox,
    title,
    description,
    action
}: EmptyStateProps) {
    return (
        <div className={estilos.conteiner}>
            <span className={estilos.rotulo}>
                <Icon className={estilos.icone} />
            </span>
            <h2 className={estilos.titulo}>{title}</h2>
            <p className={estilos.textoDescricao}>{description}</p>
            {action && <div className={estilos.conteinerAcao}>{action}</div>}
        </div>
    )
}
