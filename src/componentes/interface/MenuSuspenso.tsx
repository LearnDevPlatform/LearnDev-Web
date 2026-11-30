import { LuCheck, LuChevronDown } from 'react-icons/lu'
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import estilos from './MenuSuspenso.module.css'

interface DropdownProps {
    options: string[]
    value: string
    onChange: (value: string) => void
}

export function MenuSuspenso({ options, value, onChange }: DropdownProps) {
    const [open, setOpen] = useState(false)
    const ref = useRef<HTMLDivElement | null>(null)

    useEffect(() => {
        function onClick(event: MouseEvent) {
            if (ref.current && event.target instanceof Node && !ref.current.contains(event.target))
                setOpen(false)
        }
        document.addEventListener('mousedown', onClick)
        return () => document.removeEventListener('mousedown', onClick)
    }, [])

    return (
        <div className={estilos.conteiner} ref={ref}>
            <button type='button' onClick={() => setOpen((v) => !v)} className={estilos.botaoValor}>
                {value}
                <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
                    <LuChevronDown className={estilos.icone} />
                </motion.span>
            </button>
            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0, y: -8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -8, scale: 0.96 }}
                        transition={{ duration: 0.15 }}
                        className={estilos.conteinerConcluido}
                    >
                        {options.map((opt) => (
                            <button
                                type='button'
                                key={opt}
                                onClick={() => {
                                    onChange(opt)
                                    setOpen(false)
                                }}
                                className={estilos.botaoConcluido}
                            >
                                {opt}
                                {opt === value && <LuCheck className={estilos.iconeConcluido} />}
                            </button>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}
