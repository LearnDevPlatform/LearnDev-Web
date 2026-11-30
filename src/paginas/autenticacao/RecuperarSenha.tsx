import estilos from './RecuperarSenha.module.css'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MdSend } from 'react-icons/md'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { ModalMensagem } from '../../componentes/ModalMensagem'
import { useAutenticacao } from '../../hooks/useAutenticacao'

type FormValues = {
    email: string
}

const recuperarSenhaSchema = z.object({
    email: z.email({ message: 'Informe um e-mail válido.' })
})

export function RecuperarSenha() {
    const [modalMensagemVisivel, setModalMensagemVisivel] = useState(false)
    const [modalMensagemTitulo, setModalMensagemTitulo] = useState('')
    const [modalMensagemTexto, setModalMensagemTexto] = useState('')
    const [carregando, setCarregando] = useState(false)

    const exibirModal = (texto: string) => {
        setModalMensagemTitulo('Recuperar senha')
        setModalMensagemTexto(texto)
        setModalMensagemVisivel(true)
    }

    const ocultarModal = () => setModalMensagemVisivel(false)

    const {
        register, handleSubmit, formState: { errors }
    } = useForm<FormValues>({
        resolver: zodResolver(recuperarSenhaSchema)
    })

    const { recuperarSenha } = useAutenticacao()

    const enviarInstrucoes = async (data: FormValues) => {

        setCarregando(true)

        try {
            let retorno = await recuperarSenha(data.email)

            if (retorno == 'sucesso') {
                exibirModal('Se houver uma conta associada a este e-mail, você receberá as instruções para redefinir a senha.')
            } else {
                exibirModal(retorno)
            }

        } catch (error) {
            exibirModal('Erro inesperado ao solicitar a redefinição de senha.')
        } finally {
            setCarregando(false)
        }
    }

    return (
        <div className={estilos.conteiner}>
            <div className={estilos.cabecalho}>
                <p className={estilos.subTitulo}>Recuperar acesso</p>
                <h1 className={estilos.titulo}>Redefina sua senha</h1>
                <p className={estilos.descricao}>Informe seu e-mail e enviaremos instruções para recuperar o acesso.</p>
            </div>

            <form
                className={estilos.formulario}
                onSubmit={handleSubmit(enviarInstrucoes)}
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

                <button
                    type="submit"
                    className={estilos.botao}
                    disabled={carregando}
                >
                    <MdSend className={estilos.icone} />
                    {carregando ? 'Enviando...' : 'Enviar instruções'}
                </button>
            </form>

            <Link className={estilos.link} to='/entrar'>Voltar para entrar</Link>

            <ModalMensagem
                exibir={modalMensagemVisivel}
                ocultar={ocultarModal}
                titulo={modalMensagemTitulo}
                texto={modalMensagemTexto}
            />
        </div>
    )
}
