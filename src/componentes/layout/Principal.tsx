import { Outlet } from 'react-router-dom'
import { Menu } from './Menu'
import estilos from './Principal.module.css'

// Estrutura das páginas protegidas: menu + conteúdo da rota filha (Outlet)
export function Principal() {
    return (
        <div className={estilos.conteiner}>
            <Menu />
            <main className={estilos.principal}>
                <Outlet />
            </main>
        </div>
    )
}
