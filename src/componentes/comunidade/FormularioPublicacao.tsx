import { LuSave, LuSend } from 'react-icons/lu'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { COMMUNITY_LIMITS, POST_TYPES } from '../../hooks/useComunidade'
import type {
    DadosPublicacaoTipo,
    PublicacaoCriadaTipo,
    DadosPublicacaoNormalizadosTipo
} from '../../tipos/Comunidade'
import estilos from './FormularioPublicacao.module.css'

const POST_TYPESFormulario = ['question', 'discussion'] as const

const COMMUNITY_LIMITSFormulario = {
    title: { min: 5, max: 140 },
    postBody: { min: 10, max: 5000 },
    replyBody: { min: 2, max: 3000 },
    tags: { max: 5, tagMax: 30 }
} as const

function normalizeSpaces(value: string): string {
    return value.trim().replace(/\s+/g, ' ')
}

function normalizeBody(value: string): string {
    return value.trim()
}

function normalizeTags(value: string): string[] {
    const tags = value
        .split(',')
        .map((tag) =>
            tag
                .trim()
                .toLowerCase()
                .replace(/^#/, '')
                .replace(/[^a-z0-9-]/g, '')
                .replace(/-+/g, '-')
                .replace(/^-+|-+$/g, '')
        )
        .filter(Boolean)
    return [...new Set(tags)]
}

const postTitleSchema = z
    .string()
    .transform(normalizeSpaces)
    .pipe(
        z
            .string()
            .min(
                COMMUNITY_LIMITSFormulario.title.min,
                `O título deve ter entre ${COMMUNITY_LIMITSFormulario.title.min} e ${COMMUNITY_LIMITSFormulario.title.max} caracteres.`
            )
            .max(
                COMMUNITY_LIMITSFormulario.title.max,
                `O título deve ter entre ${COMMUNITY_LIMITSFormulario.title.min} e ${COMMUNITY_LIMITSFormulario.title.max} caracteres.`
            )
    )

const postBodySchema = z
    .string()
    .transform(normalizeBody)
    .pipe(
        z
            .string()
            .min(
                COMMUNITY_LIMITSFormulario.postBody.min,
                `O conteúdo deve ter entre ${COMMUNITY_LIMITSFormulario.postBody.min} e ${COMMUNITY_LIMITSFormulario.postBody.max} caracteres.`
            )
            .max(
                COMMUNITY_LIMITSFormulario.postBody.max,
                `O conteúdo deve ter entre ${COMMUNITY_LIMITSFormulario.postBody.min} e ${COMMUNITY_LIMITSFormulario.postBody.max} caracteres.`
            )
    )

const tagsSchema = z
    .string()
    .max(180)
    .superRefine((value, context) => {
        const tags = normalizeTags(value)
        if (tags.length > COMMUNITY_LIMITSFormulario.tags.max) {
            context.addIssue({
                code: 'custom',
                message: `Use no máximo ${COMMUNITY_LIMITSFormulario.tags.max} tags.`
            })
        }
        if (tags.some((tag) => tag.length > COMMUNITY_LIMITSFormulario.tags.tagMax)) {
            context.addIssue({
                code: 'custom',
                message: `Cada tag pode ter no máximo ${COMMUNITY_LIMITSFormulario.tags.tagMax} caracteres.`
            })
        }
    })

const publicacaoSchema = z.object({
    type: z.enum(POST_TYPESFormulario, {
        message: 'Escolha se esta publicação é uma pergunta ou uma discussão.'
    }),
    title: postTitleSchema,
    body: postBodySchema,
    tags: tagsSchema
})

type FormValues = z.infer<typeof publicacaoSchema>

type PostFormMode = 'create' | 'edit'
type PostFormSubmission = PublicacaoCriadaTipo | DadosPublicacaoNormalizadosTipo | void

interface CommunityPostFormProps {
    initialValues?: Partial<DadosPublicacaoTipo>
    onSubmit: (values: DadosPublicacaoTipo) => Promise<PostFormSubmission>
    onCreated?: (post: PublicacaoCriadaTipo) => void | Promise<void>
    onCancel?: () => void
    submitLabel?: string
    mode?: PostFormMode
}

function getInitialForm(initialValues: Partial<DadosPublicacaoTipo> | undefined): FormValues {
    const tags = initialValues?.tags
    return {
        type: initialValues?.type ?? 'question',
        title: initialValues?.title ?? '',
        body: initialValues?.body ?? '',
        tags: Array.isArray(tags) ? tags.join(', ') : (tags ?? '')
    }
}

function isCreatedCommunityPost(value: PostFormSubmission): value is PublicacaoCriadaTipo {
    return typeof value === 'object' && value !== null && 'id' in value && typeof value.id === 'string'
}

export function FormularioPublicacao({
    initialValues,
    onSubmit,
    onCreated,
    onCancel,
    submitLabel = 'Publicar',
    mode = 'create'
}: CommunityPostFormProps) {
    const [error, setError] = useState('')
    const isSubmittingRef = useRef(false)
    const {
        register,
        handleSubmit,
        reset,
        watch,
        formState: { errors, isSubmitting: isSaving }
    } = useForm<FormValues>({
        resolver: zodResolver(publicacaoSchema),
        defaultValues: getInitialForm(initialValues)
    })
    const title = watch('title') ?? ''
    const body = watch('body') ?? ''

    useEffect(() => {
        reset(getInitialForm(initialValues))
        setError('')
    }, [initialValues, reset])

    async function onFormSubmit(form: FormValues): Promise<void> {
        if (isSaving || isSubmittingRef.current) return

        if (
            typeof form.title !== 'string' ||
            typeof form.body !== 'string' ||
            typeof form.tags !== 'string'
        ) {
            setError('Revise os campos da publicação antes de continuar.')
            return
        }

        const postInput: DadosPublicacaoTipo = {
            type: form.type,
            title: form.title,
            body: form.body,
            tags: form.tags
        }

        isSubmittingRef.current = true
        setError('')

        let submittedPost: PostFormSubmission
        try {
            submittedPost = await onSubmit(postInput)
        } catch (submitError: unknown) {
            setError(
                submitError instanceof Error
                    ? submitError.message
                    : 'Não foi possível salvar a publicação agora.'
            )
            isSubmittingRef.current = false
            return
        }

        try {
            if (onCreated && isCreatedCommunityPost(submittedPost)) await onCreated(submittedPost)
        } catch {
            setError(
                'A publicação foi criada, mas não foi possível abri-la agora. Você pode encontrá-la na comunidade.'
            )
        } finally {
            isSubmittingRef.current = false
        }
    }

    return (
        <form onSubmit={handleSubmit(onFormSubmit)} noValidate className={estilos.conteiner}>
            <label className={estilos.rotuloTipoPublicacao}>
                Tipo de publicação
                <select
                    disabled={isSaving}
                    aria-invalid={errors.type ? true : undefined}
                    aria-describedby={errors.type ? 'post-type-feedback' : undefined}
                    className={estilos.selecao}
                    {...register('type', { onChange: () => setError('') })}
                >
                    {POST_TYPES.map((type) => (
                        <option key={type.value} value={type.value}>
                            {type.label}
                        </option>
                    ))}
                </select>
                {errors.type && (
                    <span id='post-type-feedback' role='alert' className={estilos.rotuloAlerta}>
                        {errors.type.message}
                    </span>
                )}
            </label>

            <label className={estilos.rotuloTipoPublicacao}>
                Título
                <input
                    disabled={isSaving}
                    required
                    minLength={COMMUNITY_LIMITS.title.min}
                    maxLength={COMMUNITY_LIMITS.title.max}
                    aria-invalid={errors.title ? true : undefined}
                    aria-describedby={errors.title ? 'post-title-feedback' : undefined}
                    placeholder='Ex.: Como posso organizar melhor este algoritmo?'
                    className={estilos.campo}
                    {...register('title', { onChange: () => setError('') })}
                />
                {errors.title && (
                    <span id='post-title-feedback' role='alert' className={estilos.rotuloAlerta}>
                        {errors.title.message}
                    </span>
                )}
                <span className={estilos.rotulo}>
                    {title.length}/{COMMUNITY_LIMITS.title.max}
                </span>
            </label>

            <label className={estilos.rotuloTipoPublicacao}>
                Conteúdo
                <textarea
                    disabled={isSaving}
                    required
                    minLength={COMMUNITY_LIMITS.postBody.min}
                    maxLength={COMMUNITY_LIMITS.postBody.max}
                    aria-invalid={errors.body ? true : undefined}
                    aria-describedby={errors.body ? 'post-body-feedback' : undefined}
                    rows={8}
                    placeholder='Explique sua dúvida ou compartilhe a discussão que gostaria de iniciar.'
                    className={estilos.areaTexto}
                    {...register('body', { onChange: () => setError('') })}
                />
                {errors.body && (
                    <span id='post-body-feedback' role='alert' className={estilos.rotuloAlerta}>
                        {errors.body.message}
                    </span>
                )}
                <span className={estilos.rotulo}>
                    {body.length}/{COMMUNITY_LIMITS.postBody.max}
                </span>
            </label>

            <label className={estilos.rotuloTipoPublicacao}>
                Tags{' '}
                <span className={estilos.rotuloOpcionalSeparadas}>(opcional, separadas por vírgula)</span>
                <input
                    disabled={isSaving}
                    maxLength={180}
                    aria-invalid={errors.tags ? true : undefined}
                    aria-describedby={errors.tags ? 'post-tags-feedback' : undefined}
                    placeholder='javascript, logica, html'
                    className={estilos.campo}
                    {...register('tags', { onChange: () => setError('') })}
                />
                {errors.tags && (
                    <span id='post-tags-feedback' role='alert' className={estilos.rotuloAlerta}>
                        {errors.tags.message}
                    </span>
                )}
                <span className={estilos.rotuloMaximoTags}>
                    Máximo de {COMMUNITY_LIMITS.tags.max} tags. Elas serão normalizadas sem #.
                </span>
            </label>

            {error && (
                <p role='alert' className={estilos.textoAlerta}>
                    {error}
                </p>
            )}
            <div className={estilos.conteinerBotaoCancelar}>
                {onCancel && (
                    <button
                        type='button'
                        onClick={onCancel}
                        disabled={isSaving}
                        className={estilos.botaoCancelar}
                    >
                        Cancelar
                    </button>
                )}
                <button type='submit' disabled={isSaving} className={estilos.botaoEnviar}>
                    {mode === 'edit' ? (
                        <LuSave aria-hidden='true' className={estilos.icone} />
                    ) : (
                        <LuSend aria-hidden='true' className={estilos.icone} />
                    )}
                    {isSaving ? 'Salvando...' : submitLabel}
                </button>
            </div>
        </form>
    )
}
