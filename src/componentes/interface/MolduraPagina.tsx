import { LuArrowLeft } from 'react-icons/lu'
import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'
import type { To } from 'react-router-dom'
import estilos from './MolduraPagina.module.css'

interface PageFrameProps {
    children: ReactNode
    className?: string
}

interface PageIntroProps {
    eyebrow?: ReactNode
    title: ReactNode
    description?: ReactNode
    backTo?: To
    backLabel?: string
}

export function MolduraPagina({ children, className }: PageFrameProps) {
    return <section className={[estilos.conteiner, className].filter(Boolean).join(' ')}>{children}</section>
}

export function IntroducaoPagina({
    eyebrow,
    title,
    description,
    backTo,
    backLabel = 'Voltar'
}: PageIntroProps) {
    return (
        <header className={estilos.cabecalhoLinkVoltar}>
            {backTo && (
                <Link to={backTo} className={estilos.linkVoltar}>
                    <LuArrowLeft className={estilos.icone} />
                    {backLabel}
                </Link>
            )}
            {eyebrow && <p className={estilos.textoChamada}>{eyebrow}</p>}
            <h1 className={estilos.titulo}>{title}</h1>
            {description && <p className={estilos.textoDescricao}>{description}</p>}
        </header>
    )
}
