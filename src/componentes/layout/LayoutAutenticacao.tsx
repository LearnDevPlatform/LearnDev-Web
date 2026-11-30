import { Outlet } from 'react-router-dom'
import { Marca } from './Marca'
import { AlternadorTema } from '../interface/ControlesTema'
import estilos from './LayoutAutenticacao.module.css'

export function LayoutAutenticacao() {
    return (
        <main className={estilos.conteiner}>
            <div aria-hidden='true' className={estilos.conteinerItem} />
            <div aria-hidden='true' className={estilos.conteinerSobreposto} />
            <div className={estilos.conteinerCabecalho}>
                <header className={estilos.cabecalho}>
                    <Marca />
                    <AlternadorTema />
                </header>
                <div className={estilos.conteinerLinha}>
                    <Outlet />
                </div>
            </div>
        </main>
    )
}
