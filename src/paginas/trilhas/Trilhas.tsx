import { LuMap } from 'react-icons/lu'
import { useEffect, useState } from 'react'
import { CartaoTrilha } from '../../componentes/educacao/CartoesCatalogo'
import { EstadoVazio } from '../../componentes/interface/EstadoVazio'
import { MolduraPagina, IntroducaoPagina } from '../../componentes/interface/MolduraPagina'
import { useEducacao } from '../../hooks/useEducacao'
import type { VisaoGeralCatalogoTipo, TrilhaComTotalCursosTipo } from '../../tipos/Educacao'
import estilos from './Trilhas.module.css'

type TracksPageState = {
    loading: boolean
    error: boolean
    tracks: TrilhaComTotalCursosTipo[]
}

export function Trilhas() {
    const { getCatalogOverview } = useEducacao()
    const [state, setState] = useState<TracksPageState>({ loading: true, error: false, tracks: [] })
    const [retry, setRetry] = useState(0)

    useEffect(() => {
        let active = true
        setState({ loading: true, error: false, tracks: [] })

        getCatalogOverview()
            .then(({ tracks }: VisaoGeralCatalogoTipo) => {
                if (active) setState({ loading: false, error: false, tracks })
            })
            .catch(() => {
                if (active) setState({ loading: false, error: true, tracks: [] })
            })

        return () => {
            active = false
        }
    }, [retry])

    return (
        <MolduraPagina className={estilos.moldura}>
            <IntroducaoPagina
                eyebrow='Currículo'
                title='Trilhas de aprendizado'
                description='As trilhas organizam cursos, módulos e aulas em uma sequência que começa pelos fundamentos e avança progressivamente.'
            />
            {state.loading ? (
                <div className={estilos.conteinerCarregandoTrilhas}>Carregando trilhas...</div>
            ) : state.error ? (
                <EstadoVazio
                    icon={LuMap}
                    title='Não foi possível carregar as trilhas.'
                    description='Verifique sua conexão e tente novamente.'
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
            ) : state.tracks.length === 0 ? (
                <EstadoVazio
                    icon={LuMap}
                    title='Nenhuma trilha foi publicada ainda.'
                    description='Assim que houver conteúdo educacional disponível, ele aparecerá aqui.'
                />
            ) : (
                <div className={estilos.conteiner}>
                    {state.tracks.map((track) => (
                        <CartaoTrilha key={track.id} track={track} />
                    ))}
                </div>
            )}
        </MolduraPagina>
    )
}
