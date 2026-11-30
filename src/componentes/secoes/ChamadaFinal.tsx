import { type Variants } from 'framer-motion'
import { LuArrowRight } from 'react-icons/lu'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Botao } from '../interface/Botao'
import { Rabisco, Estrela } from '../ilustracoes/Rabiscos'
import estilos from './ChamadaFinal.module.css'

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

export function ChamadaFinal() {
    return (
        <section id='comecar' className={estilos.conteiner}>
            <motion.div
                initial='hidden'
                whileInView='show'
                viewport={aparecerUmaVez}
                variants={animacaoEmSequencia(0.15)}
                className={estilos.conteinerEstrela}
            >
                <Estrela className={estilos.estrela} />
                <Estrela className={estilos.estrelaConteiner} />
                <Rabisco className={estilos.rabisco} />

                <motion.h2 variants={surgirDeBaixo} className={estilos.tituloProntoComecar}>
                    Pronto para começar a aprender?
                </motion.h2>
                <motion.p variants={surgirDeBaixo} className={estilos.textoCrieConta}>
                    Crie sua conta para acompanhar seu aprendizado e retomar cada aula com tranquilidade.
                </motion.p>
                <motion.div variants={surgirDeBaixo}>
                    <Botao as={Link} to='/cadastro' variant='light' icon={LuArrowRight}>
                        Criar conta
                    </Botao>
                </motion.div>
            </motion.div>
        </section>
    )
}
