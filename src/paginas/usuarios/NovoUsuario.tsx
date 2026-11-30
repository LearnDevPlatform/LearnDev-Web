import estilos from './NovoUsuario.module.css'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FaUserPlus } from 'react-icons/fa'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { ModalMensagem } from '../../componentes/ModalMensagem'
import { type UsuarioTipo } from '../../tipos/Usuario'
import { useAutenticacao } from '../../hooks/useAutenticacao'
import { useUsuario } from '../../hooks/useUsuario'

type FormValues = {
    nome: string
    username: string
    email: string
    senha: string
    confirmacaoSenha: string
    aceiteTermos: boolean
}

// Schema de validação
const novoUsuarioSchema = z.object({
    nome: z.string()
           .trim()
           .min(2, 'Mínimo de 2 caracteres.')
           .max(80, 'Máximo de 80 caracteres.'),

    username: z.string()
               .trim()
               .toLowerCase()
               .regex(/^[a-z0-9_]{3,20}$/, 'Use de 3 a 20 caracteres: letras, números ou underscore.'),

    email: z.email('Informe um e-mail válido.'),

    senha: z.string()
            .min(6, 'A senha precisa ter pelo menos 6 caracteres.'),

    confirmacaoSenha: z.string()
                       .min(1, 'Confirme sua senha.'),

    aceiteTermos: z.boolean()
                   .refine((valor) => valor, 'Você precisa aceitar os Termos de Uso e a Política de Privacidade.')

}).refine((dados) => dados.senha === dados.confirmacaoSenha, {
    path: ['confirmacaoSenha'],
    message: 'As senhas não coincidem.'
})

export function NovoUsuario() {

    const [modalMensagemVisivel, setModalMensagemVisivel] = useState(false)
    const [modalMensagemTitulo, setModalMensagemTitulo] = useState('')
    const [modalMensagemTexto, setModalMensagemTexto] = useState('')

    const [carregando, setCarregando] = useState(false)

    const {
        register, handleSubmit, formState: { errors }
    } = useForm<FormValues>({
        resolver: zodResolver(novoUsuarioSchema)
    })

    const navegacao = useNavigate()

    const { criarAutenticacaoUsuario, excluirAutenticacaoUsuario, enviarEmailVerificacao, atualizarUsuario } = useAutenticacao()
    const { criarUsuario, verificarDisponibilidadeUsername } = useUsuario()

    const exibirModal = (texto: string) => {
        setModalMensagemTitulo('Novo Usuário')
        setModalMensagemTexto(texto)
        setModalMensagemVisivel(true)
    }

    const ocultarModal = () => setModalMensagemVisivel(false)

    const adicionarUsuario = async (data: FormValues) => {

        setCarregando(true)

        try {
            // Confere se o nome de usuário ainda está livre
            const disponivel = await verificarDisponibilidadeUsername(data.username)

            if (!disponivel) {
                exibirModal('Esse nome de usuário já está em uso. Escolha outro.')
                return
            }

            // Cria credenciais de autenticação no Firebase Auth
            let retornoAutenticacao = await criarAutenticacaoUsuario(data.nome, data.email, data.senha)

            // Se retornoAutenticacao for um objeto UserCredential (não string)
            if (typeof retornoAutenticacao !== 'string') {

                const dadosUsuario: UsuarioTipo = {
                    id: retornoAutenticacao.user.uid,
                    displayName: data.nome,
                    username: data.username
                }

                // Cria o registro do usuário no Firestore
                let retornoUsuario = await criarUsuario(dadosUsuario)

                if (retornoUsuario === 'sucesso') {
                    // Envia o e-mail de confirmação (se falhar, a próxima página permite reenviar)
                    let retornoEmail = await enviarEmailVerificacao()

                    await atualizarUsuario()
                    navegacao('/verificar-email', { replace: true, state: { emailEnviado: retornoEmail === 'sucesso' } })
                } else {
                    // Sem os dados no Firestore a conta não funciona, então a autenticação criada é desfeita
                    await excluirAutenticacaoUsuario(retornoAutenticacao.user, data.email, data.senha)
                    exibirModal(`Falha ao salvar dados do perfil: ${retornoUsuario}`)
                }
            } else {
                exibirModal(`Falha no cadastro: ${retornoAutenticacao}`)
            }
        } catch (error) {
            exibirModal('Erro inesperado ao realizar cadastro.')
        } finally {
            setCarregando(false)
        }
    }

    return (
        <div className={estilos.conteiner}>
            <div className={estilos.cabecalho}>
                <p className={estilos.subTitulo}>Cadastro</p>
                <h1 className={estilos.titulo}>Crie sua conta</h1>
                <p className={estilos.descricao}>Organize seus estudos, pratique e retome o aprendizado quando quiser.</p>
            </div>

            <form
                className={estilos.formulario}
                onSubmit={handleSubmit(adicionarUsuario)}
            >
                <label className={estilos.rotulo} htmlFor='nome'>Nome completo</label>
                <input
                    {...register('nome')}
                    id='nome'
                    className={estilos.campo}
                    placeholder='Como você quer ser chamado(a)?'
                    autoComplete='name'
                />
                {errors.nome && <p className={estilos.mensagem}>{errors.nome.message}</p>}

                <label className={estilos.rotulo} htmlFor='username'>Nome de usuário</label>
                <input
                    {...register('username')}
                    id='username'
                    className={estilos.campo}
                    placeholder='exemplo_dev'
                    autoComplete='username'
                />
                {errors.username
                    ? <p className={estilos.mensagem}>{errors.username.message}</p>
                    : <p className={estilos.dica}>De 3 a 20 caracteres: letras, números e underscore.</p>
                }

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
                <input
                    {...register('senha')}
                    id='senha'
                    className={estilos.campo}
                    placeholder='Crie uma senha'
                    type='password'
                    autoComplete='new-password'
                />
                {errors.senha && <p className={estilos.mensagem}>{errors.senha.message}</p>}

                <label className={estilos.rotulo} htmlFor='confirmacaoSenha'>Confirmar senha</label>
                <input
                    {...register('confirmacaoSenha')}
                    id='confirmacaoSenha'
                    className={estilos.campo}
                    placeholder='Repita sua senha'
                    type='password'
                    autoComplete='new-password'
                />
                {errors.confirmacaoSenha && <p className={estilos.mensagem}>{errors.confirmacaoSenha.message}</p>}

                <label className={estilos.aceite}>
                    <input {...register('aceiteTermos')} type='checkbox' className={estilos.caixaMarcacao} />
                    <span>
                        Li e aceito os <Link className={estilos.link} to='/termos'>Termos de Uso</Link> e
                        a <Link className={estilos.link} to='/privacidade'>Política de Privacidade</Link>.
                    </span>
                </label>
                {errors.aceiteTermos && <p className={estilos.mensagem}>{errors.aceiteTermos.message}</p>}

                <button
                    className={estilos.botao}
                    type="submit"
                    disabled={carregando}
                >
                    <FaUserPlus className={estilos.icone} />
                    {carregando ? 'Cadastrando...' : 'Criar minha conta'}
                </button>
            </form>

            <p className={estilos.rodape}>
                Já possui uma conta? <Link className={estilos.link} to='/entrar'>Entrar</Link>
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
