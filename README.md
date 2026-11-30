# LearnDev (Web)

Plataforma para aprender programação do zero, com trilhas, cursos, aulas, atividades, exercícios práticos, acompanhamento de progresso e uma comunidade de apoio.

Trabalho de Conclusão de Curso desenvolvido por:

- **André Monteiro Paiva**
- **Guilherme Marques dos Santos**

A página [/sobre](/sobre) mostra o resumo do projeto e as fotos dos integrantes.

## Tecnologias

- React + Vite + TypeScript
- React Router DOM (navegação entre as páginas)
- React Hook Form + Zod (formulários e validações)
- CSS global (`global.css`) com as variáveis de cores, fontes e tamanhos e um CSS Module por componente e página
- Firebase Authentication e Cloud Firestore
- React Icons e Framer Motion (ícones e animações da página inicial)

## Como rodar

Pré-requisito: Node.js 18 ou superior.

```powershell
npm install
npm run dev
```

O arquivo `.env.local` precisa estar na raiz do projeto (veja abaixo).

## Variáveis de ambiente

As chaves ficam no arquivo `.env.local`, que **não** é enviado para o GitHub (está no `.gitignore`). O arquivo `.env.example` mostra os nomes das variáveis.

| Variável | Onde é usada |
| --- | --- |
| `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID` | `src/firebase/FirebaseConexao.tsx` (navegador) |
| `VITE_FIREBASE_APP_CHECK_RECAPTCHA_SITE_KEY` | App Check (opcional) |
| `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` | somente no servidor (pasta `api/`, configuradas na Vercel) |
| `RESEND_API_KEY` | somente no servidor |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | somente no servidor |

Só as variáveis com prefixo `VITE_` chegam ao navegador. As chaves secretas (Firebase Admin, Resend e Cloudinary) ficam apenas no servidor.

## Estrutura de pastas

Segue o padrão do projeto Cinefilia das aulas.

```text
src/
  assets/imagens/      fotos dos integrantes
  componentes/
    layout/            Cabecalho, Menu, Principal (Outlet), Rodape e os layouts das páginas
    interface/         componentes visuais reaproveitados (Botao, Avatar, Selo...)
    comunidade/        FormularioPublicacao, BotaoUtil, ModalDenuncia
    educacao/          CartoesCatalogo, AulaInterativa, ConteudoAula
    ilustracoes/       ilustrações da página inicial
    perfil/            EnvioAvatar
    secoes/            seções da página inicial
    ModalMensagem.tsx
    ModalConfirmacao.tsx
  contextos/           AutenticacaoContexto, LayoutContexto, TemaContexto
  firebase/            FirebaseConexao.tsx
  hooks/               useAutenticacao, useUsuario, useComunidade, useEducacao, useProgresso...
  paginas/
    autenticacao/      Login, RecuperarSenha, VerificarEmail
    usuarios/          NovoUsuario, EditarUsuario, Perfil, BuscarUsuarios, PrimeirosPassos
    inicial/           Inicial, Sobre, NaoEncontrada
    institucional/     Termos, Privacidade
    painel/            Painel, Progresso
    trilhas/           Trilhas, DetalheTrilha, Curso, Aula, Atividade, Pratica
    comunidade/        Comunidade, Publicacao, Moderacao
    notificacoes/      Notificacoes
  rotas/               Rotas.tsx, RotaProtegida.tsx, RotaModerador.tsx
  tipos/               UsuarioTipo, PublicacaoTipo, AulaTipo...
  App.tsx
  main.tsx
  global.css
api/                   funções do servidor (Vercel)
scripts/               cadastro do conteúdo das aulas no Firestore
```

## Autenticação

- `firebase/FirebaseConexao.tsx`: conexão com o Firebase (Authentication e Firestore).
- `contextos/AutenticacaoContexto.tsx`: observa o usuário logado (`onAuthStateChanged`) e busca os dados dele no Firestore.
- `hooks/useAutenticacao.tsx`: criar a autenticação, validar o login, enviar o e-mail de confirmação, recuperar a senha e deslogar. Cada função devolve `'sucesso'` ou a mensagem de erro tratada pelo `error.code` do Firebase.
- `hooks/useUsuario.tsx`: grava, consulta e altera os dados do usuário no Firestore.
- `rotas/RotaProtegida.tsx`: só libera as páginas internas para quem está logado, com e-mail confirmado e com os primeiros passos concluídos.

## APIs utilizadas

### Firebase Authentication

Cadastro e login com e-mail e senha, verificação de e-mail e redefinição de senha.

- Arquivos: `hooks/useAutenticacao.tsx` e `contextos/AutenticacaoContexto.tsx`.
- Funções do Firebase: `createUserWithEmailAndPassword`, `signInWithEmailAndPassword`, `signOut`, `sendPasswordResetEmail`, `sendEmailVerification`, `onAuthStateChanged`.

### Cloud Firestore

Banco de dados do projeto. Principais coleções:

| Coleção | Conteúdo |
| --- | --- |
| `users` | dados privados do usuário (o código do documento é o UID do Authentication) |
| `profiles` e `usernames` | perfil público e reserva do nome de usuário |
| `tracks`, `courses`, `modules`, `lessons`, `activities`, `practicalExercises` | conteúdo das aulas |
| `users/{uid}/lessonProgress`, `activityAttempts`, `practicalAttempts` | progresso do estudante |
| `posts`, `posts/{id}/replies`, `reports` | comunidade e denúncias |
| `follows`, `users/{uid}/notifications` | seguidores e notificações |

As regras de acesso ficam no arquivo `firestore.rules`.

### API própria na Vercel (pasta `api/`)

Funções que precisam de chaves secretas rodam no servidor. Todas recebem o token do usuário logado no cabeçalho `Authorization: Bearer <token>` e respondem em JSON.

| Endereço | O que faz | Chamada em | Resposta |
| --- | --- | --- | --- |
| `POST /api/auth/send-verification` | gera o link de confirmação (Firebase Admin) e envia o e-mail pelo **Resend** | `useAutenticacao` → `enviarEmailVerificacao` | `{ sent: true }` ou `{ code, message }` |
| `POST /api/profile/avatar-signature` | gera a assinatura para enviar a foto de perfil ao **Cloudinary** | `useAvatar` | dados da assinatura (`signature`, `timestamp`, `publicId`...) |
| `POST /api/profile/remove-avatar` | apaga a foto antiga no Cloudinary | `useAvatar` → `removeAvatarAsset` | `{ removed: true }` |
| `POST /api/notifications/process-social-event` | cria as notificações de seguir, publicar, responder e marcar como útil | `useNotificacao` | `{ processed: true, created: número }` |

Se a API de confirmação não responder (por exemplo rodando com `npm run dev`), o e-mail é enviado pelo próprio Firebase (`sendEmailVerification`).

### Cloudinary

Guarda as fotos de perfil. O navegador envia a imagem direto para `https://api.cloudinary.com/v1_1/{cloudName}/image/upload` usando a assinatura gerada pela nossa API, assim o `CLOUDINARY_API_SECRET` nunca fica no navegador.

### Resend

Envia o e-mail de confirmação de conta. É chamado somente pela função `api/auth/send-verification.js`.

### YouTube (vídeos das aulas)

Os vídeos complementares são exibidos com `https://www.youtube-nocookie.com/embed/{id}` na página `paginas/trilhas/Aula.tsx`.

## Rotas

Públicas: `/`, `/sobre`, `/termos`, `/privacidade`, `/trilhas`, `/trilhas/:slug`, `/cursos/:slug`, `/entrar`, `/cadastro`, `/recuperar-senha`, `/verificar-email`.

Protegidas: `/dashboard`, `/progresso`, `/notificacoes`, `/aulas/:lessonId`, `/atividades/:activityId`, `/praticas/:exerciseId`, `/comunidade`, `/comunidade/posts/:postId`, `/usuarios`, `/perfil/:username`, `/configuracoes` e `/moderacao` (somente moderador ou administrador).
