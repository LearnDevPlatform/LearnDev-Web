import { Outlet, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { Cabecalho } from './Cabecalho'
import { Rodape } from './Rodape'
import estilos from './LayoutPublico.module.css'

// Ao trocar de página volta para o topo; com # no endereço (ex.: /#como-funciona) rola até a seção
function ControleRolagem() {
    const location = useLocation()

    useEffect(() => {
        if (location.hash) {
            const secao = document.getElementById(location.hash.replace('#', ''))
            secao?.scrollIntoView({ behavior: 'smooth' })
        } else {
            window.scrollTo(0, 0)
        }
    }, [location.pathname, location.hash])

    return null
}

export function LayoutPublico() {
    return (
        <div className={estilos.conteiner}>
            <ControleRolagem />
            <Cabecalho />
            <main>
                <Outlet />
            </main>
            <Rodape />
        </div>
    )
}
