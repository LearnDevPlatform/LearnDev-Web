import { motion } from 'framer-motion'
import estilos from './JanelaTerminal.module.css'

const lines = [
    { text: 'npm run dev', color: estilos.linhaComando },
    { text: '✔ conectando à sua trilha...', color: estilos.linhaSucesso },
    { text: '✔ preparando sua próxima aula', color: estilos.linhaSucesso },
    { text: '> pronto para aprender 🚀', color: estilos.linhaDestaque }
]

interface TerminalWindowProps {
    className?: string
}

export function JanelaTerminal({ className }: TerminalWindowProps) {
    return (
        <div className={`${estilos.conteiner} ${className ?? ''}`}>
            <div className={estilos.conteinerRotulo}>
                <span className={estilos.rotulo} />
                <span className={estilos.rotuloConteiner} />
                <span className={estilos.rotuloArredondado} />
                <span className={estilos.rotuloTerminal}>terminal</span>
            </div>
            <div className={estilos.conteinerItem}>
                {lines.map((line, i) => (
                    <motion.p
                        key={line.text}
                        initial={{ opacity: 0, x: -10 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.25, duration: 0.4 }}
                        className={line.color}
                    >
                        {line.text}
                    </motion.p>
                ))}
                <span className={estilos.rotuloBloco} />
            </div>
        </div>
    )
}
