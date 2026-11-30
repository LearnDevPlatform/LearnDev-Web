import { Link } from 'react-router-dom'
import { Marca } from './Marca'
import estilos from './Rodape.module.css'

type LinkRodapeTipo = {
    rotulo: string
    caminho: string
}

const linksRodape: LinkRodapeTipo[] = [
    { rotulo: 'Início', caminho: '/' },
    { rotulo: 'Trilhas', caminho: '/trilhas' },
    { rotulo: 'Comunidade', caminho: '/comunidade' },
    { rotulo: 'Como funciona', caminho: '/#como-funciona' },
    { rotulo: 'Sobre', caminho: '/sobre' }
]

export function Rodape() {
    return (
        <footer className={estilos.conteiner}>
            <div className={estilos.conteinerTextoPlataformaEducacional}>
                <div className={estilos.conteiner3}>
                    <Marca clara />
                    <p className={estilos.textoPlataformaEducacional}>
                        Uma plataforma educacional para aprender programação com clareza, prática e
                        acompanhamento individual.
                    </p>
                </div>

                <div>
                    <p className={estilos.textoNavegacao}>Navegação</p>
                    <ul className={estilos.lista}>
                        {linksRodape.map((link) => (
                            <li key={link.caminho}>
                                <Link to={link.caminho} className={estilos.linkRotulo}>
                                    {link.rotulo}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            <div className={estilos.conteinerTexto}>
                <p>© {new Date().getFullYear()} LearnDev. Todos os direitos reservados.</p>
                <p className={estilos.texto}>
                    <Link to='/termos' className={estilos.linkTermosUso}>
                        Termos de uso
                    </Link>
                    <Link to='/privacidade' className={estilos.linkTermosUso}>
                        Privacidade
                    </Link>
                </p>
            </div>
        </footer>
    )
}
