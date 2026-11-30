import { MdMenuBook, MdCheckCircleOutline, MdGroups } from 'react-icons/md'
import { MolduraPagina, IntroducaoPagina } from '../../componentes/interface/MolduraPagina'
// Importado depois da MolduraPagina para que o espaçamento desta página prevaleça
import estilos from './Sobre.module.css'

import fotoAndre from '../../assets/imagens/andre.jpg'
import fotoGuilherme from '../../assets/imagens/guilherme.jpg'

// Integrantes do grupo (foto e nome completo)
const integrantes = [
    {
        nome: 'André Monteiro Paiva',
        funcao: 'Desenvolvedor web e mobile da plataforma.',
        foto: fotoAndre
    },
    {
        nome: 'Guilherme Marques dos Santos',
        funcao: 'Desenvolvedor web e mobile da plataforma.',
        foto: fotoGuilherme
    }
]

const objetivos = [
    'Facilitar o aprendizado de programação para iniciantes.',
    'Organizar o conteúdo em trilhas, cursos, módulos e aulas.',
    'Oferecer atividades e exercícios práticos.',
    'Acompanhar o progresso do estudante.',
    'Permitir interação entre usuários por meio da comunidade.'
]

const funcionalidades = [
    'Cadastro e autenticação',
    'Verificação de e-mail',
    'Trilhas e cursos',
    'Aulas e conteúdo educacional',
    'Atividades e exercícios práticos',
    'Acompanhamento de progresso',
    'Perfis públicos',
    'Busca de usuários',
    'Seguidores',
    'Notificações',
    'Comunidade com posts e respostas',
    'Denúncias e moderação',
    'Foto de perfil'
]

export function Sobre() {
    return (
        <MolduraPagina className={estilos.moldura}>
            <IntroducaoPagina
                eyebrow='Institucional'
                title='Sobre o LearnDev'
                description='Conheça a proposta, os objetivos e as pessoas responsáveis pelo desenvolvimento da plataforma.'
            />

            {/* Resumo do projeto */}
            <section className={estilos.cartao}>
                <div className={estilos.cabecalhoCartao}>
                    <div className={estilos.caixaIcone}>
                        <MdMenuBook className={estilos.icone} />
                    </div>
                    <div>
                        <h2 className={estilos.titulo}>Uma jornada estruturada para aprender</h2>
                        <p className={estilos.resumo}>
                            O LearnDev é uma plataforma educacional voltada principalmente para pessoas com pouco ou
                            nenhum conhecimento em programação. Seu objetivo é conduzir o usuário desde os conceitos
                            fundamentais até conhecimentos mais avançados de desenvolvimento, utilizando aulas, vídeos,
                            explicações, exercícios, questionários e acompanhamento de progresso.
                        </p>
                    </div>
                </div>
            </section>

            <div className={estilos.colunas}>
                <section className={estilos.cartao}>
                    <h2 className={estilos.titulo}>Objetivos</h2>
                    <ul className={estilos.listaObjetivos}>
                        {objetivos.map((objetivo) => (
                            <li key={objetivo} className={estilos.objetivo}>
                                <MdCheckCircleOutline className={estilos.iconeObjetivo} />
                                {objetivo}
                            </li>
                        ))}
                    </ul>
                </section>

                <section className={estilos.cartao}>
                    <h2 className={estilos.titulo}>Funcionalidades principais</h2>
                    <ul className={estilos.listaFuncionalidades}>
                        {funcionalidades.map((funcionalidade) => (
                            <li key={funcionalidade} className={estilos.funcionalidade}>
                                {funcionalidade}
                            </li>
                        ))}
                    </ul>
                </section>
            </div>

            {/* Integrantes do grupo */}
            <section className={`${estilos.cartao} ${estilos.equipe}`}>
                <div className={estilos.cabecalhoCartao}>
                    <div className={estilos.caixaIcone}>
                        <MdGroups className={estilos.icone} />
                    </div>
                    <div>
                        <h2 className={estilos.titulo}>Equipe responsável</h2>
                        <p className={estilos.descricao}>Conheça os desenvolvedores responsáveis pela plataforma.</p>
                    </div>
                </div>

                <div className={estilos.listaIntegrantes}>
                    {integrantes.map((integrante) => (
                        <article key={integrante.nome} className={estilos.integrante}>
                            <img className={estilos.foto} src={integrante.foto} alt={integrante.nome} />
                            <div>
                                <h3 className={estilos.nome}>{integrante.nome}</h3>
                                <p className={estilos.descricao}>{integrante.funcao}</p>
                            </div>
                        </article>
                    ))}
                </div>
            </section>
        </MolduraPagina>
    )
}
