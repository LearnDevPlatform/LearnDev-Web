import { LuBookOpen, LuRotateCcw } from 'react-icons/lu'
import { motion } from 'framer-motion'
import { JanelaTerminal } from './JanelaTerminal'
import { Pontos, Estrela } from './Rabiscos'
import type { MotionStyle } from 'framer-motion'
import estilos from './IlustracaoDestaque.module.css'

interface HeroIllustrationProps {
    style?: MotionStyle
}

export function IlustracaoDestaque({ style }: HeroIllustrationProps) {
    return (
        <motion.div style={style} className={estilos.conteiner}>
            <div className={estilos.conteinerItem} />

            <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            >
                <JanelaTerminal />
            </motion.div>

            <motion.div
                className={estilos.conteinerIcone}
                animate={{ y: [0, -14, 0], rotate: [0, 6, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
            >
                <LuBookOpen className={estilos.icone} />
            </motion.div>

            <motion.div
                className={estilos.conteinerRotulo}
                animate={{ y: [0, 12, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
            >
                <span className={estilos.rotulo} />
                <span className={estilos.rotuloRitmo}>No seu ritmo</span>
            </motion.div>

            <motion.div
                className={estilos.conteinerTextoQuandoPrecisar}
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut', delay: 0.2 }}
            >
                <LuRotateCcw className={estilos.iconeRepetir} />
                <div>
                    <p className={estilos.textoQuandoPrecisar}>quando precisar</p>
                    <p className={estilos.textoRevisaoGuiada}>Revisão guiada</p>
                </div>
            </motion.div>

            <Estrela className={estilos.estrela} />
            <Estrela className={estilos.estrelaConteiner} />
            <Pontos className={estilos.pontos} />
        </motion.div>
    )
}
