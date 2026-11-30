import { type Variants } from 'framer-motion'
import { LuCodeXml, LuCompass, LuPanelsTopLeft, LuLightbulb } from 'react-icons/lu'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { EtiquetaSecao } from '../interface/EtiquetaSecao'
import type { IconType } from 'react-icons'
import estilos from './TrilhasAprendizado.module.css'

type EtapaTrilhaTipo = {
    id: string
    titulo: string
    descricao: string
    icone: string
    cor: 'gradienteAzul' | 'gradienteCeu' | 'gradienteCeuInvertido' | 'gradienteUva'
}

const etapasTrilha: EtapaTrilhaTipo[] = [
    {
        id: 'comecando-do-zero-e-logica',
        titulo: 'Começando do Zero e Lógica',
        descricao: 'Uma base acolhedora para entender como resolver problemas passo a passo.',
        icone: 'Compass',
        cor: 'gradienteAzul'
    },
    {
        id: 'html-e-css',
        titulo: 'HTML e CSS',
        descricao: 'Estrutura e estilo para criar as primeiras páginas da web.',
        icone: 'Layout',
        cor: 'gradienteCeu'
    },
    {
        id: 'javascript-essencial',
        titulo: 'JavaScript Essencial',
        descricao: 'Os fundamentos da linguagem para dar comportamento às páginas.',
        icone: 'Code2',
        cor: 'gradienteCeuInvertido'
    },
    {
        id: 'interatividade-e-projeto',
        titulo: 'Interatividade e Projeto',
        descricao: 'Aplique o que aprendeu em uma experiência interativa guiada.',
        icone: 'Lightbulb',
        cor: 'gradienteUva'
    }
]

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

const icones: Record<string, IconType> = {
    Code2: LuCodeXml,
    Compass: LuCompass,
    Layout: LuPanelsTopLeft,
    Lightbulb: LuLightbulb
}

export function TrilhasAprendizado() {
    return (
        <section className={estilos.conteiner}>
            <div className={estilos.conteinerEscolhaOnde}>
                <EtiquetaSecao>Trilhas de aprendizado</EtiquetaSecao>
                <h2 className={estilos.tituloEscolhaOnde}>Escolha por onde começar.</h2>
                <p className={estilos.textoPrimeiraVersao}>
                    A primeira versão do LearnDev começa por lógica e avança até um projeto com JavaScript,
                    sempre com foco em fundamentos.
                </p>
            </div>

            <motion.div
                initial='hidden'
                whileInView='show'
                viewport={aparecerUmaVez}
                variants={animacaoEmSequencia(0.08)}
                className={estilos.conteinerIcone}
            >
                {etapasTrilha.map((etapa) => {
                    const Icone = icones[etapa.icone]
                    return (
                        <motion.div
                            key={etapa.id}
                            variants={surgirDeBaixo}
                            whileHover={{ y: -8, rotate: -1 }}
                            transition={{ type: 'spring', stiffness: 250, damping: 18 }}
                            className={estilos.conteinerVerTrilhas}
                        >
                            <div
                                className={`${estilos.conteinerItem} ${estilos[etapa.cor]} ${estilos.conteinerLinha}`}
                            >
                                <Icone className={estilos.icone} />
                            </div>
                            <h3 className={estilos.subtituloTitulo}>{etapa.titulo}</h3>
                            <p className={estilos.textoDescricao}>{etapa.descricao}</p>
                            <Link to='/trilhas' className={estilos.linkVerTrilhas}>
                                Ver trilhas →
                            </Link>
                        </motion.div>
                    )
                })}
            </motion.div>
        </section>
    )
}
