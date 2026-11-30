import { useEffect, useState } from 'react'
import estilos from './Avatar.module.css'

type AvatarSize = 'sm' | 'md' | 'lg'

interface AvatarProps {
    initials: string
    photoURL?: string
    color?: string
    size?: AvatarSize
    ring?: boolean
    className?: string
}

const sizes: Record<AvatarSize, string> = {
    sm: estilos.tamanhoPequeno,
    md: estilos.tamanhoMedio,
    lg: estilos.tamanhoGrande
}

export function Avatar({
    initials,
    photoURL = '',
    color = estilos.cor,
    size = 'md',
    ring = false,
    className
}: AvatarProps) {
    const [imageFailed, setImageFailed] = useState(false)

    useEffect(() => {
        setImageFailed(false)
    }, [photoURL])

    return (
        <div
            className={[estilos.conteiner, sizes[size], color, ring && estilos.conteinerAtivo, className]
                .filter(Boolean)
                .join(' ')}
        >
            {photoURL && !imageFailed ? (
                <img src={photoURL} alt='' onError={() => setImageFailed(true)} className={estilos.imagem} />
            ) : (
                initials
            )}
        </div>
    )
}
