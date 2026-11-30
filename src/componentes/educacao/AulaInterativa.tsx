import { LuArrowLeft, LuArrowRight, LuCircleCheck, LuCodeXml, LuLightbulb, LuRotateCcw } from 'react-icons/lu'
import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { isInteractiveStep, useAulaInterativa } from '../../hooks/useAulaInterativa'
import type {
    EtapaAulaInterativaTipo,
    EtapaPerguntaInterativaTipo,
    ProgressoEtapaInterativaTipo,
    ResultadoEtapaInterativaTipo,
    AulaTipo,
    EstadoProgressoAulaTipo,
    EtapaInterativaOpcoesBaseTipo,
    EtapaOrdenarCodigoTipo,
    EtapaInterativaTextoTipo,
    EtapaEscreverCodigoTipo
} from '../../tipos/Educacao'
import { CartaoVidro } from '../interface/CartaoVidro'
import estilos from './AulaInterativa.module.css'

function clamp(value: number, minimum: number, maximum: number) {
    return Math.min(Math.max(value, minimum), maximum)
}

interface FeedbackProps {
    result: ResultadoEtapaInterativaTipo | null
}

function Feedback({ result }: FeedbackProps) {
    if (!result) return null
    const style = result.isCorrect ? estilos.estiloCorreto : estilos.estiloPadrao

    return (
        <div role='status' aria-live='polite' className={`${estilos.conteiner} ${style}`}>
            <p className={estilos.texto}>{result.isCorrect ? 'Boa resposta' : 'Vamos revisar este passo'}</p>
            {result.message && <p className={estilos.textoMensagem}>{result.message}</p>}
            {!result.isCorrect && result.hint && (
                <p className={estilos.textoDica}>
                    <LuLightbulb aria-hidden='true' className={estilos.icone} />
                    {result.hint}
                </p>
            )}
        </div>
    )
}

interface CodeBlockProps {
    children: ReactNode
    ariaLabel?: string
}

function CodeBlock({ children, ariaLabel = 'Código do exercício' }: CodeBlockProps) {
    if (!children) return null
    return (
        <pre aria-label={ariaLabel} className={estilos.conteinerEspaco}>
            <code>{children}</code>
        </pre>
    )
}

interface OptionStepProps {
    step: EtapaInterativaOpcoesBaseTipo
    value: string
    onChange: (value: string) => void
    disabled: boolean
}

function OptionStep({ step, value, onChange, disabled }: OptionStepProps) {
    return (
        <div className={estilos.conteinerGrade} role='radiogroup' aria-label={step.prompt}>
            {step.options.map((option) => {
                const checked = value === option.id
                return (
                    <label
                        key={option.id}
                        className={`${estilos.conteinerMarcadoConteiner} ${checked ? estilos.conteinerMarcado : estilos.conteinerPadrao} ${disabled ? estilos.conteinerDesabilitado : ''}`}
                    >
                        <span className={estilos.rotulo}>
                            <input
                                type='radio'
                                name={`step-${step.id}`}
                                checked={checked}
                                value={option.id}
                                onChange={() => onChange(option.id)}
                                disabled={disabled}
                                className={estilos.campoOpcao}
                            />
                            <span className={estilos.rotuloCodigo}>
                                {option.code ? (
                                    <code className={estilos.codigo}>{option.code}</code>
                                ) : (
                                    option.label
                                )}
                            </span>
                        </span>
                        {option.code && option.label && (
                            <span className={estilos.rotuloConteinerMarcado}>{option.label}</span>
                        )}
                    </label>
                )
            })}
        </div>
    )
}

interface TextStepProps {
    step: EtapaInterativaTextoTipo | EtapaEscreverCodigoTipo
    value: string
    onChange: (value: string) => void
    disabled: boolean
}

function TextStep({ step, value, onChange, disabled }: TextStepProps) {
    const isLongAnswer = step.type === 'write_code'
    const fieldId = `step-${step.id}`
    return (
        <div className={estilos.conteinerAreaTexto}>
            <label htmlFor={fieldId} className={estilos.rotuloDestaque}>
                {isLongAnswer ? 'Sua solução em JavaScript' : 'Complete o trecho'}
            </label>
            {isLongAnswer ? (
                <textarea
                    id={fieldId}
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    disabled={disabled}
                    rows={8}
                    placeholder={step.placeholder || 'Escreva sua solução aqui'}
                    className={estilos.areaTexto}
                />
            ) : (
                <input
                    id={fieldId}
                    type='text'
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    disabled={disabled}
                    placeholder={step.placeholder || 'Digite sua resposta'}
                    className={estilos.campo}
                />
            )}
        </div>
    )
}

interface OrderCodeStepProps {
    step: EtapaOrdenarCodigoTipo
    orderedIds: string[]
    onMove: (index: number, direction: number) => void
    disabled: boolean
}

function OrderCodeStepEditor({ step, orderedIds, onMove, disabled }: OrderCodeStepProps) {
    const itemsById = new Map(step.items.map((item) => [item.id, item]))
    return (
        <ol className={estilos.listaLinhasOrdem} aria-label='Linhas na ordem atual'>
            {orderedIds.map((itemId, index) => {
                const item = itemsById.get(itemId)
                if (!item) return null
                return (
                    <li key={item.id} className={estilos.itemCodigoConteudo}>
                        <span aria-hidden='true' className={estilos.rotuloLinha}>
                            {index + 1}
                        </span>
                        <code className={estilos.codigoConteudo}>{item.content}</code>
                        <div className={estilos.conteinerBotao}>
                            <button
                                type='button'
                                aria-label={`Mover ${item.content} para cima`}
                                onClick={() => onMove(index, -1)}
                                disabled={disabled || index === 0}
                                className={estilos.botao}
                            >
                                ↑
                            </button>
                            <button
                                type='button'
                                aria-label={`Mover ${item.content} para baixo`}
                                onClick={() => onMove(index, 1)}
                                disabled={disabled || index === orderedIds.length - 1}
                                className={estilos.botao}
                            >
                                ↓
                            </button>
                        </div>
                    </li>
                )
            })}
        </ol>
    )
}

interface StepEditorProps {
    step: EtapaPerguntaInterativaTipo
    answer: string
    onChange: (value: string) => void
    orderedIds: string[]
    onMove: (index: number, direction: number) => void
    disabled: boolean
}

function StepEditor({ step, answer, onChange, orderedIds, onMove, disabled }: StepEditorProps) {
    switch (step.type) {
        case 'choose_code':
        case 'predict_output':
        case 'find_error':
        case 'choose_output':
            return <OptionStep step={step} value={answer} onChange={onChange} disabled={disabled} />
        case 'fill_code':
        case 'complete_line':
        case 'write_code':
            return <TextStep step={step} value={answer} onChange={onChange} disabled={disabled} />
        case 'order_code':
            return (
                <OrderCodeStepEditor
                    step={step}
                    orderedIds={orderedIds}
                    onMove={onMove}
                    disabled={disabled}
                />
            )
    }
}

function isQuestionStep(step: EtapaAulaInterativaTipo): step is EtapaPerguntaInterativaTipo {
    return isInteractiveStep(step)
}

interface InteractiveLessonProps {
    lesson: AulaTipo
    progress: EstadoProgressoAulaTipo | null
    onStepResolved: (progress: ProgressoEtapaInterativaTipo) => Promise<void>
    onStepPositionChanged?: (progress: ProgressoEtapaInterativaTipo) => Promise<void>
}

export function AulaInterativa({
    lesson,
    progress,
    onStepResolved,
    onStepPositionChanged
}: InteractiveLessonProps) {
    const { evaluateInteractiveStep, getInteractiveSteps } = useAulaInterativa()
    const steps = useMemo<EtapaAulaInterativaTipo[]>(() => getInteractiveSteps(lesson), [lesson])
    const [stepIndex, setStepIndex] = useState(0)
    const [answer, setAnswer] = useState('')
    const [orderedIds, setOrderedIds] = useState<string[]>([])
    const [result, setResult] = useState<ResultadoEtapaInterativaTipo | null>(null)
    const [formError, setFormError] = useState('')
    const [isSaving, setIsSaving] = useState(false)
    const [resolved, setResolved] = useState(false)
    const locallySavedProgress = useRef<ProgressoEtapaInterativaTipo | null>(null)

    const step = steps[stepIndex] ?? null
    const isCompleted = progress?.status === 'completed'

    useEffect(() => {
        if (
            locallySavedProgress.current &&
            progress?.currentStep === locallySavedProgress.current.currentStep &&
            progress?.completedSteps === locallySavedProgress.current.completedSteps
        ) {
            return
        }
        const hasInteractiveCompletion =
            isCompleted &&
            progress?.legacyInteractiveCompletion !== true &&
            progress?.completedSteps === steps.length
        const initialIndex = hasInteractiveCompletion
            ? Math.max(steps.length - 1, 0)
            : clamp(progress?.currentStep ?? 0, 0, Math.max(steps.length - 1, 0))
        setStepIndex(initialIndex)
    }, [
        isCompleted,
        lesson?.id,
        progress?.completedSteps,
        progress?.currentStep,
        progress?.legacyInteractiveCompletion,
        steps.length
    ])

    useEffect(() => {
        setAnswer('')
        setOrderedIds(step?.type === 'order_code' ? step.items.map((item) => item.id) : [])
        setResult(null)
        setResolved(false)
        setFormError('')
    }, [step?.id])

    if (steps.length === 0 || !step) return null

    const isLastStep = stepIndex === steps.length - 1
    const isInteraction = isQuestionStep(step)
    const visualCompletedSteps = isCompleted
        ? steps.length
        : Math.min(progress?.completedSteps ?? 0, steps.length)
    const wasPreviouslyResolved = stepIndex < visualCompletedSteps
    const canContinue = !isInteraction || resolved || wasPreviouslyResolved || isCompleted

    function updateAnswer(nextAnswer: string) {
        if (isSaving || resolved) return
        setAnswer(nextAnswer)
        setResult(null)
        setFormError('')
    }

    function moveItem(index: number, direction: number) {
        if (isSaving || resolved) return
        const nextIndex = index + direction
        if (nextIndex < 0 || nextIndex >= orderedIds.length) return
        setOrderedIds((current) => {
            const next = [...current]
            ;[next[index], next[nextIndex]] = [next[nextIndex], next[index]]
            return next
        })
        setResult(null)
        setFormError('')
    }

    async function submitStep(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        if (!isInteraction || isSaving || resolved) return

        try {
            const response = step.type === 'order_code' ? { orderedStepIds: orderedIds } : answer
            const nextResult = evaluateInteractiveStep(step, response)
            setResult(nextResult)
            if (!nextResult.isCorrect) return

            if (isCompleted) {
                setResolved(true)
                return
            }

            setIsSaving(true)
            const nextProgress = {
                currentStep: isLastStep ? stepIndex : stepIndex + 1,
                completedSteps: isLastStep ? steps.length : Math.max(visualCompletedSteps, stepIndex + 1)
            }
            locallySavedProgress.current = nextProgress
            await onStepResolved(nextProgress)
            setResolved(true)
        } catch (error) {
            locallySavedProgress.current = null
            setFormError(error instanceof Error ? error.message : 'Não foi possível verificar esta resposta.')
        } finally {
            setIsSaving(false)
        }
    }

    function retryStep() {
        setAnswer('')
        setOrderedIds(step.type === 'order_code' ? step.items.map((item) => item.id) : [])
        setResult(null)
        setFormError('')
    }

    async function goTo(index: number) {
        if (index < 0 || index >= steps.length) return
        setStepIndex(index)

        if (isCompleted || !onStepPositionChanged) return

        const nextProgress = { currentStep: index, completedSteps: visualCompletedSteps }
        try {
            setIsSaving(true)
            setFormError('')
            locallySavedProgress.current = nextProgress
            await onStepPositionChanged(nextProgress)
        } catch (error) {
            locallySavedProgress.current = null
            setFormError(
                error instanceof Error ? error.message : 'Não foi possível salvar a posição desta aula.'
            )
        } finally {
            setIsSaving(false)
        }
    }

    return (
        <section aria-labelledby='interactive-lesson-heading' className={estilos.secaoTextoAprendizadoInterativo}>
            <div className={estilos.conteinerTextoAprendizadoInterativo}>
                <div>
                    <p className={estilos.textoAprendizadoInterativo}>Aprendizado interativo</p>
                    <h2 id='interactive-lesson-heading' className={estilos.tituloPassoVez}>
                        Um passo por vez
                    </h2>
                </div>
                <p className={estilos.textoEtapa}>
                    Etapa {stepIndex + 1} de {steps.length}
                </p>
            </div>
            <div
                className={estilos.conteinerProgressoDentro}
                role='progressbar'
                aria-label='Progresso dentro da aula'
                aria-valuemin={0}
                aria-valuemax={steps.length}
                aria-valuenow={visualCompletedSteps}
            >
                <div
                    className={estilos.conteinerProgressoDentroItem}
                    style={{ width: `${(visualCompletedSteps / steps.length) * 100}%` }}
                />
            </div>

            {isCompleted && (
                <div className={estilos.conteinerAulaConcluida}>
                    <LuCircleCheck aria-hidden='true' className={estilos.iconeConcluido} />
                    <p>Esta aula já está concluída. Você pode revisar os passos no seu ritmo.</p>
                </div>
            )}

            <CartaoVidro hover={false} className={estilos.cartao}>
                <p className={estilos.textoAprendizadoInterativo}>
                    {isInteraction ? 'Pratique agora' : 'Novo conceito'}
                </p>
                <h3 className={estilos.tituloPassoVez}>{step.title}</h3>
                {step.content && <p className={estilos.textoConteudo}>{step.content}</p>}
                {step.code && <CodeBlock ariaLabel={`Código da etapa: ${step.title}`}>{step.code}</CodeBlock>}
                {step.prompt && <p className={estilos.textoEnunciado}>{step.prompt}</p>}

                {isInteraction ? (
                    <form onSubmit={submitStep} noValidate>
                        <StepEditor
                            step={step}
                            answer={answer}
                            onChange={updateAnswer}
                            orderedIds={orderedIds}
                            onMove={moveItem}
                            disabled={isSaving || resolved}
                        />
                        {formError && (
                            <p role='alert' className={estilos.textoAlerta}>
                                {formError}
                            </p>
                        )}
                        <Feedback result={result} />
                        {!resolved && (
                            <button type='submit' disabled={isSaving} className={estilos.botaoEnviar}>
                                <LuCodeXml aria-hidden='true' className={estilos.iconeCodigo} />
                                {isSaving ? 'Registrando passo...' : 'Verificar resposta'}
                            </button>
                        )}
                        {result && !result.isCorrect && (
                            <button
                                type='button'
                                onClick={retryStep}
                                className={estilos.botaoTentarNovamente}
                            >
                                <LuRotateCcw aria-hidden='true' className={estilos.iconeCodigo} />
                                Tentar novamente
                            </button>
                        )}
                    </form>
                ) : null}
            </CartaoVidro>

            {isCompleted && isLastStep && (
                <CartaoVidro hover={false} className={estilos.cartaoSubtituloAulaConcluida}>
                    <div className={estilos.conteinerSubtituloAulaConcluida}>
                        <LuCircleCheck aria-hidden='true' className={estilos.iconeEspaco} />
                        <div>
                            <h3 className={estilos.subtituloAulaConcluida}>Aula concluída</h3>
                            <p className={estilos.textoPodeContinuar}>
                                Você pode continuar para a próxima aula quando quiser.
                            </p>
                        </div>
                    </div>
                </CartaoVidro>
            )}

            <nav aria-label='Navegação entre etapas' className={estilos.navegacaoEntre}>
                <button
                    type='button'
                    onClick={() => goTo(stepIndex - 1)}
                    disabled={stepIndex === 0 || isSaving}
                    className={estilos.botaoAnterior}
                >
                    <LuArrowLeft aria-hidden='true' className={estilos.iconeCodigo} />
                    Anterior
                </button>
                {isLastStep ? (
                    isCompleted || (resolved && result?.isCorrect) ? (
                        <span className={estilos.rotuloAulaConcluida}>
                            <LuCircleCheck aria-hidden='true' className={estilos.iconeCodigo} />
                            Aula concluída
                        </span>
                    ) : null
                ) : (
                    <button
                        type='button'
                        onClick={() => goTo(stepIndex + 1)}
                        disabled={!canContinue || isSaving}
                        className={estilos.botaoAvancar}
                    >
                        <span>{isInteraction ? 'Continuar' : 'Entendi, continuar'}</span>
                        <LuArrowRight aria-hidden='true' className={estilos.iconeCodigo} />
                    </button>
                )}
            </nav>
        </section>
    )
}
