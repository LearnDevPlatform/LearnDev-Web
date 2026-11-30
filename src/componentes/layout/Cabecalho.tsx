import { LuBell, LuLayoutDashboard, LuMenu, LuSearch, LuX } from 'react-icons/lu'
import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Botao } from '../interface/Botao'
import { AlternadorTema } from '../interface/ControlesTema'
import { Marca } from './Marca'
import { Avatar } from '../interface/Avatar'
import { useAutenticacao } from '../../hooks/useAutenticacao'
import { useUsuario } from '../../hooks/useUsuario'
import { NOTIFICATIONS_UPDATED_EVENT, useNotificacao } from '../../hooks/useNotificacao'
import type { UsuarioTipo } from '../../tipos/Usuario'
import estilos from './Cabecalho.module.css'

type LinkNavegacaoTipo = {
    rotulo: string
    caminho: string
}

const linksNavegacao: LinkNavegacaoTipo[] = [
    { rotulo: 'Início', caminho: '/' },
    { rotulo: 'Como funciona', caminho: '/#como-funciona' },
    { rotulo: 'Trilhas', caminho: '/trilhas' },
    { rotulo: 'Comunidade', caminho: '/comunidade' },
    { rotulo: 'Sobre', caminho: '/sobre' }
]

interface LinkPerfilProps {
    conta: UsuarioTipo | null
    aoClicar?: () => void
    celular?: boolean
}

// Espaço reservado enquanto o Firebase confere a sessão
function EspacoSessao() {
    return <div aria-label='Carregando sessão' className={estilos.conteiner} />
}

// Link para o perfil do usuário logado (foto, nome e @usuario)
function LinkPerfil({ conta, aoClicar, celular = false }: LinkPerfilProps) {
    const { obterIniciaisAvatar } = useUsuario()
    const nomeUsuario = conta?.usernameNormalized || conta?.username

    if (!nomeUsuario) {
        return (
            <Link to='/dashboard' onClick={aoClicar} className={estilos.linkIrPainel}>
                <LuLayoutDashboard aria-hidden='true' className={estilos.icone} />
                Ir para o painel
            </Link>
        )
    }

    const nomeExibicao = conta?.displayName?.trim() || nomeUsuario
    const iniciais = obterIniciaisAvatar(nomeExibicao, nomeUsuario)

    return (
        <Link
            to={`/perfil/${encodeURIComponent(nomeUsuario)}`}
            onClick={aoClicar}
            className={`${estilos.link} ${celular ? estilos.linkAtivo : estilos.linkInativo}`}
        >
            <Avatar
                size='sm'
                initials={iniciais}
                photoURL={conta?.photoURL ?? ''}
                className={estilos.avatar}
            />
            <span className={estilos.rotulo}>
                <span className={estilos.rotuloNome}>{nomeExibicao}</span>
                <span className={estilos.rotuloItem}>@{nomeUsuario}</span>
            </span>
        </Link>
    )
}

interface LinkNotificacoesProps {
    totalNaoLidas: number
    celular?: boolean
    aoClicar?: () => void
}

// Sino das notificações com a quantidade de não lidas
function LinkNotificacoes({ totalNaoLidas, celular = false, aoClicar }: LinkNotificacoesProps) {
    const texto = totalNaoLidas > 0
        ? `${totalNaoLidas > 9 ? '9+' : totalNaoLidas} notificações não lidas`
        : 'Notificações'

    return (
        <Link
            to='/notificacoes'
            onClick={aoClicar}
            aria-label={texto}
            title='Notificações'
            className={`${estilos.linkNotificacoes} ${celular ? estilos.linkAtivoNotificacoes : estilos.linkInativoNotificacoes}`}
        >
            <LuBell aria-hidden='true' className={estilos.iconeSino} />
            {celular && <span>Notificações</span>}
            {totalNaoLidas > 0 && (
                <span
                    className={`${estilos.rotuloAtivoRotulo} ${celular ? estilos.rotuloAtivo : estilos.rotuloInativo}`}
                >
                    {totalNaoLidas > 9 ? '9+' : totalNaoLidas}
                </span>
            )}
        </Link>
    )
}

export function Cabecalho() {
    const { getUnreadNotificationCount } = useNotificacao()
    const { usuarioFirebase, usuario, carregando } = useAutenticacao()

    // A página foi rolada (o cabeçalho ganha fundo)
    const [rolado, setRolado] = useState(false)
    // Menu do celular aberto ou fechado
    const [menuAberto, setMenuAberto] = useState(false)
    const [totalNaoLidas, setTotalNaoLidas] = useState(0)

    const fecharMenu = () => setMenuAberto(false)

    useEffect(() => {
        const verificarRolagem = () => setRolado(window.scrollY > 24)

        window.addEventListener('scroll', verificarRolagem)
        return () => window.removeEventListener('scroll', verificarRolagem)
    }, [])

    // Busca a quantidade de notificações não lidas (e atualiza quando alguma é lida)
    useEffect(() => {
        const carregarNaoLidas = async () => {
            if (!usuarioFirebase) {
                setTotalNaoLidas(0)
                return
            }
            try {
                setTotalNaoLidas(await getUnreadNotificationCount())
            } catch (error) {
                setTotalNaoLidas(0)
            }
        }

        carregarNaoLidas()
        window.addEventListener(NOTIFICATIONS_UPDATED_EVENT, carregarNaoLidas)
        return () => window.removeEventListener(NOTIFICATIONS_UPDATED_EVENT, carregarNaoLidas)
    }, [usuarioFirebase])

    return (
        <motion.header
            initial={{ y: -30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className={`${estilos.cabecalho} ${estilos.cabecalhoConteiner} ${
                rolado
                    ? `${estilos.rolado} ${estilos.conteinerRolado}`
                    : `${estilos.transparente} ${estilos.conteinerPadrao}`
            }`}
        >
            <nav className={estilos.navegacao}>
                <Marca />

                <div className={estilos.conteinerLinkRotulo}>
                    {linksNavegacao.map((link) => (
                        <Link key={link.rotulo} to={link.caminho} className={estilos.linkRotulo}>
                            {link.rotulo}
                        </Link>
                    ))}
                    <Link
                        to='/usuarios'
                        aria-label='Buscar usuários'
                        title='Buscar usuários'
                        className={estilos.linkBuscarUsuarios}
                    >
                        <LuSearch aria-hidden='true' className={estilos.icone} />
                    </Link>
                </div>

                <div className={estilos.conteinerLinkEntrar}>
                    <AlternadorTema />
                    {carregando ? (
                        <EspacoSessao />
                    ) : usuario ? (
                        <>
                            <LinkNotificacoes totalNaoLidas={totalNaoLidas} />
                            <LinkPerfil conta={usuario} />
                        </>
                    ) : (
                        <>
                            <Link to='/entrar' className={estilos.linkEntrar}>
                                Entrar
                            </Link>
                            <Botao as={Link} to='/cadastro' size='md'>
                                Criar conta
                            </Botao>
                        </>
                    )}
                </div>

                <div className={estilos.conteinerBotaoAbrirMenu}>
                    <AlternadorTema />
                    {!carregando && usuario && <LinkNotificacoes totalNaoLidas={totalNaoLidas} />}
                    <button
                        type='button'
                        aria-label='Abrir menu'
                        className={estilos.botaoAbrirMenu}
                        onClick={() => setMenuAberto(!menuAberto)}
                    >
                        {menuAberto ? <LuX className={estilos.iconeFechar} /> : <LuMenu className={estilos.iconeFechar} />}
                    </button>
                </div>
            </nav>

            <AnimatePresence>
                {menuAberto && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className={`${estilos.menuCelular} ${estilos.menuCelularConteiner}`}
                    >
                        <div className={estilos.conteinerIcone}>
                            {linksNavegacao.map((link) => (
                                <Link
                                    key={link.rotulo}
                                    to={link.caminho}
                                    onClick={fecharMenu}
                                    className={estilos.linkRotuloMenuCelular}
                                >
                                    {link.rotulo}
                                </Link>
                            ))}
                            <Link
                                to='/usuarios'
                                onClick={fecharMenu}
                                className={estilos.linkBuscarUsuariosIcone}
                            >
                                <LuSearch aria-hidden='true' className={estilos.icone} />
                                Buscar usuários
                            </Link>
                            <div className={estilos.conteinerUsuario}>
                                {carregando ? (
                                    <EspacoSessao />
                                ) : usuario ? (
                                    <>
                                        <LinkNotificacoes
                                            totalNaoLidas={totalNaoLidas}
                                            celular
                                            aoClicar={fecharMenu}
                                        />
                                        <LinkPerfil
                                            conta={usuario}
                                            celular
                                            aoClicar={fecharMenu}
                                        />
                                        <Botao
                                            as={Link}
                                            to='/dashboard'
                                            onClick={fecharMenu}
                                            icon={LuLayoutDashboard}
                                        >
                                            Dashboard
                                        </Botao>
                                    </>
                                ) : (
                                    <>
                                        <Link
                                            to='/entrar'
                                            onClick={fecharMenu}
                                            className={estilos.linkEntrarMenuCelular}
                                        >
                                            Entrar
                                        </Link>
                                        <Botao as={Link} to='/cadastro' onClick={fecharMenu}>
                                            Criar conta
                                        </Botao>
                                    </>
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.header>
    )
}
