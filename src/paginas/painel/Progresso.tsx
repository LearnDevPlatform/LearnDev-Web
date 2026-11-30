import { type IconType } from 'react-icons'
import {
    LuActivity,
    LuArrowRight,
    LuChartColumn,
    LuBookOpenCheck,
    LuCircleCheck,
    LuClipboardCheck,
    LuClock3,
    LuCodeXml,
    LuLightbulb
} from 'react-icons/lu'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { EstadoVazio } from '../../componentes/interface/EstadoVazio'
import { CartaoVidro } from '../../componentes/interface/CartaoVidro'
import { MolduraPagina, IntroducaoPagina } from '../../componentes/interface/MolduraPagina'
import { BarraProgresso } from '../../componentes/interface/BarraProgresso'
import { useAutenticacao } from '../../hooks/useAutenticacao'
import { type ConceptNeedingReview, useAtividade } from '../../hooks/useAtividade'
import { useEducacao } from '../../hooks/useEducacao'
import { useProgresso } from '../../hooks/useProgresso'
import { useExercicioPratico } from '../../hooks/useExercicioPratico'
import { getPracticeStatusLabel } from '../../hooks/useExercicioPratico'
import type {
    AtividadeTipo as LessonActivity,
    TentativaAtividadeTipo,
    DominioConceitoTipo,
    CursoTipo,
    VisaoGeralProgressoCursoTipo,
    AulaTipo,
    ProgressoAulaTipo,
    TentativaPraticaTipo,
    ExercicioPraticoTipo,
    EstudoRecenteTipo
} from '../../tipos/Educacao'
import estilos from './Progresso.module.css'
import { useFormatacao } from '../../hooks/useFormatacao'

interface SummaryCardProps {
    icon: IconType
    label: string
    value: string | number
    description?: string
}

type ProgressPageState = {
    loading: boolean
    error: boolean
    attemptsError: boolean
    practicalAttemptsError: boolean
    reviewError: boolean
    courses: CursoTipo[]
    lessons: AulaTipo[]
    activities: LessonActivity[]
    practicalExercises: ExercicioPraticoTipo[]
    progressItems: ProgressoAulaTipo[]
    activityAttempts: TentativaAtividadeTipo[]
    practicalAttempts: TentativaPraticaTipo[]
    conceptMastery: DominioConceitoTipo[]
    reviewConcepts: ConceptNeedingReview[]
}

const emptyProgressState = (loading = true): ProgressPageState => ({
    loading,
    error: false,
    attemptsError: false,
    practicalAttemptsError: false,
    reviewError: false,
    courses: [],
    lessons: [],
    activities: [],
    practicalExercises: [],
    progressItems: [],
    activityAttempts: [],
    practicalAttempts: [],
    conceptMastery: [],
    reviewConcepts: []
})

function SummaryCard({ icon: Icon, label, value, description }: SummaryCardProps) {
    return (
        <CartaoVidro hover={false} className={estilos.cartao}>
            <Icon aria-hidden='true' className={estilos.icone} />
            <p className={estilos.textoValor}>{value}</p>
            <p className={estilos.textoRotulo}>{label}</p>
            {description && <p className={estilos.textoDescricao}>{description}</p>}
        </CartaoVidro>
    )
}
interface CourseProgressCardProps {
    course: VisaoGeralProgressoCursoTipo
}

function CourseProgressCard({ course }: CourseProgressCardProps) {
    const { progress, lastAccessed } = course
    const hasLessons = progress.totalLessons > 0
    const status = progress.isCompleted
        ? 'Concluído'
        : progress.startedLessons > 0
          ? 'Em andamento'
          : 'Ainda não iniciado'
    const actionTo = lastAccessed ? `/aulas/${lastAccessed.lesson.id}` : `/cursos/${course.slug}`

    return (
        <CartaoVidro hover className={estilos.cartaoConteiner}>
            <div className={estilos.conteiner}>
                <p className={estilos.textoStatus}>{status}</p>
                {hasLessons && <span className={estilos.rotulo}>{progress.percentage}%</span>}
            </div>
            <h2 className={estilos.titulo}>{course.title}</h2>
            {hasLessons ? (
                <>
                    <p className={estilos.texto}>
                        {progress.completedLessons} de {progress.totalLessons}{' '}
                        {progress.totalLessons === 1 ? 'aula concluída' : 'aulas concluídas'}
                    </p>
                    <BarraProgresso
                        value={progress.completedLessons}
                        max={progress.totalLessons}
                        ariaLabel={`Progresso no curso ${course.title}: ${progress.completedLessons} de ${progress.totalLessons} aulas concluídas`}
                        className={estilos.barraProgresso}
                    />
                </>
            ) : (
                <p className={estilos.textoEsteCurso}>Este curso ainda não possui aulas publicadas.</p>
            )}
            {lastAccessed && (
                <p className={estilos.textoUltimaAula}>
                    Última aula acessada:{' '}
                    <span className={estilos.rotuloTitulo}>{lastAccessed.lesson.title}</span>
                </p>
            )}
            <Link to={actionTo} className={estilos.link}>
                {lastAccessed ? 'Continuar estudando' : 'Abrir curso'}{' '}
                <LuArrowRight aria-hidden='true' className={estilos.iconeAvancar} />
            </Link>
        </CartaoVidro>
    )
}
interface HistoryItemProps {
    item: EstudoRecenteTipo
}

function HistoryItem({ item }: HistoryItemProps) {
    const { formatarDataHora } = useFormatacao()
    const title =
        item.type === 'lesson_completed'
            ? `Você concluiu ${item.lesson.title}`
            : item.type === 'lesson_accessed'
              ? `Você estudou ${item.lesson.title}`
              : `Você realizou a atividade ${item.activity?.title ?? 'registrada anteriormente'}`
    const relatedLesson = item.type === 'activity_submitted' ? item.lesson?.title : null
    const Icon =
        item.type === 'lesson_completed'
            ? LuCircleCheck
            : item.type === 'activity_submitted'
              ? LuClipboardCheck
              : LuBookOpenCheck

    return (
        <li className={estilos.itemTextoTitulo}>
            <Icon aria-hidden='true' className={estilos.iconeEspaco} />
            <div className={estilos.conteinerTextoTitulo}>
                <p className={estilos.textoTitulo}>{title}</p>
                {relatedLesson && (
                    <p className={estilos.textoRelacionadaAula}>Relacionada à aula {relatedLesson}</p>
                )}
                <p className={estilos.textoDestaque}>{formatarDataHora(item.timestamp)}</p>
            </div>
        </li>
    )
}
interface ActivityAttemptCardProps {
    attempt: TentativaAtividadeTipo
    activity: LessonActivity | undefined
    lesson: AulaTipo | undefined
}

function ActivityAttemptCard({ attempt, activity, lesson }: ActivityAttemptCardProps) {
    const { formatarDataHora } = useFormatacao()
    const percentage =
        Number.isInteger(attempt.totalQuestions) && attempt.totalQuestions > 0
            ? Math.round((attempt.correctCount / attempt.totalQuestions) * 100)
            : null

    return (
        <li className={estilos.itemSubtitulo}>
            <div className={estilos.conteinerSubtitulo}>
                <div>
                    <h3 className={estilos.subtitulo}>
                        {activity?.title ?? 'Atividade registrada anteriormente'}
                    </h3>
                    {lesson && <p className={estilos.textoRelacionadaAula}>{lesson.title}</p>}
                </div>
                {percentage !== null && <span className={estilos.rotuloArredondado}>{percentage}%</span>}
            </div>
            <p className={estilos.textoEspaco}>
                {attempt.correctCount} de {attempt.totalQuestions}{' '}
                {attempt.totalQuestions === 1 ? 'resposta correta' : 'respostas corretas'}
            </p>
            <p className={estilos.textoDestaque}>Realizada em {formatarDataHora(attempt.submittedAt)}</p>
        </li>
    )
}
interface PracticalAttemptCardProps {
    attempt: TentativaPraticaTipo
    exercise: ExercicioPraticoTipo | undefined
    lesson: AulaTipo | undefined
}

function PracticalAttemptCard({ attempt, exercise, lesson }: PracticalAttemptCardProps) {
    const { formatarDataHora } = useFormatacao()
    return (
        <li className={estilos.itemSubtitulo}>
            <div className={estilos.conteinerSubtitulo}>
                <div>
                    <h3 className={estilos.subtitulo}>
                        {exercise?.title ?? 'Prática registrada anteriormente'}
                    </h3>
                    {lesson && <p className={estilos.textoRelacionadaAula}>{lesson.title}</p>}
                </div>
                <span className={estilos.rotuloArredondado}>{getPracticeStatusLabel(attempt.resultStatus)}</span>
            </div>
            <p className={estilos.textoRealizada}>Realizada em {formatarDataHora(attempt.submittedAt)}</p>
            {exercise && (
                <Link to={`/praticas/${exercise.id}`} className={estilos.linkPraticarNovamente}>
                    Praticar novamente <LuArrowRight aria-hidden='true' className={estilos.iconeAvancar} />
                </Link>
            )}
        </li>
    )
}
interface ReviewConceptsProps {
    concepts: ConceptNeedingReview[]
    lessonsById: Map<string, AulaTipo>
}

function ReviewConcepts({ concepts, lessonsById }: ReviewConceptsProps) {
    if (concepts.length === 0) {
        return (
            <EstadoVazio
                icon={LuLightbulb}
                title='Você não possui conceitos marcados para revisão no momento.'
                description='Quando uma atividade indicar uma dificuldade, a recomendação aparecerá aqui.'
            />
        )
    }

    return (
        <div className={estilos.conteinerSubtituloNome}>
            {concepts.map((concept) => {
                const lastLesson = lessonsById.get(concept.mastery.lastLessonId)
                return (
                    <CartaoVidro key={concept.id} hover={false} className={estilos.cartaoSubtituloNome}>
                        <div className={estilos.conteinerUltimaAula}>
                            <LuLightbulb aria-hidden='true' className={estilos.iconeDica} />
                            <div className={estilos.conteinerTextoTitulo}>
                                <h3 className={estilos.subtituloNome}>{concept.name}</h3>
                                {concept.description && (
                                    <p className={estilos.textoDescricaoEspaco}>{concept.description}</p>
                                )}
                                <p className={estilos.textoRespostasCorretas}>
                                    <span className={estilos.rotuloRespostasCorretas}>
                                        {concept.mastery.correctAnswers}
                                    </span>{' '}
                                    respostas corretas ·{' '}
                                    <span className={estilos.rotuloRespostasCorretas}>
                                        {concept.mastery.incorrectAnswers}
                                    </span>{' '}
                                    respostas incorretas
                                </p>
                                {lastLesson ? (
                                    <>
                                        <p className={estilos.texto}>
                                            Última aula relacionada: {lastLesson.title}
                                        </p>
                                        <Link
                                            to={`/aulas/${lastLesson.id}`}
                                            className={estilos.linkPraticarNovamente}
                                        >
                                            Revisar conceito{' '}
                                            <LuArrowRight aria-hidden='true' className={estilos.iconeAvancar} />
                                        </Link>
                                    </>
                                ) : (
                                    <p className={estilos.textoAulaRelacionada}>
                                        A aula relacionada não está disponível entre os conteúdos publicados.
                                    </p>
                                )}
                            </div>
                        </div>
                    </CartaoVidro>
                )
            })}
        </div>
    )
}

export function Progresso() {
    const { getConceptsNeedingReviewFromMastery, getUserActivityAttempts, getUserConceptMastery } =
        useAtividade()
    const { getCatalogOverview } = useEducacao()
    const { getCourseProgressOverview, getLearningSummary, getRecentStudyActivity, getUserLessonProgress } =
        useProgresso()
    const { getUserPracticalAttempts } = useExercicioPratico()
    const { usuarioFirebase } = useAutenticacao()
    const [state, setState] = useState<ProgressPageState>(emptyProgressState)
    const [retry, setRetry] = useState(0)
    const [showAllHistory, setShowAllHistory] = useState(false)
    const [showAllAttempts, setShowAllAttempts] = useState(false)

    useEffect(() => {
        if (!usuarioFirebase?.uid) return undefined

        let active = true
        setState(emptyProgressState())
        setShowAllHistory(false)
        setShowAllAttempts(false)

        async function loadProgress(): Promise<void> {
            const [catalogResult, progressResult, attemptsResult, practicalAttemptsResult, masteryResult] =
                await Promise.allSettled([
                    getCatalogOverview({
                        includeLessons: true,
                        includeActivities: true,
                        includePracticalExercises: true
                    }),
                    getUserLessonProgress(usuarioFirebase!.uid),
                    getUserActivityAttempts(usuarioFirebase!.uid),
                    getUserPracticalAttempts(usuarioFirebase!.uid),
                    getUserConceptMastery(usuarioFirebase!.uid)
                ])

            if (!active) return

            if (catalogResult.status === 'rejected' || progressResult.status === 'rejected') {
                setState({
                    ...emptyProgressState(false),
                    error: true,
                    attemptsError: attemptsResult.status === 'rejected',
                    practicalAttemptsError: practicalAttemptsResult.status === 'rejected',
                    reviewError: masteryResult.status === 'rejected'
                })
                return
            }

            let reviewConcepts: ConceptNeedingReview[] = []
            let reviewError = masteryResult.status === 'rejected'
            if (masteryResult.status === 'fulfilled') {
                try {
                    reviewConcepts = await getConceptsNeedingReviewFromMastery(masteryResult.value)
                } catch {
                    reviewError = true
                }
            }

            if (!active) return
            setState({
                loading: false,
                error: false,
                attemptsError: attemptsResult.status === 'rejected',
                practicalAttemptsError: practicalAttemptsResult.status === 'rejected',
                reviewError,
                courses: catalogResult.value.courses,
                lessons: catalogResult.value.lessons,
                activities: catalogResult.value.activities,
                practicalExercises: catalogResult.value.practicalExercises,
                progressItems: progressResult.value,
                activityAttempts: attemptsResult.status === 'fulfilled' ? attemptsResult.value : [],
                practicalAttempts:
                    practicalAttemptsResult.status === 'fulfilled' ? practicalAttemptsResult.value : [],
                conceptMastery: masteryResult.status === 'fulfilled' ? masteryResult.value : [],
                reviewConcepts
            })
        }

        void loadProgress()
        return () => {
            active = false
        }
    }, [retry, usuarioFirebase?.uid])

    const progressData = useMemo(() => {
        const summary = getLearningSummary(
            state.lessons,
            state.progressItems,
            state.activityAttempts,
            state.conceptMastery
        )
        const courses = getCourseProgressOverview(state.courses, state.lessons, state.progressItems)
        const history = getRecentStudyActivity({
            progressItems: state.progressItems,
            lessons: state.lessons,
            activityAttempts: state.activityAttempts,
            activities: state.activities
        })

        return { summary, courses, history }
    }, [
        state.activities,
        state.activityAttempts,
        state.conceptMastery,
        state.courses,
        state.lessons,
        state.progressItems
    ])
    const lessonsById = useMemo(
        () => new Map(state.lessons.map((lesson) => [lesson.id, lesson])),
        [state.lessons]
    )
    const activitiesById = useMemo(
        () => new Map(state.activities.map((activity) => [activity.id, activity])),
        [state.activities]
    )
    const practicalExercisesById = useMemo(
        () => new Map(state.practicalExercises.map((exercise) => [exercise.id, exercise])),
        [state.practicalExercises]
    )
    const visibleHistory = showAllHistory ? progressData.history : progressData.history.slice(0, 8)
    const visibleAttempts = showAllAttempts ? state.activityAttempts : state.activityAttempts.slice(0, 5)

    return (
        <MolduraPagina>
            <IntroducaoPagina
                eyebrow='Acompanhamento'
                title='Seu progresso'
                description='Acompanhe o que você estudou, as atividades realizadas e os conceitos que precisam de revisão.'
            />
            {state.loading ? (
                <div className={estilos.conteinerCarregandoProgresso}>Carregando seu progresso...</div>
            ) : state.error ? (
                <EstadoVazio
                    icon={LuChartColumn}
                    title='Não foi possível carregar seu progresso.'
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
            ) : (
                <div className={estilos.conteinerVisaoGeral}>
                    <section aria-labelledby='progress-summary-heading'>
                        <div className={estilos.conteinerAprendizadoNumeros}>
                            <p className={estilos.textoStatus}>Visão geral</p>
                            <h2 id='progress-summary-heading' className={estilos.tituloAprendizadoNumeros}>
                                Seu aprendizado em números reais
                            </h2>
                        </div>
                        <div className={estilos.conteinerResumoCartao}>
                            <SummaryCard
                                icon={LuBookOpenCheck}
                                value={`${progressData.summary.completedLessons} de ${progressData.summary.totalLessons}`}
                                label='Aulas concluídas'
                            />
                            <SummaryCard
                                icon={LuClipboardCheck}
                                value={state.attemptsError ? '—' : progressData.summary.activitiesPerformed}
                                label='Atividades realizadas'
                                description={
                                    state.attemptsError
                                        ? 'Não foi possível carregar este dado agora.'
                                        : undefined
                                }
                            />
                            <SummaryCard
                                icon={LuCodeXml}
                                value={state.practicalAttemptsError ? '—' : state.practicalAttempts.length}
                                label='Práticas realizadas'
                                description={
                                    state.practicalAttemptsError
                                        ? 'Não foi possível carregar este dado agora.'
                                        : undefined
                                }
                            />
                            <SummaryCard
                                icon={LuLightbulb}
                                value={state.reviewError ? '—' : progressData.summary.conceptsNeedingReview}
                                label='Conceitos para revisar'
                                description={
                                    state.reviewError
                                        ? 'Não foi possível carregar este dado agora.'
                                        : undefined
                                }
                            />
                            <SummaryCard
                                icon={LuActivity}
                                value={
                                    progressData.courses.filter(
                                        (course) => course.progress.startedLessons > 0
                                    ).length
                                }
                                label='Cursos iniciados'
                            />
                        </div>
                    </section>

                    <section aria-labelledby='course-progress-heading'>
                        <div className={estilos.conteinerAprendizadoNumeros}>
                            <p className={estilos.textoStatus}>Por curso</p>
                            <h2 id='course-progress-heading' className={estilos.tituloAprendizadoNumeros}>
                                Acompanhe cada percurso
                            </h2>
                        </div>
                        {progressData.courses.length === 0 ? (
                            <EstadoVazio
                                icon={LuBookOpenCheck}
                                title='Ainda não há cursos publicados.'
                                description='Quando o conteúdo estiver disponível, ele aparecerá aqui.'
                                action={
                                    <Link to='/trilhas' className={estilos.linkConhecerTrilhas}>
                                        Conhecer trilhas
                                    </Link>
                                }
                            />
                        ) : (
                            <div className={estilos.conteinerCursoProgressoCartao}>
                                {progressData.courses.map((course) => (
                                    <CourseProgressCard key={course.id} course={course} />
                                ))}
                            </div>
                        )}
                    </section>

                    <section aria-labelledby='study-history-heading'>
                        <div className={estilos.conteinerTextoStatus}>
                            <div>
                                <p className={estilos.textoStatus}>Linha do tempo</p>
                                <h2 id='study-history-heading' className={estilos.tituloAprendizadoNumeros}>
                                    Histórico de estudo
                                </h2>
                            </div>
                            {progressData.history.length > 8 && (
                                <button
                                    type='button'
                                    onClick={() => setShowAllHistory((current) => !current)}
                                    className={estilos.botao}
                                >
                                    {showAllHistory ? 'Mostrar menos' : 'Ver histórico completo'}
                                </button>
                            )}
                        </div>
                        {progressData.history.length === 0 ? (
                            <EstadoVazio
                                icon={LuClock3}
                                title='Seu histórico de estudo aparecerá aqui.'
                                description='Acesse uma aula ou realize uma atividade para iniciar seu acompanhamento.'
                            />
                        ) : (
                            <ol className={estilos.lista}>
                                {visibleHistory.map((item) => (
                                    <HistoryItem key={item.id} item={item} />
                                ))}
                            </ol>
                        )}
                    </section>

                    <section aria-labelledby='activity-history-heading'>
                        <div className={estilos.conteinerTextoStatus}>
                            <div>
                                <p className={estilos.textoStatus}>Prática realizada</p>
                                <h2
                                    id='activity-history-heading'
                                    className={estilos.tituloAprendizadoNumeros}
                                >
                                    Atividades realizadas
                                </h2>
                            </div>
                            {state.activityAttempts.length > 5 && (
                                <button
                                    type='button'
                                    onClick={() => setShowAllAttempts((current) => !current)}
                                    className={estilos.botao}
                                >
                                    {showAllAttempts ? 'Mostrar menos' : 'Ver tentativas anteriores'}
                                </button>
                            )}
                        </div>
                        {state.attemptsError ? (
                            <div role='alert' className={estilos.conteinerAlerta}>
                                Não foi possível carregar suas atividades realizadas agora.
                            </div>
                        ) : state.activityAttempts.length === 0 ? (
                            <EstadoVazio
                                icon={LuClipboardCheck}
                                title='Suas atividades realizadas aparecerão aqui.'
                                description='Quando você enviar uma atividade, cada tentativa ficará registrada no seu histórico pessoal.'
                            />
                        ) : (
                            <ol className={estilos.lista}>
                                {visibleAttempts.map((attempt) => (
                                    <ActivityAttemptCard
                                        key={attempt.id}
                                        attempt={attempt}
                                        activity={activitiesById.get(attempt.activityId)}
                                        lesson={lessonsById.get(attempt.lessonId)}
                                    />
                                ))}
                            </ol>
                        )}
                    </section>

                    <section aria-labelledby='practice-history-heading'>
                        <div className={estilos.conteinerAprendizadoNumeros}>
                            <p className={estilos.textoStatus}>Prática</p>
                            <h2 id='practice-history-heading' className={estilos.tituloAprendizadoNumeros}>
                                Práticas recentes
                            </h2>
                        </div>
                        {state.practicalAttemptsError ? (
                            <div role='alert' className={estilos.conteinerAlerta}>
                                Não foi possível carregar suas práticas agora.
                            </div>
                        ) : state.practicalAttempts.length === 0 ? (
                            <EstadoVazio
                                icon={LuCodeXml}
                                title='Suas práticas aparecerão aqui.'
                                description='Quando você verificar uma solução prática, ela ficará registrada neste histórico privado.'
                            />
                        ) : (
                            <ol className={estilos.lista}>
                                {state.practicalAttempts.slice(0, 5).map((attempt) => (
                                    <PracticalAttemptCard
                                        key={attempt.id}
                                        attempt={attempt}
                                        exercise={practicalExercisesById.get(attempt.exerciseId)}
                                        lesson={lessonsById.get(attempt.lessonId)}
                                    />
                                ))}
                            </ol>
                        )}
                    </section>

                    <section aria-labelledby='review-concepts-heading'>
                        <div className={estilos.conteinerAprendizadoNumeros}>
                            <p className={estilos.textoStatus}>Revisão recomendada</p>
                            <h2 id='review-concepts-heading' className={estilos.tituloAprendizadoNumeros}>
                                Conceitos para revisar
                            </h2>
                        </div>
                        {state.reviewError ? (
                            <div role='alert' className={estilos.conteinerAlerta}>
                                Não foi possível carregar os conceitos para revisão agora.
                            </div>
                        ) : (
                            <ReviewConcepts concepts={state.reviewConcepts} lessonsById={lessonsById} />
                        )}
                    </section>
                </div>
            )}
        </MolduraPagina>
    )
}
