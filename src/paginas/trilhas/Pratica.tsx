import {
    LuArrowDown,
    LuArrowUp,
    LuCircleCheck,
    LuCodeXml,
    LuLightbulb,
    LuListOrdered,
    LuRotateCcw,
    LuSend
} from 'react-icons/lu'
import { useEffect, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CaminhoNavegacao } from '../../componentes/interface/CaminhoNavegacao'
import { EstadoVazio } from '../../componentes/interface/EstadoVazio'
import { CartaoVidro } from '../../componentes/interface/CartaoVidro'
import { MolduraPagina, IntroducaoPagina } from '../../componentes/interface/MolduraPagina'
import { useAutenticacao } from '../../hooks/useAutenticacao'
import { useExercicioPratico } from '../../hooks/useExercicioPratico'
import { getPracticeStatusLabel } from '../../hooks/useExercicioPratico'
import type {
    ExercicioOrdenarEtapasTipo,
    TentativaPraticaTipo,
    ExercicioPraticoTipo,
    RespostaExercicioPraticoTipo,
    DadosTelaExercicioPraticoTipo,
    TentativaPraticaEnviadaTipo
} from '../../tipos/Educacao'
import estilos from './Pratica.module.css'
import { useFormatacao } from '../../hooks/useFormatacao'

type PracticePageState = {
    loading: boolean
    data: DadosTelaExercicioPraticoTipo | null
    attempts: TentativaPraticaTipo[]
    error: boolean
}

interface PseudocodePreviewProps {
    code: string | undefined
    hasBlank?: boolean
}

interface OrderStepsEditorProps {
    steps: ExercicioOrdenarEtapasTipo['steps']
    order: string[]
    onMove: (index: number, direction: number) => void
    disabled: boolean
}

function PseudocodePreview({ code, hasBlank = false }: PseudocodePreviewProps): JSX.Element | null {
    if (!code) return null
    const fragments = hasBlank ? code.split('{{blank}}') : [code]

    return (
        <pre className={estilos.conteiner}>
            <code>
                {fragments.map((fragment, index) => (
                    <span key={`${fragment}-${index}`}>
                        {fragment}
                        {hasBlank && index < fragments.length - 1 && (
                            <mark className={estilos.elementoLacuna}>[ lacuna ]</mark>
                        )}
                    </span>
                ))}
            </code>
        </pre>
    )
}
interface PracticeFeedbackProps {
    result: TentativaPraticaEnviadaTipo
}

function PracticeFeedback({ result }: PracticeFeedbackProps): JSX.Element {
    const isCorrect = result.status === 'correct'
    const isPartial = result.status === 'partially_correct'
    const styles = isCorrect
        ? estilos.estiloCorreto
        : isPartial
          ? estilos.estiloPadraoAtivo
          : estilos.estiloPadraoInativo

    return (
        <div role='status' aria-live='polite' className={`${estilos.conteinerIcone} ${styles}`}>
            <div className={estilos.conteinerConcluido}>
                <LuCircleCheck aria-hidden='true' className={estilos.icone} />
                <div>
                    <p className={estilos.texto}>{getPracticeStatusLabel(result.status)}</p>
                    <p className={estilos.textoMensagem}>{result.message}</p>
                </div>
            </div>
            {!isCorrect && result.hint && (
                <p className={estilos.textoDica}>
                    <LuLightbulb aria-hidden='true' className={estilos.iconeDica} />
                    {result.hint}
                </p>
            )}
            {result.explanation && (
                <p className={estilos.textoExplicacao}>
                    <span className={estilos.texto}>Por que isso importa: </span>
                    {result.explanation}
                </p>
            )}
        </div>
    )
}
interface PracticeHistoryProps {
    attempts: TentativaPraticaTipo[]
}

function PracticeHistory({ attempts }: PracticeHistoryProps): JSX.Element | null {
    const { formatarDataHora } = useFormatacao()
    if (attempts.length === 0) return null

    return (
        <CartaoVidro hover={false} className={estilos.cartaoTentativasAnteriores}>
            <p className={estilos.textoHistorico}>Histórico</p>
            <h2 className={estilos.tituloTentativasAnteriores}>Tentativas anteriores</h2>
            <ol className={estilos.lista}>
                {attempts.map((attempt, index) => (
                    <li key={attempt.id} className={estilos.itemRotulo}>
                        <div>
                            <p className={estilos.textoLista}>
                                {index === 0 ? 'Tentativa mais recente' : `Tentativa anterior ${index}`}
                            </p>
                            <p className={estilos.textoEspaco}>{formatarDataHora(attempt.submittedAt)}</p>
                        </div>
                        <span className={estilos.rotulo}>{getPracticeStatusLabel(attempt.resultStatus)}</span>
                    </li>
                ))}
            </ol>
        </CartaoVidro>
    )
}

function OrderStepsEditor({ steps, order, onMove, disabled }: OrderStepsEditorProps): JSX.Element {
    const stepById = new Map(steps.map((step) => [step.id, step]))
    return (
        <ol className={estilos.lista} aria-label='Etapas na ordem atual'>
            {order.map((stepId, index) => {
                const step = stepById.get(stepId)
                if (!step) return null
                return (
                    <li key={step.id} className={estilos.itemCodigoConteudo}>
                        <span aria-hidden='true' className={estilos.rotuloLista}>
                            {index + 1}
                        </span>
                        <code className={estilos.codigoConteudo}>{step.content}</code>
                        <div className={estilos.conteinerBotao}>
                            <button
                                type='button'
                                aria-label={`Mover ${step.content} para cima`}
                                onClick={() => onMove(index, -1)}
                                disabled={disabled || index === 0}
                                className={estilos.botao}
                            >
                                <LuArrowUp aria-hidden='true' className={estilos.iconeSubir} />
                            </button>
                            <button
                                type='button'
                                aria-label={`Mover ${step.content} para baixo`}
                                onClick={() => onMove(index, 1)}
                                disabled={disabled || index === order.length - 1}
                                className={estilos.botao}
                            >
                                <LuArrowDown aria-hidden='true' className={estilos.iconeSubir} />
                            </button>
                        </div>
                    </li>
                )
            })}
        </ol>
    )
}

export function Pratica(): JSX.Element {
    const { getPracticalAttempts, getPracticalExerciseViewData, submitPracticalAttempt } =
        useExercicioPratico()
    const { exerciseId } = useParams<{ exerciseId: string }>()
    const { usuarioFirebase } = useAutenticacao()
    const [state, setState] = useState<PracticePageState>({
        loading: true,
        data: null,
        attempts: [],
        error: false
    })
    const [textAnswer, setTextAnswer] = useState('')
    const [orderedStepIds, setOrderedStepIds] = useState<string[]>([])
    const [result, setResult] = useState<TentativaPraticaEnviadaTipo | null>(null)
    const [formError, setFormError] = useState('')
    const [submitError, setSubmitError] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [showSolution, setShowSolution] = useState(false)
    const [retry, setRetry] = useState(0)

    useEffect(() => {
        if (!usuarioFirebase?.uid) return undefined
        if (!exerciseId) {
            setState({ loading: false, data: null, attempts: [], error: false })
            return undefined
        }

        let active = true
        setState({ loading: true, data: null, attempts: [], error: false })
        setTextAnswer('')
        setOrderedStepIds([])
        setResult(null)
        setFormError('')
        setSubmitError('')
        setShowSolution(false)

        async function loadPractice(): Promise<void> {
            try {
                const data = await getPracticalExerciseViewData(exerciseId)
                if (!data) {
                    if (active) setState({ loading: false, data: null, attempts: [], error: false })
                    return
                }

                const attempts = await getPracticalAttempts(usuarioFirebase!.uid, exerciseId)
                if (!active) return
                setOrderedStepIds(
                    data.exercise.type === 'order_steps' ? data.exercise.steps.map((step) => step.id) : []
                )
                setState({ loading: false, data, attempts, error: false })
            } catch {
                if (active) setState({ loading: false, data: null, attempts: [], error: true })
            }
        }

        void loadPractice()
        return () => {
            active = false
        }
    }, [exerciseId, retry, usuarioFirebase?.uid])

    const exercise = state.data?.exercise
    const backTo = exercise?.lessonId ? `/aulas/${exercise.lessonId}` : '/trilhas'

    function moveStep(index: number, direction: number): void {
        if (result || isSubmitting) return
        const targetIndex = index + direction
        if (targetIndex < 0 || targetIndex >= orderedStepIds.length) return
        setOrderedStepIds((current) => {
            const next = [...current]
            ;[next[index], next[targetIndex]] = [next[targetIndex], next[index]]
            return next
        })
        setFormError('')
        setSubmitError('')
    }

    function getResponse(currentExercise: ExercicioPraticoTipo): RespostaExercicioPraticoTipo {
        return currentExercise.type === 'order_steps'
            ? { kind: 'ordered_steps', orderedStepIds }
            : { kind: 'text', text: textAnswer }
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
        event.preventDefault()
        const uid = usuarioFirebase?.uid
        if (!exercise || !uid || result || isSubmitting) return
        setIsSubmitting(true)
        setFormError('')
        setSubmitError('')

        try {
            const attempt = await submitPracticalAttempt(exercise, getResponse(exercise))
            setResult(attempt)
            const attempts = await getPracticalAttempts(uid, exercise.id)
            setState((current) => ({ ...current, attempts }))
        } catch (error: unknown) {
            const message =
                error instanceof Error ? error.message : 'Não foi possível verificar esta prática agora.'
            if (
                message.startsWith('Escreva') ||
                message.startsWith('Organize') ||
                message.startsWith('A ordem enviada')
            )
                setFormError(message)
            else setSubmitError(message)
        } finally {
            setIsSubmitting(false)
        }
    }

    function handleRetry(): void {
        setTextAnswer('')
        setOrderedStepIds(exercise?.type === 'order_steps' ? exercise.steps.map((step) => step.id) : [])
        setResult(null)
        setFormError('')
        setSubmitError('')
        setShowSolution(false)
    }

    return (
        <MolduraPagina className={estilos.moldura}>
            {state.loading ? (
                <>
                    <IntroducaoPagina
                        backTo='/trilhas'
                        backLabel='Voltar para trilhas'
                        eyebrow='Prática'
                        title='Carregando prática'
                    />
                    <div className={estilos.conteinerPreparandoExercicio}>Preparando o exercício...</div>
                </>
            ) : state.error ? (
                <>
                    <IntroducaoPagina
                        backTo='/trilhas'
                        backLabel='Voltar para trilhas'
                        eyebrow='Prática'
                        title='Prática indisponível'
                    />
                    <EstadoVazio
                        icon={LuCodeXml}
                        title='Não foi possível carregar esta prática.'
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
            ) : !exercise ? (
                <>
                    <IntroducaoPagina
                        backTo='/trilhas'
                        backLabel='Voltar para trilhas'
                        eyebrow='Prática'
                        title='Prática não encontrada'
                    />
                    <EstadoVazio
                        icon={LuCodeXml}
                        title='Prática não encontrada.'
                        description='Este endereço não corresponde a uma prática publicada.'
                    />
                </>
            ) : (
                <>
                    <CaminhoNavegacao
                        items={[
                            { label: 'Trilhas', to: '/trilhas' },
                            { label: 'Aula', to: backTo },
                            { label: exercise.title }
                        ]}
                    />
                    <IntroducaoPagina
                        backTo={backTo}
                        backLabel='Voltar para a aula'
                        eyebrow='Pratique'
                        title={exercise.title}
                        description={exercise.description}
                    />
                    <div className={estilos.conteinerCartaoTentativasAnteriores}>
                        <CartaoVidro hover={false} className={estilos.cartaoTentativasAnteriores}>
                            <div className={estilos.conteinerConcluido}>
                                <LuCodeXml aria-hidden='true' className={estilos.iconeCodigo} />
                                <div>
                                    <h2 className={estilos.tituloInstrucoes}>Instruções</h2>
                                    <p className={estilos.textoInstrucoes}>{exercise.instructions}</p>
                                </div>
                            </div>
                            {exercise.starterCode && (
                                <PseudocodePreview
                                    code={exercise.starterCode}
                                    hasBlank={exercise.type === 'complete_code'}
                                />
                            )}
                        </CartaoVidro>

                        {(state.data?.concepts.length ?? 0) > 0 && (
                            <CartaoVidro hover={false} className={estilos.cartaoTentativasAnteriores}>
                                <p className={estilos.textoHistorico}>Conceitos trabalhados</p>
                                <ul className={estilos.listaCartaoTentativasAnteriores}>
                                    {state.data?.concepts.map((concept) => (
                                        <li key={concept.id} className={estilos.itemCartaoTentativasAnteriores}>
                                            {concept.name}
                                        </li>
                                    ))}
                                </ul>
                            </CartaoVidro>
                        )}

                        <form onSubmit={handleSubmit} noValidate className={estilos.formulario}>
                            <CartaoVidro hover={false} className={estilos.cartaoTentativasAnteriores}>
                                <div className={estilos.conteinerSolucao}>
                                    <LuListOrdered aria-hidden='true' className={estilos.iconeLista} />
                                    <h2 className={estilos.tituloSolucao}>Sua solução</h2>
                                </div>
                                {exercise.type === 'order_steps' ? (
                                    <>
                                        <p className={estilos.textoUseBotoes}>
                                            Use os botões para mover cada etapa. A ordem pode ser definida sem
                                            arrastar itens.
                                        </p>
                                        <OrderStepsEditor
                                            steps={exercise.steps}
                                            order={orderedStepIds}
                                            onMove={moveStep}
                                            disabled={isSubmitting || Boolean(result)}
                                        />
                                    </>
                                ) : (
                                    <div className={estilos.conteinerAreaTexto}>
                                        <label htmlFor='practice-answer' className={estilos.rotuloCartaoTentativasAnteriores}>
                                            {exercise.type === 'complete_code'
                                                ? 'Trecho para a lacuna'
                                                : 'Pseudocódigo da sua solução'}
                                        </label>
                                        <textarea
                                            id='practice-answer'
                                            value={textAnswer}
                                            onChange={(event) => {
                                                if (!result && !isSubmitting) {
                                                    setTextAnswer(event.target.value)
                                                    setFormError('')
                                                    setSubmitError('')
                                                }
                                            }}
                                            disabled={isSubmitting || Boolean(result)}
                                            placeholder={
                                                exercise.type === 'complete_code'
                                                    ? 'Digite o trecho que falta'
                                                    : 'LEIA nota1\nLEIA nota2\n...'
                                            }
                                            rows={exercise.type === 'complete_code' ? 3 : 12}
                                            className={estilos.areaTexto}
                                        />
                                    </div>
                                )}
                            </CartaoVidro>
                            {formError && (
                                <p role='alert' className={estilos.textoAlerta}>
                                    {formError}
                                </p>
                            )}
                            {submitError && (
                                <p role='alert' className={estilos.textoAlerta}>
                                    {submitError}
                                </p>
                            )}
                            {result ? (
                                <>
                                    <PracticeFeedback result={result} />
                                    <div className={estilos.conteinerBotaoTentarNovamente}>
                                        <button
                                            type='button'
                                            onClick={handleRetry}
                                            className={estilos.botaoTentarNovamenteRepetir}
                                        >
                                            <LuRotateCcw aria-hidden='true' className={estilos.iconeSubir} />
                                            Tentar novamente
                                        </button>
                                        <button
                                            type='button'
                                            onClick={() => setShowSolution((current) => !current)}
                                            className={estilos.botaoTentarNovamente}
                                        >
                                            {showSolution
                                                ? 'Ocultar solução possível'
                                                : 'Ver uma solução possível'}
                                        </button>
                                    </div>
                                    {showSolution && (
                                        <CartaoVidro
                                            hover={false}
                                            className={estilos.cartaoTentativasAnteriores}
                                        >
                                            <h2 className={estilos.tituloSolucao}>Uma solução possível</h2>
                                            <PseudocodePreview code={exercise.possibleSolution} />
                                        </CartaoVidro>
                                    )}
                                </>
                            ) : (
                                <button type='submit' disabled={isSubmitting} className={estilos.botaoEnviar}>
                                    <LuSend aria-hidden='true' className={estilos.iconeSubir} />
                                    {isSubmitting ? 'Verificando solução...' : 'Verificar solução'}
                                </button>
                            )}
                        </form>
                        <PracticeHistory attempts={state.attempts} />
                        <Link to={backTo} className={estilos.linkVoltarAula}>
                            Voltar para a aula
                        </Link>
                    </div>
                </>
            )}
        </MolduraPagina>
    )
}
