import { LuCheck, LuThumbsUp } from 'react-icons/lu'
import type { MouseEventHandler } from 'react'
import estilos from './BotaoUtil.module.css'

interface HelpfulButtonProps {
    isHelpful?: boolean
    count?: number | null
    isLoading?: boolean
    onClick: MouseEventHandler<HTMLButtonElement>
    className?: string
}

function helpfulCountLabel(count: number): string {
    return `${count} ${count === 1 ? 'pessoa marcou como útil' : 'pessoas marcaram como útil'}`
}

export function BotaoUtil({
    isHelpful = false,
    count = null,
    isLoading = false,
    onClick,
    className = ''
}: HelpfulButtonProps) {
    const hasCount = typeof count === 'number' && Number.isInteger(count) && count >= 0

    return (
        <button
            type='button'
            aria-pressed={isHelpful}
            aria-label={isHelpful ? 'Remover marcação útil' : 'Marcar como útil'}
            disabled={isLoading}
            onClick={onClick}
            className={`${estilos.conteiner} ${isHelpful ? estilos.conteinerUtil : estilos.conteinerPadrao} ${className}`}
        >
            {isHelpful ? (
                <LuCheck aria-hidden='true' className={estilos.icone} />
            ) : (
                <LuThumbsUp aria-hidden='true' className={estilos.icone} />
            )}
            <span>{isHelpful ? 'Útil · marcado' : 'Útil'}</span>
            {hasCount && (
                <span className={estilos.rotuloTotal} aria-label={helpfulCountLabel(count ?? 0)}>
                    {count}
                </span>
            )}
        </button>
    )
}
