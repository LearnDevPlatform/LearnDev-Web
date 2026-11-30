import {
    LuCircleCheck,
    LuChevronRight,
    LuEyeOff,
    LuFileWarning,
    LuFlag,
    LuShieldCheck,
    LuX
} from 'react-icons/lu'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import type { DocumentData, QueryDocumentSnapshot } from 'firebase/firestore'
import { Avatar } from '../../componentes/interface/Avatar'
import { Selo } from '../../componentes/interface/Selo'
import { EstadoVazio } from '../../componentes/interface/EstadoVazio'
import { CartaoVidro } from '../../componentes/interface/CartaoVidro'
import { MolduraPagina, IntroducaoPagina } from '../../componentes/interface/MolduraPagina'
import { useComunidade } from '../../hooks/useComunidade'
import { useUsuario } from '../../hooks/useUsuario'
import type {
    DenunciaTipo,
    ConteudoModeradoTipo,
    AcaoModeracaoTipo,
    ContextoDenunciaModeracaoTipo,
    CategoriaAlvoDenunciaTipo
} from '../../tipos/Comunidade'
import type { PerfilPublicoTipo } from '../../tipos/Usuario'
import estilos from './Moderacao.module.css'
import { useFormatacao } from '../../hooks/useFormatacao'

function normalizeBody(value: string): string {
    return value.trim()
}

const moderacaoSchema = z.object({
    resolutionNote: z
        .string()
        .transform(normalizeBody)
        .pipe(z.string().max(1000, 'A observação da moderação pode ter no máximo 1000 caracteres.'))
})

type FormValues = z.infer<typeof moderacaoSchema>

type ModerationPageState = {
    loading: boolean
    error: string
    reports: DenunciaTipo[]
    contexts: Map<string, ContextoDenunciaModeracaoTipo>
    profiles: Map<string, PerfilPublicoTipo>
    nextCursor: QueryDocumentSnapshot<DocumentData> | null
    hasMore: boolean
    loadingMore: boolean
}

const initialReportsState = (): ModerationPageState => ({
    loading: true,
    error: '',
    reports: [],
    contexts: new Map(),
    profiles: new Map(),
    nextCursor: null,
    hasMore: false,
    loadingMore: false
})

function targetTypeLabel(targetType: CategoriaAlvoDenunciaTipo): string {
    return targetType === 'reply' ? 'Resposta' : 'Publicação'
}

function targetPreview(
    target: ConteudoModeradoTipo | null,
    kind: CategoriaAlvoDenunciaTipo | undefined
): string | null {
    if (!target) return null
    if (kind === 'reply') return target.body
    return 'title' in target ? target.title || target.body : target.body
}
interface PersonProps {
    profile: PerfilPublicoTipo | undefined
    label: string
}

function Person({ profile, label }: PersonProps) {
    const { obterIniciaisAvatar } = useUsuario()
    if (!profile) return <span className={estilos.conteiner}>{label} indisponível</span>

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

interface ModerationDialogProps {
    report: DenunciaTipo
    context: ContextoDenunciaModeracaoTipo | undefined
    isSubmitting: boolean
    error: string
    onClose: () => void
    onSubmit: (action: AcaoModeracaoTipo, resolutionNote: string) => Promise<void>
}

function ModerationDialog({
    report,
    context,
    isSubmitting,
    error,
    onClose,
    onSubmit
}: ModerationDialogProps) {
    const headingRef = useRef<HTMLHeadingElement | null>(null)
    const targetIsPublished = context?.content?.status === 'published'
    const removeLabel = targetIsPublished ? 'Remover conteúdo' : 'Resolver denúncia'
    const {
        register,
        handleSubmit,
        watch,
        formState: { errors }
    } = useForm<FormValues>({
        resolver: zodResolver(moderacaoSchema),
        defaultValues: { resolutionNote: '' }
    })
    const note = watch('resolutionNote') ?? ''

    useEffect(() => {
        headingRef.current?.focus()

        function handleKeyDown(event: KeyboardEvent): void {
            if (event.key === 'Escape' && !isSubmitting) onClose()
        }

        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [isSubmitting, onClose])

    function submitReview(action: AcaoModeracaoTipo): void {
        void handleSubmit(({ resolutionNote }) =>
            onSubmit(action, typeof resolutionNote === 'string' ? resolutionNote : '')
        )()
    }

    return (
        <div className={estilos.conteinerSecaoModal} role='presentation'>
            <section
                role='dialog'
                aria-modal='true'
                aria-labelledby='moderation-dialog-title'
                className={estilos.secaoModal}
            >
                <div className={estilos.conteinerTextoRevisarDenuncia}>
                    <div>
                        <p className={estilos.textoRevisarDenuncia}>Revisar denúncia</p>
                        <h2
                            ref={headingRef}
                            tabIndex={-1}
                            id='moderation-dialog-title'
                            className={estilos.tituloEscolhaDecisao}
                        >
                            Escolha a decisão
                        </h2>
                    </div>
                    <button
                        type='button'
                        onClick={onClose}
                        disabled={isSubmitting}
                        aria-label='Fechar revisão'
                        className={estilos.botaoFecharRevisao}
                    >
                        <LuX aria-hidden='true' className={estilos.icone} />
                    </button>
                </div>

                <p className={estilos.textoDenunciaSobre}>
                    A denúncia é sobre uma {targetTypeLabel(report.targetType).toLowerCase()}.{' '}
                    {targetIsPublished
                        ? 'Remover o conteúdo também resolverá esta denúncia.'
                        : 'O conteúdo não está mais publicado; ainda é possível registrar uma decisão.'}
                </p>

                <label className={estilos.rotuloObservacaoModeracao} htmlFor='moderation-note'>
                    Observação da moderação <span className={estilos.rotuloOpcional}>(opcional)</span>
                    <textarea
                        id='moderation-note'
                        {...register('resolutionNote')}
                        disabled={isSubmitting}
                        aria-invalid={errors.resolutionNote ? 'true' : undefined}
                        aria-describedby={errors.resolutionNote ? 'moderation-note-error' : undefined}
                        maxLength={1000}
                        rows={4}
                        className={estilos.areaTexto}
                        placeholder='Registre apenas o contexto necessário para a decisão.'
                    />
                    <span className={estilos.rotuloObservacaoModeracaoItem}>{note.length}/1000</span>
                    {errors.resolutionNote && (
                        <span id='moderation-note-error' role='alert' className={estilos.rotuloAlerta}>
                            {errors.resolutionNote.message}
                        </span>
                    )}
                </label>

                {error && (
                    <p role='alert' className={estilos.textoAlerta}>
                        {error}
                    </p>
                )}

                <div className={estilos.conteinerBotaoCancelar}>
                    <button
                        type='button'
                        onClick={onClose}
                        disabled={isSubmitting}
                        className={estilos.botaoCancelar}
                    >
                        Cancelar
                    </button>
                    <button
                        type='button'
                        onClick={() => submitReview('dismiss')}
                        disabled={isSubmitting}
                        className={estilos.botaoDescartarDenuncia}
                    >
                        <LuCircleCheck aria-hidden='true' className={estilos.iconeConcluido} />
                        Descartar denúncia
                    </button>
                    <button
                        type='button'
                        onClick={() => submitReview('remove')}
                        disabled={isSubmitting}
                        className={estilos.botao}
                    >
                        <LuEyeOff aria-hidden='true' className={estilos.iconeConcluido} />
                        {isSubmitting ? 'Salvando...' : removeLabel}
                    </button>
                </div>
            </section>
        </div>
    )
}

interface ReportCardProps {
    report: DenunciaTipo
    context: ContextoDenunciaModeracaoTipo | undefined
    profiles: Map<string, PerfilPublicoTipo>
    onReview: (report: DenunciaTipo) => void
}

function ReportCard({ report, context, profiles, onReview }: ReportCardProps) {
    const { formatarDataHora } = useFormatacao()
    const { getReportReasonLabel } = useComunidade()
    const content = context?.content ?? null
    const targetAuthor = content ? profiles.get(content.authorUid) : undefined
    const reporter = profiles.get(report.reporterUid)
    const isPublished = content?.status === 'published'
    const preview = targetPreview(content, context?.kind)

    return (
        <CartaoVidro hover={false} className={estilos.cartao}>
            <div className={estilos.conteinerTexto}>
                <div className={estilos.conteinerConteudoRemovido}>
                    <Selo color='purple'>
                        <LuFlag aria-hidden='true' className={estilos.iconeDenuncia} />
                        {targetTypeLabel(report.targetType)}
                    </Selo>
                    <Selo color='yellow'>{getReportReasonLabel(report.reason)}</Selo>
                    {content?.status === 'deleted' && <Selo color='gray'>Conteúdo removido</Selo>}
                    {!content && <Selo color='gray'>Conteúdo indisponível</Selo>}
                </div>
                <p className={estilos.texto}>{formatarDataHora(report.createdAt)}</p>
            </div>

            <div className={estilos.conteinerConteudoDenunciado}>
                <div>
                    <p className={estilos.textoConteudoDenunciado}>Conteúdo denunciado</p>
                    {preview ? (
                        <p className={estilos.textoPreview}>{preview}</p>
                    ) : (
                        <p className={estilos.textoCartao}>
                            {context?.unavailable
                                ? 'O conteúdo não pôde ser carregado para análise agora.'
                                : 'O conteúdo não está mais publicado.'}
                        </p>
                    )}
                    {isPublished && (
                        <Link to={`/comunidade/posts/${report.postId}`} className={estilos.linkAbrirContexto}>
                            Abrir contexto público{' '}
                            <LuChevronRight aria-hidden='true' className={estilos.iconeConcluido} />
                        </Link>
                    )}
                </div>
                <div className={estilos.conteinerAutorConteudo}>
                    <p className={estilos.textoConteudoDenunciado}>Autor do conteúdo</p>
                    <div className={estilos.conteinerCartao}>
                        <Person profile={targetAuthor} label='Autor' />
                    </div>
                </div>
            </div>

            <div className={estilos.conteinerTextoConteudoDenunciado}>
                <p className={estilos.textoConteudoDenunciado}>Detalhes da denúncia</p>
                <p className={estilos.textoEspaco}>
                    {report.details || 'Nenhum detalhe adicional foi informado.'}
                </p>
            </div>

            <div className={estilos.conteinerDenunciante}>
                <div>
                    <p className={estilos.textoConteudoDenunciado}>Denunciante</p>
                    <div className={estilos.conteinerPessoa}>
                        <Person profile={reporter} label='Denunciante' />
                    </div>
                </div>
                <button
                    type='button'
                    onClick={() => onReview(report)}
                    className={estilos.botaoAnalisarDenuncia}
                >
                    <LuShieldCheck aria-hidden='true' className={estilos.iconeConcluido} />
                    Analisar denúncia
                </button>
            </div>
        </CartaoVidro>
    )
}

export function Moderacao() {
    const { getModerationReportTargets, getOpenReports, getPublicProfilesByUids, reviewReport } =
        useComunidade()
    const [state, setState] = useState<ModerationPageState>(initialReportsState)
    const [retry, setRetry] = useState(0)
    const [reviewingReport, setReviewingReport] = useState<DenunciaTipo | null>(null)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [actionError, setActionError] = useState('')
    const isMountedRef = useRef(false)
    const initialLoadRef = useRef<Promise<void> | null>(null)

    useEffect(() => {
        isMountedRef.current = true
        return () => {
            isMountedRef.current = false
        }
    }, [])

    async function hydrateReports(
        reports: DenunciaTipo[]
    ): Promise<{
        contexts: Map<string, ContextoDenunciaModeracaoTipo>
        profiles: Map<string, PerfilPublicoTipo>
    }> {
        const contexts = await getModerationReportTargets(reports)
        const uids = reports
            .flatMap((report) => [report.reporterUid, contexts.get(report.id)?.content?.authorUid])
            .filter((uid): uid is string => typeof uid === 'string' && uid.length > 0)
        let profiles = new Map<string, PerfilPublicoTipo>()
        try {
            profiles = await getPublicProfilesByUids(uids)
        } catch {
            // A revisão permanece possível caso um perfil público esteja indisponível.
        }
        return { contexts, profiles }
    }

    useEffect(() => {
        if (initialLoadRef.current) return undefined

        async function loadReports(): Promise<void> {
            setState(initialReportsState())
            try {
                const result = await getOpenReports()
                const hydrated = await hydrateReports(result.reports)
                if (isMountedRef.current)
                    setState({
                        loading: false,
                        error: '',
                        reports: result.reports,
                        ...hydrated,
                        nextCursor: result.nextCursor,
                        hasMore: result.hasMore,
                        loadingMore: false
                    })
            } catch (error: unknown) {
                console.error('Não foi possível carregar as denúncias abertas.', error)
                if (isMountedRef.current)
                    setState({
                        ...initialReportsState(),
                        loading: false,
                        error:
                            error instanceof Error
                                ? error.message
                                : 'Não foi possível carregar as denúncias agora.'
                    })
            } finally {
                initialLoadRef.current = null
            }
        }

        initialLoadRef.current = loadReports()
        return undefined
    }, [retry])

    async function handleLoadMore(): Promise<void> {
        if (state.loadingMore || !state.hasMore || !state.nextCursor) return
        setState((current) => ({ ...current, loadingMore: true }))

        try {
            const result = await getOpenReports({ cursor: state.nextCursor })
            const hydrated = await hydrateReports(result.reports)
            setState((current) => {
                const known = new Set(current.reports.map((report) => report.id))
                const reports = [
                    ...current.reports,
                    ...result.reports.filter((report) => !known.has(report.id))
                ]
                return {
                    ...current,
                    loadingMore: false,
                    error: '',
                    reports,
                    contexts: new Map([...current.contexts, ...hydrated.contexts]),
                    profiles: new Map([...current.profiles, ...hydrated.profiles]),
                    nextCursor: result.nextCursor,
                    hasMore: result.hasMore
                }
            })
        } catch (error: unknown) {
            console.error('Não foi possível carregar mais denúncias abertas.', error)
            setState((current) => ({
                ...current,
                loadingMore: false,
                error:
                    error instanceof Error ? error.message : 'Não foi possível carregar mais denúncias agora.'
            }))
        }
    }

    async function handleReview(action: AcaoModeracaoTipo, resolutionNote: string): Promise<void> {
        if (!reviewingReport || isSubmitting) return
        setIsSubmitting(true)
        setActionError('')

        try {
            await reviewReport({ reportId: reviewingReport.id, action, resolutionNote })
            setState((current) => ({
                ...current,
                reports: current.reports.filter((report) => report.id !== reviewingReport.id)
            }))
            setReviewingReport(null)
        } catch (error: unknown) {
            setActionError(
                error instanceof Error ? error.message : 'Não foi possível concluir a revisão agora.'
            )
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <MolduraPagina>
            <IntroducaoPagina
                eyebrow='Área restrita'
                title='Moderação da comunidade'
                description='Analise denúncias abertas e registre decisões para manter as conversas focadas em aprendizado e respeito.'
            />

            {state.loading ? (
                <div className={estilos.conteinerCarregandoDenuncias}>Carregando denúncias abertas...</div>
            ) : state.error && state.reports.length === 0 ? (
                <EstadoVazio
                    icon={LuFileWarning}
                    title='Não foi possível carregar as denúncias.'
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
            ) : state.reports.length === 0 ? (
                <EstadoVazio
                    icon={LuShieldCheck}
                    title='Nenhuma denúncia pendente.'
                    description='As novas denúncias da comunidade aparecerão aqui para análise.'
                />
            ) : (
                <div className={estilos.conteinerDenunciaCartao}>
                    {state.error && (
                        <p role='alert' className={estilos.textoAlertaBloco}>
                            {state.error}
                        </p>
                    )}
                    {state.reports.map((report) => (
                        <ReportCard
                            key={report.id}
                            report={report}
                            context={state.contexts.get(report.id)}
                            profiles={state.profiles}
                            onReview={(selectedReport) => {
                                setReviewingReport(selectedReport)
                                setActionError('')
                            }}
                        />
                    ))}
                    {state.hasMore && (
                        <div className={estilos.conteinerLinha}>
                            <button
                                type='button'
                                onClick={handleLoadMore}
                                disabled={state.loadingMore}
                                className={estilos.botaoArredondado}
                            >
                                {state.loadingMore ? 'Carregando...' : 'Carregar mais denúncias'}
                            </button>
                        </div>
                    )}
                </div>
            )}

            {reviewingReport && (
                <ModerationDialog
                    report={reviewingReport}
                    context={state.contexts.get(reviewingReport.id)}
                    isSubmitting={isSubmitting}
                    error={actionError}
                    onClose={() => {
                        if (!isSubmitting) {
                            setReviewingReport(null)
                            setActionError('')
                        }
                    }}
                    onSubmit={handleReview}
                />
            )}
        </MolduraPagina>
    )
}
