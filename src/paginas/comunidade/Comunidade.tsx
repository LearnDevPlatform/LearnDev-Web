import { LuArrowRight, LuMessageCircleHeart, LuMessagesSquare, LuPlus } from 'react-icons/lu'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import type { DocumentData, QueryDocumentSnapshot } from 'firebase/firestore'
import { FormularioPublicacao } from '../../componentes/comunidade/FormularioPublicacao'
import { Avatar } from '../../componentes/interface/Avatar'
import { Selo } from '../../componentes/interface/Selo'
import { Etiqueta } from '../../componentes/interface/Etiqueta'
import { EstadoVazio } from '../../componentes/interface/EstadoVazio'
import { CartaoVidro } from '../../componentes/interface/CartaoVidro'
import { MolduraPagina, IntroducaoPagina } from '../../componentes/interface/MolduraPagina'
import { useComunidade } from '../../hooks/useComunidade'
import { useUsuario } from '../../hooks/useUsuario'
import type {
    PublicacaoTipo,
    DadosPublicacaoTipo,
    PublicacaoCriadaTipo,
    CategoriaPublicacaoTipo
} from '../../tipos/Comunidade'
import type { PerfilPublicoTipo } from '../../tipos/Usuario'
import estilos from './Comunidade.module.css'
import { useFormatacao } from '../../hooks/useFormatacao'

type CommunityPageState = {
    loading: boolean
    error: boolean
    posts: PublicacaoTipo[]
    authors: Map<string, PerfilPublicoTipo>
    nextCursor: QueryDocumentSnapshot<DocumentData> | null
    hasMore: boolean
    loadingMore: boolean
}

const initialCommunityState = (): CommunityPageState => ({
    loading: true,
    error: false,
    posts: [],
    authors: new Map(),
    nextCursor: null,
    hasMore: false,
    loadingMore: false
})

function postTypeLabel(type: CategoriaPublicacaoTipo): string {
    return type === 'question' ? 'Pergunta' : 'Discussão'
}

function excerpt(value: string, maxLength = 220): string {
    const text = value.replace(/\s+/g, ' ').trim()
    return text.length > maxLength ? `${text.slice(0, maxLength).trimEnd()}…` : text
}
interface PostAuthorProps {
    profile: PerfilPublicoTipo | undefined
}

function PostAuthor({ profile }: PostAuthorProps) {
    const { obterIniciaisAvatar } = useUsuario()
    if (!profile) return <span className={estilos.conteiner}>Autor indisponível</span>

    return (
        <Link to={`/perfil/${profile.username}`} className={estilos.link}>
            <Avatar
                initials={obterIniciaisAvatar(profile.displayName, profile.username)}
                photoURL={profile.photoURL}
                size='sm'
            />
            <span className={estilos.rotulo}>
                <span className={estilos.rotuloNome}>{profile.displayName}</span>
                <span className={estilos.rotuloItem}>@{profile.username}</span>
            </span>
        </Link>
    )
}
interface PostCardProps {
    post: PublicacaoTipo
    author: PerfilPublicoTipo | undefined
}

function PostCard({ post, author }: PostCardProps) {
    const { formatarDataHora } = useFormatacao()
    return (
        <CartaoVidro hover className={estilos.cartao}>
            <div className={estilos.conteinerTexto}>
                <Selo color={post.type === 'question' ? 'blue' : 'purple'}>{postTypeLabel(post.type)}</Selo>
                <p className={estilos.texto}>{formatarDataHora(post.createdAt)}</p>
            </div>
            <Link to={`/comunidade/posts/${post.id}`} className={estilos.linkTitulo}>
                <h2 className={estilos.titulo}>{post.title}</h2>
                <p className={estilos.textoCartao}>{excerpt(post.body)}</p>
            </Link>
            {post.tags.length > 0 && (
                <div className={estilos.conteinerEtiqueta}>
                    {post.tags.map((tag) => (
                        <Etiqueta key={tag}>{tag}</Etiqueta>
                    ))}
                </div>
            )}
            <div className={estilos.conteinerLinkLerPublicacao}>
                <PostAuthor profile={author} />
                <Link to={`/comunidade/posts/${post.id}`} className={estilos.linkLerPublicacao}>
                    Ler publicação <LuArrowRight aria-hidden='true' className={estilos.icone} />
                </Link>
            </div>
        </CartaoVidro>
    )
}

export function Comunidade() {
    const { createPost, getPosts, getPublicProfilesByUids } = useComunidade()
    const navigate = useNavigate()
    const [state, setState] = useState<CommunityPageState>(initialCommunityState)
    const [isComposerOpen, setIsComposerOpen] = useState(false)
    const [retry, setRetry] = useState(0)

    useEffect(() => {
        let active = true
        setState(initialCommunityState())

        async function loadInitialPosts(): Promise<void> {
            try {
                const result = await getPosts()
                let authors = new Map<string, PerfilPublicoTipo>()
                try {
                    authors = await getPublicProfilesByUids(result.posts.map((post) => post.authorUid))
                } catch {
                    // A listagem continua útil mesmo se um perfil público estiver indisponível.
                }
                if (active)
                    setState({
                        loading: false,
                        error: false,
                        posts: result.posts,
                        authors,
                        nextCursor: result.nextCursor,
                        hasMore: result.hasMore,
                        loadingMore: false
                    })
            } catch {
                if (active) setState({ ...initialCommunityState(), loading: false })
            }
        }

        void loadInitialPosts()
        return () => {
            active = false
        }
    }, [retry])

    async function handleLoadMore(): Promise<void> {
        if (state.loadingMore || !state.hasMore || !state.nextCursor) return
        setState((current) => ({ ...current, loadingMore: true }))

        try {
            const result = await getPosts({ cursor: state.nextCursor })
            let authors = new Map<string, PerfilPublicoTipo>()
            try {
                authors = await getPublicProfilesByUids(result.posts.map((post) => post.authorUid))
            } catch {
                // Os cards usam um fallback neutro quando os perfis públicos não puderem ser lidos.
            }
            setState((current) => {
                const knownIds = new Set(current.posts.map((post) => post.id))
                const posts = [...current.posts, ...result.posts.filter((post) => !knownIds.has(post.id))]
                const mergedAuthors = new Map(current.authors)
                authors.forEach((profile, uid) => mergedAuthors.set(uid, profile))
                return {
                    ...current,
                    error: false,
                    posts,
                    authors: mergedAuthors,
                    nextCursor: result.nextCursor,
                    hasMore: result.hasMore,
                    loadingMore: false
                }
            })
        } catch {
            setState((current) => ({ ...current, loadingMore: false, error: true }))
        }
    }

    function handleCreatePost(values: DadosPublicacaoTipo): Promise<PublicacaoCriadaTipo> {
        // A criação também aciona, pelo communityService, a API documentada de notificações com o ID do post persistido.
        return createPost(values)
    }

    function handlePostCreated(post: PublicacaoCriadaTipo): void {
        navigate(`/comunidade/posts/${post.id}`)
    }

    return (
        <MolduraPagina>
            <div className={estilos.conteinerBotao}>
                <IntroducaoPagina
                    eyebrow='Comunidade'
                    title='Aprenda junto com outras pessoas'
                    description='Compartilhe dúvidas e discussões de forma respeitosa enquanto desenvolve seus conhecimentos.'
                />
                <button
                    type='button'
                    onClick={() => setIsComposerOpen((current) => !current)}
                    className={estilos.botao}
                >
                    <LuPlus aria-hidden='true' className={estilos.icone} />
                    {isComposerOpen ? 'Fechar formulário' : 'Criar publicação'}
                </button>
            </div>

            {isComposerOpen && (
                <CartaoVidro hover={false} className={estilos.cartaoInicieConversa}>
                    <p className={estilos.textoNovaPublicacao}>Nova publicação</p>
                    <h2 className={estilos.tituloInicieConversa}>Inicie uma conversa</h2>
                    <p className={estilos.textoEscrevaPergunta}>
                        Escreva uma pergunta ou discussão. O conteúdo será exibido como texto, sem
                        interpretação de HTML.
                    </p>
                    <div className={estilos.conteinerFormularioPublicacao}>
                        <FormularioPublicacao
                            onSubmit={handleCreatePost}
                            onCreated={handlePostCreated}
                            onCancel={() => setIsComposerOpen(false)}
                        />
                    </div>
                </CartaoVidro>
            )}

            {state.loading ? (
                <div className={estilos.conteinerCarregandoPublicacoes}>Carregando publicações...</div>
            ) : state.error && state.posts.length === 0 ? (
                <EstadoVazio
                    icon={LuMessageCircleHeart}
                    title='Não foi possível carregar a comunidade.'
                    description='Tente novamente em alguns instantes.'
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
            ) : state.posts.length === 0 ? (
                <EstadoVazio
                    icon={LuMessagesSquare}
                    title='Ainda não há publicações.'
                    description='Seja a primeira pessoa a iniciar uma discussão.'
                    action={
                        <button
                            type='button'
                            onClick={() => setIsComposerOpen(true)}
                            className={estilos.botaoCriarPublicacao}
                        >
                            <LuPlus aria-hidden='true' className={estilos.icone} />
                            Criar publicação
                        </button>
                    }
                />
            ) : (
                <div className={estilos.conteinerFoiPossivel}>
                    {state.error && (
                        <div role='alert' className={estilos.conteinerAlerta}>
                            Não foi possível carregar mais publicações agora. Você pode tentar novamente.
                        </div>
                    )}
                    <div className={estilos.conteinerPublicacaoCartao}>
                        {state.posts.map((post) => (
                            <PostCard key={post.id} post={post} author={state.authors.get(post.authorUid)} />
                        ))}
                    </div>
                    {state.hasMore && (
                        <div className={estilos.conteinerLinha}>
                            <button
                                type='button'
                                onClick={handleLoadMore}
                                disabled={state.loadingMore}
                                className={estilos.botaoArredondado}
                            >
                                {state.loadingMore ? 'Carregando...' : 'Carregar mais'}
                            </button>
                        </div>
                    )}
                </div>
            )}
        </MolduraPagina>
    )
}
