import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { SeoRota } from '../componentes/Seo'
import { LayoutPublico } from '../componentes/layout/LayoutPublico'
import { LayoutAutenticacao } from '../componentes/layout/LayoutAutenticacao'
import { Principal } from '../componentes/layout/Principal'
import { Inicial } from '../paginas/inicial/Inicial'
import { Sobre } from '../paginas/inicial/Sobre'
import { NaoEncontrada } from '../paginas/inicial/NaoEncontrada'
import { Termos } from '../paginas/institucional/Termos'
import { Privacidade } from '../paginas/institucional/Privacidade'
import { Login } from '../paginas/autenticacao/Login'
import { RecuperarSenha } from '../paginas/autenticacao/RecuperarSenha'
import { VerificarEmail } from '../paginas/autenticacao/VerificarEmail'
import { NovoUsuario } from '../paginas/usuarios/NovoUsuario'
import { EditarUsuario } from '../paginas/usuarios/EditarUsuario'
import { Perfil } from '../paginas/usuarios/Perfil'
import { BuscarUsuarios } from '../paginas/usuarios/BuscarUsuarios'
import { PrimeirosPassos } from '../paginas/usuarios/PrimeirosPassos'
import { Painel } from '../paginas/painel/Painel'
import { Progresso } from '../paginas/painel/Progresso'
import { Trilhas } from '../paginas/trilhas/Trilhas'
import { DetalheTrilha } from '../paginas/trilhas/DetalheTrilha'
import { Curso } from '../paginas/trilhas/Curso'
import { Aula } from '../paginas/trilhas/Aula'
import { Atividade } from '../paginas/trilhas/Atividade'
import { Pratica } from '../paginas/trilhas/Pratica'
import { Comunidade } from '../paginas/comunidade/Comunidade'
import { Publicacao } from '../paginas/comunidade/Publicacao'
import { Moderacao } from '../paginas/comunidade/Moderacao'
import { Notificacoes } from '../paginas/notificacoes/Notificacoes'
import { RotaProtegida } from './RotaProtegida'
import { RotaModerador } from './RotaModerador'

export function Rotas() {
    return (
        <BrowserRouter>
            {/* Atualiza o título e a descrição da página a cada troca de rota */}
            <SeoRota />

            <Routes>
                {/* Rotas Públicas */}
                <Route element={<LayoutPublico />}>
                    <Route path='/' element={<Inicial />} />
                    <Route path='/sobre' element={<Sobre />} />
                    <Route path='/termos' element={<Termos />} />
                    <Route path='/privacidade' element={<Privacidade />} />
                    <Route path='/trilhas' element={<Trilhas />} />
                    <Route path='/trilhas/:slug' element={<DetalheTrilha />} />
                    <Route path='/cursos/:slug' element={<Curso />} />
                    <Route path='*' element={<NaoEncontrada />} />
                </Route>

                {/* Rotas de Autenticação */}
                <Route element={<LayoutAutenticacao />}>
                    <Route path='/entrar' element={<Login />} />
                    <Route path='/cadastro' element={<NovoUsuario />} />
                    <Route path='/recuperar-senha' element={<RecuperarSenha />} />
                    <Route path='/verificar-email' element={<VerificarEmail />} />
                </Route>

                {/* Primeiros passos (logo depois de confirmar o e-mail) */}
                <Route
                    path='/onboarding'
                    element={
                        <RotaProtegida>
                            <PrimeirosPassos />
                        </RotaProtegida>
                    }
                />

                {/* Rotas Protegidas */}
                <Route
                    element={
                        <RotaProtegida>
                            <Principal />
                        </RotaProtegida>
                    }
                >
                    <Route path='/dashboard' element={<Painel />} />
                    <Route path='/progresso' element={<Progresso />} />
                    <Route path='/notificacoes' element={<Notificacoes />} />
                    <Route path='/aulas/:lessonId' element={<Aula />} />
                    <Route path='/atividades/:activityId' element={<Atividade />} />
                    <Route path='/praticas/:exerciseId' element={<Pratica />} />
                    <Route path='/comunidade' element={<Comunidade />} />
                    <Route path='/comunidade/posts/:postId' element={<Publicacao />} />
                    <Route path='/usuarios' element={<BuscarUsuarios />} />
                    <Route path='/perfil/:username' element={<Perfil />} />
                    <Route path='/configuracoes' element={<EditarUsuario />} />
                    <Route
                        path='/moderacao'
                        element={
                            <RotaModerador>
                                <Moderacao />
                            </RotaModerador>
                        }
                    />
                </Route>
            </Routes>
        </BrowserRouter>
    )
}
