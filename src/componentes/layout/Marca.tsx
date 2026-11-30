import { LuCodeXml } from 'react-icons/lu'
import { Link } from 'react-router-dom'
import estilos from './Marca.module.css'

interface MarcaProps {
    clara?: boolean
    aoClicar?: () => void
    className?: string
}

// Logotipo do LearnDev (leva para a página inicial)
export function Marca({ clara = false, aoClicar, className = '' }: MarcaProps) {
    return (
        <Link
            to='/'
            onClick={aoClicar}
            className={`${estilos.marca} ${className}`}
            aria-label='LearnDev — página inicial'
        >
            <span className={estilos.simbolo}>
                <LuCodeXml className={estilos.icone} />
            </span>
            <span className={`${estilos.nome} ${clara ? estilos.nomeClaro : ''}`}>
                Learn<span className={estilos.destaque}>Dev</span>
            </span>
        </Link>
    )
}
