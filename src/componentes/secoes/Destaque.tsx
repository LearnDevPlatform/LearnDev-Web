import { type Variants } from 'framer-motion'
import { LuArrowRight, LuCompass, LuGraduationCap } from 'react-icons/lu'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { Botao } from '../interface/Botao'
import { IlustracaoDestaque } from '../ilustracoes/IlustracaoDestaque'
import { Estrela } from '../ilustracoes/Rabiscos'
import type { MouseEvent } from 'react'
import estilos from './Destaque.module.css'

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

export function Destaque() {
    const ref = useRef<HTMLDivElement | null>(null)
    const x = useMotionValue(0)
    const y = useMotionValue(0)
    const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [8, -8]), { stiffness: 150, damping: 20 })
    const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-8, 8]), { stiffness: 150, damping: 20 })

    function handleMouseMove(event: MouseEvent<HTMLDivElement>): void {
        const element = ref.current
        if (!element) return

        const rect = element.getBoundingClientRect()
        x.set((event.clientX - rect.left) / rect.width - 0.5)
        y.set((event.clientY - rect.top) / rect.height - 0.5)
    }

    function handleMouseLeave(): void {
        x.set(0)
        y.set(0)
    }

    return (
        <section id='inicio' className={estilos.conteiner}>
            <div className={estilos.conteinerEstrela}>
                <Estrela className={estilos.estrela} />
            </div>

            <div className={estilos.conteinerIcone}>
                <motion.div initial='hidden' animate='show' variants={animacaoEmSequencia()}>
                    <motion.div variants={surgirDeBaixo} className={estilos.conteinerAprendizadoEstruturado}>
                        <LuGraduationCap className={estilos.icone} />
                        <span className={estilos.rotuloAprendizadoEstruturado}>
                            Aprendizado estruturado para iniciantes
                        </span>
                    </motion.div>

                    <motion.h1 variants={surgirDeBaixo} className={estilos.tituloJornadaDominar}>
                        Sua jornada para dominar{' '}
                        <span className={estilos.rotuloProgramacao}>programação</span> começa aqui.
                    </motion.h1>

                    <motion.p variants={surgirDeBaixo} className={estilos.textoLearndevPlataforma}>
                        O LearnDev é uma plataforma de programação para iniciantes: aprenda lógica de
                        programação, desenvolvimento web, HTML, CSS e JavaScript com aulas interativas e
                        exercícios práticos.
                    </motion.p>

                    <motion.div variants={surgirDeBaixo} className={estilos.conteinerComecarAgora}>
                        <Botao as={Link} to='/cadastro' icon={LuArrowRight}>
                            Começar agora
                        </Botao>
                        <Botao as={Link} to='/trilhas' variant='secondary' icon={LuCompass}>
                            Explorar trilhas
                        </Botao>
                    </motion.div>
                </motion.div>

                <motion.div
                    ref={ref}
                    onMouseMove={handleMouseMove}
                    onMouseLeave={handleMouseLeave}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    style={{ perspective: 1000 }}
                >
                    <IlustracaoDestaque style={{ rotateX, rotateY }} />
                </motion.div>
            </div>
        </section>
    )
}
