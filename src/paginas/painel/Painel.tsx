import { type IconType } from 'react-icons'
import {
    LuArrowRight,
    LuBookOpenCheck,
    LuClipboardCheck,
    LuCompass,
    LuLibraryBig,
    LuLightbulb
} from 'react-icons/lu'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CartaoCurso, CartaoTrilha } from '../../componentes/educacao/CartoesCatalogo'
import { EstadoVazio } from '../../componentes/interface/EstadoVazio'
import { CartaoVidro } from '../../componentes/interface/CartaoVidro'
import { MolduraPagina, IntroducaoPagina } from '../../componentes/interface/MolduraPagina'
import { BarraProgresso } from '../../componentes/interface/BarraProgresso'
import { useAutenticacao } from '../../hooks/useAutenticacao'
import { useAtividade } from '../../hooks/useAtividade'
import { useEducacao } from '../../hooks/useEducacao'
import { useProgresso } from '../../hooks/useProgresso'
import { useUsuario } from '../../hooks/useUsuario'
import type {
    TentativaAtividadeTipo,
    DominioConceitoTipo,
    CursoTipo,
    VisaoGeralProgressoCursoTipo,
    UltimaAulaAcessadaTipo,
    ResumoAprendizadoTipo,
    AulaTipo,
    ProgressoAulaTipo,
    TrilhaComTotalCursosTipo
} from '../../tipos/Educacao'
import estilos from './Painel.module.css'

const learningSteps = [
    ['01', 'Estude o conteúdo', 'Leia cada aula no seu ritmo e organize suas ideias.'],
    ['02', 'Observe os exemplos', 'Veja como instruções claras ajudam a resolver problemas.'],
    ['03', 'Pratique', 'Aplique o que aprendeu nas atividades disponíveis.'],
    ['04', 'Revise quando necessário', 'Retorne aos conceitos que precisarem de mais atenção.']
]

type DashboardState = {
    loading: boolean
    error: boolean
    studyError: boolean
    displayName: string
    tracks: TrilhaComTotalCursosTipo[]
    courses: CursoTipo[]
    lessons: AulaTipo[]
    progressItems: ProgressoAulaTipo[]
    activityAttempts: TentativaAtividadeTipo[]
    conceptMastery: DominioConceitoTipo[]
}

type DashboardLearningData = {
    lastAccessed: UltimaAulaAcessadaTipo<AulaTipo> | null
    coursesInProgress: VisaoGeralProgressoCursoTipo[]
    summary: ResumoAprendizadoTipo | null
}

const emptyDashboardState = (displayName = ''): DashboardState => ({
    loading: true,
    error: false,
    studyError: false,
    displayName,
    tracks: [],
    courses: [],
    lessons: [],
    progressItems: [],
    activityAttempts: [],
    conceptMastery: []
})
interface ProgressCourseCardProps {
    course: VisaoGeralProgressoCursoTipo
}

function ProgressCourseCard({ course }: ProgressCourseCardProps) {
    const { progress } = course

    return (
        <CartaoVidro className={estilos.cartao} hover>
            <div className={estilos.conteiner}>
                <p className={estilos.textoAndamento}>Em andamento</p>
                <span className={estilos.rotulo}>{progress.percentage}%</span>
            </div>
            <h3 className={estilos.subtituloTitulo}>{course.title}</h3>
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
            <Link to={`/cursos/${course.slug}`} className={estilos.linkAbrirCurso}>
                Abrir curso <LuArrowRight aria-hidden='true' className={estilos.icone} />
            </Link>
        </CartaoVidro>
    )
}
interface StudySummaryProps {
    summary: ResumoAprendizadoTipo
}

function StudySummary({ summary }: StudySummaryProps) {
    const items: { label: string; value: string | number; icon: IconType }[] = [
        {
            label: 'Aulas concluídas',
            value: `${summary.completedLessons} de ${summary.totalLessons}`,
            icon: LuBookOpenCheck
        },
        { label: 'Atividades realizadas', value: summary.activitiesPerformed, icon: LuClipboardCheck },
        { label: 'Conceitos para revisar', value: summary.conceptsNeedingReview, icon: LuLightbulb }
    ]

    return (
        <section aria-labelledby='study-summary-heading'>
            <div className={estilos.conteinerTextoAndamento}>
                <div>
                    <p className={estilos.textoAndamento}>Acompanhamento individual</p>
                    <h2 id='study-summary-heading' className={estilos.tituloProgresso}>
                        Seu progresso
                    </h2>
                </div>
                <Link to='/progresso' className={estilos.linkVerProgresso}>
                    Ver progresso completo <LuArrowRight aria-hidden='true' className={estilos.icone} />
                </Link>
            </div>
            <div className={estilos.conteinerTextoValor}>
                {items.map(({ label, value, icon: Icon }) => (
                    <CartaoVidro key={label} hover={false} className={estilos.cartaoTextoValor}>
                        <Icon aria-hidden='true' className={estilos.iconeBloco} />
                        <p className={estilos.textoValor}>{value}</p>
                        <p className={estilos.textoRotulo}>{label}</p>
                    </CartaoVidro>
                ))}
            </div>
        </section>
    )
}

export function Painel() {
    const { getUserActivityAttempts, getUserConceptMastery } = useAtividade()
    const { getCatalogOverview } = useEducacao()
    const { getCoursesInProgress, getLastAccessedLesson, getLearningSummary, getUserLessonProgress } =
        useProgresso()
    const { consultarUsuario } = useUsuario()
    const { usuarioFirebase } = useAutenticacao()
    const [state, setState] = useState<DashboardState>(() =>
        emptyDashboardState(usuarioFirebase?.displayName ?? '')
    )
    const [retry, setRetry] = useState(0)

    useEffect(() => {
        if (!usuarioFirebase?.uid) return undefined

        let active = true
        setState((current) => ({ ...current, loading: true, error: false, studyError: false }))

        void Promise.allSettled([
            consultarUsuario(usuarioFirebase.uid),
            getCatalogOverview({ includeLessons: true }),
            getUserLessonProgress(usuarioFirebase.uid),
            getUserActivityAttempts(usuarioFirebase.uid),
            getUserConceptMastery(usuarioFirebase.uid)
        ]).then(([profileResult, catalogResult, progressResult, attemptsResult, masteryResult]) => {
            if (!active) return

            const displayName =
                profileResult.status === 'fulfilled'
                    ? profileResult.value?.displayName || usuarioFirebase.displayName || ''
                    : usuarioFirebase.displayName || ''
            const studyError =
                progressResult.status === 'rejected' ||
                attemptsResult.status === 'rejected' ||
                masteryResult.status === 'rejected'

            if (catalogResult.status === 'rejected') {
                setState({ ...emptyDashboardState(displayName), loading: false, error: true, studyError })
                return
            }

            setState({
                loading: false,
                error: false,
                studyError,
                displayName,
                tracks: catalogResult.value.tracks,
                courses: catalogResult.value.courses,
                lessons: catalogResult.value.lessons,
                progressItems: progressResult.status === 'fulfilled' ? progressResult.value : [],
                activityAttempts: attemptsResult.status === 'fulfilled' ? attemptsResult.value : [],
                conceptMastery: masteryResult.status === 'fulfilled' ? masteryResult.value : []
            })
        })

        return () => {
            active = false
        }
    }, [retry, usuarioFirebase?.uid, usuarioFirebase?.displayName])

    const firstName = state.displayName.trim().split(/\s+/)[0]
    const greeting = firstName ? `Olá, ${firstName}` : 'Olá'
    const firstTrack = state.tracks[0] ?? null
    const learningData = useMemo<DashboardLearningData>(() => {
        if (state.studyError) return { lastAccessed: null, coursesInProgress: [], summary: null }
        return {
            lastAccessed: getLastAccessedLesson(state.progressItems, state.lessons),
            coursesInProgress: getCoursesInProgress(state.courses, state.lessons, state.progressItems),
            summary: getLearningSummary(
                state.lessons,
                state.progressItems,
                state.activityAttempts,
                state.conceptMastery
            )
        }
    }, [
        state.activityAttempts,
        state.conceptMastery,
        state.courses,
        state.lessons,
        state.progressItems,
        state.studyError
    ])
    const lastCourse = learningData.lastAccessed
        ? state.courses.find((course) => course.id === learningData.lastAccessed?.lesson.courseId)
        : null
    const lastAccessedStatus =
        learningData.lastAccessed?.progress.status === 'completed' ? 'Aula concluída' : 'Em andamento'

    return (
        <MolduraPagina>
            <IntroducaoPagina
                eyebrow='Área do estudante'
                title={greeting}
                description='Escolha uma trilha e continue desenvolvendo seus conhecimentos.'
            />

            {state.loading ? (
                <div className={estilos.conteinerOrganizandoEspaco}>
                    Organizando seu espaço de aprendizado...
                </div>
            ) : state.error ? (
                <EstadoVazio
                    icon={LuCompass}
                    title='Não foi possível carregar o catálogo agora.'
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
                <div className={estilos.conteinerAprendizado}>
                    <section aria-labelledby='continue-learning-heading'>
                        <div className={estilos.conteinerContinuarEstudando}>
                            <p className={estilos.textoAndamento}>Seu aprendizado</p>
                            <h2 id='continue-learning-heading' className={estilos.tituloProgresso}>
                                Continuar estudando
                            </h2>
                        </div>
                        {state.studyError ? (
                            <EstadoVazio
                                icon={LuCompass}
                                title='Não foi possível carregar seu acompanhamento agora.'
                                description='Tente atualizar a página em alguns instantes.'
                            />
                        ) : learningData.lastAccessed ? (
                            <CartaoVidro hover={false} className={estilos.cartaoTextoAndamento}>
                                <p className={estilos.textoAndamento}>{lastAccessedStatus}</p>
                                <h3 className={estilos.subtituloTituloDestaque}>
                                    {learningData.lastAccessed.lesson.title}
                                </h3>
                                {lastCourse && <p className={estilos.textoTitulo}>{lastCourse.title}</p>}
                                <Link
                                    to={`/aulas/${learningData.lastAccessed.lesson.id}`}
                                    className={estilos.linkContinuarAula}
                                >
                                    Continuar aula{' '}
                                    <LuArrowRight aria-hidden='true' className={estilos.icone} />
                                </Link>
                            </CartaoVidro>
                        ) : (
                            <CartaoVidro hover={false} className={estilos.cartaoTextoAndamento}>
                                <p className={estilos.textoAindaNao}>
                                    Você ainda não iniciou uma aula. Escolha uma trilha para começar seu
                                    percurso de aprendizado.
                                </p>
                                <Link
                                    to={firstTrack ? `/trilhas/${firstTrack.slug}` : '/trilhas'}
                                    className={estilos.linkContinuarAula}
                                >
                                    {firstTrack ? 'Ver trilha' : 'Conhecer trilhas'}{' '}
                                    <LuArrowRight aria-hidden='true' className={estilos.icone} />
                                </Link>
                            </CartaoVidro>
                        )}
                    </section>

                    {!state.studyError && learningData.summary && (
                        <StudySummary summary={learningData.summary} />
                    )}

                    {!state.studyError && (
                        <section aria-labelledby='courses-in-progress-heading'>
                            <div className={estilos.conteinerContinuarEstudando}>
                                <p className={estilos.textoAndamento}>Acompanhamento individual</p>
                                <h2 id='courses-in-progress-heading' className={estilos.tituloProgresso}>
                                    Cursos em andamento
                                </h2>
                            </div>
                            {learningData.coursesInProgress.length === 0 ? (
                                <EstadoVazio
                                    icon={LuBookOpenCheck}
                                    title='Nenhum curso em andamento ainda.'
                                    description='Os cursos aparecerão aqui depois que você acessar a primeira aula.'
                                />
                            ) : (
                                <div className={estilos.conteinerProgressoCursoCartao}>
                                    {learningData.coursesInProgress.map((course) => (
                                        <ProgressCourseCard key={course.id} course={course} />
                                    ))}
                                </div>
                            )}
                        </section>
                    )}

                    <section aria-labelledby='start-learning-heading'>
                        <div className={estilos.conteinerComecarEstudar}>
                            <div>
                                <p className={estilos.textoAndamento}>Começar a estudar</p>
                                <h2 id='start-learning-heading' className={estilos.tituloProgresso}>
                                    Escolha seu ponto de partida
                                </h2>
                            </div>
                            <Link to='/trilhas' className={estilos.linkVerTodas}>
                                Ver todas as trilhas
                            </Link>
                        </div>
                        {firstTrack ? (
                            <div className={estilos.conteinerCartaoTrilha}>
                                <CartaoTrilha track={firstTrack} actionLabel='Ver trilha' />
                            </div>
                        ) : (
                            <EstadoVazio
                                icon={LuBookOpenCheck}
                                title='Ainda não há trilhas publicadas.'
                                description='Quando o conteúdo educacional estiver disponível, ele aparecerá aqui.'
                                action={
                                    <Link to='/trilhas' className={estilos.linkConhecerTrilhas}>
                                        Conhecer trilhas
                                    </Link>
                                }
                            />
                        )}
                    </section>

                    <section aria-labelledby='available-courses-heading'>
                        <div className={estilos.conteinerContinuarEstudando}>
                            <p className={estilos.textoAndamento}>Cursos disponíveis</p>
                            <h2 id='available-courses-heading' className={estilos.tituloProgresso}>
                                Conteúdos publicados
                            </h2>
                        </div>
                        {state.courses.length === 0 ? (
                            <EstadoVazio
                                icon={LuLibraryBig}
                                title='Nenhum curso foi publicado ainda.'
                                description='Os cursos aparecerão aqui assim que fizerem parte de uma trilha disponível.'
                            />
                        ) : (
                            <div className={estilos.conteinerProgressoCursoCartao}>
                                {state.courses.map((course) => (
                                    <CartaoCurso key={course.id} course={course} />
                                ))}
                            </div>
                        )}
                    </section>

                    <section aria-labelledby='learning-process-heading' className={estilos.secaoCaminhoClaro}>
                        <p className={estilos.textoAndamento}>Como funciona o aprendizado</p>
                        <h2 id='learning-process-heading' className={estilos.tituloProgresso}>
                            Um caminho claro para aprender
                        </h2>
                        <div className={estilos.conteinerRotuloNumero}>
                            {learningSteps.map(([number, title, description]) => (
                                <div key={number} className={estilos.conteinerSecaoCaminhoClaro}>
                                    <span className={estilos.rotuloNumero}>{number}</span>
                                    <h3 className={estilos.subtituloTituloSecaoCaminhoClaro}>{title}</h3>
                                    <p className={estilos.textoDescricao}>{description}</p>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>
            )}
        </MolduraPagina>
    )
}
