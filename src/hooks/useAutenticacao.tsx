import { useContext } from 'react'
import { FirebaseError } from 'firebase/app'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  sendEmailVerification,
  updateProfile,
  EmailAuthProvider,
  reauthenticateWithCredential,
  deleteUser,
  type UserCredential,
  type User
} from 'firebase/auth'
import { autenticacao } from '../firebase/FirebaseConexao'
import { AutenticacaoContexto } from '../contextos/AutenticacaoContexto'

export function useAutenticacao() {

  // Esse hook depende do contexto de autenticação (AutenticacaoContexto.tsx) para ser executado
  // Por segurança é recomendável testá-lo antes

  const autenticacaoContexto = useContext(AutenticacaoContexto)

  if (autenticacaoContexto === undefined) {
    throw new Error('Falta o <AutenticacaoProvider> na aplicação!')
  }

  // Garantida sua existência, recupera os dados armazenados
  const { usuario, usuarioFirebase, carregando, atualizarUsuario } = autenticacaoContexto


  // Cria a autenticação do usuário e grava o nome no Authentication (usado no e-mail de confirmação)
  const criarAutenticacaoUsuario = async (nome: string, email: string, senha: string): Promise<UserCredential | string> => {
    try {
      const credencial = await createUserWithEmailAndPassword(autenticacao, email, senha)
      await updateProfile(credencial.user, { displayName: nome })
      return credencial
    } catch (error) {
      let retorno = ''
      if (error instanceof FirebaseError) {
        switch (error.code) {
          case 'auth/email-already-in-use':
            retorno = 'E-mail já utilizado por outra conta.'
            break
          case 'auth/weak-password':
            retorno = 'A senha informada é muito fraca.'
            break
          case 'auth/invalid-email':
            retorno = 'O e-mail informado é inválido.'
            break
          case 'auth/network-request-failed':
            retorno = 'Falha de rede! Verifique sua internet.'
            break
          default:
            retorno = `Erro ao criar conta: ${error.message}`
        }
      } else {
        retorno = 'Erro imprevisto ao criar usuário.'
      }
      return retorno
    }
  }


  // Remove a autenticação (usado quando a gravação do usuário no Firestore falha no cadastro)
  const excluirAutenticacaoUsuario = async (
    usuario: User,
    email: string,
    senha: string
  ): Promise<string> => {

    let retorno = 'sucesso'

    try {
      // Reautentica o usuário para evitar o erro 'auth/requires-recent-login'
      const credencial = EmailAuthProvider.credential(email, senha)
      await reauthenticateWithCredential(usuario, credencial)

      // Remove o usuário do Authentication
      await deleteUser(usuario)

    } catch (error) {
      if (error instanceof FirebaseError) {
        switch (error.code) {
          case 'auth/wrong-password':
          case 'auth/invalid-credential':
            retorno = 'Senha incorreta.'
            break
          case 'auth/requires-recent-login':
            retorno = 'Sua sessão expirou. Faça login novamente antes de excluir sua conta.'
            break
          default:
            retorno = `Erro ao excluir autenticação: ${error.message}`
            break
        }
      } else {
        retorno = 'Erro imprevisto ao excluir autenticação.'
      }
    }

    return retorno
  }


  // Retorna o usuário autenticado
  const usuarioAutenticado = (): User | null => {
    return autenticacao.currentUser
  }


  // Realiza o login do usuário
  const validarUsuario = async (email: string, senha: string): Promise<string> => {

    let retorno = 'sucesso'

    try {
      await signInWithEmailAndPassword(autenticacao, email, senha)

    } catch (error) {
      if (error instanceof FirebaseError) {
        switch (error.code) {
          case 'auth/invalid-credential':
          case 'auth/user-not-found':
          case 'auth/wrong-password':
            retorno = 'E-mail ou senha inválidos.'
            break
          case 'auth/too-many-requests':
            retorno = 'Muitas tentativas malsucedidas. Tente novamente mais tarde.'
            break
          case 'auth/network-request-failed':
            retorno = 'Falha de rede! Verifique sua internet.'
            break
          default:
            retorno = `Erro na autenticação: ${error.message}`
        }
      } else {
        retorno = 'Erro imprevisto ao realizar login.'
      }
    }
    return retorno
  }


  /*
    API própria: POST /api/auth/send-verification (pasta api/ publicada na Vercel)

    O servidor confere o token do usuário logado, gera o link de confirmação com o Firebase Admin
    e envia o e-mail pelo Resend. A chave do Resend fica somente no servidor (variável RESEND_API_KEY).
    Resposta: { sent: true } quando o e-mail é enviado ou { code, message } quando ocorre um erro.
    Se a API não responder (ex.: rodando com npm run dev), o e-mail é enviado pelo próprio Firebase.
  */
  const enviarEmailVerificacao = async (): Promise<string> => {

    let retorno = 'sucesso'
    const usuarioAtual = autenticacao.currentUser

    if (!usuarioAtual) {
      return 'Sua sessão expirou. Entre novamente para continuar.'
    }

    try {
      // O token identifica o usuário para o servidor
      const token = await usuarioAtual.getIdToken()

      const resposta = await fetch('/api/auth/send-verification', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      })

      // Se a API respondeu com um erro, mostra a mensagem enviada pelo servidor
      const dados = await resposta.json()
      if (!resposta.ok) {
        retorno = dados.message ?? 'Não foi possível enviar o e-mail de confirmação agora.'
      }

    } catch (error) {
      // Sem acesso à API: envia pelo Firebase Authentication
      try {
        await sendEmailVerification(usuarioAtual)
      } catch (erroFirebase) {
        if (erroFirebase instanceof FirebaseError) {
          switch (erroFirebase.code) {
            case 'auth/too-many-requests':
              retorno = 'Muitas solicitações de envio. Aguarde um momento antes de tentar novamente.'
              break
            default:
              retorno = `Erro ao enviar o e-mail de confirmação: ${erroFirebase.message}`
          }
        } else {
          retorno = 'Não foi possível enviar o e-mail de confirmação agora.'
        }
      }
    }
    return retorno
  }


  // Envia o e-mail de redefinição de senha
  const recuperarSenha = async (email: string): Promise<string> => {

    let retorno = 'sucesso'

    try {
      await sendPasswordResetEmail(autenticacao, email)

    } catch (error) {
      if (error instanceof FirebaseError) {
        switch (error.code) {
          case 'auth/user-not-found':
            // Por segurança, não informa se o e-mail possui ou não uma conta
            break
          case 'auth/invalid-email':
            retorno = 'O e-mail informado é inválido.'
            break
          case 'auth/too-many-requests':
            retorno = 'Muitas tentativas. Aguarde um momento e tente novamente.'
            break
          default:
            retorno = `Erro ao solicitar a redefinição: ${error.message}`
        }
      } else {
        retorno = 'Erro imprevisto ao solicitar a redefinição de senha.'
      }
    }
    return retorno
  }


  // Encerra a sessão do usuário
  const deslogar = async (): Promise<string> => {

    let retorno = 'sucesso'

    try {
      await signOut(autenticacao)

    } catch (error) {
      if (error instanceof FirebaseError) {
        retorno = `Erro ao deslogar: ${error.message}`
      } else {
        retorno = 'Erro imprevisto ao fazer logout.'
      }
    }
    return retorno
  }

  return {
    criarAutenticacaoUsuario,
    excluirAutenticacaoUsuario,
    usuarioAutenticado,
    validarUsuario,
    enviarEmailVerificacao,
    recuperarSenha,
    deslogar,
    atualizarUsuario,
    usuario,
    usuarioFirebase,
    carregando
  }
}
