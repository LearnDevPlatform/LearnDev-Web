import {
    LuArrowLeft,
    LuArrowRight,
    LuBookMarked,
    LuClipboardCheck,
    LuClock3,
    LuCodeXml,
    LuLightbulb,
    LuCirclePlay
} from 'react-icons/lu'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ConteudoAula } from '../../componentes/educacao/ConteudoAula'
import { AulaInterativa } from '../../componentes/educacao/AulaInterativa'
import { CaminhoNavegacao } from '../../componentes/interface/CaminhoNavegacao'
import { EstadoVazio } from '../../componentes/interface/EstadoVazio'
import { CartaoVidro } from '../../componentes/interface/CartaoVidro'
import { MolduraPagina, IntroducaoPagina } from '../../componentes/interface/MolduraPagina'
import { useAutenticacao } from '../../hooks/useAutenticacao'
import { useEducacao } from '../../hooks/useEducacao'
import { useProgresso } from '../../hooks/useProgresso'
import { useExercicioPratico } from '../../hooks/useExercicioPratico'
import type {
    ProgressoEtapaInterativaTipo,
    AulaTipo,
    EstadoProgressoAulaTipo,
    DadosTelaAulaTipo,
    TentativaPraticaTipo
} from '../../tipos/Educacao'
import estilos from './Aula.module.css'

const YOUTUBE_VIDEO_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/

type YouTubeVideo = {
    videoId: string
    title: string
    channelName: string | null
    educationalRole: string | null
}

type LessonPageState = {
    loading: boolean
    data: DadosTelaAulaTipo | null
    error: boolean
    progress: EstadoProgressoAulaTipo | null
    progressLoading: boolean
    progressError: boolean
}

type ProgressServiceResult = {
    status: string
    currentStep?: number
    completedSteps?: number
    legacyInteractiveCompletion?: boolean
}

function toLessonProgressState(progress: ProgressServiceResult): EstadoProgressoAulaTipo {
    return {
        status: progress.status === 'completed' ? 'completed' : 'in_progress',
        ...(typeof progress.currentStep === 'number' ? { currentStep: progress.currentStep } : {}),
        ...(typeof progress.completedSteps === 'number' ? { completedSteps: progress.completedSteps } : {}),
        ...(progress.legacyInteractiveCompletion === true ? { legacyInteractiveCompletion: true } : {})
    }
}

function getYouTubeVideo(lesson: AulaTipo | null): YouTubeVideo | null {
    const video = lesson?.video
    if (
        video?.provider !== 'youtube' ||
        typeof video.videoId !== 'string' ||
        !YOUTUBE_VIDEO_ID_PATTERN.test(video.videoId)
    )
        return null

    return {
        videoId: video.videoId,
        title:
            typeof video.title === 'string' && video.title.trim()
                ? video.title.trim()
                : `Vídeo complementar: ${lesson?.title ?? ''}`,
        channelName:
            typeof video.channelName === 'string' && video.channelName.trim()
                ? video.channelName.trim()
                : null,
        educationalRole:
            typeof video.educationalRole === 'string' && video.educationalRole.trim()
                ? video.educationalRole.trim()
                : null
    }
}

export function Aula() {
    const { getLessonViewData } = useEducacao()
    const { markInteractiveLessonStep, markLessonStarted } = useProgresso()
    const { getUserPracticalAttempts } = useExercicioPratico()
    const { lessonId = '' } = useParams()
    const { usuarioFirebase } = useAutenticacao()
    const [state, setState] = useState<LessonPageState>({
        loading: true,
        data: null,
        error: false,
        progress: null,
        progressLoading: false,
        progressError: false
    })
    const [retry, setRetry] = useState(0)
    const [attemptedPracticalExerciseIds, setAttemptedPracticalExerciseIds] = useState<string[]>([])

    useEffect(() => {
        let active = true
        setState({
            loading: true,
            data: null,
            error: false,
            progress: null,
            progressLoading: false,
            progressError: false
        })
        setAttemptedPracticalExerciseIds([])

        async function loadLesson() {
            try {
                const data: DadosTelaAulaTipo | null = await getLessonViewData(lessonId)
                if (!active) return

                if (!data) {
                    setState({
                        loading: false,
                        data: null,
                        error: false,
                        progress: null,
                        progressLoading: false,
                        progressError: false
                    })
                    return
                }

                setState({
                    loading: false,
                    data,
                    error: false,
                    progress: null,
                    progressLoading: Boolean(usuarioFirebase?.uid),
                    progressError: false
                })
                if (!usuarioFirebase?.uid) return

                void getUserPracticalAttempts(usuarioFirebase.uid)
                    .then((attempts: TentativaPraticaTipo[]) => {
                        if (active)
                            setAttemptedPracticalExerciseIds([
                                ...new Set(attempts.map((attempt) => attempt.exerciseId))
                            ])
                    })
                    .catch(() => {
                        // A prática continua acessível; apenas o rótulo de tentativa anterior não será exibido.
                    })

                try {
                    const progress = toLessonProgressState(
                        await markLessonStarted(usuarioFirebase.uid, data.lesson)
                    )
                    if (active) setState((current) => ({ ...current, progress, progressLoading: false }))
                } catch {
                    if (active)
                        setState((current) => ({ ...current, progressLoading: false, progressError: true }))
                }
            } catch {
                if (active)
                    setState({
                        loading: false,
                        data: null,
                        error: true,
                        progress: null,
                        progressLoading: false,
                        progressError: false
                    })
            }
        }

        loadLesson()

        return () => {
            active = false
        }
    }, [lessonId, retry, usuarioFirebase?.uid])

    const lessonViewData = state.data
    const lesson = lessonViewData?.lesson ?? null
    const course = lessonViewData?.course ?? null
    const backTo = course?.slug ? `/cursos/${course.slug}` : '/trilhas'
    const video = getYouTubeVideo(lesson)
    /*
      Integração externa: embed do YouTube em modo de privacidade (youtube-nocookie).
      O videoId vem do conteúdo educacional validado e rel=0 reduz sugestões de vídeos relacionados.
      Esta tela não usa a IFrame API nem recebe eventos do player; assistir ao vídeo não altera o progresso.
    */
    const youtubeEmbedUrl = video ? `https://www.youtube-nocookie.com/embed/${video.videoId}?rel=0` : null
    const hasInteractiveSteps = (lesson?.steps?.length ?? 0) > 0
    const checkpointActivities =
        lessonViewData?.activities.filter(
            (activity) => lesson?.checkpointActivity === true && activity.status === 'published'
        ) ?? []

    async function handleInteractiveStepResolved(nextProgress: ProgressoEtapaInterativaTipo): Promise<void> {
        if (!usuarioFirebase?.uid || !lesson)
            throw new Error('Sua sessão não permite registrar este passo agora.')
        const progress = toLessonProgressState(
            await markInteractiveLessonStep(usuarioFirebase.uid, lesson, nextProgress)
        )
        setState((current) => ({ ...current, progress, progressError: false }))
    }

    async function handleInteractiveStepPositionChanged(
        nextProgress: ProgressoEtapaInterativaTipo
    ): Promise<void> {
        if (!usuarioFirebase?.uid || !lesson)
            throw new Error('Sua sessão não permite salvar esta posição agora.')
        const progress = toLessonProgressState(
            await markInteractiveLessonStep(usuarioFirebase.uid, lesson, nextProgress)
        )
        setState((current) => ({ ...current, progress, progressError: false }))
    }

    return (
        <MolduraPagina className={estilos.moldura}>
            {state.loading ? (
                <>
                    <IntroducaoPagina
                        backTo='/trilhas'
                        backLabel='Voltar para trilhas'
                        eyebrow='Aula'
                        title='Carregando aula'
                    />
                    <div className={estilos.conteinerPreparandoConteudo}>Preparando o conteúdo...</div>
                </>
            ) : state.error ? (
                <>
                    <IntroducaoPagina
                        backTo='/trilhas'
                        backLabel='Voltar para trilhas'
                        eyebrow='Aula'
                        title='Aula indisponível'
                    />
                    <EstadoVazio
                        icon={LuBookMarked}
                        title='Não foi possível carregar esta aula.'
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
            ) : !lesson || !lessonViewData ? (
                <>
                    <IntroducaoPagina
                        backTo='/trilhas'
                        backLabel='Voltar para trilhas'
                        eyebrow='Aula'
                        title='Aula não encontrada'
                    />
                    <EstadoVazio
                        icon={LuBookMarked}
                        title='Aula não encontrada.'
                        description='Este endereço não corresponde a uma aula publicada.'
                    />
                </>
            ) : (
                <>
                    <CaminhoNavegacao
                        items={[
                            { label: 'Trilhas', to: '/trilhas' },
                            ...(course?.slug ? [{ label: course.title, to: `/cursos/${course.slug}` }] : []),
                            { label: lesson.title }
                        ]}
                    />
                    <IntroducaoPagina
                        backTo={backTo}
                        backLabel={course?.title ? `Voltar para ${course.title}` : 'Voltar para trilhas'}
                        eyebrow='Aula'
                        title={lesson.title}
                        description={lesson.description}
                    />
                    {Number.isFinite(lesson.estimatedMinutes) && (
                        <p className={estilos.textoMinEstimados}>
                            <LuClock3 aria-hidden='true' className={estilos.icone} />
                            {lesson.estimatedMinutes} min estimados
                        </p>
                    )}

                    <article className={estilos.artigo}>
                        {video && (
                            <CartaoVidro hover={false} className={estilos.cartao}>
                                <div className={estilos.conteinerVideoComplementar}>
                                    <LuCirclePlay aria-hidden='true' className={estilos.iconePlay} />
                                    <h2 className={estilos.tituloVideoComplementar}>Vídeo complementar</h2>
                                </div>
                                <div className={estilos.conteiner}>
                                    <iframe
                                        className={estilos.quadro}
                                        src={youtubeEmbedUrl ?? ''}
                                        title={video.title}
                                        allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'
                                        referrerPolicy='strict-origin-when-cross-origin'
                                        allowFullScreen
                                    />
                                </div>
                                <h3 className={estilos.subtituloTitulo}>{video.title}</h3>
                                {video.channelName && (
                                    <p className={estilos.textoCanal}>Canal: {video.channelName}</p>
                                )}
                                {video.educationalRole && (
                                    <p className={estilos.textoConteudoEscrito}>
                                        {video.educationalRole} O conteúdo escrito desta aula continua sendo a
                                        referência principal.
                                    </p>
                                )}
                            </CartaoVidro>
                        )}

                        {lesson.objectives && lesson.objectives.length > 0 && (
                            <CartaoVidro hover={false} className={estilos.cartaoFinalDesta}>
                                <h2 className={estilos.tituloFinalDesta}>
                                    Ao final desta aula, você será capaz de:
                                </h2>
                                <ul className={estilos.lista}>
                                    {lesson.objectives.map((objective, index) => (
                                        <li key={`${objective}-${index}`} className={estilos.itemRotulo}>
                                            <span aria-hidden='true' className={estilos.rotulo} />
                                            {objective}
                                        </li>
                                    ))}
                                </ul>
                            </CartaoVidro>
                        )}

                        {!hasInteractiveSteps && lesson.content?.introduction && (
                            <CartaoVidro hover={false} className={estilos.cartaoComecandoAqui}>
                                <h2 className={estilos.tituloVideoComplementar}>Começando por aqui</h2>
                                <p className={estilos.textoIntroducao}>{lesson.content.introduction}</p>
                            </CartaoVidro>
                        )}

                        {hasInteractiveSteps ? (
                            <AulaInterativa
                                lesson={lesson}
                                progress={state.progress}
                                onStepResolved={handleInteractiveStepResolved}
                                onStepPositionChanged={handleInteractiveStepPositionChanged}
                            />
                        ) : lesson.sections && lesson.sections.length > 0 ? (
                            <ConteudoAula sections={lesson.sections} />
                        ) : (
                            <>
                                {lesson.content?.explanation && (
                                    <CartaoVidro hover={false} className={estilos.cartaoComecandoAqui}>
                                        <h2 className={estilos.tituloVideoComplementar}>Explicação</h2>
                                        <p className={estilos.textoIntroducao}>
                                            {lesson.content.explanation}
                                        </p>
                                    </CartaoVidro>
                                )}

                                {lesson.content?.examples && lesson.content.examples.length > 0 && (
                                    <CartaoVidro hover={false} className={estilos.cartaoComecandoAqui}>
                                        <h2 className={estilos.tituloVideoComplementar}>Exemplos</h2>
                                        <div className={estilos.conteinerBlocoCodigoConteudo}>
                                            {lesson.content.examples.map((example, index) => (
                                                <section
                                                    key={`${example.title}-${index}`}
                                                    className={estilos.secaoBlocoCodigoConteudo}
                                                >
                                                    {example.title && (
                                                        <h3 className={estilos.subtituloTituloCartaoComecandoAqui}>
                                                            {example.title}
                                                        </h3>
                                                    )}
                                                    <pre className={estilos.blocoCodigoConteudo}>
                                                        {example.content}
                                                    </pre>
                                                </section>
                                            ))}
                                        </div>
                                    </CartaoVidro>
                                )}
                            </>
                        )}

                        {lessonViewData.concepts.length > 0 && (
                            <CartaoVidro hover={false} className={estilos.cartaoComecandoAqui}>
                                <div className={estilos.conteinerVideoComplementar}>
                                    <LuLightbulb aria-hidden='true' className={estilos.iconePlay} />
                                    <h2 className={estilos.tituloVideoComplementar}>
                                        Conceitos relacionados
                                    </h2>
                                </div>
                                <ul className={estilos.listaSubtituloNome}>
                                    {lessonViewData.concepts.map((concept) => (
                                        <li key={concept.id} className={estilos.itemSubtituloNome}>
                                            <h3 className={estilos.subtituloNome}>{concept.name}</h3>
                                            {concept.description && (
                                                <p className={estilos.textoDescricao}>
                                                    {concept.description}
                                                </p>
                                            )}
                                        </li>
                                    ))}
                                </ul>
                            </CartaoVidro>
                        )}

                        {state.progressLoading && (
                            <p role='status' className={estilos.textoStatus}>
                                Preparando o registro desta aula...
                            </p>
                        )}
                        {state.progressError && (
                            <p role='alert' className={estilos.textoAlerta}>
                                Não foi possível registrar o acesso agora. Você ainda pode ler o conteúdo e
                                tentar novamente ao recarregar a página.
                            </p>
                        )}

                        {lessonViewData.practicalExercises.length > 0 && (
                            <CartaoVidro hover={false} className={estilos.cartaoFinalDesta}>
                                <div className={estilos.conteinerVideoComplementar}>
                                    <LuCodeXml aria-hidden='true' className={estilos.iconePlay} />
                                    <div>
                                        <p className={estilos.textoPratique}>Pratique</p>
                                        <h2 className={estilos.tituloApliqueAprendeu}>
                                            Aplique o que aprendeu
                                        </h2>
                                    </div>
                                </div>
                                <p className={estilos.textoConteudoEscrito}>
                                    Estas práticas são opcionais e ajudam a transformar os conceitos da aula
                                    em uma solução passo a passo.
                                </p>
                                <div className={estilos.conteinerLink}>
                                    {lessonViewData.practicalExercises.map((exercise) => {
                                        const hasAttempt = attemptedPracticalExerciseIds.includes(exercise.id)
                                        return (
                                            <Link
                                                key={exercise.id}
                                                to={`/praticas/${exercise.id}`}
                                                className={estilos.link}
                                            >
                                                <span>
                                                    <span className={estilos.rotuloTitulo}>
                                                        {exercise.title}
                                                    </span>
                                                    {exercise.description && (
                                                        <span className={estilos.rotuloDescricao}>
                                                            {exercise.description}
                                                        </span>
                                                    )}
                                                </span>
                                                <span className={estilos.rotuloLink}>
                                                    {hasAttempt ? 'Praticar novamente' : 'Começar exercício'}
                                                </span>
                                            </Link>
                                        )
                                    })}
                                </div>
                            </CartaoVidro>
                        )}

                        {checkpointActivities.length > 0 ? (
                            <CartaoVidro hover={false} className={estilos.cartaoFinalDesta}>
                                <div className={estilos.conteinerVideoComplementar}>
                                    <LuClipboardCheck aria-hidden='true' className={estilos.iconePlay} />
                                    <h2 className={estilos.tituloVideoComplementar}>Questionário da aula</h2>
                                </div>
                                <p className={estilos.textoConteudoEscrito}>
                                    Este checkpoint é opcional e reúne o que foi estudado até aqui.
                                </p>
                                <div className={estilos.conteinerLink}>
                                    {checkpointActivities.map((activity) => (
                                        <Link
                                            key={activity.id}
                                            to={`/atividades/${activity.id}`}
                                            className={estilos.link}
                                        >
                                            <span>
                                                <span className={estilos.rotuloTituloLink}>
                                                    {activity.title}
                                                </span>
                                                {activity.description && (
                                                    <span className={estilos.rotuloDescricao}>
                                                        {activity.description}
                                                    </span>
                                                )}
                                            </span>
                                            <LuArrowRight aria-hidden='true' className={estilos.iconeAvancar} />
                                        </Link>
                                    ))}
                                </div>
                            </CartaoVidro>
                        ) : null}

                        {(lessonViewData.previousLesson || lessonViewData.nextLesson) && (
                            <nav aria-label='Navegação entre aulas' className={estilos.navegacaoEntre}>
                                {lessonViewData.previousLesson ? (
                                    <Link
                                        to={`/aulas/${lessonViewData.previousLesson.id}`}
                                        className={estilos.linkRotuloAulaAnterior}
                                    >
                                        <LuArrowLeft aria-hidden='true' className={estilos.iconeAvancar} />
                                        <span>
                                            <span className={estilos.rotuloAulaAnterior}>Aula anterior</span>
                                            <span className={estilos.rotuloTituloNavegacaoEntre}>
                                                {lessonViewData.previousLesson.title}
                                            </span>
                                        </span>
                                    </Link>
                                ) : (
                                    <span className={estilos.rotuloNavegacaoEntre} />
                                )}
                                {lessonViewData.nextLesson ? (
                                    <Link
                                        to={`/aulas/${lessonViewData.nextLesson.id}`}
                                        className={estilos.linkProximaAula}
                                    >
                                        <span>
                                            <span className={estilos.rotuloAulaAnterior}>Próxima aula</span>
                                            <span className={estilos.rotuloTituloDestaque}>
                                                {lessonViewData.nextLesson.title}
                                            </span>
                                        </span>
                                        <LuArrowRight aria-hidden='true' className={estilos.iconeAvancar} />
                                    </Link>
                                ) : (
                                    <span className={estilos.rotuloNavegacaoEntre} />
                                )}
                            </nav>
                        )}
                    </article>
                </>
            )}
        </MolduraPagina>
    )
}
