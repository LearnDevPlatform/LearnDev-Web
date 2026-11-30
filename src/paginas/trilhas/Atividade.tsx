import { LuCircleCheck, LuClipboardCheck, LuLightbulb, LuRotateCcw, LuSend } from 'react-icons/lu'
import { useEffect, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { EstadoVazio } from '../../componentes/interface/EstadoVazio'
import { CartaoVidro } from '../../componentes/interface/CartaoVidro'
import { MolduraPagina, IntroducaoPagina } from '../../componentes/interface/MolduraPagina'
import { useAutenticacao } from '../../hooks/useAutenticacao'
import { useAtividade } from '../../hooks/useAtividade'
import type {
    AtividadeTipo,
    ValorRespostaAtividadeTipo,
    RespostasAtividadeTipo,
    TentativaAtividadeTipo,
    RetornoAtividadeTipo,
    QuestaoAtividadeTipo,
    ResultadoAtividadeTipo,
    TentativaAtividadeEnviadaTipo
} from '../../tipos/Educacao'
import estilos from './Atividade.module.css'
import { useFormatacao } from '../../hooks/useFormatacao'

type ActivityPageState = {
    loading: boolean
    activity: AtividadeTipo | null
    attempts: TentativaAtividadeTipo[]
    error: boolean
}

interface QuestionProps {
    question: QuestaoAtividadeTipo
    index: number
    answers: RespostasAtividadeTipo
    onChange: (questionId: string, answer: ValorRespostaAtividadeTipo) => void
    disabled: boolean
    result: ResultadoAtividadeTipo | null
}

const TRUE_FALSE_OPTIONS: ReadonlyArray<{ value: boolean; label: string }> = [
    { value: true, label: 'Verdadeiro' },
    { value: false, label: 'Falso' }
]

function isAnswered(question: QuestaoAtividadeTipo, answers: RespostasAtividadeTipo): boolean {
    return Object.prototype.hasOwnProperty.call(answers, question.id)
}

function getQuestionFeedback(
    result: ResultadoAtividadeTipo | null,
    questionId: string
): RetornoAtividadeTipo | null {
    if (!result) return null
    return (
        result.feedback.find(
            (item) => item.questionId === questionId && typeof item.isCorrect === 'boolean'
        ) ?? null
    )
}
interface AnswerResultProps {
    feedback: RetornoAtividadeTipo
}

function AnswerResult({ feedback }: AnswerResultProps): JSX.Element {
    return (
        <div
            className={`${estilos.conteiner} ${feedback.isCorrect ? estilos.conteinerCorreto : estilos.conteinerPadrao}`}
        >
            <p className={estilos.texto}>{feedback.isCorrect ? 'Correto' : 'Revise este conceito'}</p>
            {feedback.message && <p className={estilos.textoMensagem}>{feedback.message}</p>}
            {!feedback.isCorrect && feedback.hint && (
                <p className={estilos.textoDica}>
                    <LuLightbulb aria-hidden='true' className={estilos.icone} />
                    {feedback.hint}
                </p>
            )}
        </div>
    )
}

function Question({ question, index, answers, onChange, disabled, result }: QuestionProps): JSX.Element {
    const fieldName = `question-${question.id}`
    const feedback = getQuestionFeedback(result, question.id)

    return (
        <fieldset disabled={disabled} className={estilos.grupoLegendaEnunciado}>
            <legend className={estilos.legendaEnunciado}>
                <span className={estilos.rotulo}>{String(index + 1).padStart(2, '0')}</span>
                {question.prompt}
            </legend>
            <div className={estilos.conteinerGrade}>
                {question.type === 'multiple-choice' &&
                    question.options.map((option) => {
                        const checked = answers[question.id] === option.id
                        return (
                            <label
                                key={option.id}
                                className={`${estilos.conteinerMarcadoConteiner} ${checked ? estilos.conteinerMarcado : estilos.conteinerMarcadoConteinerPadrao} ${disabled ? estilos.conteinerDesabilitado : ''}`}
                            >
                                <input
                                    type='radio'
                                    name={fieldName}
                                    value={option.id}
                                    checked={checked}
                                    onChange={() => onChange(question.id, option.id)}
                                    className={estilos.campoOpcao}
                                />
                                <span>{option.label}</span>
                            </label>
                        )
                    })}
                {question.type === 'true-false' &&
                    TRUE_FALSE_OPTIONS.map((option) => {
                        const checked = answers[question.id] === option.value
                        return (
                            <label
                                key={String(option.value)}
                                className={`${estilos.conteinerLinha} ${checked ? estilos.conteinerMarcado : estilos.conteinerMarcadoConteinerPadrao} ${disabled ? estilos.conteinerDesabilitado : ''}`}
                            >
                                <input
                                    type='radio'
                                    name={fieldName}
                                    value={String(option.value)}
                                    checked={checked}
                                    onChange={() => onChange(question.id, option.value)}
                                    className={estilos.campoOpcaoConteinerMarcado}
                                />
                                <span>{option.label}</span>
                            </label>
                        )
                    })}
            </div>
            {feedback && <AnswerResult feedback={feedback} />}
        </fieldset>
    )
}
interface AttemptHistoryProps {
    attempts: TentativaAtividadeTipo[]
}

function AttemptHistory({ attempts }: AttemptHistoryProps): JSX.Element | null {
    const { formatarDataHora } = useFormatacao()
    if (attempts.length === 0) return null

    return (
        <CartaoVidro hover={false} className={estilos.cartaoTentativasAnteriores}>
            <p className={estilos.textoHistorico}>Histórico</p>
            <h2 className={estilos.tituloTentativasAnteriores}>Tentativas anteriores</h2>
            <ol className={estilos.lista}>
                {attempts.map((attempt, index) => {
                    const percentage =
                        Number.isInteger(attempt.totalQuestions) && attempt.totalQuestions > 0
                            ? Math.round((attempt.correctCount / attempt.totalQuestions) * 100)
                            : null

                    return (
                        <li key={attempt.id} className={estilos.itemRotuloRespostasCorretas}>
                            <div>
                                <span className={estilos.rotuloLista}>
                                    {index === 0 ? 'Tentativa mais recente' : `Tentativa anterior ${index}`}
                                </span>
                                <p className={estilos.textoLista}>{formatarDataHora(attempt.submittedAt)}</p>
                            </div>
                            <span className={estilos.rotuloRespostasCorretas}>
                                {attempt.correctCount} de {attempt.totalQuestions} respostas corretas
                                {percentage !== null ? ` · ${percentage}%` : ''}
                            </span>
                        </li>
                    )
                })}
            </ol>
        </CartaoVidro>
    )
}

export function Atividade(): JSX.Element {
    const { getActivity, getActivityAttempts, submitActivityAttempt } = useAtividade()
    const { activityId } = useParams<{ activityId: string }>()
    const { usuarioFirebase } = useAutenticacao()
    const [state, setState] = useState<ActivityPageState>({
        loading: true,
        activity: null,
        attempts: [],
        error: false
    })
    const [answers, setAnswers] = useState<RespostasAtividadeTipo>({})
    const [result, setResult] = useState<TentativaAtividadeEnviadaTipo | null>(null)
    const [formError, setFormError] = useState('')
    const [submitError, setSubmitError] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [retry, setRetry] = useState(0)

    useEffect(() => {
        if (!usuarioFirebase?.uid) return undefined
        if (!activityId) {
            setState({ loading: false, activity: null, attempts: [], error: false })
            return undefined
        }

        let active = true
        setState({ loading: true, activity: null, attempts: [], error: false })
        setAnswers({})
        setResult(null)
        setFormError('')
        setSubmitError('')

        async function loadActivity(): Promise<void> {
            try {
                const activity = await getActivity(activityId)
                if (!activity) {
                    if (active) setState({ loading: false, activity: null, attempts: [], error: false })
                    return
                }

                const attempts = await getActivityAttempts(usuarioFirebase!.uid, activityId)
                if (active) setState({ loading: false, activity, attempts, error: false })
            } catch {
                if (active) setState({ loading: false, activity: null, attempts: [], error: true })
            }
        }

        void loadActivity()
        return () => {
            active = false
        }
    }, [activityId, retry, usuarioFirebase?.uid])

    const activity = state.activity
    const backTo = activity?.lessonId ? `/aulas/${activity.lessonId}` : '/trilhas'

    function updateAnswer(questionId: string, answer: ValorRespostaAtividadeTipo): void {
        if (result || isSubmitting) return
        setAnswers((current) => ({ ...current, [questionId]: answer }))
        setFormError('')
        setSubmitError('')
    }

    async function refreshAttempts(): Promise<void> {
        if (!usuarioFirebase?.uid || !activityId) return
        try {
            const attempts = await getActivityAttempts(usuarioFirebase.uid, activityId)
            setState((current) => ({ ...current, attempts }))
        } catch {
            // A correção já foi exibida; o histórico poderá ser carregado ao abrir a página novamente.
        }
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
        event.preventDefault()
        if (!activity || isSubmitting || result) return

        const unanswered = activity.questions.find((question) => !isAnswered(question, answers))
        if (unanswered) {
            setFormError('Responda todas as questões antes de enviar.')
            return
        }

        setIsSubmitting(true)
        setSubmitError('')

        try {
            const attempt = await submitActivityAttempt(activity, answers)
            setResult(attempt)
            void refreshAttempts()
        } catch (error: unknown) {
            setSubmitError(
                error instanceof Error ? error.message : 'Não foi possível enviar a atividade agora.'
            )
        } finally {
            setIsSubmitting(false)
        }
    }

    function handleRetry(): void {
        setAnswers({})
        setResult(null)
        setFormError('')
        setSubmitError('')
    }

    return (
        <MolduraPagina className={estilos.moldura}>
            {state.loading ? (
                <>
                    <IntroducaoPagina
                        backTo='/trilhas'
                        backLabel='Voltar para trilhas'
                        eyebrow='Atividade'
                        title='Carregando atividade'
                    />
                    <div className={estilos.conteinerPreparandoQuestoes}>Preparando as questões...</div>
                </>
            ) : state.error ? (
                <>
                    <IntroducaoPagina
                        backTo='/trilhas'
                        backLabel='Voltar para trilhas'
                        eyebrow='Atividade'
                        title='Atividade indisponível'
                    />
                    <EstadoVazio
                        icon={LuClipboardCheck}
                        title='Não foi possível carregar esta atividade.'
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
            ) : !activity ? (
                <>
                    <IntroducaoPagina
                        backTo='/trilhas'
                        backLabel='Voltar para trilhas'
                        eyebrow='Atividade'
                        title='Atividade não encontrada'
                    />
                    <EstadoVazio
                        icon={LuClipboardCheck}
                        title='Atividade não encontrada.'
                        description='Este endereço não corresponde a uma atividade publicada.'
                    />
                </>
            ) : (
                <>
                    <IntroducaoPagina
                        backTo={backTo}
                        backLabel='Voltar para a aula'
                        eyebrow='Atividade'
                        title={activity.title}
                        description={activity.description}
                    />
                    <div className={estilos.conteinerCartaoTentativasAnteriores}>
                        <CartaoVidro hover={false} className={estilos.cartaoTentativasAnteriores}>
                            <p className={estilos.textoInstrucoes}>{activity.instructions}</p>
                            <p className={estilos.textoEstaAtividade}>
                                Esta atividade não é obrigatória para concluir a aula.
                            </p>
                        </CartaoVidro>

                        <form onSubmit={handleSubmit} noValidate className={estilos.formulario}>
                            {activity.questions.map((question, index) => (
                                <Question
                                    key={question.id}
                                    question={question}
                                    index={index}
                                    answers={answers}
                                    onChange={updateAnswer}
                                    disabled={isSubmitting || Boolean(result)}
                                    result={result}
                                />
                            ))}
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
                                <CartaoVidro hover={false} className={estilos.cartaoTentativasAnteriores}>
                                    <div className={estilos.conteinerTextoHistorico}>
                                        <LuCircleCheck aria-hidden='true' className={estilos.iconeConcluido} />
                                        <div>
                                            <p className={estilos.textoHistorico}>Resultado registrado</p>
                                            <h2 className={estilos.tituloAcertouQuestoes}>
                                                Você acertou {result.correctCount} de {result.totalQuestions}{' '}
                                                questões
                                            </h2>
                                        </div>
                                    </div>
                                    <p className={estilos.textoUseFeedback}>
                                        Use o feedback acima para retomar os conceitos que precisarem de mais
                                        atenção. Você pode tentar novamente quando quiser.
                                    </p>
                                    <button
                                        type='button'
                                        onClick={handleRetry}
                                        className={estilos.botaoTentarNovamenteRepetir}
                                    >
                                        <LuRotateCcw aria-hidden='true' className={estilos.iconeRepetir} />
                                        Tentar novamente
                                    </button>
                                </CartaoVidro>
                            ) : (
                                <button type='submit' disabled={isSubmitting} className={estilos.botaoEnviar}>
                                    <LuSend aria-hidden='true' className={estilos.iconeRepetir} />
                                    {isSubmitting ? 'Enviando respostas...' : 'Enviar respostas'}
                                </button>
                            )}
                        </form>

                        <AttemptHistory attempts={state.attempts} />
                        <Link to={backTo} className={estilos.linkVoltarAula}>
                            Voltar para a aula
                        </Link>
                    </div>
                </>
            )}
        </MolduraPagina>
    )
}
