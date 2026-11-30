import { LuSearch, LuUserRound } from 'react-icons/lu'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useSearchParams } from 'react-router-dom'
import { Avatar } from '../../componentes/interface/Avatar'
import { EstadoVazio } from '../../componentes/interface/EstadoVazio'
import { CartaoVidro } from '../../componentes/interface/CartaoVidro'
import { MolduraPagina, IntroducaoPagina } from '../../componentes/interface/MolduraPagina'
import { useUsuario } from '../../hooks/useUsuario'
import type { PerfilPublicoTipo } from '../../tipos/Usuario'
import estilos from './BuscarUsuarios.module.css'
import { useFormatacao } from '../../hooks/useFormatacao'

const buscaUsuarioSchema = z.object({
    query: z
        .string()
        .trim()
        .toLowerCase()
        .max(20, 'Use de 1 a 20 caracteres: letras, números ou underscore.')
        .regex(/^[a-z0-9_]*$/, 'Use de 1 a 20 caracteres: letras, números ou underscore.')
})

type FormValues = z.infer<typeof buscaUsuarioSchema>

type UserSearchState = {
    loading: boolean
    error: string
    results: PerfilPublicoTipo[]
}

const initialSearchState = (): UserSearchState => ({ loading: false, error: '', results: [] })
interface UserSearchResultProps {
    profile: PerfilPublicoTipo
}

function UserSearchResult({ profile }: UserSearchResultProps) {
    const { formatarData } = useFormatacao()
    const { obterIniciaisAvatar } = useUsuario()
    return (
        <li>
            <Link to={`/perfil/${encodeURIComponent(profile.username)}`} className={estilos.link}>
                <Avatar
                    initials={obterIniciaisAvatar(profile.displayName, profile.username)}
                    photoURL={profile.photoURL}
                    size='md'
                />
                <span className={estilos.rotulo}>
                    <span className={estilos.rotuloNome}>{profile.displayName}</span>
                    <span className={estilos.rotuloItem}>@{profile.username}</span>
                    {profile.bio && <span className={estilos.rotuloBio}>{profile.bio}</span>}
                    {profile.createdAt && (
                        <span className={estilos.rotuloMembroDesde}>
                            Membro desde {formatarData(profile.createdAt)}
                        </span>
                    )}
                </span>
            </Link>
        </li>
    )
}

export function BuscarUsuarios() {
    const { buscarPerfisPublicos } = useUsuario()
    const [searchParams, setSearchParams] = useSearchParams()
    const query = searchParams.get('q') ?? ''
    const [state, setState] = useState<UserSearchState>(initialSearchState)
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors }
    } = useForm<FormValues>({
        resolver: zodResolver(buscaUsuarioSchema),
        defaultValues: { query }
    })

    useEffect(() => {
        reset({ query })
    }, [query, reset])

    useEffect(() => {
        let active = true
        if (!query) {
            setState(initialSearchState())
            return () => {
                active = false
            }
        }

        setState({ loading: true, error: '', results: [] })
        void buscarPerfisPublicos(query)
            .then((results) => {
                if (active) setState({ loading: false, error: '', results })
            })
            .catch(() => {
                if (active)
                    setState({
                        loading: false,
                        error: 'Não foi possível pesquisar usuários agora. Tente novamente.',
                        results: []
                    })
            })

        return () => {
            active = false
        }
    }, [query])

    function submitSearch({ query: normalizedQuery }: FormValues): void {
        if (!normalizedQuery) {
            setSearchParams({})
            return
        }
        setSearchParams({ q: normalizedQuery })
    }

    function handleInvalidSearch(): void {
        setState(initialSearchState())
    }

    return (
        <MolduraPagina>
            <IntroducaoPagina
                eyebrow='Pessoas'
                title='Encontre estudantes'
                description='Pesquise pelo username para conhecer quem participa da comunidade.'
            />
            <div className={estilos.conteiner}>
                <CartaoVidro hover={false} className={estilos.cartao}>
                    <form
                        onSubmit={handleSubmit(submitSearch, handleInvalidSearch)}
                        noValidate
                        className={estilos.formulario}
                    >
                        <label className={estilos.rotuloBuscarUsername} htmlFor='username-search'>
                            Buscar por username
                        </label>
                        <div className={estilos.conteinerIcone}>
                            <LuSearch aria-hidden='true' className={estilos.icone} />
                            <input
                                id='username-search'
                                {...register('query')}
                                maxLength={20}
                                autoComplete='off'
                                aria-invalid={errors.query ? 'true' : undefined}
                                aria-describedby={errors.query ? 'username-search-error' : undefined}
                                placeholder='Ex.: andre_dev'
                                className={estilos.campo}
                            />
                        </div>
                        <button type='submit' className={estilos.botaoEnviar}>
                            <LuSearch aria-hidden='true' className={estilos.iconeBusca} />
                            Buscar
                        </button>
                    </form>
                    {errors.query && (
                        <p id='username-search-error' role='alert' className={estilos.textoAlerta}>
                            {errors.query.message}
                        </p>
                    )}
                    <p className={estilos.textoPesquisaEncontra}>
                        A pesquisa encontra usernames que começam com o termo informado.
                    </p>
                </CartaoVidro>

                <section aria-live='polite' className={estilos.secao}>
                    {!query ? (
                        <EstadoVazio
                            icon={LuUserRound}
                            title='Busque uma pessoa'
                            description='Digite um username para encontrar perfis públicos na comunidade.'
                        />
                    ) : state.loading ? (
                        <div className={estilos.conteinerBuscandoUsuarios}>Buscando usuários...</div>
                    ) : state.error ? (
                        <EstadoVazio
                            icon={LuUserRound}
                            title='Não foi possível concluir a busca.'
                            description={state.error}
                        />
                    ) : state.results.length === 0 ? (
                        <EstadoVazio
                            icon={LuUserRound}
                            title='Nenhum perfil encontrado.'
                            description={`Não encontramos usernames que começam com @${query}.`}
                        />
                    ) : (
                        <>
                            <p className={estilos.textoTamanho}>
                                {state.results.length}{' '}
                                {state.results.length === 1 ? 'perfil encontrado' : 'perfis encontrados'}
                            </p>
                            <ol className={estilos.lista}>
                                {state.results.map((profile) => (
                                    <UserSearchResult key={profile.id} profile={profile} />
                                ))}
                            </ol>
                        </>
                    )}
                </section>
            </div>
        </MolduraPagina>
    )
}
