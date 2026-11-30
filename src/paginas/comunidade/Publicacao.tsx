import {
    LuCircleCheck,
    LuFileQuestion,
    LuFlag,
    LuLightbulb,
    LuPencil,
    LuSend,
    LuTrash2
} from 'react-icons/lu'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { FormularioPublicacao } from '../../componentes/comunidade/FormularioPublicacao'
import { BotaoUtil } from '../../componentes/comunidade/BotaoUtil'
import { ModalDenuncia } from '../../componentes/comunidade/ModalDenuncia'
import { Avatar } from '../../componentes/interface/Avatar'
import { Selo } from '../../componentes/interface/Selo'
import { Etiqueta } from '../../componentes/interface/Etiqueta'
import { EstadoVazio } from '../../componentes/interface/EstadoVazio'
import { CartaoVidro } from '../../componentes/interface/CartaoVidro'
import { MolduraPagina, IntroducaoPagina } from '../../componentes/interface/MolduraPagina'
import { useAutenticacao } from '../../hooks/useAutenticacao'
import { COMMUNITY_LIMITS, useComunidade } from '../../hooks/useComunidade'
import { useUsuario } from '../../hooks/useUsuario'
import type {
    PublicacaoTipo,
    DadosPublicacaoTipo,
    RespostaTipo,
    EstadoUtilTipo,
    CategoriaPublicacaoTipo,
    MotivoDenunciaTipo,
    AlvoDenunciaTipo
} from '../../tipos/Comunidade'
import type { PerfilPublicoTipo } from '../../tipos/Usuario'
import estilos from './Publicacao.module.css'
import { useFormatacao } from '../../hooks/useFormatacao'

const COMMUNITY_LIMITSFormulario = {
    title: { min: 5, max: 140 },
    postBody: { min: 10, max: 5000 },
    replyBody: { min: 2, max: 3000 },
    tags: { max: 5, tagMax: 30 }
} as const

function normalizeBody(value: string): string {
    return value.trim()
}

const replyBodySchema = z
    .string()
    .transform(normalizeBody)
    .pipe(
        z
            .string()
            .min(
                COMMUNITY_LIMITSFormulario.replyBody.min,
                `A resposta deve ter entre ${COMMUNITY_LIMITSFormulario.replyBody.min} e ${COMMUNITY_LIMITSFormulario.replyBody.max} caracteres.`
            )
            .max(
                COMMUNITY_LIMITSFormulario.replyBody.max,
                `A resposta deve ter entre ${COMMUNITY_LIMITSFormulario.replyBody.min} e ${COMMUNITY_LIMITSFormulario.replyBody.max} caracteres.`
            )
    )

const respostaSchema = z.object({
    body: replyBodySchema
})

type FormValues = z.infer<typeof respostaSchema>

type PostPageState = {
    loading: boolean
    error: boolean
    repliesError: boolean
    post: PublicacaoTipo | null
    replies: RespostaTipo[]
    authors: Map<string, PerfilPublicoTipo>
}

type HelpfulPageState = {
    loading: boolean
    error: string
    post: EstadoUtilTipo & { count: number | null }
    replies: Map<string, EstadoUtilTipo>
}

type ReportSubmission = {
    reason: MotivoDenunciaTipo
    details: string
}

const initialPostState = (): PostPageState => ({
    loading: true,
    error: false,
    repliesError: false,
    post: null,
    replies: [],
    authors: new Map()
})

const initialHelpfulState = (): HelpfulPageState => ({
    loading: true,
    error: '',
    post: { count: null, isHelpful: false, isSaving: false },
    replies: new Map()
})

function postTypeLabel(type: CategoriaPublicacaoTipo): string {
    return type === 'question' ? 'Pergunta' : 'Discussão'
}

function reportTargetKey(target: AlvoDenunciaTipo): string {
    return target.targetType === 'post' ? `post:${target.postId}` : `reply:${target.postId}:${target.replyId}`
}
interface AuthorIdentityProps {
    profile: PerfilPublicoTipo | undefined
}

function AuthorIdentity({ profile }: AuthorIdentityProps) {
    const { obterIniciaisAvatar } = useUsuario()
    if (!profile) return <span className={estilos.conteiner}>Autor indisponível</span>

    return (
        <Link to={`/perfil/${profile.username}`} className={estilos.link}>
            <Avatar
                initials={obterIniciaisAvatar(profile.displayName, profile.username)}
                photoURL={profile.photoURL}
                size='md'
            />
            <span className={estilos.rotulo}>
                <span className={estilos.rotuloNome}>{profile.displayName}</span>
                <span className={estilos.rotuloItem}>@{profile.username}</span>
            </span>
        </Link>
    )
}
interface ReplyComposerProps {
    onSubmit: (body: string) => Promise<void>
}

function ReplyComposer({ onSubmit }: ReplyComposerProps) {
    const [error, setError] = useState('')
    const {
        register,
        handleSubmit,
        reset,
        watch,
        formState: { errors, isSubmitting: isSaving }
    } = useForm<FormValues>({
        resolver: zodResolver(respostaSchema),
        defaultValues: { body: '' }
    })
    const body = watch('body') ?? ''

    async function submitReply({ body: replyBody }: FormValues): Promise<void> {
        if (isSaving) return
        if (typeof replyBody !== 'string') return
        setError('')
        try {
            await onSubmit(replyBody)
            reset({ body: '' })
        } catch (submitError: unknown) {
            setError(
                submitError instanceof Error
                    ? submitError.message
                    : 'Não foi possível enviar sua resposta agora.'
            )
        }
    }

    return (
        <form onSubmit={handleSubmit(submitReply)} noValidate>
            <label className={estilos.rotuloEscrevaResposta}>
                Escreva uma resposta
                <textarea
                    {...register('body', { onChange: () => setError('') })}
                    disabled={isSaving}
                    aria-invalid={errors.body ? 'true' : undefined}
                    aria-describedby={errors.body ? 'reply-body-error' : undefined}
                    required
                    minLength={COMMUNITY_LIMITS.replyBody.min}
                    maxLength={COMMUNITY_LIMITS.replyBody.max}
                    rows={6}
                    placeholder='Compartilhe uma explicação, uma sugestão ou uma pergunta complementar.'
                    className={estilos.areaTexto}
                />
                <span className={estilos.rotuloEscrevaRespostaItem}>
                    {body.length}/{COMMUNITY_LIMITS.replyBody.max}
                </span>
                {errors.body && (
                    <span id='reply-body-error' role='alert' className={estilos.rotuloAlerta}>
                        {errors.body.message}
                    </span>
                )}
            </label>
            {error && (
                <p role='alert' className={estilos.textoAlerta}>
                    {error}
                </p>
            )}
            <button type='submit' disabled={isSaving} className={estilos.botaoEnviar}>
                <LuSend aria-hidden='true' className={estilos.icone} />
                {isSaving ? 'Enviando...' : 'Publicar resposta'}
            </button>
        </form>
    )
}

interface ReplyCardProps {
    reply: RespostaTipo
    author: PerfilPublicoTipo | undefined
    isAuthor: boolean
    onUpdate: (replyId: string, body: string) => Promise<void>
    onDelete: (replyId: string) => Promise<void>
    helpful: EstadoUtilTipo
    onToggleHelpful: (replyId: string) => void
    onReport: (reply: RespostaTipo) => void
    isReported: boolean
}

function ReplyCard({
    reply,
    author,
    isAuthor,
    onUpdate,
    onDelete,
    helpful,
    onToggleHelpful,
    onReport,
    isReported
}: ReplyCardProps) {
    const { formatarDataHora } = useFormatacao()
    const [isEditing, setIsEditing] = useState(false)
    const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)
    const [isDeleting, setIsDeleting] = useState(false)
    const [error, setError] = useState('')
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting }
    } = useForm<FormValues>({
        resolver: zodResolver(respostaSchema),
        defaultValues: { body: reply.body }
    })
    const isSaving = isSubmitting || isDeleting

    useEffect(() => {
        reset({ body: reply.body })
    }, [reply.body, reset])

    async function submitEditedReply({ body: updatedBody }: FormValues): Promise<void> {
        if (isSaving) return
        if (typeof updatedBody !== 'string') return
        setError('')
        try {
            await onUpdate(reply.id, updatedBody)
            setIsEditing(false)
        } catch (updateError: unknown) {
            setError(
                updateError instanceof Error
                    ? updateError.message
                    : 'Não foi possível editar a resposta agora.'
            )
        }
    }

    async function handleDelete(): Promise<void> {
        if (isSaving) return
        setIsDeleting(true)
        setError('')
        try {
            await onDelete(reply.id)
        } catch (deleteError: unknown) {
            setError(
                deleteError instanceof Error
                    ? deleteError.message
                    : 'Não foi possível excluir a resposta agora.'
            )
            setIsDeleting(false)
        }
    }

    return (
        <li className={estilos.itemTexto}>
            <div className={estilos.conteinerTexto}>
                <AuthorIdentity profile={author} />
                <div className={estilos.conteinerEditar}>
                    <p className={estilos.texto}>{formatarDataHora(reply.createdAt)}</p>
                    {isAuthor && !isEditing && (
                        <>
                            <button
                                type='button'
                                onClick={() => {
                                    reset({ body: reply.body })
                                    setIsEditing(true)
                                    setError('')
                                }}
                                className={estilos.botaoEditar}
                            >
                                <LuPencil aria-hidden='true' className={estilos.icone} />
                                Editar
                            </button>
                            <button
                                type='button'
                                onClick={() => setIsConfirmingDelete(true)}
                                className={estilos.botaoExcluir}
                            >
                                <LuTrash2 aria-hidden='true' className={estilos.icone} />
                                Excluir
                            </button>
                        </>
                    )}
                </div>
            </div>
            {isEditing ? (
                <form onSubmit={handleSubmit(submitEditedReply)} noValidate className={estilos.formulario}>
                    <label className={estilos.rotuloEditarResposta} htmlFor={`reply-${reply.id}`}>
                        Editar resposta
                    </label>
                    <textarea
                        id={`reply-${reply.id}`}
                        {...register('body', { onChange: () => setError('') })}
                        disabled={isSaving}
                        aria-invalid={errors.body ? 'true' : undefined}
                        aria-describedby={errors.body ? `reply-${reply.id}-error` : undefined}
                        minLength={COMMUNITY_LIMITS.replyBody.min}
                        maxLength={COMMUNITY_LIMITS.replyBody.max}
                        rows={5}
                        className={estilos.areaTextoFormulario}
                    />
                    {errors.body && (
                        <p id={`reply-${reply.id}-error`} role='alert' className={estilos.textoAlertaFormulario}>
                            {errors.body.message}
                        </p>
                    )}
                    <div className={estilos.conteinerCancelar}>
                        <button type='submit' disabled={isSaving} className={estilos.botaoEnviarIcone}>
                            <LuCircleCheck aria-hidden='true' className={estilos.icone} />
                            {isSaving ? 'Salvando...' : 'Salvar resposta'}
                        </button>
                        <button
                            type='button'
                            onClick={() => {
                                setIsEditing(false)
                                reset({ body: reply.body })
                                setError('')
                            }}
                            disabled={isSaving}
                            className={estilos.botaoCancelar}
                        >
                            Cancelar
                        </button>
                    </div>
                </form>
            ) : (
                <p className={estilos.textoCorpo}>{reply.body}</p>
            )}
            {!isEditing && (
                <div className={estilos.conteinerBotao}>
                    <BotaoUtil
                        isHelpful={helpful.isHelpful}
                        isLoading={helpful.isSaving || helpful.isLoading}
                        onClick={() => onToggleHelpful(reply.id)}
                    />
                    {!isAuthor && (
                        <button
                            type='button'
                            onClick={() => onReport(reply)}
                            disabled={isReported}
                            className={estilos.botao}
                        >
                            <LuFlag aria-hidden='true' className={estilos.icone} />
                            {isReported ? 'Denúncia enviada' : 'Denunciar'}
                        </button>
                    )}
                </div>
            )}
            {isConfirmingDelete && (
                <div
                    role='alertdialog'
                    aria-label='Confirmar exclusão da resposta'
                    className={estilos.conteinerConfirmarExclusao}
                >
                    <p className={estilos.textoExcluirResposta}>Excluir resposta?</p>
                    <p className={estilos.textoRespostaDeixara}>
                        A resposta deixará de aparecer para a comunidade.
                    </p>
                    <div className={estilos.conteinerCancelar}>
                        <button
                            type='button'
                            onClick={handleDelete}
                            disabled={isSaving}
                            className={estilos.botaoConteinerConfirmarExclusao}
                        >
                            {isSaving ? 'Excluindo...' : 'Confirmar exclusão'}
                        </button>
                        <button
                            type='button'
                            onClick={() => setIsConfirmingDelete(false)}
                            disabled={isSaving}
                            className={estilos.botaoCancelarConteinerConfirmarExclusao}
                        >
                            Cancelar
                        </button>
                    </div>
                </div>
            )}
            {error && (
                <p role='alert' className={estilos.textoAlerta}>
                    {error}
                </p>
            )}
        </li>
    )
}

export function Publicacao() {
    const { formatarDataHora } = useFormatacao()
    const {
        createReport,
        createReply,
        deletePost,
        deleteReply,
        getPostHelpfulSummary,
        getPostById,
        getPublicProfilesByUids,
        getReplies,
        getReplyHelpfulStates,
        togglePostHelpful,
        toggleReplyHelpful,
        updatePost,
        updateReply
    } = useComunidade()
    const { postId } = useParams<{ postId: string }>()
    const { usuarioFirebase } = useAutenticacao()
    const navigate = useNavigate()
    const [state, setState] = useState<PostPageState>(initialPostState)
    const [retry, setRetry] = useState(0)
    const [isEditingPost, setIsEditingPost] = useState(false)
    const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)
    const [deleteError, setDeleteError] = useState('')
    const [isDeleting, setIsDeleting] = useState(false)
    const [helpful, setHelpful] = useState<HelpfulPageState>(initialHelpfulState)
    const [reportTarget, setReportTarget] = useState<AlvoDenunciaTipo | null>(null)
    const [reportedTargets, setReportedTargets] = useState<Set<string>>(() => new Set())

    useEffect(() => {
        let active = true
        setState(initialPostState())
        setIsEditingPost(false)
        setIsConfirmingDelete(false)
        setDeleteError('')
        setHelpful(initialHelpfulState())
        setReportTarget(null)
        setReportedTargets(new Set())

        async function loadHelpful(
            contentPost: PublicacaoTipo,
            contentReplies: RespostaTipo[]
        ): Promise<void> {
            try {
                const [postHelpful, replyHelpfulStates] = await Promise.all([
                    getPostHelpfulSummary(contentPost.id),
                    getReplyHelpfulStates(
                        contentPost.id,
                        contentReplies.map((reply) => reply.id)
                    )
                ])
                if (!active) return
                setHelpful({
                    loading: false,
                    error: '',
                    post: { ...postHelpful, isSaving: false },
                    replies: new Map(
                        [...replyHelpfulStates].map(([replyId, isHelpful]) => [
                            replyId,
                            { isHelpful, isSaving: false }
                        ])
                    )
                })
            } catch (helpfulError: unknown) {
                if (!active) return
                setHelpful({
                    ...initialHelpfulState(),
                    loading: false,
                    error:
                        helpfulError instanceof Error
                            ? helpfulError.message
                            : 'Não foi possível carregar as reações agora.'
                })
            }
        }

        async function loadPost(): Promise<void> {
            try {
                const post = await getPostById(postId)
                if (!post) {
                    if (active) setState({ ...initialPostState(), loading: false })
                    return
                }
                let replies: RespostaTipo[] = []
                let repliesError = false
                try {
                    replies = await getReplies(post.id)
                } catch {
                    repliesError = true
                }
                let authors = new Map<string, PerfilPublicoTipo>()
                try {
                    authors = await getPublicProfilesByUids([
                        post.authorUid,
                        ...replies.map((reply) => reply.authorUid)
                    ])
                } catch {
                    // O conteúdo público continua acessível com um fallback neutro para o autor.
                }
                if (active) setState({ loading: false, error: false, repliesError, post, replies, authors })
                void loadHelpful(post, replies)
            } catch {
                if (active) setState({ ...initialPostState(), loading: false, error: true })
            }
        }

        void loadPost()
        return () => {
            active = false
        }
    }, [postId, retry])

    const post = state.post
    const isPostAuthor = post?.authorUid === usuarioFirebase?.uid

    async function refreshReplies(): Promise<void> {
        if (!post) return
        const replies = await getReplies(post.id)
        let authors = new Map<string, PerfilPublicoTipo>()
        try {
            authors = await getPublicProfilesByUids([
                post.authorUid,
                ...replies.map((reply) => reply.authorUid)
            ])
        } catch {
            // A resposta nova continua visível mesmo se a leitura do perfil público falhar.
        }
        setState((current) => ({
            ...current,
            repliesError: false,
            replies,
            authors: new Map([...current.authors, ...authors])
        }))
        try {
            const replyHelpfulStates = await getReplyHelpfulStates(
                post.id,
                replies.map((reply) => reply.id)
            )
            setHelpful((current) => ({
                ...current,
                replies: new Map(
                    [...replyHelpfulStates].map(([replyId, isHelpful]) => [
                        replyId,
                        { isHelpful, isSaving: false }
                    ])
                )
            }))
        } catch (helpfulError: unknown) {
            setHelpful((current) => ({
                ...current,
                error:
                    helpfulError instanceof Error
                        ? helpfulError.message
                        : 'Não foi possível carregar as reações das respostas agora.'
            }))
        }
    }

    async function handleCreateReply(body: string): Promise<void> {
        if (!post) return
        // createReply aciona, após persistir a resposta, a API de notificações documentada com postId e replyId.
        const reply = await createReply(post.id, body)

        try {
            await refreshReplies()
        } catch (error: unknown) {
            console.error('[community:refreshReplies] Firestore read failed after reply creation', {
                message: error instanceof Error ? error.message : undefined
            })
            const fallbackReply: RespostaTipo = { ...reply, status: 'published' }
            setState((current) => ({
                ...current,
                repliesError: true,
                replies: current.replies.some((item) => item.id === fallbackReply.id)
                    ? current.replies
                    : [...current.replies, fallbackReply]
            }))
        }
    }

    async function handleUpdatePost(values: DadosPublicacaoTipo): Promise<void> {
        if (!post) return
        const updated = await updatePost(post.id, values)
        setState((current) => ({ ...current, post: current.post ? { ...current.post, ...updated } : null }))
        setIsEditingPost(false)
    }

    async function handleDeletePost(): Promise<void> {
        if (!post || isDeleting) return
        setIsDeleting(true)
        setDeleteError('')
        try {
            await deletePost(post.id)
            navigate('/comunidade', { replace: true })
        } catch (error: unknown) {
            setDeleteError(
                error instanceof Error ? error.message : 'Não foi possível excluir a publicação agora.'
            )
            setIsDeleting(false)
        }
    }

    async function handleUpdateReply(replyId: string, body: string): Promise<void> {
        if (!post) return
        const updatedBody = await updateReply(post.id, replyId, body)
        setState((current) => ({
            ...current,
            replies: current.replies.map((reply) =>
                reply.id === replyId ? { ...reply, body: updatedBody } : reply
            )
        }))
    }

    async function handleDeleteReply(replyId: string): Promise<void> {
        if (!post) return
        await deleteReply(post.id, replyId)
        setState((current) => ({
            ...current,
            replies: current.replies.filter((reply) => reply.id !== replyId)
        }))
        setHelpful((current) => {
            const replies = new Map(current.replies)
            replies.delete(replyId)
            return { ...current, replies }
        })
    }

    async function handleTogglePostHelpful(): Promise<void> {
        if (!post || helpful.loading || helpful.post.isSaving) return
        const previousHelpful = helpful.post.isHelpful
        setHelpful((current) => ({ ...current, error: '', post: { ...current.post, isSaving: true } }))
        try {
            // Ao marcar como útil, o communityService solicita a API de notificações somente após confirmar o marcador no Firestore.
            const isHelpful = await togglePostHelpful(post.id, previousHelpful)
            setHelpful((current) => ({
                ...current,
                post: {
                    ...current.post,
                    isHelpful,
                    isSaving: false,
                    count: Number.isInteger(current.post.count)
                        ? Math.max(0, (current.post.count ?? 0) + (isHelpful ? 1 : -1))
                        : null
                }
            }))
        } catch (helpfulError: unknown) {
            setHelpful((current) => ({
                ...current,
                error:
                    helpfulError instanceof Error
                        ? helpfulError.message
                        : 'Não foi possível atualizar a reação agora.',
                post: { ...current.post, isSaving: false }
            }))
        }
    }

    async function handleToggleReplyHelpful(replyId: string): Promise<void> {
        if (!post || helpful.loading) return
        const previous = helpful.replies.get(replyId) ?? { isHelpful: false, isSaving: false }
        if (previous.isSaving) return
        setHelpful((current) => {
            const replies = new Map(current.replies)
            replies.set(replyId, { ...previous, isSaving: true })
            return { ...current, error: '', replies }
        })
        try {
            // A resposta usa o mesmo fluxo documentado, incluindo postId e replyId para validação server-side.
            const isHelpful = await toggleReplyHelpful(post.id, replyId, previous.isHelpful)
            setHelpful((current) => {
                const replies = new Map(current.replies)
                replies.set(replyId, { isHelpful, isSaving: false })
                return { ...current, replies }
            })
        } catch (helpfulError: unknown) {
            setHelpful((current) => {
                const replies = new Map(current.replies)
                replies.set(replyId, { ...previous, isSaving: false })
                return {
                    ...current,
                    error:
                        helpfulError instanceof Error
                            ? helpfulError.message
                            : 'Não foi possível atualizar a reação agora.',
                    replies
                }
            })
        }
    }

    async function handleSubmitReport(values: ReportSubmission): Promise<void> {
        if (!reportTarget) return
        if (reportTarget.targetType === 'post') {
            await createReport({ targetType: 'post', postId: reportTarget.postId, replyId: null, ...values })
        } else {
            await createReport({
                targetType: 'reply',
                postId: reportTarget.postId,
                replyId: reportTarget.replyId,
                ...values
            })
        }
        setReportedTargets((current) => new Set([...current, reportTargetKey(reportTarget)]))
    }

    return (
        <MolduraPagina className={estilos.moldura}>
            {state.loading ? (
                <>
                    <IntroducaoPagina
                        backTo='/comunidade'
                        backLabel='Voltar para comunidade'
                        eyebrow='Publicação'
                        title='Carregando publicação'
                    />
                    <div className={estilos.conteinerCarregandoPublicacao}>
                        Carregando publicação e respostas...
                    </div>
                </>
            ) : state.error ? (
                <>
                    <IntroducaoPagina
                        backTo='/comunidade'
                        backLabel='Voltar para comunidade'
                        eyebrow='Publicação'
                        title='Publicação indisponível'
                    />
                    <EstadoVazio
                        icon={LuFileQuestion}
                        title='Não foi possível carregar esta publicação.'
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
                </>
            ) : !post ? (
                <>
                    <IntroducaoPagina
                        backTo='/comunidade'
                        backLabel='Voltar para comunidade'
                        eyebrow='Publicação'
                        title='Publicação não encontrada'
                    />
                    <EstadoVazio
                        icon={LuFileQuestion}
                        title='Esta publicação não está disponível.'
                        description='Ela pode ter sido removida ou este endereço não corresponde a uma publicação publicada.'
                    />
                </>
            ) : (
                <>
                    <IntroducaoPagina
                        backTo='/comunidade'
                        backLabel='Voltar para comunidade'
                        eyebrow={postTypeLabel(post.type)}
                        title={post.title}
                    />
                    <div className={estilos.conteinerCartaoAtualizeConteudo}>
                        {isEditingPost ? (
                            <CartaoVidro hover={false} className={estilos.cartaoAtualizeConteudo}>
                                <p className={estilos.textoEditarPublicacao}>Editar publicação</p>
                                <h2 className={estilos.tituloAtualizeConteudo}>Atualize seu conteúdo</h2>
                                <div className={estilos.conteinerFormularioPublicacao}>
                                    <FormularioPublicacao
                                        initialValues={post}
                                        onSubmit={handleUpdatePost}
                                        onCancel={() => setIsEditingPost(false)}
                                        submitLabel='Salvar publicação'
                                        mode='edit'
                                    />
                                </div>
                            </CartaoVidro>
                        ) : (
                            <CartaoVidro hover={false} className={estilos.cartaoAtualizeConteudo}>
                                <div className={estilos.conteinerGrupo}>
                                    <Selo color={post.type === 'question' ? 'blue' : 'purple'}>
                                        {postTypeLabel(post.type)}
                                    </Selo>
                                    <p className={estilos.conteiner}>
                                        Publicado em {formatarDataHora(post.createdAt)}
                                    </p>
                                </div>
                                <div className={estilos.conteinerAutorIdentidade}>
                                    <AuthorIdentity profile={state.authors.get(post.authorUid)} />
                                </div>
                                <p className={estilos.textoCorpoCartaoAtualizeConteudo}>{post.body}</p>
                                {post.tags.length > 0 && (
                                    <div className={estilos.conteinerEtiqueta}>
                                        {post.tags.map((tag) => (
                                            <Etiqueta key={tag}>{tag}</Etiqueta>
                                        ))}
                                    </div>
                                )}
                                <div className={estilos.conteinerIcone}>
                                    <BotaoUtil
                                        isHelpful={helpful.post.isHelpful}
                                        count={helpful.loading ? null : helpful.post.count}
                                        isLoading={helpful.loading || helpful.post.isSaving}
                                        onClick={handleTogglePostHelpful}
                                    />
                                    {!isPostAuthor && (
                                        <button
                                            type='button'
                                            onClick={() =>
                                                setReportTarget({
                                                    targetType: 'post',
                                                    postId: post.id,
                                                    replyId: null
                                                })
                                            }
                                            disabled={reportedTargets.has(
                                                reportTargetKey({
                                                    targetType: 'post',
                                                    postId: post.id,
                                                    replyId: null
                                                })
                                            )}
                                            className={estilos.botaoIcone}
                                        >
                                            <LuFlag aria-hidden='true' className={estilos.icone} />
                                            {reportedTargets.has(
                                                reportTargetKey({
                                                    targetType: 'post',
                                                    postId: post.id,
                                                    replyId: null
                                                })
                                            )
                                                ? 'Denúncia enviada'
                                                : 'Denunciar'}
                                        </button>
                                    )}
                                    {isPostAuthor && (
                                        <>
                                            <button
                                                type='button'
                                                onClick={() => setIsEditingPost(true)}
                                                className={estilos.botaoEditarPublicacao}
                                            >
                                                <LuPencil aria-hidden='true' className={estilos.icone} />
                                                Editar publicação
                                            </button>
                                            <button
                                                type='button'
                                                onClick={() => setIsConfirmingDelete(true)}
                                                className={estilos.botaoExcluirPublicacao}
                                            >
                                                <LuTrash2 aria-hidden='true' className={estilos.icone} />
                                                Excluir publicação
                                            </button>
                                        </>
                                    )}
                                </div>
                                {helpful.error && (
                                    <p role='alert' className={estilos.textoAlertaCartaoAtualizeConteudo}>
                                        {helpful.error}
                                    </p>
                                )}
                                {isConfirmingDelete && (
                                    <div
                                        role='alertdialog'
                                        aria-label='Confirmar exclusão da publicação'
                                        className={estilos.conteinerConfirmarExclusaoTextoExcluirResp}
                                    >
                                        <p className={estilos.textoExcluirResposta}>Excluir publicação?</p>
                                        <p className={estilos.textoRespostaDeixara}>
                                            A publicação e suas respostas deixarão de aparecer para a
                                            comunidade. Essa ação não apaga os documentos físicos nesta fase.
                                        </p>
                                        <div className={estilos.conteinerCancelar}>
                                            <button
                                                type='button'
                                                onClick={handleDeletePost}
                                                disabled={isDeleting}
                                                className={estilos.botaoCartaoAtualizeConteudo}
                                            >
                                                {isDeleting ? 'Excluindo...' : 'Confirmar exclusão'}
                                            </button>
                                            <button
                                                type='button'
                                                onClick={() => {
                                                    setIsConfirmingDelete(false)
                                                    setDeleteError('')
                                                }}
                                                disabled={isDeleting}
                                                className={estilos.botaoCancelarCartaoAtualizeConteudo}
                                            >
                                                Cancelar
                                            </button>
                                        </div>
                                        {deleteError && (
                                            <p role='alert' className={estilos.textoAlertaEspaco}>
                                                {deleteError}
                                            </p>
                                        )}
                                    </div>
                                )}
                            </CartaoVidro>
                        )}

                        <section aria-labelledby='replies-heading'>
                            <div className={estilos.conteinerRespostas}>
                                <p className={estilos.textoEditarPublicacao}>Conversa</p>
                                <h2 id='replies-heading' className={estilos.tituloAtualizeConteudo}>
                                    Respostas
                                </h2>
                            </div>
                            <CartaoVidro hover={false} className={estilos.cartao}>
                                <ReplyComposer onSubmit={handleCreateReply} />
                            </CartaoVidro>
                            {state.repliesError ? (
                                <div role='alert' className={estilos.conteinerAlerta}>
                                    Não foi possível carregar as respostas agora. A publicação continua
                                    disponível; tente atualizar a página em alguns instantes.
                                </div>
                            ) : state.replies.length === 0 ? (
                                <div className={estilos.conteinerAindaNao}>Ainda não há respostas.</div>
                            ) : (
                                <ol className={estilos.lista}>
                                    {state.replies.map((reply) => (
                                        <ReplyCard
                                            key={reply.id}
                                            reply={reply}
                                            author={state.authors.get(reply.authorUid)}
                                            isAuthor={reply.authorUid === usuarioFirebase?.uid}
                                            helpful={{
                                                ...(helpful.replies.get(reply.id) ?? {
                                                    isHelpful: false,
                                                    isSaving: false
                                                }),
                                                isLoading: helpful.loading
                                            }}
                                            onToggleHelpful={handleToggleReplyHelpful}
                                            onReport={(targetReply) =>
                                                setReportTarget({
                                                    targetType: 'reply',
                                                    postId: post.id,
                                                    replyId: targetReply.id
                                                })
                                            }
                                            isReported={reportedTargets.has(
                                                reportTargetKey({
                                                    targetType: 'reply',
                                                    postId: post.id,
                                                    replyId: reply.id
                                                })
                                            )}
                                            onUpdate={handleUpdateReply}
                                            onDelete={handleDeleteReply}
                                        />
                                    ))}
                                </ol>
                            )}
                        </section>

                        <div className={estilos.conteinerMantenhaConversa}>
                            <LuLightbulb aria-hidden='true' className={estilos.iconeDica} />
                            Mantenha a conversa focada no aprendizado e trate outras pessoas com respeito.
                        </div>
                    </div>
                    {reportTarget && (
                        <ModalDenuncia
                            targetLabel={reportTarget.targetType === 'post' ? 'publicação' : 'resposta'}
                            onClose={() => setReportTarget(null)}
                            onSubmit={handleSubmitReport}
                        />
                    )}
                </>
            )}
        </MolduraPagina>
    )
}
