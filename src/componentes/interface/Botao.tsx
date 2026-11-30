import { type IconType } from 'react-icons'
import { motion } from 'framer-motion'
import type { ElementType, MouseEventHandler, ReactNode } from 'react'
import type { To } from 'react-router-dom'
import estilos from './Botao.module.css'

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'light'
type ButtonSize = 'md' | 'lg'

interface ButtonProps {
    children: ReactNode
    variant?: ButtonVariant
    size?: ButtonSize
    icon?: IconType
    className?: string
    as?: ElementType
    to?: To
    onClick?: MouseEventHandler<HTMLElement>
    disabled?: boolean
    type?: 'button' | 'submit' | 'reset'
}

const variants: Record<ButtonVariant, string> = {
    primary: estilos.variantePrimario,
    secondary: estilos.varianteSecundario,
    outline: estilos.varianteContorno,
    ghost: estilos.varianteFantasma,
    light: estilos.varianteClaro
}

const sizes: Record<ButtonSize, string> = {
    md: estilos.tamanhoMedio,
    lg: estilos.tamanhoGrande
}

export function Botao({
    children,
    variant = 'primary',
    size = 'md',
    icon: Icon,
    className,
    as = 'button',
    ...props
}: ButtonProps) {
    const Comp = as === 'button' ? motion.button : motion.create(as)

    return (
        <Comp
            type={as === 'button' ? 'button' : undefined}
            whileHover={{ scale: 1.045, y: -2 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 400, damping: 15 }}
            className={[estilos.botao, variants[variant], sizes[size], className].filter(Boolean).join(' ')}
            {...props}
        >
            <span className={estilos.rotulo} />
            <span className={estilos.rotuloConteudo}>
                {children}
                {Icon && <Icon className={estilos.icone} />}
            </span>
        </Comp>
    )
}
