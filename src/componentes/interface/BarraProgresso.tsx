import { motion } from 'framer-motion'
import estilos from './BarraProgresso.module.css'

interface ProgressBarProps {
    value?: number
    max?: number
    ariaLabel?: string
    trackClassName?: string
    barClassName?: string
    className?: string
}

export function BarraProgresso({
    value = 0,
    max = 100,
    ariaLabel = 'Progresso',
    trackClassName = estilos.trilho,
    barClassName,
    className
}: ProgressBarProps) {
    const safeMax = Number.isFinite(max) && max > 0 ? max : 0
    const numericValue = Number.isFinite(value) ? value : 0
    const safeValue = safeMax ? Math.min(safeMax, Math.max(0, numericValue)) : 0
    const pct = safeMax ? Math.round((safeValue / safeMax) * 100) : 0

    return (
        <div
            role='progressbar'
            aria-label={ariaLabel}
            aria-valuemin={0}
            aria-valuemax={safeMax}
            aria-valuenow={safeValue}
            aria-valuetext={`${pct}%`}
            className={[estilos.conteiner, trackClassName, className].filter(Boolean).join(' ')}
        >
            <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: `${pct}%` }}
                viewport={{ once: true }}
                transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
                className={[estilos.conteinerRotulo, barClassName].filter(Boolean).join(' ')}
            >
                <span className={estilos.rotulo} />
            </motion.div>
        </div>
    )
}
