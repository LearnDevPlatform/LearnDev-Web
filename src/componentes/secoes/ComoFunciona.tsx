import { type Variants } from 'framer-motion'
import { LuBookOpenCheck, LuCompass, LuRotateCcw } from 'react-icons/lu'
import { motion } from 'framer-motion'
import { EtiquetaSecao } from '../interface/EtiquetaSecao'
import type { IconType } from 'react-icons'
import estilos from './ComoFunciona.module.css'

// Animação de entrada: surge de baixo para cima
const surgirDeBaixo: Variants = {
    hidden: { opacity: 0, y: 32 },
    show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } }
}

// Faz os itens filhos aparecerem um depois do outro
const animacaoEmSequencia = (intervalo = 0.12, atraso = 0): Variants => ({
    hidden: {},
    show: { transition: { staggerChildren: intervalo, delayChildren: atraso } }
})

// A animação acontece uma vez, quando a seção aparece na tela
const aparecerUmaVez = { once: true, amount: 0.25 }

type PassoTipo = {
    icone: IconType
    titulo: string
    descricao: string
}

const passos: PassoTipo[] = [
    {
        icone: LuCompass,
        titulo: 'Escolha seu ponto de partida',
        descricao: 'Comece pela base e siga uma sequência pensada para quem ainda está aprendendo.'
    },
    {
        icone: LuBookOpenCheck,
        titulo: 'Aprenda e pratique',
        descricao: 'Cada aula une explicação, exemplo, prática guiada e uma atividade para aplicar o conceito.'
    },
    {
        icone: LuRotateCcw,
        titulo: 'Revise com propósito',
        descricao: 'Os conceitos que precisarem de atenção serão organizados para uma nova tentativa no momento certo.'
    }
]

export function ComoFunciona() {
    return (
        <section id='como-funciona' className={estilos.conteiner}>
            <div className={estilos.conteinerAulaPensada}>
                <EtiquetaSecao>Como funciona</EtiquetaSecao>
                <h2 className={estilos.tituloAulaPensada}>Uma aula pensada para você entender de verdade.</h2>
            </div>

            <motion.div
                initial='hidden'
                whileInView='show'
                viewport={aparecerUmaVez}
                variants={animacaoEmSequencia(0.18)}
                className={estilos.conteinerElemento}
            >
                <div className={estilos.conteinerItem} />
                {passos.map((passo, i) => (
                    <motion.div
                        key={passo.titulo}
                        variants={surgirDeBaixo}
                        whileHover={{ rotate: [0, -2, 2, 0], y: -6 }}
                        transition={{ duration: 0.4 }}
                        className={estilos.conteinerPasso}
                    >
                        <div className={estilos.conteinerLinha}>
                            <passo.icone className={estilos.elemento} />
                        </div>
                        <span className={estilos.rotuloPasso}>PASSO 0{i + 1}</span>
                        <h3 className={estilos.subtituloTitulo}>{passo.titulo}</h3>
                        <p className={estilos.textoDescricao}>{passo.descricao}</p>
                    </motion.div>
                ))}
            </motion.div>
        </section>
    )
}
