import {
    LuArrowRight,
    LuBookOpen,
    LuCircleCheck,
    LuCircle,
    LuCircleDashed,
    LuClock3,
    LuLayers3,
    LuLibraryBig,
    LuLockKeyhole
} from 'react-icons/lu'
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { criarDadosEstruturadosCurso, Seo } from '../../componentes/Seo'
import { CaminhoNavegacao } from '../../componentes/interface/CaminhoNavegacao'
import { EstadoVazio } from '../../componentes/interface/EstadoVazio'
import { CartaoVidro } from '../../componentes/interface/CartaoVidro'
import { MolduraPagina, IntroducaoPagina } from '../../componentes/interface/MolduraPagina'
import { BarraProgresso } from '../../componentes/interface/BarraProgresso'
import { useAutenticacao } from '../../hooks/useAutenticacao'
import { useEducacao } from '../../hooks/useEducacao'
import { getLastAccessedLesson, useProgresso } from '../../hooks/useProgresso'
import type { User } from 'firebase/auth'
import type { IconType } from 'react-icons'
import type { ReactNode } from 'react'
import type {
    AulaCatalogoTipo,
    ProgressoCursoTipo,
    UltimaAulaCursoAcessadaTipo,
    StatusProgressoAulaTipo,
    CatalogoCursoPublicoTipo
} from '../../tipos/Educacao'
import estilos from './Curso.module.css'

interface CourseMetadataProps {
    icon: IconType
    children: ReactNode
}

interface LessonProgressStatusProps {
    status?: StatusProgressoAulaTipo
}

interface CourseCallToActionProps {
    lesson: AulaCatalogoTipo | null
    user: User | null
    isLoading: boolean
    progress: ProgressoCursoTipo | null
}

type CourseCatalogState = {
    loading: boolean
    catalog: CatalogoCursoPublicoTipo | null
    error: boolean
}

type CourseProgressState = {
    loading: boolean
    progress: ProgressoCursoTipo | null
    error: boolean
}

function CourseMetadata({ icon: Icon, children }: CourseMetadataProps) {
    return (
        <span className={estilos.conteiner}>
            <Icon aria-hidden='true' className={estilos.icone} />
            {children}
        </span>
    )
}

function LessonProgressStatus({ status }: LessonProgressStatusProps) {
    if (status === 'completed')
        return (
            <span className={estilos.conteinerConcluida}>
                <LuCircleCheck aria-hidden='true' className={estilos.iconeConcluido} />
                Concluída
            </span>
        )
    if (status === 'in_progress')
        return (
            <span className={estilos.conteinerAndamento}>
                <LuCircleDashed aria-hidden='true' className={estilos.iconeConcluido} />
                Em andamento
            </span>
        )
    return (
        <span className={estilos.conteinerIniciada}>
            <LuCircle aria-hidden='true' className={estilos.iconeConcluido} />
            Não iniciada
        </span>
    )
}

function getCourseLessonTarget(
    lessons: AulaCatalogoTipo[],
    progress: ProgressoCursoTipo | null
): AulaCatalogoTipo | null {
    if (!lessons.length) return null
    if (!progress) return lessons[0]

    const lastAccessed: UltimaAulaCursoAcessadaTipo | null = getLastAccessedLesson(
        [...progress.progressByLessonId.values()],
        lessons
    )
    if (lastAccessed?.lesson) return lastAccessed.lesson

    return (
        lessons.find((lesson) => progress.progressByLessonId.get(lesson.id)?.status !== 'completed') ??
        lessons[0]
    )
}

function CourseCallToAction({ lesson, user, isLoading, progress }: CourseCallToActionProps) {
    if (!lesson)
        return <p className={estilos.textoAulasDeste}>As aulas deste curso estarão disponíveis em breve.</p>

    if (isLoading)
        return (
            <p role='status' className={estilos.textoVerificandoAcesso}>
                Verificando seu acesso...
            </p>
        )

    if (!user) {
        const lessonPath = `/aulas/${lesson.id}`
        return (
            <div className={estilos.conteinerLinkComecarCurso}>
                <Link to='/cadastro' className={estilos.linkComecarCurso}>
                    Começar curso <LuArrowRight aria-hidden='true' className={estilos.iconeConcluido} />
                </Link>
                <Link
                    to='/entrar'
                    state={{ from: { pathname: lessonPath } }}
                    className={estilos.linkJaPossui}
                >
                    Já possui uma conta? Entrar
                </Link>
            </div>
        )
    }

    const hasStarted = (progress?.startedLessons ?? 0) > 0
    return (
        <Link to={`/aulas/${lesson.id}`} className={estilos.linkComecarCurso}>
            {hasStarted ? 'Continuar curso' : 'Começar curso'}{' '}
            <LuArrowRight aria-hidden='true' className={estilos.iconeConcluido} />
        </Link>
    )
}

export function Curso() {
    const { getPublicCourseCatalogBySlug } = useEducacao()
    const { getCourseProgress } = useProgresso()
    const { slug } = useParams()
    const pathname = slug ? `/cursos/${slug}` : '/cursos'
    const { usuarioFirebase, carregando } = useAutenticacao()
    const [catalogState, setCatalogState] = useState<CourseCatalogState>({
        loading: true,
        catalog: null,
        error: false
    })
    const [progressState, setProgressState] = useState<CourseProgressState>({
        loading: false,
        progress: null,
        error: false
    })
    const [retry, setRetry] = useState(0)

    useEffect(() => {
        let active = true
        setCatalogState({ loading: true, catalog: null, error: false })

        if (!slug) {
            setCatalogState({ loading: false, catalog: null, error: false })
            return () => {
                active = false
            }
        }

        getPublicCourseCatalogBySlug(slug)
            .then((catalog: CatalogoCursoPublicoTipo | null) => {
                if (active) setCatalogState({ loading: false, catalog, error: false })
            })
            .catch(() => {
                if (active) setCatalogState({ loading: false, catalog: null, error: true })
            })

        return () => {
            active = false
        }
    }, [retry, slug])

    useEffect(() => {
        let active = true
        const catalog = catalogState.catalog

        if (!catalog || carregando) {
            setProgressState({ loading: Boolean(catalog && carregando), progress: null, error: false })
            return () => {
                active = false
            }
        }

        if (!usuarioFirebase?.uid) {
            setProgressState({ loading: false, progress: null, error: false })
            return () => {
                active = false
            }
        }

        setProgressState({ loading: true, progress: null, error: false })
        getCourseProgress(usuarioFirebase.uid, catalog.course.id, catalog.lessons)
            .then((progress: ProgressoCursoTipo) => {
                if (active) setProgressState({ loading: false, progress, error: false })
            })
            .catch(() => {
                if (active) setProgressState({ loading: false, progress: null, error: true })
            })

        return () => {
            active = false
        }
    }, [catalogState.catalog, carregando, retry, usuarioFirebase?.uid])

    const catalog = catalogState.catalog
    const course = catalog?.course
    const track = catalog?.track
    const entryLesson = useMemo(
        () => getCourseLessonTarget(catalog?.lessons ?? [], progressState.progress),
        [catalog?.lessons, progressState.progress]
    )

    return (
        <MolduraPagina className={estilos.moldura}>
            {catalogState.loading ? (
                <>
                    <Seo title='Curso de programação | LearnDev' pathname={pathname} robots='index, follow' />
                    <IntroducaoPagina
                        backTo='/trilhas'
                        backLabel='Voltar para trilhas'
                        eyebrow='Curso'
                        title='Carregando curso'
                    />
                    <div role='status' className={estilos.conteinerStatus}>
                        Buscando a ementa do curso...
                    </div>
                </>
            ) : catalogState.error ? (
                <>
                    <Seo
                        title='Curso indisponível | LearnDev'
                        pathname={pathname}
                        robots='noindex, nofollow'
                    />
                    <IntroducaoPagina
                        backTo='/trilhas'
                        backLabel='Voltar para trilhas'
                        eyebrow='Curso'
                        title='Curso indisponível'
                    />
                    <EstadoVazio
                        icon={LuLibraryBig}
                        title='Não foi possível carregar este curso.'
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
            ) : !catalog || !course ? (
                <>
                    <Seo
                        title='Curso não encontrado | LearnDev'
                        pathname={pathname}
                        robots='noindex, nofollow'
                    />
                    <IntroducaoPagina
                        backTo='/trilhas'
                        backLabel='Voltar para trilhas'
                        eyebrow='Curso'
                        title='Curso não encontrado'
                    />
                    <EstadoVazio
                        icon={LuLibraryBig}
                        title='Curso não encontrado.'
                        description='Este endereço não corresponde a um curso publicado e disponível no catálogo.'
                    />
                </>
            ) : (
                <>
                    <Seo
                        title={`${course.title} | LearnDev`}
                        description={course.description ?? ''}
                        pathname={`/cursos/${course.slug}`}
                        robots='index, follow'
                        structuredData={criarDadosEstruturadosCurso({
                            title: course.title,
                            description: course.description ?? ''
                        })}
                    />
                    <CaminhoNavegacao
                        items={[
                            { label: 'Trilhas', to: '/trilhas' },
                            ...(track ? [{ label: track.title, to: `/trilhas/${track.slug}` }] : []),
                            { label: course.title }
                        ]}
                    />
                    <IntroducaoPagina
                        backTo={track ? `/trilhas/${track.slug}` : '/trilhas'}
                        backLabel={track ? `Voltar para ${track.title}` : 'Voltar para trilhas'}
                        eyebrow={track?.title ?? 'Curso'}
                        title={course.title}
                        description={course.description}
                    />
                    <div className={estilos.conteinerCursoDados}>
                        {Number.isFinite(course.estimatedMinutes) && (
                            <CourseMetadata icon={LuClock3}>
                                {course.estimatedMinutes} min estimados
                            </CourseMetadata>
                        )}
                        <CourseMetadata icon={LuLayers3}>
                            {catalog.moduleCount} {catalog.moduleCount === 1 ? 'módulo' : 'módulos'}
                        </CourseMetadata>
                        <CourseMetadata icon={LuBookOpen}>
                            {catalog.lessonCount} {catalog.lessonCount === 1 ? 'aula' : 'aulas'}
                        </CourseMetadata>
                    </div>

                    <CartaoVidro hover={false} className={estilos.cartaoAprendaPasso}>
                        <p className={estilos.textoComeceAqui}>Comece por aqui</p>
                        <h2 className={estilos.tituloAprendaPasso}>Aprenda passo a passo</h2>
                        <p className={estilos.textoEmentaAbaixo}>
                            A ementa abaixo apresenta a sequência do curso. Crie sua conta para abrir as
                            aulas, praticar e registrar o seu progresso.
                        </p>
                        <div className={estilos.conteinerCursoChamada}>
                            <CourseCallToAction
                                lesson={entryLesson}
                                user={usuarioFirebase}
                                isLoading={carregando || progressState.loading}
                                progress={progressState.progress}
                            />
                        </div>
                        {progressState.error && usuarioFirebase && (
                            <p role='status' className={estilos.textoStatus}>
                                Não foi possível carregar seu progresso agora. Você ainda pode abrir a
                                primeira aula.
                            </p>
                        )}
                    </CartaoVidro>

                    {usuarioFirebase && progressState.progress && (
                        <CartaoVidro hover={false} className={estilos.cartaoAprendaPasso}>
                            <div className={estilos.conteinerTextoComeceAqui}>
                                <div>
                                    <p className={estilos.textoComeceAqui}>Seu progresso</p>
                                    <h2 className={estilos.titulo}>
                                        {progressState.progress.isCompleted
                                            ? 'Curso concluído'
                                            : 'Acompanhe suas aulas'}
                                    </h2>
                                </div>
                                <span className={estilos.rotulo}>{progressState.progress.percentage}%</span>
                            </div>
                            <p className={estilos.texto}>
                                {progressState.progress.completedLessons} de{' '}
                                {progressState.progress.totalLessons}{' '}
                                {progressState.progress.totalLessons === 1
                                    ? 'aula concluída'
                                    : 'aulas concluídas'}
                            </p>
                            <BarraProgresso
                                value={progressState.progress.completedLessons}
                                max={progressState.progress.totalLessons}
                                ariaLabel={`Progresso no curso ${course.title}: ${progressState.progress.completedLessons} de ${progressState.progress.totalLessons} aulas concluídas`}
                                className={estilos.barraProgresso}
                            />
                        </CartaoVidro>
                    )}

                    <section aria-labelledby='course-modules-heading'>
                        <div className={estilos.conteinerModulosAulas}>
                            <p className={estilos.textoComeceAqui}>Ementa</p>
                            <h2 id='course-modules-heading' className={estilos.tituloAprendaPasso}>
                                Módulos e aulas
                            </h2>
                        </div>
                        {catalog.modules.length === 0 ? (
                            <EstadoVazio
                                icon={LuLibraryBig}
                                title='Este curso ainda não possui módulos publicados.'
                                description='As aulas aparecerão aqui quando forem organizadas em módulos.'
                            />
                        ) : (
                            <div className={estilos.conteinerCartao}>
                                {catalog.modules.map((module, moduleIndex) => (
                                    <CartaoVidro key={module.id} hover={false} className={estilos.cartao}>
                                        <p className={estilos.textoComeceAqui}>
                                            Módulo {String(moduleIndex + 1).padStart(2, '0')}
                                        </p>
                                        <h3 className={estilos.subtituloTitulo}>{module.title}</h3>
                                        {module.description && (
                                            <p className={estilos.textoDescricao}>{module.description}</p>
                                        )}
                                        {module.lessons.length === 0 ? (
                                            <p className={estilos.textoAindaNao}>
                                                Ainda não há aulas publicadas neste módulo.
                                            </p>
                                        ) : (
                                            <ol className={estilos.lista}>
                                                {module.lessons.map((lesson) => {
                                                    const lessonStatus =
                                                        progressState.progress?.progressByLessonId.get(
                                                            lesson.id
                                                        )?.status
                                                    const lessonPath = `/aulas/${lesson.id}`
                                                    const target = usuarioFirebase ? lessonPath : '/entrar'
                                                    return (
                                                        <li key={lesson.id}>
                                                            <Link
                                                                to={target}
                                                                state={
                                                                    usuarioFirebase
                                                                        ? undefined
                                                                        : { from: { pathname: lessonPath } }
                                                                }
                                                                className={estilos.link}
                                                            >
                                                                <span className={estilos.rotuloLink}>
                                                                    <span className={estilos.rotuloDestaque}>
                                                                        {String(lesson.order ?? 0).padStart(
                                                                            2,
                                                                            '0'
                                                                        )}
                                                                    </span>
                                                                    <span className={estilos.rotuloBloco}>
                                                                        <span
                                                                            className={estilos.rotuloTitulo}
                                                                        >
                                                                            {lesson.title}
                                                                        </span>
                                                                        {lesson.description && (
                                                                            <span
                                                                                className={
                                                                                    estilos.rotuloDescricao
                                                                                }
                                                                            >
                                                                                {lesson.description}
                                                                            </span>
                                                                        )}
                                                                    </span>
                                                                </span>
                                                                <span className={estilos.rotuloCarregandoProgresso}>
                                                                    {Number.isFinite(
                                                                        lesson.estimatedMinutes
                                                                    ) && (
                                                                        <span className={estilos.rotuloMin}>
                                                                            {lesson.estimatedMinutes} min
                                                                        </span>
                                                                    )}
                                                                    {usuarioFirebase ? (
                                                                        progressState.loading ? (
                                                                            <span
                                                                                role='status'
                                                                                className={
                                                                                    estilos.rotuloStatus
                                                                                }
                                                                            >
                                                                                Carregando progresso...
                                                                            </span>
                                                                        ) : (
                                                                            !progressState.error && (
                                                                                <LessonProgressStatus
                                                                                    status={lessonStatus}
                                                                                />
                                                                            )
                                                                        )
                                                                    ) : (
                                                                        <span
                                                                            className={
                                                                                estilos.rotuloEntrarEstudar
                                                                            }
                                                                        >
                                                                            <LuLockKeyhole
                                                                                aria-hidden='true'
                                                                                className={estilos.iconeConcluido}
                                                                            />
                                                                            Entrar para estudar
                                                                        </span>
                                                                    )}
                                                                </span>
                                                            </Link>
                                                        </li>
                                                    )
                                                })}
                                            </ol>
                                        )}
                                    </CartaoVidro>
                                ))}
                            </div>
                        )}
                    </section>
                </>
            )}
        </MolduraPagina>
    )
}
