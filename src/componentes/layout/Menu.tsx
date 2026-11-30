import { type IconType } from 'react-icons'
import {
    LuChartColumn,
    LuBell,
    LuBookOpen,
    LuLogOut,
    LuMenu as IconeMenu,
    LuMessageCircle,
    LuSearch,
    LuSettings,
    LuShieldCheck,
    LuX
} from 'react-icons/lu'
import { useContext, useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Marca } from './Marca'
import { LayoutContexto } from '../../contextos/LayoutContexto'
import { useAutenticacao } from '../../hooks/useAutenticacao'
import { AlternadorTema } from '../interface/ControlesTema'
import { NOTIFICATIONS_UPDATED_EVENT, useNotificacao } from '../../hooks/useNotificacao'
import estilos from './Menu.module.css'

type ItemNavegacaoTipo = {
    rotulo: string
    caminho: string
    icone: IconType
}

interface NavegacaoProps {
    podeModerar: boolean
    totalNaoLidas: number
    aoNavegar?: () => void
    compacto?: boolean
}

const itensNavegacao: ItemNavegacaoTipo[] = [
    { rotulo: 'Painel', caminho: '/dashboard', icone: LuChartColumn },
    { rotulo: 'Trilhas', caminho: '/trilhas', icone: LuBookOpen },
    { rotulo: 'Progresso', caminho: '/progresso', icone: LuChartColumn },
    { rotulo: 'Comunidade', caminho: '/comunidade', icone: LuMessageCircle },
    { rotulo: 'Notificações', caminho: '/notificacoes', icone: LuBell },
    { rotulo: 'Pessoas', caminho: '/usuarios', icone: LuSearch }
]

// Links da área logada (o link da página atual fica destacado)
function Navegacao({ podeModerar, totalNaoLidas, aoNavegar, compacto = false }: NavegacaoProps) {

    const location = useLocation()

    const itens = podeModerar
        ? [...itensNavegacao, { rotulo: 'Moderação', caminho: '/moderacao', icone: LuShieldCheck }]
        : itensNavegacao

    return (
        <nav className={estilos.conteiner} aria-label='Navegação da área do estudante'>
            {itens.map((item) => {
                const Icone = item.icone
                const ativo = location.pathname.startsWith(item.caminho)

                return (
                    <Link
                        key={item.caminho}
                        to={item.caminho}
                        onClick={aoNavegar}
                        className={`${estilos.link} ${compacto ? estilos.linkCompacto : estilos.linkPadrao} ${estilos.linkArea} ${
                            ativo ? estilos.linkAtivo : estilos.linkInativo
                        }`}
                    >
                        <Icone className={estilos.icone} />
                        <span>{item.rotulo}</span>
                        {item.caminho === '/notificacoes' && totalNaoLidas > 0 && (
                            <span className={estilos.rotulo}>{totalNaoLidas > 9 ? '9+' : totalNaoLidas}</span>
                        )}
                    </Link>
                )
            })}
        </nav>
    )
}

// Menu da área logada: lateral fixa no computador e menu suspenso no celular
export function Menu() {
    const { getUnreadNotificationCount } = useNotificacao()

    // Menu aberto ou fechado (compartilhado pelo LayoutContexto)
    const { menuAbertoContexto, setMenuAbertoContexto } = useContext(LayoutContexto)

    const controlarMenu = () => setMenuAbertoContexto(!menuAbertoContexto)
    const fecharMenu = () => setMenuAbertoContexto(false)

    const [saindo, setSaindo] = useState(false)
    const [totalNaoLidas, setTotalNaoLidas] = useState(0)
    const navegacao = useNavigate()

    // Obtém a função deslogar e os dados do usuário
    const { usuario, deslogar, usuarioFirebase } = useAutenticacao()

    // Moderadores e administradores também veem o link da moderação
    const podeModerar = usuario?.role === 'moderator' || usuario?.role === 'admin'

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

    const sair = async () => {
        setSaindo(true)
        await deslogar()
        fecharMenu()
        setSaindo(false)
        navegacao('/', { replace: true })
    }

    return (
        <>
            <aside className={estilos.lateral}>
                <Marca className={estilos.marca} />
                <Navegacao podeModerar={podeModerar} totalNaoLidas={totalNaoLidas} compacto />
                <div className={estilos.conteinerAparencia}>
                    <span>Aparência</span>
                    <AlternadorTema />
                </div>
                <Link to='/configuracoes' className={estilos.linkConfiguracoes}>
                    <LuSettings className={estilos.icone} />
                    Configurações
                </Link>
                <button type='button' onClick={sair} disabled={saindo} className={estilos.botao}>
                    <LuLogOut className={estilos.icone} />
                    {saindo ? 'Saindo...' : 'Sair'}
                </button>
            </aside>

            <header className={estilos.cabecalho}>
                <Marca />
                <div className={estilos.conteinerBotaoAbrirNavegacao}>
                    <AlternadorTema />
                    <button
                        type='button'
                        onClick={controlarMenu}
                        aria-label='Abrir navegação'
                        className={estilos.botaoAbrirNavegacao}
                    >
                        {menuAbertoContexto ? (
                            <LuX className={estilos.iconeFechar} />
                        ) : (
                            <IconeMenu className={estilos.iconeFechar} />
                        )}
                    </button>
                </div>
            </header>

            {menuAbertoContexto && (
                <div className={estilos.conteinerIcone}>
                    <Navegacao
                        podeModerar={podeModerar}
                        totalNaoLidas={totalNaoLidas}
                        aoNavegar={fecharMenu}
                    />
                    <Link to='/configuracoes' onClick={fecharMenu} className={estilos.linkConfiguracoesIcone}>
                        <LuSettings className={estilos.icone} />
                        Configurações
                    </Link>
                    <button type='button' onClick={sair} disabled={saindo} className={estilos.botaoIcone}>
                        <LuLogOut className={estilos.icone} />
                        {saindo ? 'Saindo...' : 'Sair'}
                    </button>
                </div>
            )}
        </>
    )
}
