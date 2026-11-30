import { LuSearchX } from 'react-icons/lu'
import { Link } from 'react-router-dom'
import { EstadoVazio } from '../../componentes/interface/EstadoVazio'
import { MolduraPagina, IntroducaoPagina } from '../../componentes/interface/MolduraPagina'
import estilos from './NaoEncontrada.module.css'

export function NaoEncontrada() {
    return (
        <MolduraPagina className={estilos.moldura}>
            <IntroducaoPagina
                eyebrow='Erro 404'
                title='Esta página não foi encontrada.'
                description='O endereço pode estar incorreto ou a página ainda não existe.'
            />
            <EstadoVazio
                icon={LuSearchX}
                title='Não encontramos o que você procura.'
                description='Volte para a página inicial e escolha um dos caminhos disponíveis.'
                action={
                    <Link to='/' className={estilos.linkIrInicio}>
                        Ir para o início
                    </Link>
                }
            />
        </MolduraPagina>
    )
}
