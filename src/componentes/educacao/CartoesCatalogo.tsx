import { LuArrowRight, LuBookOpen, LuClock3, LuLayers3 } from 'react-icons/lu'
import { Link } from 'react-router-dom'
import { CartaoVidro } from '../interface/CartaoVidro'
import type { ReactNode } from 'react'
import type { IconType } from 'react-icons'
import type { CursoTipo, TrilhaComTotalCursosTipo } from '../../tipos/Educacao'
import estilos from './CartoesCatalogo.module.css'

interface MetadataProps {
    icon: IconType
    children: ReactNode
}

interface TrackCardProps {
    track: TrilhaComTotalCursosTipo
    actionLabel?: string
}

interface CourseCardProps {
    course: CursoTipo
    moduleCount?: number
    actionLabel?: string
}

function pluralize(count: number, singular: string, plural: string): string {
    return `${count} ${count === 1 ? singular : plural}`
}

function Metadata({ icon: Icon, children }: MetadataProps) {
    return (
        <span className={estilos.conteiner}>
            <Icon aria-hidden='true' className={estilos.icone} />
            {children}
        </span>
    )
}

export function CartaoTrilha({ track, actionLabel = 'Explorar trilha' }: TrackCardProps) {
    return (
        <CartaoVidro className={estilos.cartao} hover>
            <p className={estilos.textoTrilha}>Trilha</p>
            <h2 className={estilos.titulo}>{track.title}</h2>
            {track.description && <p className={estilos.textoDescricao}>{track.description}</p>}
            {typeof track.courseCount === 'number' && (
                <p className={estilos.texto}>
                    <Metadata icon={LuBookOpen}>
                        {pluralize(track.courseCount, 'curso disponível', 'cursos disponíveis')}
                    </Metadata>
                </p>
            )}
            <Link to={`/trilhas/${track.slug}`} className={estilos.linkAcao}>
                {actionLabel} <LuArrowRight aria-hidden='true' className={estilos.iconeAvancar} />
            </Link>
        </CartaoVidro>
    )
}

export function CartaoCurso({
    course,
    moduleCount,
    actionLabel = 'Abrir curso'
}: CourseCardProps) {
    return (
        <CartaoVidro className={estilos.cartao} hover>
            <p className={estilos.textoTrilha}>Curso</p>
            <h2 className={estilos.titulo}>{course.title}</h2>
            {course.description && <p className={estilos.textoDescricao}>{course.description}</p>}
            {(Number.isFinite(course.estimatedMinutes) || typeof moduleCount === 'number') && (
                <div className={estilos.conteinerDados}>
                    {Number.isFinite(course.estimatedMinutes) && (
                        <Metadata icon={LuClock3}>{course.estimatedMinutes} min estimados</Metadata>
                    )}
                    {typeof moduleCount === 'number' && (
                        <Metadata icon={LuLayers3}>{pluralize(moduleCount, 'módulo', 'módulos')}</Metadata>
                    )}
                </div>
            )}
            <Link to={`/cursos/${course.slug}`} className={estilos.linkAcao}>
                {actionLabel} <LuArrowRight aria-hidden='true' className={estilos.iconeAvancar} />
            </Link>
        </CartaoVidro>
    )
}
