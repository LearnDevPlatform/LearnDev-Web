import { LuBell, LuCheckCheck, LuUserRound } from 'react-icons/lu'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Avatar } from '../../componentes/interface/Avatar'
import { EstadoVazio } from '../../componentes/interface/EstadoVazio'
import { CartaoVidro } from '../../componentes/interface/CartaoVidro'
import { MolduraPagina, IntroducaoPagina } from '../../componentes/interface/MolduraPagina'
import { useComunidade } from '../../hooks/useComunidade'
import { useNotificacao } from '../../hooks/useNotificacao'
import { useUsuario } from '../../hooks/useUsuario'
import type { NotificacaoTipo, ItemListaNotificacaoTipo } from '../../tipos/Notificacao'
import type { PerfilPublicoTipo } from '../../tipos/Usuario'
import estilos from './Notificacoes.module.css'
import { useFormatacao } from '../../hooks/useFormatacao'

type NotificationsPageState = {
    loading: boolean
    error: string
    entries: ItemListaNotificacaoTipo[]
    unreadCount: number
}

const initialNotificationsState = (): NotificationsPageState => ({
    loading: true,
    error: '',
    entries: [],
    unreadCount: 0
})

function notificationMarkedAsRead(notification: NotificacaoTipo): NotificacaoTipo {
    switch (notification.type) {
        case 'new_follower':
            return { ...notification, read: true }
        case 'followed_user_post':
            return { ...notification, read: true }
        case 'post_reply':
            return { ...notification, read: true }
        case 'helpful_post':
            return { ...notification, read: true }
        case 'helpful_reply':
            return { ...notification, read: true }
    }
}

function notificationTarget(notification: NotificacaoTipo, actor: PerfilPublicoTipo | null): string | null {
    if (notification.type === 'new_follower') {
        return actor ? `/perfil/${encodeURIComponent(actor.username)}` : null
    }
    return `/comunidade/posts/${notification.source.postId}`
}

function notificationText(notification: NotificacaoTipo, actor: PerfilPublicoTipo | null): string {
    const name = actor?.displayName ?? 'Uma pessoa'
    switch (notification.type) {
        case 'new_follower':
            return `${name} começou a seguir você.`
        case 'followed_user_post':
            return `${name} publicou algo novo na comunidade.`
        case 'post_reply':
            return `${name} respondeu à sua publicação.`
        case 'helpful_post':
            return `${name} marcou sua publicação como útil.`
        case 'helpful_reply':
            return `${name} marcou sua resposta como útil.`
    }
}
interface NotificationItemProps {
    entry: ItemListaNotificacaoTipo
    onOpen: (notification: NotificacaoTipo) => void
}

function NotificationItem({ entry, onOpen }: NotificationItemProps) {
    const { formatarDataHora } = useFormatacao()
    const { obterIniciaisAvatar } = useUsuario()
    const { notification, actor } = entry
    const destination = notificationTarget(notification, actor)
    const content = (
        <>
            <Avatar
                initials={obterIniciaisAvatar(actor?.displayName, actor?.username ?? '')}
                photoURL={actor?.photoURL}
                size='md'
            />
            <span className={estilos.rotulo}>
                <span className={estilos.rotuloItem}>
                    <span className={estilos.rotuloDestaque}>{notificationText(notification, actor)}</span>
                </span>
                {actor && <span className={estilos.rotuloDestaqueItem}>@{actor.username}</span>}
                <span className={estilos.rotuloEspaco}>{formatarDataHora(notification.createdAt)}</span>
            </span>
            {!notification.read && <span className={estilos.rotuloNaoLida} aria-label='Não lida' />}
        </>
    )

    if (!destination) {
        return (
            <li
                className={`${estilos.conteiner} ${notification.read ? estilos.conteinerAtivo : estilos.conteinerInativo}`}
            >
                {content}
            </li>
        )
    }

    return (
        <li>
            <Link
                to={destination}
                onClick={() => onOpen(notification)}
                className={`${estilos.linkConteudo} ${notification.read ? estilos.conteinerAtivo : estilos.conteinerInativo}`}
            >
                {content}
            </Link>
        </li>
    )
}

export function Notificacoes() {
    const { getPublicProfilesByUids } = useComunidade()
    const {
        getNotifications,
        getUnreadNotificationCount,
        markAllNotificationsAsRead,
        markNotificationAsRead
    } = useNotificacao()
    const [state, setState] = useState<NotificationsPageState>(initialNotificationsState)
    const [isMarkingAll, setIsMarkingAll] = useState(false)
    const [retry, setRetry] = useState(0)

    useEffect(() => {
        let active = true
        setState(initialNotificationsState())

        async function loadNotifications(): Promise<void> {
            try {
                const [notifications, unreadCount] = await Promise.all([
                    getNotifications(),
                    getUnreadNotificationCount()
                ])
                let actors = new Map<string, PerfilPublicoTipo>()
                try {
                    actors = await getPublicProfilesByUids(
                        notifications.map((notification) => notification.actorUid)
                    )
                } catch {
                    // A notificação permanece disponível mesmo se o perfil público do ator não puder ser carregado.
                }
                if (!active) return
                setState({
                    loading: false,
                    error: '',
                    unreadCount,
                    entries: notifications.map((notification) => ({
                        notification,
                        actor: actors.get(notification.actorUid) ?? null
                    }))
                })
            } catch {
                if (active)
                    setState({
                        ...initialNotificationsState(),
                        loading: false,
                        error: 'Não foi possível carregar suas notificações agora. Tente novamente.'
                    })
            }
        }

        void loadNotifications()
        return () => {
            active = false
        }
    }, [retry])

    function handleOpen(notification: NotificacaoTipo): void {
        if (notification.read) return
        void markNotificationAsRead(notification.id)
            .then((changed) => {
                if (!changed) return
                setState((current) => ({
                    ...current,
                    unreadCount: Math.max(0, current.unreadCount - 1),
                    entries: current.entries.map((entry) =>
                        entry.notification.id === notification.id
                            ? { ...entry, notification: notificationMarkedAsRead(entry.notification) }
                            : entry
                    )
                }))
            })
            .catch(() => {
                // A navegação permanece disponível; a próxima leitura tentará sincronizar o estado.
            })
    }

    async function handleMarkAllAsRead(): Promise<void> {
        if (isMarkingAll || state.unreadCount === 0) return
        setIsMarkingAll(true)
        try {
            await markAllNotificationsAsRead()
            setState((current) => ({
                ...current,
                unreadCount: 0,
                entries: current.entries.map((entry) => ({
                    ...entry,
                    notification: notificationMarkedAsRead(entry.notification)
                }))
            }))
        } catch {
            setState((current) => ({
                ...current,
                error: 'Não foi possível marcar todas as notificações como lidas agora.'
            }))
        } finally {
            setIsMarkingAll(false)
        }
    }

    return (
        <MolduraPagina>
            <div className={estilos.conteinerBotao}>
                <IntroducaoPagina
                    eyebrow='Conta'
                    title='Notificações'
                    description='Acompanhe interações relevantes da comunidade.'
                />
                {state.unreadCount > 0 && (
                    <button
                        type='button'
                        onClick={handleMarkAllAsRead}
                        disabled={isMarkingAll}
                        className={estilos.botao}
                    >
                        <LuCheckCheck aria-hidden='true' className={estilos.icone} />
                        {isMarkingAll ? 'Marcando...' : 'Marcar todas como lidas'}
                    </button>
                )}
            </div>

            <section aria-live='polite' className={estilos.secao}>
                {state.loading ? (
                    <div className={estilos.conteinerCarregandoNotificacoes}>Carregando notificações...</div>
                ) : state.error && state.entries.length === 0 ? (
                    <EstadoVazio
                        icon={LuBell}
                        title='Não foi possível carregar as notificações.'
                        description={state.error}
                        action={
                            <button
                                type='button'
                                onClick={() => setRetry((value) => value + 1)}
                                className={estilos.botaoTentarNovamente}
                            >
                                Tentar novamente
                            </button>
                        }
                    />
                ) : state.entries.length === 0 ? (
                    <EstadoVazio
                        icon={LuBell}
                        title='Você não tem notificações.'
                        description='Quando houver novas interações na comunidade, elas aparecerão aqui.'
                    />
                ) : (
                    <CartaoVidro hover={false} className={estilos.cartao}>
                        {state.error && (
                            <p role='alert' className={estilos.textoAlerta}>
                                {state.error}
                            </p>
                        )}
                        <ol className={estilos.lista}>
                            {state.entries.map((entry) => (
                                <NotificationItem
                                    key={entry.notification.id}
                                    entry={entry}
                                    onOpen={handleOpen}
                                />
                            ))}
                        </ol>
                    </CartaoVidro>
                )}
            </section>
        </MolduraPagina>
    )
}
