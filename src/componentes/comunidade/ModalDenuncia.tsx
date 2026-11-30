import { LuFlag, LuX } from 'react-icons/lu'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { REPORT_REASONS } from '../../hooks/useComunidade'
import type { MotivoDenunciaTipo } from '../../tipos/Comunidade'
import estilos from './ModalDenuncia.module.css'

const REPORT_REASONSFormulario = ['spam', 'harassment', 'offensive', 'dangerous', 'other'] as const

function normalizeBody(value: string): string {
    return value.trim()
}

const denunciaSchema = z
    .object({
        reason: z.enum(REPORT_REASONSFormulario, { message: 'Escolha um motivo para a denúncia.' }),
        details: z
            .string()
            .transform(normalizeBody)
            .pipe(z.string().max(1000, 'Os detalhes podem ter no máximo 1000 caracteres.'))
    })
    .refine((values) => values.reason !== 'other' || values.details.length >= 5, {
        path: ['details'],
        message: 'Explique o motivo da denúncia em pelo menos 5 caracteres.'
    })

type FormValues = z.infer<typeof denunciaSchema>

type ReportSubmission = {
    reason: MotivoDenunciaTipo
    details: string
}

interface ReportDialogProps {
    targetLabel: string
    onClose: () => void
    onSubmit: (values: ReportSubmission) => Promise<void>
}

export function ModalDenuncia({ targetLabel, onClose, onSubmit }: ReportDialogProps) {
    const [error, setError] = useState('')
    const [isComplete, setIsComplete] = useState(false)
    const titleRef = useRef<HTMLHeadingElement | null>(null)
    const {
        register,
        handleSubmit,
        watch,
        formState: { errors, isSubmitting }
    } = useForm<FormValues>({
        resolver: zodResolver(denunciaSchema),
        defaultValues: { details: '' }
    })
    const reason = watch('reason')
    const details = watch('details') ?? ''

    useEffect(() => {
        titleRef.current?.focus()
        function closeOnEscape(event: KeyboardEvent): void {
            if (event.key === 'Escape' && !isSubmitting) onClose()
        }
        document.addEventListener('keydown', closeOnEscape)
        return () => document.removeEventListener('keydown', closeOnEscape)
    }, [isSubmitting, onClose])

    async function submitReport(values: FormValues): Promise<void> {
        if (isSubmitting || isComplete) return
        if (typeof values.details !== 'string') return

        setError('')
        try {
            await onSubmit({ reason: values.reason, details: values.details })
            setIsComplete(true)
        } catch (submitError: unknown) {
            setError(
                submitError instanceof Error
                    ? submitError.message
                    : 'Não foi possível enviar a denúncia agora.'
            )
        }
    }

    return (
        <div className={estilos.conteiner} role='presentation'>
            <section
                role='dialog'
                aria-modal='true'
                aria-labelledby='report-dialog-title'
                className={estilos.secaoModal}
            >
                <div className={estilos.conteinerRotulo}>
                    <div>
                        <span className={estilos.rotulo}>
                            <LuFlag aria-hidden='true' className={estilos.icone} />
                        </span>
                        <h2
                            ref={titleRef}
                            id='report-dialog-title'
                            tabIndex={-1}
                            className={estilos.tituloDenunciar}
                        >
                            Denunciar {targetLabel}
                        </h2>
                        <p className={estilos.textoDenunciaSera}>
                            Sua denúncia será enviada para análise. Isso não remove o conteúdo
                            automaticamente.
                        </p>
                    </div>
                    <button
                        type='button'
                        onClick={onClose}
                        disabled={isSubmitting}
                        aria-label='Fechar denúncia'
                        className={estilos.botaoFecharDenuncia}
                    >
                        <LuX aria-hidden='true' className={estilos.icone} />
                    </button>
                </div>

                {isComplete ? (
                    <div role='status' className={estilos.conteinerStatus}>
                        <p className={estilos.textoDenunciaEnviada}>Denúncia enviada para análise.</p>
                        <p className={estilos.textoConteudoPermanece}>
                            O conteúdo permanece disponível enquanto a análise não é realizada.
                        </p>
                        <button type='button' onClick={onClose} className={estilos.botaoFechar}>
                            Fechar
                        </button>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit(submitReport)} noValidate className={estilos.formulario}>
                        <label className={estilos.rotuloMotivo}>
                            Motivo
                            <select
                                {...register('reason', { onChange: () => setError('') })}
                                disabled={isSubmitting}
                                aria-invalid={errors.reason ? 'true' : undefined}
                                aria-describedby={errors.reason ? 'report-reason-error' : undefined}
                                className={estilos.selecao}
                            >
                                <option value='' disabled>
                                    Selecione um motivo
                                </option>
                                {REPORT_REASONS.map((item) => (
                                    <option key={item.value} value={item.value}>
                                        {item.label}
                                    </option>
                                ))}
                            </select>
                            {errors.reason && (
                                <span id='report-reason-error' role='alert' className={estilos.rotuloAlerta}>
                                    {errors.reason.message}
                                </span>
                            )}
                        </label>
                        <label className={estilos.rotuloMotivo}>
                            Detalhes{' '}
                            {reason !== 'other' && <span className={estilos.rotuloOpcional}>(opcional)</span>}
                            <textarea
                                {...register('details', { onChange: () => setError('') })}
                                disabled={isSubmitting}
                                aria-invalid={errors.details ? 'true' : undefined}
                                aria-describedby={errors.details ? 'report-details-error' : undefined}
                                required={reason === 'other'}
                                minLength={reason === 'other' ? 5 : undefined}
                                maxLength={1000}
                                rows={5}
                                placeholder={
                                    reason === 'other'
                                        ? 'Explique o motivo da denúncia.'
                                        : 'Inclua contexto adicional, se achar necessário.'
                                }
                                className={estilos.areaTexto}
                            />
                            <span className={estilos.rotuloMotivoItem}>{details.length}/1000</span>
                            {errors.details && (
                                <span id='report-details-error' role='alert' className={estilos.rotuloAlerta}>
                                    {errors.details.message}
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
                            <button type='submit' disabled={isSubmitting} className={estilos.botaoEnviar}>
                                <LuFlag aria-hidden='true' className={estilos.iconeDenuncia} />
                                {isSubmitting ? 'Enviando...' : 'Enviar denúncia'}
                            </button>
                        </div>
                    </form>
                )}
            </section>
        </div>
    )
}
