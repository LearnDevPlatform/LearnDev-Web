import estilos from './VerificarEmail.module.css'
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { MdMarkEmailRead, MdRefresh, MdSend, MdLogout } from 'react-icons/md'
import { ModalMensagem } from '../../componentes/ModalMensagem'
import { useAutenticacao } from '../../hooks/useAutenticacao'
import { useUsuario } from '../../hooks/useUsuario'

export function VerificarEmail() {
    const [modalMensagemVisivel, setModalMensagemVisivel] = useState(false)
    const [modalMensagemTitulo, setModalMensagemTitulo] = useState('')
    const [modalMensagemTexto, setModalMensagemTexto] = useState('')
    const [verificando, setVerificando] = useState(false)
    const [reenviando, setReenviando] = useState(false)

    const { usuarioFirebase, carregando, atualizarUsuario, enviarEmailVerificacao, deslogar } = useAutenticacao()
    const { sincronizarEmailVerificado } = useUsuario()

    const navegacao = useNavigate()

    // A página de cadastro informa se o primeiro e-mail foi enviado
    const location = useLocation()
    const emailEnviado = location.state?.emailEnviado

    const exibirModal = (texto: string) => {
        setModalMensagemTitulo('Verificação de e-mail')
        setModalMensagemTexto(texto)
        setModalMensagemVisivel(true)
    }

    const ocultarModal = () => setModalMensagemVisivel(false)

    // Se o e-mail já estiver confirmado, segue para a área do estudante
    useEffect(() => {
        if (!carregando && usuarioFirebase?.emailVerified) {
            navegacao('/dashboard', { replace: true })
        }
    }, [carregando, usuarioFirebase])

    const conferirVerificacao = async () => {
        setVerificando(true)
        try {
            // Busca no Firebase a situação atual da conta
            const usuarioAtual = await atualizarUsuario()

            if (usuarioAtual?.emailVerified) {
                await sincronizarEmailVerificado(usuarioAtual.uid)
                navegacao('/dashboard', { replace: true })
            } else {
                exibirModal('Seu e-mail ainda não foi confirmado. Depois de confirmar, use este botão novamente.')
            }
        } catch (error) {
            exibirModal('Não foi possível atualizar a situação da sua conta. Tente novamente.')
        } finally {
            setVerificando(false)
        }
    }

    const reenviarEmail = async () => {
        setReenviando(true)
        try {
            let retorno = await enviarEmailVerificacao()

            if (retorno == 'sucesso') {
                exibirModal('Novo e-mail de verificação enviado. Confira também a pasta de spam.')
            } else {
                exibirModal(retorno)
            }
        } finally {
            setReenviando(false)
        }
    }

    const sair = async () => {
        await deslogar()
        navegacao('/', { replace: true })
    }

    return (
        <div className={estilos.conteiner}>
            <div className={estilos.cabecalho}>
                <p className={estilos.subTitulo}>Verificar e-mail</p>
                <h1 className={estilos.titulo}>Confirme seu endereço</h1>
                <p className={estilos.descricao}>A confirmação do e-mail é necessária antes de acessar a área do estudante.</p>
            </div>

            <div className={estilos.cartao}>
                <div className={estilos.aviso}>
                    <MdMarkEmailRead className={estilos.iconeAviso} />

                    {carregando && <p>Restaurando sua sessão...</p>}

                    {!carregando && usuarioFirebase &&
                        <p>Enviamos uma mensagem de confirmação para <strong>{usuarioFirebase.email}</strong>.</p>
                    }

                    {!carregando && !usuarioFirebase &&
                        <p>Entre na sua conta para enviar ou consultar a verificação de e-mail.</p>
                    }
                </div>

                {emailEnviado === false &&
                    <p className={estilos.mensagem}>Sua conta foi criada, mas o e-mail não pôde ser enviado agora. Use o botão abaixo para reenviar.</p>
                }

                {usuarioFirebase ? (
                    <>
                        <button className={estilos.botao} type='button' onClick={conferirVerificacao} disabled={verificando}>
                            <MdRefresh className={estilos.icone} />
                            {verificando ? 'Verificando...' : 'Já confirmei meu e-mail'}
                        </button>

                        <button className={estilos.botaoSecundario} type='button' onClick={reenviarEmail} disabled={reenviando}>
                            <MdSend className={estilos.icone} />
                            {reenviando ? 'Reenviando...' : 'Reenviar e-mail'}
                        </button>

                        <button className={estilos.botaoSair} type='button' onClick={sair}>
                            <MdLogout className={estilos.icone} />
                            Sair
                        </button>
                    </>
                ) : (
                    <Link className={estilos.botao} to='/entrar'>Ir para entrar</Link>
                )}
            </div>

            <ModalMensagem
                exibir={modalMensagemVisivel}
                ocultar={ocultarModal}
                titulo={modalMensagemTitulo}
                texto={modalMensagemTexto}
            />
        </div>
    )
}
