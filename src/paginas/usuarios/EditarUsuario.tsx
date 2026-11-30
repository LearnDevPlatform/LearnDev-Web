/*  Configurações do usuário: foto de perfil, nome de exibição, bio e tema.
    O e-mail e a senha ficam somente no Firebase Authentication.
*/

import estilos from './EditarUsuario.module.css'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { FaUserEdit } from 'react-icons/fa'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { EnvioAvatar } from '../../componentes/perfil/EnvioAvatar'
import { MolduraPagina, IntroducaoPagina } from '../../componentes/interface/MolduraPagina'
import { SeletorTema } from '../../componentes/interface/ControlesTema'
import { ModalMensagem } from '../../componentes/ModalMensagem'
import { ModalConfirmacao } from '../../componentes/ModalConfirmacao'
import { useAutenticacao } from '../../hooks/useAutenticacao'
import { useAvatar } from '../../hooks/useAvatar'
import { useUsuario } from '../../hooks/useUsuario'

type FormValues = {
    nome: string
    bio: string
    exibirAprendizado: boolean
}

const perfilSchema = z.object({

    nome: z.string()
           .trim()
           .min(2, 'Mínimo de 2 caracteres.')
           .max(80, 'Máximo de 80 caracteres.'),

    bio: z.string()
          .trim()
          .max(280, 'A bio pode ter no máximo 280 caracteres.'),

    exibirAprendizado: z.boolean()
})

export function EditarUsuario() {

    // Modal de Mensagem
    const [modalMensagemVisivel, setModalMensagemVisivel] = useState(false)
    const [modalMensagemTitulo, setModalMensagemTitulo] = useState('')
    const [modalMensagemTexto, setModalMensagemTexto] = useState('')

    // Modal de Confirmação
    const [modalConfirmacaoVisivel, setModalConfirmacaoVisivel] = useState(false)

    // Dados do formulário até confirmação
    const [dadosFormulario, setDadosFormulario] = useState<FormValues | null>(null)

    // Controle para funções assíncronas
    const [carregandoAlteracao, setCarregandoAlteracao] = useState(false)
    const [enviandoFoto, setEnviandoFoto] = useState(false)

    // Dados e funções do usuário
    const { usuario, atualizarUsuario } = useAutenticacao()
    const { alterarUsuario, alterarAvatarUsuario, obterIniciaisAvatar } = useUsuario()
    const { removeAvatarAsset } = useAvatar()

    // react-hook-form e zod
    const {
        register, handleSubmit, formState: { errors }, setValue, watch
    } = useForm<FormValues>(
        { resolver: zodResolver(perfilSchema) }
    )

    // Quantidade de caracteres digitados na bio
    const bio = watch('bio') ?? ''

    // Carrega formulário com os dados do usuário autenticado
    useEffect(() => {

        if (usuario) {
            setValue('nome', usuario.displayName ?? '')
            setValue('bio', usuario.bio ?? '')
            setValue('exibirAprendizado', usuario.showLearningInfo ?? false)
        }

    }, [usuario])


    const exibirModal = (texto: string) => {
        setModalMensagemTitulo('Perfil do usuário')
        setModalMensagemTexto(texto)
        setModalMensagemVisivel(true)
    }

    const ocultarModal = () => setModalMensagemVisivel(false)


    // Solicita confirmação para alteração
    const solicitarAlteracao = (data: FormValues) => {
        setDadosFormulario(data)
        setModalConfirmacaoVisivel(true)
    }

    const cancelarAlteracao = () => {
        setModalConfirmacaoVisivel(false)
        setDadosFormulario(null)
    }

    const atualizarPerfil = async () => {
        setModalConfirmacaoVisivel(false)

        if (!usuario || !dadosFormulario) return

        setCarregandoAlteracao(true)
        try {
            let retorno = await alterarUsuario(usuario, {
                displayName: dadosFormulario.nome,
                bio: dadosFormulario.bio,
                showLearningInfo: dadosFormulario.exibirAprendizado
            })

            if (retorno == 'sucesso') {
                // Recarrega os dados do contexto para atualizar o menu e o cabeçalho
                await atualizarUsuario()
                exibirModal('Alterações salvas com sucesso!')
            } else {
                exibirModal(`Falha ao alterar o perfil: ${retorno}`)
            }
        } catch (error) {
            exibirModal('Erro inesperado ao alterar perfil.')
        } finally {
            setCarregandoAlteracao(false)
            setDadosFormulario(null)
        }
    }


    // O componente EnvioAvatar envia a imagem ao Cloudinary e depois chama estas funções
    const salvarFoto = async (fotoEndereco: string) => {
        if (!usuario) return

        let retorno = await alterarAvatarUsuario(usuario, fotoEndereco)

        if (retorno != 'sucesso') {
            throw new Error(retorno)
        }
        await atualizarUsuario()
    }

    const removerFoto = async () => {
        await salvarFoto('')

        try {
            // Remove a imagem antiga do Cloudinary (a foto já foi retirada do perfil)
            await removeAvatarAsset()
        } catch (error) {
            console.error('Erro ao remover a imagem do Cloudinary:', error)
        }
    }

    return (
        <MolduraPagina>
            <IntroducaoPagina
                eyebrow="Conta"
                title="Configurações"
                description="Atualize as informações públicas do seu perfil. Seu e-mail e dados de autenticação permanecem privados."
            />

            <section className={estilos.secaoAparencia}>
                <p className={estilos.textoPreferenciaLocal}>Preferência local</p>
                <h2 className={estilos.tituloAparencia}>Aparência</h2>
                <p className={estilos.textoEscolhaComo}>Escolha como o LearnDev será exibido neste navegador. A alteração é aplicada imediatamente.</p>
                <div className={estilos.conteiner}>
                    <SeletorTema />
                </div>
            </section>

            {!usuario && <div className={estilos.conteinerCarregandoConfiguracoes}>Carregando suas configurações...</div>}

            {usuario &&
                <form
                    className={estilos.formulario}
                    onSubmit={handleSubmit(solicitarAlteracao)}
                >
                    <EnvioAvatar
                        initials={obterIniciaisAvatar(usuario.displayName, usuario.username)}
                        photoURL={usuario.photoURL}
                        disabled={carregandoAlteracao}
                        onUpload={salvarFoto}
                        onRemove={removerFoto}
                        onBusyChange={setEnviandoFoto}
                    />

                    <div className={estilos.conteinerRotuloNomeExibicao}>
                        <label className={estilos.rotuloNomeExibicao}>
                            Nome de exibição
                            <input
                                {...register('nome')}
                                className={estilos.campo}
                                disabled={carregandoAlteracao || enviandoFoto}
                            />
                            {errors.nome && <span className={estilos.rotuloAlerta}>{errors.nome.message}</span>}
                        </label>

                        <label className={estilos.rotuloNomeExibicao}>
                            Nome de usuário
                            <input
                                className={estilos.campoRotuloNomeExibicao}
                                value={`@${usuario.username ?? ''}`}
                                disabled
                            />
                            <span className={estilos.rotuloUsernamePermanece}>O nome de usuário não muda para manter os links do perfil funcionando.</span>
                        </label>

                        <label className={estilos.rotuloNomeExibicao}>
                            Bio
                            <textarea
                                {...register('bio')}
                                className={estilos.areaTexto}
                                rows={5}
                                placeholder="Conte um pouco sobre o que você quer aprender."
                                disabled={carregandoAlteracao || enviandoFoto}
                            />
                            {errors.bio && <span className={estilos.rotuloAlerta}>{errors.bio.message}</span>}
                            <span className={estilos.rotulo}>{bio.length}/280</span>
                        </label>

                        <label className={estilos.rotuloCampoMarcacao}>
                            <input
                                {...register('exibirAprendizado')}
                                type="checkbox"
                                className={estilos.campoMarcacao}
                                disabled={carregandoAlteracao || enviandoFoto}
                            />
                            <span>
                                <span className={estilos.rotuloMostrarNivel}>Mostrar meu nível e objetivo de aprendizado no perfil</span>
                                <span className={estilos.rotuloQuandoAtivado}>Quando ativado, essas informações aparecem no seu perfil público. Seu progresso e histórico de estudos continuam privados.</span>
                            </span>
                        </label>
                    </div>

                    <div className={estilos.conteinerBotaoEnviar}>
                        <button
                            type="submit"
                            className={estilos.botaoEnviar}
                            disabled={carregandoAlteracao || enviandoFoto}
                        >
                            <FaUserEdit className={estilos.icone} />
                            {carregandoAlteracao ? 'Salvando...' : 'Salvar alterações'}
                        </button>
                    </div>
                </form>
            }

            <ModalConfirmacao
                exibir={modalConfirmacaoVisivel}
                titulo='Confirmar Alteração'
                texto='Tem certeza de que deseja salvar as alterações no seu perfil?'
                confirmar={atualizarPerfil}
                cancelar={cancelarAlteracao}
            />

            <ModalMensagem
                exibir={modalMensagemVisivel}
                ocultar={ocultarModal}
                titulo={modalMensagemTitulo}
                texto={modalMensagemTexto}
            />
        </MolduraPagina>
    )
}
