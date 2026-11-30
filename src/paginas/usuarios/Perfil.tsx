import { type IconType } from 'react-icons'
import {
    LuBookOpenCheck,
    LuCalendarDays,
    LuClipboardCheck,
    LuCodeXml,
    LuLockKeyhole,
    LuX,
    LuUsers,
    LuUserRound
} from 'react-icons/lu'
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Avatar } from '../../componentes/interface/Avatar'
import { Selo } from '../../componentes/interface/Selo'
import { EstadoVazio } from '../../componentes/interface/EstadoVazio'
import { CartaoVidro } from '../../componentes/interface/CartaoVidro'
import { MolduraPagina, IntroducaoPagina } from '../../componentes/interface/MolduraPagina'
import { useAutenticacao } from '../../hooks/useAutenticacao'
import { useAtividade } from '../../hooks/useAtividade'
import { useComunidade } from '../../hooks/useComunidade'
import { useEducacao } from '../../hooks/useEducacao'
import { useExercicioPratico } from '../../hooks/useExercicioPratico'
import { useProgresso } from '../../hooks/useProgresso'
import { useUsuario } from '../../hooks/useUsuario'
import { useSocial } from '../../hooks/useSocial'
import type { PublicacaoTipo, CategoriaPublicacaoTipo } from '../../tipos/Comunidade'
import type {
    TentativaAtividadeTipo,
    CursoTipo,
    AulaTipo,
    ProgressoAulaTipo,
    TentativaPraticaTipo
} from '../../tipos/Educacao'
import type { TotaisSeguidoresTipo, ItemListaSeguidoresTipo } from '../../tipos/Social'
import type { NivelExperienciaTipo, ObjetivoAprendizadoTipo, PerfilPublicoTipo } from '../../tipos/Usuario'
import estilos from './Perfil.module.css'
import { useFormatacao } from '../../hooks/useFormatacao'

type PrivateStudyData = {
    loading: boolean
    error: boolean
    courses: CursoTipo[]
    lessons: AulaTipo[]
    progressItems: ProgressoAulaTipo[]
    activityAttempts: TentativaAtividadeTipo[]
    practicalAttempts: TentativaPraticaTipo[]
}

type PublicPostsData = {
    loading: boolean
    error: boolean
    posts: PublicacaoTipo[]
    count: number | null
}

type FollowListKind = 'followers' | 'following'

type SocialProfileData = {
    loading: boolean
    saving: boolean
    error: string
    counts: TotaisSeguidoresTipo | null
    isFollowing: boolean
}

type FollowListData = {
    kind: FollowListKind | null
    loading: boolean
    error: string
    entries: ItemListaSeguidoresTipo[]
}

const EXPERIENCE_LEVEL_LABELS: Readonly<Record<NivelExperienciaTipo, string>> = {
    'never-programmed': 'Nunca programei',
    'some-contact': 'Já tive algum contato',
    'basic-knowledge': 'Já conheço o básico'
}

const LEARNING_GOAL_LABELS: Readonly<Record<ObjetivoAprendizadoTipo, string>> = {
    'learn-from-zero': 'Aprender programação do zero',
    'web-development': 'Aprender desenvolvimento web',
    'review-knowledge': 'Reforçar conhecimentos',
    'build-projects': 'Criar projetos'
}

const emptyPrivateStudyData = (): PrivateStudyData => ({
    loading: false,
    error: false,
    courses: [],
    lessons: [],
    progressItems: [],
    activityAttempts: [],
    practicalAttempts: []
})

const emptyPublicPostsData = (): PublicPostsData => ({
    loading: false,
    error: false,
    posts: [],
    count: null
})

const emptySocialProfileData = (): SocialProfileData => ({
    loading: false,
    saving: false,
    error: '',
    counts: null,
    isFollowing: false
})

const emptyFollowListData = (): FollowListData => ({
    kind: null,
    loading: false,
    error: '',
    entries: []
})
interface PrivateEducationSummaryProps {
    study: PrivateStudyData
}

function PrivateEducationSummary({ study }: PrivateEducationSummaryProps) {
    const { formatarData } = useFormatacao()
    const { getCourseProgressOverview, getLearningSummary, getStudyStartDate } = useProgresso()
    const summary = useMemo(
        () => getLearningSummary(study.lessons, study.progressItems, study.activityAttempts, []),
        [study.activityAttempts, study.lessons, study.progressItems]
    )
    const coursesStarted = useMemo(
        () =>
            getCourseProgressOverview(study.courses, study.lessons, study.progressItems).filter(
                (course) => course.progress.startedLessons > 0
            ).length,
        [study.courses, study.lessons, study.progressItems]
    )
    const studyStartDate = useMemo(
        () => getStudyStartDate(study.progressItems, study.lessons),
        [study.lessons, study.progressItems]
    )
    const items: { icon: IconType; value: string | number; label: string }[] = [
        {
            icon: LuBookOpenCheck,
            value: `${summary.completedLessons} de ${summary.totalLessons}`,
            label: 'Aulas concluídas'
        },
        { icon: LuClipboardCheck, value: summary.activitiesPerformed, label: 'Atividades realizadas' },
        { icon: LuCodeXml, value: study.practicalAttempts.length, label: 'Práticas realizadas' },
        { icon: LuCalendarDays, value: coursesStarted, label: 'Cursos iniciados' }
    ]

    return (
        <CartaoVidro hover={false} className={estilos.cartao}>
            <div className={estilos.conteiner}>
                <LuLockKeyhole aria-hidden='true' className={estilos.icone} />
                <div>
                    <p className={estilos.textoVisivelApenas}>Visível apenas para você</p>
                    <h2 className={estilos.tituloPerfilEducacional}>Seu perfil educacional</h2>
                    <p className={estilos.textoEsteResumo}>
                        Este resumo usa apenas seus próprios registros de estudo e não aparece em perfis
                        públicos.
                    </p>
                </div>
            </div>
            <div className={estilos.conteinerTextoValor}>
                {items.map(({ icon: Icon, value, label }) => (
                    <div key={label} className={estilos.conteinerIcone}>
                        <Icon aria-hidden='true' className={estilos.iconeCartao} />
                        <p className={estilos.textoValor}>{value}</p>
                        <p className={estilos.textoRotulo}>{label}</p>
                    </div>
                ))}
            </div>
            {studyStartDate && (
                <p className={estilos.textoComecouEstudar}>
                    Você começou a estudar aproximadamente em{' '}
                    <span className={estilos.rotulo}>{formatarData(studyStartDate)}</span>.
                </p>
            )}
        </CartaoVidro>
    )
}

function postTypeLabel(type: CategoriaPublicacaoTipo): string {
    return type === 'question' ? 'Pergunta' : 'Discussão'
}
interface ProfilePostsProps {
    postsData: PublicPostsData
}

function ProfilePosts({ postsData }: ProfilePostsProps) {
    const { formatarDataHora } = useFormatacao()
    return (
        <CartaoVidro hover={false} className={estilos.cartao}>
            <div className={estilos.conteinerTextoVisivelApenas}>
                <div>
                    <p className={estilos.textoVisivelApenas}>Comunidade</p>
                    <h2 className={estilos.tituloPerfilEducacional}>Posts</h2>
                </div>
                {postsData.count !== null && (
                    <p className={estilos.textoTotal}>
                        {postsData.count} {postsData.count === 1 ? 'publicação' : 'publicações'}
                    </p>
                )}
            </div>

            {postsData.loading ? (
                <p className={estilos.textoCarregandoPublicacoes}>Carregando publicações...</p>
            ) : postsData.error ? (
                <p role='alert' className={estilos.textoAlerta}>
                    Não foi possível carregar as publicações deste perfil agora.
                </p>
            ) : postsData.posts.length === 0 ? (
                <p className={estilos.textoEstaPessoa}>Esta pessoa ainda não publicou na comunidade.</p>
            ) : (
                <ol className={estilos.lista}>
                    {postsData.posts.map((post) => (
                        <li key={post.id}>
                            <Link to={`/comunidade/posts/${post.id}`} className={estilos.link}>
                                <div className={estilos.conteinerSelo}>
                                    <Selo color={post.type === 'question' ? 'blue' : 'purple'}>
                                        {postTypeLabel(post.type)}
                                    </Selo>
                                    <span className={estilos.rotuloLink}>
                                        {formatarDataHora(post.createdAt)}
                                    </span>
                                </div>
                                <h3 className={estilos.subtituloTitulo}>{post.title}</h3>
                                <p className={estilos.textoCorpo}>{post.body}</p>
                            </Link>
                        </li>
                    ))}
                </ol>
            )}
        </CartaoVidro>
    )
}
interface FollowListDialogProps {
    list: FollowListData
    onClose: () => void
}

function FollowListDialog({ list, onClose }: FollowListDialogProps) {
    const { obterIniciaisAvatar } = useUsuario()
    if (!list.kind) return null

    const title = list.kind === 'followers' ? 'Seguidores' : 'Seguindo'
    const emptyMessage =
        list.kind === 'followers'
            ? 'Esta pessoa ainda não possui seguidores.'
            : 'Esta pessoa ainda não segue ninguém.'

    return (
        <div className={estilos.conteinerSecaoModal} role='presentation' onMouseDown={onClose}>
            <section
                role='dialog'
                aria-modal='true'
                aria-labelledby='follow-list-title'
                className={estilos.secaoModal}
                onMouseDown={(event) => event.stopPropagation()}
            >
                <div className={estilos.conteinerPerfil}>
                    <div>
                        <p className={estilos.textoVisivelApenas}>Perfil</p>
                        <h2 id='follow-list-title' className={estilos.tituloPerfilEducacional}>
                            {title}
                        </h2>
                    </div>
                    <button
                        type='button'
                        onClick={onClose}
                        className={estilos.botaoFecharLista}
                        aria-label='Fechar lista'
                    >
                        <LuX aria-hidden='true' className={estilos.iconeFechar} />
                    </button>
                </div>

                {list.loading ? (
                    <p className={estilos.textoCarregando}>Carregando {title.toLowerCase()}...</p>
                ) : list.error ? (
                    <p role='alert' className={estilos.textoAlertaSecaoModal}>
                        {list.error}
                    </p>
                ) : list.entries.length === 0 ? (
                    <p className={estilos.textoEstaPessoa}>{emptyMessage}</p>
                ) : (
                    <>
                        <ol className={estilos.lista}>
                            {list.entries.map(({ relation, profile }) => (
                                <li key={relation.id}>
                                    <Link
                                        to={`/perfil/${encodeURIComponent(profile.username)}`}
                                        onClick={onClose}
                                        className={estilos.linkRotuloNome}
                                    >
                                        <Avatar
                                            initials={obterIniciaisAvatar(
                                                profile.displayName,
                                                profile.username
                                            )}
                                            photoURL={profile.photoURL}
                                            size='md'
                                        />
                                        <span className={estilos.rotuloLista}>
                                            <span className={estilos.rotuloNome}>{profile.displayName}</span>
                                            <span className={estilos.rotuloDestaque}>@{profile.username}</span>
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ol>
                        <p className={estilos.textoMostramosAte}>Mostramos até 20 perfis por enquanto.</p>
                    </>
                )}
            </section>
        </div>
    )
}

export function Perfil() {
    const { formatarData } = useFormatacao()
    const { getUserActivityAttempts } = useAtividade()
    const { getPostsByAuthor, getPublishedPostCountByAuthor } = useComunidade()
    const { getCatalogOverview } = useEducacao()
    const { getUserPracticalAttempts } = useExercicioPratico()
    const { getUserLessonProgress } = useProgresso()
    const { obterIniciaisAvatar, consultarPerfilPublico } = useUsuario()
    const { followUser, getFollowCounts, getFollowers, getFollowing, isFollowing, unfollowUser } = useSocial()
    const { username } = useParams<{ username: string }>()
    const { usuarioFirebase } = useAutenticacao()
    const [profile, setProfile] = useState<PerfilPublicoTipo | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState('')
    const [privateStudy, setPrivateStudy] = useState<PrivateStudyData>(emptyPrivateStudyData)
    const [publicPosts, setPublicPosts] = useState<PublicPostsData>(emptyPublicPostsData)
    const [socialProfile, setSocialProfile] = useState<SocialProfileData>(emptySocialProfileData)
    const [followList, setFollowList] = useState<FollowListData>(emptyFollowListData)

    useEffect(() => {
        let active = true
        setProfile(null)
        setError('')
        setIsLoading(true)
        setPrivateStudy(emptyPrivateStudyData())
        setPublicPosts(emptyPublicPostsData())
        setSocialProfile(emptySocialProfileData())
        setFollowList(emptyFollowListData())

        async function loadProfile(): Promise<void> {
            try {
                const publicProfile = await consultarPerfilPublico(username)
                if (!active) return

                setProfile(publicProfile)
                setIsLoading(false)
                if (!publicProfile) return

                setPublicPosts((current) => ({ ...current, loading: true }))
                void Promise.all([
                    getPostsByAuthor(publicProfile.uid),
                    getPublishedPostCountByAuthor(publicProfile.uid)
                ])
                    .then(([posts, count]) => {
                        if (active) setPublicPosts({ loading: false, error: false, posts, count })
                    })
                    .catch(() => {
                        if (active) setPublicPosts({ ...emptyPublicPostsData(), error: true })
                    })

                if (usuarioFirebase?.uid) {
                    setSocialProfile((current) => ({ ...current, loading: true }))
                    const followingRequest =
                        publicProfile.uid === usuarioFirebase.uid
                            ? Promise.resolve(false)
                            : isFollowing(publicProfile.uid)
                    void Promise.all([getFollowCounts(publicProfile.uid), followingRequest])
                        .then(([counts, currentlyFollowing]) => {
                            if (active) {
                                setSocialProfile({
                                    loading: false,
                                    saving: false,
                                    error: '',
                                    counts,
                                    isFollowing: currentlyFollowing
                                })
                            }
                        })
                        .catch(() => {
                            if (active) {
                                setSocialProfile({
                                    ...emptySocialProfileData(),
                                    error: 'Não foi possível carregar os seguidores deste perfil agora.'
                                })
                            }
                        })
                }

                if (publicProfile.uid !== usuarioFirebase?.uid) return

                setPrivateStudy((current) => ({ ...current, loading: true }))
                void Promise.allSettled([
                    getCatalogOverview({ includeLessons: true }),
                    getUserLessonProgress(usuarioFirebase.uid),
                    getUserActivityAttempts(usuarioFirebase.uid),
                    getUserPracticalAttempts(usuarioFirebase.uid)
                ]).then(([catalogResult, progressResult, attemptsResult, practicalAttemptsResult]) => {
                    if (!active) return
                    if (
                        catalogResult.status === 'rejected' ||
                        progressResult.status === 'rejected' ||
                        attemptsResult.status === 'rejected' ||
                        practicalAttemptsResult.status === 'rejected'
                    ) {
                        setPrivateStudy({ ...emptyPrivateStudyData(), error: true })
                        return
                    }

                    setPrivateStudy({
                        loading: false,
                        error: false,
                        courses: catalogResult.value.courses,
                        lessons: catalogResult.value.lessons,
                        progressItems: progressResult.value,
                        activityAttempts: attemptsResult.value,
                        practicalAttempts: practicalAttemptsResult.value
                    })
                })
            } catch {
                if (active) {
                    setError('Não foi possível carregar este perfil agora. Tente novamente.')
                    setIsLoading(false)
                }
            }
        }

        void loadProfile()
        return () => {
            active = false
        }
    }, [usuarioFirebase?.uid, username])

    const isOwnProfile = profile?.uid === usuarioFirebase?.uid
    const showsLearningInfo =
        profile?.showLearningInfo === true &&
        profile.experienceLevel !== undefined &&
        profile.learningGoal !== undefined

    async function handleFollowToggle(): Promise<void> {
        if (!profile || !usuarioFirebase || isOwnProfile || socialProfile.saving) return

        const targetUid = profile.uid
        const wasFollowing = socialProfile.isFollowing
        setSocialProfile((current) => ({ ...current, saving: true, error: '' }))

        try {
            if (wasFollowing) {
                await unfollowUser(targetUid)
            } else {
                // followUser persiste a relação e solicita de modo não bloqueante a API de notificações para o perfil seguido.
                await followUser(targetUid)
            }

            let refreshedCounts: TotaisSeguidoresTipo | null = null
            try {
                refreshedCounts = await getFollowCounts(targetUid)
            } catch {
                // A ação foi concluída; a contagem será atualizada na próxima leitura do perfil.
            }

            setSocialProfile((current) => ({
                ...current,
                saving: false,
                isFollowing: !wasFollowing,
                counts:
                    refreshedCounts ??
                    (current.counts
                        ? {
                              ...current.counts,
                              followers: Math.max(0, current.counts.followers + (wasFollowing ? -1 : 1))
                          }
                        : null)
            }))
        } catch {
            setSocialProfile((current) => ({
                ...current,
                saving: false,
                error: 'Não foi possível atualizar este acompanhamento agora. Tente novamente.'
            }))
        }
    }

    async function openFollowList(kind: FollowListKind): Promise<void> {
        if (!profile) return
        setFollowList({ kind, loading: true, error: '', entries: [] })

        try {
            const entries =
                kind === 'followers' ? await getFollowers(profile.uid) : await getFollowing(profile.uid)
            setFollowList({ kind, loading: false, error: '', entries })
        } catch {
            setFollowList({
                kind,
                loading: false,
                error: 'Não foi possível carregar esta lista agora. Tente novamente.',
                entries: []
            })
        }
    }

    return (
        <MolduraPagina>
            <IntroducaoPagina
                backTo='/comunidade'
                backLabel='Voltar para comunidade'
                eyebrow='Perfil'
                title='Perfil'
                description='Conheça a trajetória pública de quem participa da comunidade.'
            />
            {isLoading ? (
                <div className={estilos.conteinerCarregandoPerfil}>Carregando perfil...</div>
            ) : error ? (
                <EstadoVazio
                    icon={LuUserRound}
                    title='Não foi possível carregar o perfil.'
                    description={error}
                />
            ) : !profile ? (
                <EstadoVazio
                    icon={LuUserRound}
                    title='Perfil não encontrado.'
                    description='Este username não corresponde a um perfil público disponível.'
                />
            ) : (
                <div className={estilos.conteinerCartao}>
                    <CartaoVidro hover={false} className={estilos.cartao}>
                        <div className={estilos.conteinerEditarPerfil}>
                            <div className={estilos.conteinerTituloNome}>
                                <Avatar
                                    initials={obterIniciaisAvatar(profile.displayName, profile.username)}
                                    photoURL={profile.photoURL}
                                    size='lg'
                                />
                                <div className={estilos.rotuloLista}>
                                    <h2 className={estilos.tituloNome}>{profile.displayName}</h2>
                                    <p className={estilos.texto}>@{profile.username}</p>
                                    {profile.bio && <p className={estilos.textoBio}>{profile.bio}</p>}
                                </div>
                            </div>
                            {isOwnProfile ? (
                                <Link to='/configuracoes' className={estilos.linkEditarPerfil}>
                                    Editar perfil
                                </Link>
                            ) : (
                                <button
                                    type='button'
                                    onClick={handleFollowToggle}
                                    disabled={socialProfile.loading || socialProfile.saving}
                                    className={estilos.botao}
                                >
                                    {socialProfile.saving
                                        ? 'Atualizando...'
                                        : socialProfile.loading
                                          ? 'Carregando...'
                                          : socialProfile.isFollowing
                                            ? 'Seguindo'
                                            : 'Seguir'}
                                </button>
                            )}
                        </div>

                        {socialProfile.error && (
                            <p role='alert' className={estilos.textoAlertaCartao}>
                                {socialProfile.error}
                            </p>
                        )}

                        {showsLearningInfo && (
                            <div className={estilos.conteinerTextoExperiencia}>
                                <div className={estilos.conteinerExperiencia}>
                                    <p className={estilos.textoExperiencia}>Experiência</p>
                                    <p className={estilos.textoCartao}>
                                        {profile.experienceLevel
                                            ? EXPERIENCE_LEVEL_LABELS[profile.experienceLevel]
                                            : ''}
                                    </p>
                                </div>
                                <div className={estilos.conteinerExperiencia}>
                                    <p className={estilos.textoExperiencia}>Objetivo</p>
                                    <p className={estilos.textoCartao}>
                                        {profile.learningGoal
                                            ? LEARNING_GOAL_LABELS[profile.learningGoal]
                                            : ''}
                                    </p>
                                </div>
                            </div>
                        )}

                        <div className={estilos.conteinerPublicacoes}>
                            <div>
                                <p className={estilos.textoExperiencia}>Posts</p>
                                <p
                                    className={estilos.textoDestaque}
                                    aria-label={
                                        publicPosts.count === null
                                            ? 'Quantidade de posts carregando'
                                            : `${publicPosts.count} posts`
                                    }
                                >
                                    {publicPosts.count ?? '—'}
                                </p>
                            </div>
                            <button
                                type='button'
                                onClick={() => void openFollowList('followers')}
                                disabled={socialProfile.loading}
                                className={estilos.botaoTextoExperiencia}
                            >
                                <p className={estilos.textoExperiencia}>Seguidores</p>
                                <p
                                    className={estilos.textoDestaque}
                                    aria-label={
                                        socialProfile.counts === null
                                            ? 'Quantidade de seguidores carregando'
                                            : `${socialProfile.counts.followers} seguidores`
                                    }
                                >
                                    {socialProfile.counts?.followers ?? '—'}
                                </p>
                            </button>
                            <button
                                type='button'
                                onClick={() => void openFollowList('following')}
                                disabled={socialProfile.loading}
                                className={estilos.botaoTextoExperiencia}
                            >
                                <p className={estilos.textoExperiencia}>Seguindo</p>
                                <p
                                    className={estilos.textoDestaque}
                                    aria-label={
                                        socialProfile.counts === null
                                            ? 'Quantidade de perfis seguidos carregando'
                                            : `${socialProfile.counts.following} seguindo`
                                    }
                                >
                                    {socialProfile.counts?.following ?? '—'}
                                </p>
                            </button>
                        </div>
                        {profile.createdAt && (
                            <p className={estilos.textoMembroDesde}>
                                <LuCalendarDays aria-hidden='true' className={estilos.iconeMembroDesde} />
                                Membro desde {formatarData(profile.createdAt)}
                            </p>
                        )}
                    </CartaoVidro>

                    <ProfilePosts postsData={publicPosts} />

                    {isOwnProfile ? (
                        privateStudy.loading ? (
                            <div className={estilos.conteinerCarregandoResumo}>
                                Carregando seu resumo educacional...
                            </div>
                        ) : privateStudy.error ? (
                            <div role='alert' className={estilos.conteinerAlerta}>
                                Não foi possível carregar seu resumo educacional agora.
                            </div>
                        ) : (
                            <PrivateEducationSummary study={privateStudy} />
                        )
                    ) : (
                        <div className={estilos.conteinerDadosEstudo}>
                            <LuUsers aria-hidden='true' className={estilos.iconeUsuarios} />
                            Os dados de estudo desta pessoa permanecem privados.
                        </div>
                    )}
                </div>
            )}
            <FollowListDialog list={followList} onClose={() => setFollowList(emptyFollowListData())} />
        </MolduraPagina>
    )
}
