import estilos from './Login.module.css'
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ImEnter } from 'react-icons/im'
import { FaEye, FaEyeSlash } from 'react-icons/fa'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { ModalMensagem } from '../../componentes/ModalMensagem'
import { useAutenticacao } from '../../hooks/useAutenticacao'
import { useUsuario } from '../../hooks/useUsuario'

type FormValues = {
    email: string
    senha: string
}

const loginSchema = z.object({
    email: z.email({ message: 'Informe um e-mail válido.' }),
    senha: z.string().min(6, { message: 'Informe uma senha com pelo menos 6 caracteres.' })
})

export function Login() {
    const [modalMensagemVisivel, setModalMensagemVisivel] = useState(false)
    const [modalMensagemTitulo, setModalMensagemTitulo] = useState('')
    const [modalMensagemTexto, setModalMensagemTexto] = useState('')
    const [carregando, setCarregando] = useState(false)
    const [senhaVisivel, setSenhaVisivel] = useState(false)

    const exibirModal = () => {
        setModalMensagemTitulo('Autenticação')
        setModalMensagemVisivel(true)
    }

    const ocultarModal = () => setModalMensagemVisivel(false)

    const {
        register, handleSubmit, formState: { errors }
    } = useForm<FormValues>({
        resolver: zodResolver(loginSchema)
    })

    const { validarUsuario, atualizarUsuario, usuario, usuarioFirebase } = useAutenticacao()
    const { sincronizarEmailVerificado } = useUsuario()

    const navegacao = useNavigate()
    const location = useLocation()

    // Se o usuário já estiver logado, não precisa ver o formulário
    useEffect(() => {
        if (usuario && usuarioFirebase) {
            navegacao(usuarioFirebase.emailVerified ? '/dashboard' : '/verificar-email', { replace: true })
        }
    }, [usuario, usuarioFirebase])

    const autenticarUsuario = async (data: FormValues) => {

        setCarregando(true)

        try {
            let retorno = await validarUsuario(data.email, data.senha)

            if (retorno == 'sucesso') {
                // Recarrega os dados para saber se o e-mail já foi confirmado
                const usuarioAtual = await atualizarUsuario()

                if (usuarioAtual?.emailVerified) {
                    await sincronizarEmailVerificado(usuarioAtual.uid)

                    // Volta para a página que o usuário tentou abrir antes do login
                    const destino = location.state?.from?.pathname ?? '/dashboard'
                    navegacao(destino, { replace: true })
                } else {
                    navegacao('/verificar-email', { replace: true })
                }
            } else {
                setModalMensagemTexto(retorno)
                exibirModal()
            }

        } catch (error) {
            setModalMensagemTexto('Erro inesperado ao realizar login.')
            exibirModal()
        } finally {
            setCarregando(false)
        }
    }

    return (
        <div className={estilos.conteiner}>
            <div className={estilos.cabecalho}>
                <p className={estilos.subTitulo}>Entrar</p>
                <h1 className={estilos.titulo}>Acesse sua conta</h1>
                <p className={estilos.descricao}>Continue seu percurso de aprendizado no LearnDev.</p>
            </div>

            <form
                className={estilos.formulario}
                onSubmit={handleSubmit(autenticarUsuario)}
            >
                <label className={estilos.rotulo} htmlFor='email'>E-mail</label>
                <input
                    {...register('email')}
                    id='email'
                    className={estilos.campo}
                    placeholder='voce@exemplo.com'
                    autoComplete='email'
                />
                {errors.email && <p className={estilos.mensagem}>{errors.email.message}</p>}

                <label className={estilos.rotulo} htmlFor='senha'>Senha</label>
                <div className={estilos.campoSenha}>
                    <input
                        {...register('senha')}
                        id='senha'
                        className={estilos.campo}
                        placeholder='Sua senha'
                        type={senhaVisivel ? 'text' : 'password'}
                        autoComplete='current-password'
                    />
                    <button
                        type='button'
                        className={estilos.botaoSenha}
                        onClick={() => setSenhaVisivel(!senhaVisivel)}
                        aria-label={senhaVisivel ? 'Ocultar senha' : 'Mostrar senha'}
                    >
                        {senhaVisivel ? <FaEyeSlash /> : <FaEye />}
                    </button>
                </div>
                {errors.senha && <p className={estilos.mensagem}>{errors.senha.message}</p>}

                <Link className={estilos.linkSenha} to='/recuperar-senha'>Esqueci minha senha</Link>

                <button
                    type="submit"
                    className={estilos.botao}
                    disabled={carregando}
                >
                    <ImEnter className={estilos.icone} />
                    {carregando ? 'Entrando...' : 'Entrar'}
                </button>

                <p className={estilos.termos}>
                    <Link to='/termos'>Termos de Uso</Link> · <Link to='/privacidade'>Política de Privacidade</Link>
                </p>
            </form>

            <p className={estilos.rodape}>
                Ainda não possui uma conta? <Link className={estilos.link} to='/cadastro'>Criar conta</Link>
            </p>

            <ModalMensagem
                exibir={modalMensagemVisivel}
                ocultar={ocultarModal}
                titulo={modalMensagemTitulo}
                texto={modalMensagemTexto}
            />
        </div>
    )
}
