import { type IconType } from 'react-icons'
import { LuCheck, LuMonitor, LuMoon, LuSun } from 'react-icons/lu'
import { useEffect, useRef, useState } from 'react'
import { useTema } from '../../hooks/useTema'
import { type ModoTemaTipo } from '../../tipos/Comum'
import estilos from './ControlesTema.module.css'

type OpcaoTemaTipo = {
    valor: ModoTemaTipo
    rotulo: string
    Icone: IconType
    descricao: string
}

interface AlternadorTemaProps {
    className?: string
}

const opcoesTema: OpcaoTemaTipo[] = [
    { valor: 'claro', rotulo: 'Claro', Icone: LuSun, descricao: 'Usar cores claras' },
    { valor: 'escuro', rotulo: 'Escuro', Icone: LuMoon, descricao: 'Usar cores escuras' },
    { valor: 'sistema', rotulo: 'Sistema', Icone: LuMonitor, descricao: 'Acompanhar o dispositivo' }
]

// Lista de opções de tema (página de configurações)
export function SeletorTema() {
    const { tema, setTema } = useTema()

    return (
        <div role='radiogroup' aria-label='Preferência de aparência' className={estilos.conteiner}>
            {opcoesTema.map((opcao) => {
                const selecionado = tema === opcao.valor
                return (
                    <button
                        key={opcao.valor}
                        type='button'
                        role='radio'
                        aria-checked={selecionado}
                        onClick={() => setTema(opcao.valor)}
                        className={`${estilos.conteinerSelecionadoConteiner} ${selecionado ? estilos.conteinerSelecionado : estilos.conteinerPadrao}`}
                    >
                        <opcao.Icone
                            aria-hidden='true'
                            className={`${estilos.icone} ${selecionado ? estilos.iconeSelecionado : estilos.iconePadrao}`}
                        />
                        <span className={estilos.rotulo}>{opcao.rotulo}</span>
                        <span className={estilos.rotuloDescricao}>{opcao.descricao}</span>
                        {selecionado && (
                            <LuCheck aria-label='Selecionado' className={estilos.iconeSelecionadoConcluido} />
                        )}
                    </button>
                )
            })}
        </div>
    )
}

// Botão do cabeçalho que abre a lista de temas
export function AlternadorTema({ className = '' }: AlternadorTemaProps) {
    const { tema, temaAplicado, setTema } = useTema()
    const [aberto, setAberto] = useState(false)
    // Referência da caixa do menu, para saber se o clique foi fora dela
    const caixaMenu = useRef<HTMLDivElement>(null)

    useEffect(() => {
        // Fecha o menu ao clicar fora dele
        const fecharAoClicarFora = (evento: MouseEvent) => {
            if (caixaMenu.current && !caixaMenu.current.contains(evento.target as Node)) {
                setAberto(false)
            }
        }

        // Fecha o menu com a tecla Esc
        const fecharComEsc = (evento: KeyboardEvent) => {
            if (evento.key === 'Escape') setAberto(false)
        }

        document.addEventListener('mousedown', fecharAoClicarFora)
        document.addEventListener('keydown', fecharComEsc)
        return () => {
            document.removeEventListener('mousedown', fecharAoClicarFora)
            document.removeEventListener('keydown', fecharComEsc)
        }
    }, [])

    const opcaoAtual = opcoesTema.find((opcao) => opcao.valor === tema) ?? opcoesTema[2]
    // No modo "sistema" o botão mostra o ícone do tema que está aparecendo
    const IconeBotao = tema === 'sistema' ? (temaAplicado === 'escuro' ? LuMoon : LuSun) : opcaoAtual.Icone

    return (
        <div ref={caixaMenu} className={`${estilos.conteinerBotao} ${className}`}>
            <button
                type='button'
                aria-label={`Tema atual: ${opcaoAtual.rotulo}. Alterar tema`}
                aria-expanded={aberto}
                aria-haspopup='menu'
                onClick={() => setAberto(!aberto)}
                className={estilos.botao}
            >
                <IconeBotao aria-hidden='true' className={estilos.iconeTema} />
            </button>
            {aberto && (
                <div role='menu' aria-label='Escolher tema' className={estilos.conteinerEscolherTema}>
                    {opcoesTema.map((opcao) => (
                        <button
                            key={opcao.valor}
                            type='button'
                            role='menuitemradio'
                            aria-checked={tema === opcao.valor}
                            onClick={() => {
                                setTema(opcao.valor)
                                setAberto(false)
                            }}
                            className={estilos.botaoIconeTema}
                        >
                            <opcao.Icone aria-hidden='true' className={estilos.iconeTema} />
                            <span className={estilos.rotuloConteinerEscolherTema}>{opcao.rotulo}</span>
                            {tema === opcao.valor && <LuCheck aria-hidden='true' className={estilos.iconeConcluido} />}
                        </button>
                    ))}
                </div>
            )}
        </div>
    )
}
