import { motion } from 'framer-motion'
import type { HTMLMotionProps } from 'framer-motion'
import type { ReactNode } from 'react'
import estilos from './CartaoVidro.module.css'

const tones = {
    light: estilos.tomClaro,
    dark: estilos.tomEscuro
}

type GlassCardTone = keyof typeof tones

interface GlassCardProps extends HTMLMotionProps<'div'> {
    children: ReactNode
    tone?: GlassCardTone
    hover?: boolean
}

export function CartaoVidro({
    children,
    className,
    tone = 'light',
    hover = true,
    ...props
}: GlassCardProps) {
    return (
        <motion.div
            whileHover={
                hover ? { y: -8, rotate: -1, boxShadow: '0 20px 45px -12px rgba(15,23,42,0.18)' } : undefined
            }
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            className={[estilos.conteiner, tones[tone], className].filter(Boolean).join(' ')}
            {...props}
        >
            {children}
        </motion.div>
    )
}
