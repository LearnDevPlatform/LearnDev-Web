import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import type { ReactNode } from 'react'
import estilos from './Dica.module.css'

interface TooltipProps {
    label: ReactNode
    children: ReactNode
}

export function Dica({ label, children }: TooltipProps) {
    const [show, setShow] = useState(false)

    return (
        <div
            className={estilos.conteiner}
            onMouseEnter={() => setShow(true)}
            onMouseLeave={() => setShow(false)}
        >
            {children}
            <AnimatePresence>
                {show && (
                    <motion.span
                        initial={{ opacity: 0, y: 6, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.9 }}
                        transition={{ duration: 0.15 }}
                        className={estilos.rotulo}
                    >
                        {label}
                    </motion.span>
                )}
            </AnimatePresence>
        </div>
    )
}
