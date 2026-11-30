import { type Variants } from 'framer-motion'
import { LuPlus } from 'react-icons/lu'
import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { EtiquetaSecao } from '../interface/EtiquetaSecao'
import estilos from './PerguntasFrequentes.module.css'

type PerguntaTipo = {
    id: number
    pergunta: string
    resposta: string
}

const perguntas: PerguntaTipo[] = [
    {
        id: 1,
        pergunta: 'Preciso ter experiência prévia para começar?',
        resposta: 'Não! O LearnDev foi criado para quem está começando do zero. As trilhas iniciam pelo básico de HTML e CSS e evoluem no seu ritmo.'
    },
    {
        id: 2,
        pergunta: 'Quanto tempo por dia eu preciso dedicar?',
        resposta: 'Você pode estudar no seu próprio ritmo. Cada aula será organizada em partes curtas, para que seja mais fácil retomar de onde parou.'
    },
    {
        id: 3,
        pergunta: 'O LearnDev é gratuito?',
        resposta: 'O escopo e o modelo de acesso do MVP serão definidos junto com a evolução do projeto de TCC.'
    },
    {
        id: 4,
        pergunta: 'Como o meu aprendizado será acompanhado?',
        resposta: 'O LearnDev vai registrar aulas e atividades concluídas, seu avanço percentual e os conceitos que precisam de revisão — sem competição entre estudantes.'
    },
    {
        id: 5,
        pergunta: 'Quais assuntos estarão disponíveis no MVP?',
        resposta: 'O currículo inicial começa com lógica e segue por HTML, CSS e JavaScript. Novas tecnologias ficarão para versões futuras.'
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

interface ItemPerguntaProps {
    item: PerguntaTipo
    aberta: boolean
    aoAlternar: () => void
}

function ItemPergunta({ item, aberta, aoAlternar }: ItemPerguntaProps) {
    return (
        <motion.div variants={surgirDeBaixo} className={estilos.conteiner}>
            <button type='button' onClick={aoAlternar} className={estilos.botao}>
                <span className={estilos.rotuloPergunta}>{item.pergunta}</span>
                <motion.span
                    animate={{ rotate: aberta ? 45 : 0 }}
                    transition={{ duration: 0.25 }}
                    className={estilos.rotulo}
                >
                    <LuPlus className={estilos.icone} />
                </motion.span>
            </button>
            <AnimatePresence initial={false}>
                {aberta && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: 'easeInOut' }}
                        className={estilos.conteinerTextoResposta}
                    >
                        <p className={estilos.textoResposta}>{item.resposta}</p>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    )
}

export function PerguntasFrequentes() {
    const [perguntaAberta, setPerguntaAberta] = useState<number | null>(perguntas[0].id)

    return (
        <section className={estilos.secaoConteinerAindaDuvidas}>
            <div className={estilos.conteinerAindaDuvidas}>
                <EtiquetaSecao>Perguntas frequentes</EtiquetaSecao>
                <h2 className={estilos.tituloAindaDuvidas}>Ainda com dúvidas?</h2>
            </div>

            <motion.div
                initial='hidden'
                whileInView='show'
                viewport={aparecerUmaVez}
                variants={animacaoEmSequencia(0.06)}
                className={estilos.conteinerBloco}
            >
                {perguntas.map((item) => (
                    <ItemPergunta
                        key={item.id}
                        item={item}
                        aberta={perguntaAberta === item.id}
                        aoAlternar={() => setPerguntaAberta(perguntaAberta === item.id ? null : item.id)}
                    />
                ))}
            </motion.div>
        </section>
    )
}
