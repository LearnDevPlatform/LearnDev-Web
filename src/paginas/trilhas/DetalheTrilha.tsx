import { LuLayers3 } from 'react-icons/lu'
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Seo } from '../../componentes/Seo'
import { CartaoCurso } from '../../componentes/educacao/CartoesCatalogo'
import { CaminhoNavegacao } from '../../componentes/interface/CaminhoNavegacao'
import { EstadoVazio } from '../../componentes/interface/EstadoVazio'
import { MolduraPagina, IntroducaoPagina } from '../../componentes/interface/MolduraPagina'
import { useEducacao } from '../../hooks/useEducacao'
import type { CursoTipo, CatalogoTrilhaTipo, TrilhaComTotalCursosTipo } from '../../tipos/Educacao'
import estilos from './DetalheTrilha.module.css'

type TrackDetailPageState = {
    loading: boolean
    track: TrilhaComTotalCursosTipo | null
    courses: CursoTipo[]
    error: boolean
}

export function DetalheTrilha() {
    const { getTrackCatalogBySlug } = useEducacao()
    const { slug } = useParams()
    const pathname = slug ? `/trilhas/${slug}` : '/trilhas'
    const [state, setState] = useState<TrackDetailPageState>({
        loading: true,
        track: null,
        courses: [],
        error: false
    })
    const [retry, setRetry] = useState(0)

    useEffect(() => {
        let active = true
        setState({ loading: true, track: null, courses: [], error: false })

        if (!slug) {
            setState({ loading: false, track: null, courses: [], error: false })
            return () => {
                active = false
            }
        }

        getTrackCatalogBySlug(slug)
            .then((catalog: CatalogoTrilhaTipo | null) => {
                if (!active) return
                setState(
                    catalog
                        ? { loading: false, track: catalog.track, courses: catalog.courses, error: false }
                        : { loading: false, track: null, courses: [], error: false }
                )
            })
            .catch(() => {
                if (active) setState({ loading: false, track: null, courses: [], error: true })
            })

        return () => {
            active = false
        }
    }, [retry, slug])

    return (
        <MolduraPagina className={estilos.moldura}>
            {state.loading ? (
                <>
                    <Seo
                        title='Trilha de programação | LearnDev'
                        pathname={pathname}
                        robots='index, follow'
                    />
                    <IntroducaoPagina
                        backTo='/trilhas'
                        backLabel='Voltar para trilhas'
                        eyebrow='Trilha'
                        title='Carregando trilha'
                    />
                    <div className={estilos.conteinerBuscandoCursos}>Buscando cursos...</div>
                </>
            ) : state.error ? (
                <>
                    <Seo
                        title='Trilha indisponível | LearnDev'
                        pathname={pathname}
                        robots='noindex, nofollow'
                    />
                    <IntroducaoPagina
                        backTo='/trilhas'
                        backLabel='Voltar para trilhas'
                        eyebrow='Trilha'
                        title='Trilha indisponível'
                    />
                    <EstadoVazio
                        icon={LuLayers3}
                        title='Não foi possível carregar esta trilha.'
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
            ) : !state.track ? (
                <>
                    <Seo
                        title='Trilha não encontrada | LearnDev'
                        pathname={pathname}
                        robots='noindex, nofollow'
                    />
                    <IntroducaoPagina
                        backTo='/trilhas'
                        backLabel='Voltar para trilhas'
                        eyebrow='Trilha'
                        title='Trilha não encontrada'
                    />
                    <EstadoVazio
                        icon={LuLayers3}
                        title='Trilha não encontrada.'
                        description='Este endereço não corresponde a uma trilha publicada.'
                    />
                </>
            ) : (
                <>
                    <Seo
                        title={`${state.track.title} | LearnDev`}
                        description={state.track.description ?? ''}
                        pathname={`/trilhas/${state.track.slug}`}
                        robots='index, follow'
                    />
                    <CaminhoNavegacao
                        items={[{ label: 'Trilhas', to: '/trilhas' }, { label: state.track.title }]}
                    />
                    <IntroducaoPagina
                        backTo='/trilhas'
                        backLabel='Voltar para trilhas'
                        eyebrow='Trilha'
                        title={state.track.title}
                        description={state.track.description}
                    />
                    <section aria-labelledby='track-courses-heading'>
                        <div className={estilos.conteiner}>
                            <div>
                                <p className={estilos.textoCursosTrilha}>Cursos da trilha</p>
                                <h2 id='track-courses-heading' className={estilos.tituloConteudosOrganizados}>
                                    Conteúdos organizados para estudar
                                </h2>
                            </div>
                            <p className={estilos.textoTotalCursos}>
                                {state.track.courseCount}{' '}
                                {state.track.courseCount === 1 ? 'curso publicado' : 'cursos publicados'}
                            </p>
                        </div>
                        {state.courses.length === 0 ? (
                            <EstadoVazio
                                icon={LuLayers3}
                                title='Ainda não há cursos nesta trilha.'
                                description='Os cursos serão exibidos aqui quando forem publicados.'
                            />
                        ) : (
                            <div className={estilos.conteinerCartaoCurso}>
                                {state.courses.map((course) => (
                                    <CartaoCurso key={course.id} course={course} />
                                ))}
                            </div>
                        )}
                    </section>
                </>
            )}
        </MolduraPagina>
    )
}
