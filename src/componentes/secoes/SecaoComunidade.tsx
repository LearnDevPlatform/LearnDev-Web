import { LuMessageCircleHeart, LuShieldCheck, LuUsersRound } from 'react-icons/lu'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { EtiquetaSecao } from '../interface/EtiquetaSecao'
import estilos from './SecaoComunidade.module.css'

export function SecaoComunidade() {
    return (
        <section id='comunidade' className={estilos.conteiner}>
            <div className={estilos.conteinerNinguemAprende}>
                <EtiquetaSecao>Comunidade</EtiquetaSecao>
                <h2 className={estilos.tituloNinguemAprende}>Ninguém aprende sozinho.</h2>
                <p className={estilos.textoEspacoApoio}>
                    Um espaço de apoio para perguntar, compartilhar descobertas e aprender com respeito.
                </p>
            </div>

            <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className={estilos.conteinerIcone}
            >
                <div className={estilos.conteinerPerguntasApoio}>
                    <div>
                        <LuUsersRound className={estilos.icone} />
                        <p className={estilos.textoPerguntasApoio}>Perguntas e apoio</p>
                    </div>
                    <div>
                        <LuMessageCircleHeart className={estilos.iconeConteiner} />
                        <p className={estilos.textoPerguntasApoio}>Conversas construtivas</p>
                    </div>
                    <div>
                        <LuShieldCheck className={estilos.iconeEscudo} />
                        <p className={estilos.textoPerguntasApoio}>Ambiente respeitoso</p>
                    </div>
                </div>
                <div className={estilos.conteinerTextoComunidadeSera}>
                    <p className={estilos.textoComunidadeSera}>
                        A comunidade será ativada nas próximas etapas do projeto. Ainda não há publicações
                        disponíveis.
                    </p>
                    <Link to='/comunidade' className={estilos.linkConhecerComunidade}>
                        Conhecer a comunidade →
                    </Link>
                </div>
            </motion.div>
        </section>
    )
}
