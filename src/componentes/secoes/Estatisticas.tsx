import { type Variants } from 'framer-motion'
import { motion } from 'framer-motion'
import { EtiquetaSecao } from '../interface/EtiquetaSecao'
import { MascoteRobo } from '../ilustracoes/MascoteRobo'
import estilos from './Estatisticas.module.css'
import andrePhoto from '../../assets/imagens/andre.jpg'
import guilhermePhoto from '../../assets/imagens/guilherme.jpg'

const integrantes = [
    {
        nome: 'André Monteiro Paiva',
        funcao: 'Desenvolvedor web e mobile da plataforma.',
        foto: andrePhoto
    },
    {
        nome: 'Guilherme Marques dos Santos',
        funcao: 'Desenvolvedor web e mobile da plataforma.',
        foto: guilhermePhoto
    }
] as const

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

export function Estatisticas() {
    return (
        <section id='sobre' className={estilos.conteiner}>
            <div className={estilos.conteinerTituloFeitoQuem}>
                <motion.div
                    initial='hidden'
                    whileInView='show'
                    viewport={aparecerUmaVez}
                    variants={animacaoEmSequencia(0.15)}
                >
                    <motion.div variants={surgirDeBaixo}>
                        <EtiquetaSecao>Sobre o LearnDev</EtiquetaSecao>
                    </motion.div>
                    <motion.h2 variants={surgirDeBaixo} className={estilos.tituloFeitoQuem}>
                        Feito para quem aprende fazendo.
                    </motion.h2>
                    <motion.p variants={surgirDeBaixo} className={estilos.textoLearndevProjeto}>
                        O LearnDev é um projeto educacional criado para tornar os primeiros passos em
                        programação mais claros. A jornada combina explicação, prática, avaliação diagnóstica
                        e revisão direcionada, respeitando o ritmo de cada pessoa.
                    </motion.p>
                    <motion.p variants={surgirDeBaixo} className={estilos.textoAprenderPraticar}>
                        Aprender, praticar, entender e revisar.
                    </motion.p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={aparecerUmaVez}
                    transition={{ duration: 0.6 }}
                    className={estilos.conteinerMascoteRobo}
                >
                    <MascoteRobo className={estilos.mascoteRobo} />
                </motion.div>
            </div>

            <motion.div
                initial='hidden'
                whileInView='show'
                viewport={aparecerUmaVez}
                variants={animacaoEmSequencia(0.12)}
                className={estilos.conteinerImagem}
            >
                {integrantes.map((integrante) => (
                    <motion.article key={integrante.nome} variants={surgirDeBaixo} className={estilos.conteinerItem}>
                        <img src={integrante.foto} alt={integrante.nome} className={estilos.imagem} />
                        <div>
                            <h3 className={estilos.subtituloNome}>{integrante.nome}</h3>
                            <p className={estilos.textoPermissao}>{integrante.funcao}</p>
                        </div>
                    </motion.article>
                ))}
            </motion.div>
        </section>
    )
}
