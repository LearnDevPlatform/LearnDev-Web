import { LuChevronRight } from 'react-icons/lu'
import { Link } from 'react-router-dom'
import type { To } from 'react-router-dom'
import estilos from './CaminhoNavegacao.module.css'

type BreadcrumbItem = {
    label: string
    to?: To
}

interface BreadcrumbsProps {
    items: BreadcrumbItem[]
}

export function CaminhoNavegacao({ items }: BreadcrumbsProps) {
    return (
        <nav aria-label='Caminho de navegação' className={estilos.conteiner}>
            <ol className={estilos.lista}>
                {items.map((item, index) => {
                    const isCurrent = index === items.length - 1
                    return (
                        <li key={`${item.label}-${index}`} className={estilos.itemIcone}>
                            {index > 0 && <LuChevronRight aria-hidden='true' className={estilos.icone} />}
                            {isCurrent || !item.to ? (
                                <span
                                    aria-current={isCurrent ? 'page' : undefined}
                                    className={isCurrent ? estilos.rotuloAtual : undefined}
                                >
                                    {item.label}
                                </span>
                            ) : (
                                <Link to={item.to} className={estilos.linkRotulo}>
                                    {item.label}
                                </Link>
                            )}
                        </li>
                    )
                })}
            </ol>
        </nav>
    )
}
