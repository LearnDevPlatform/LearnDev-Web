import {
    LuCircleAlert,
    LuBookOpenText,
    LuChevronDown,
    LuCircleCheck,
    LuLightbulb,
    LuListChecks
} from 'react-icons/lu'
import type { ReactNode } from 'react'
import type {
    SecaoErrosComunsAulaTipo,
    SecaoExemploAulaTipo,
    SecaoPraticaGuiadaAulaTipo,
    SecaoAulaTipo,
    SecaoProximosPassosAulaTipo,
    SecaoReflexaoAulaTipo,
    SecaoResumoAulaTipo,
    SecaoTextoAulaTipo
} from '../../tipos/Educacao'
import { CartaoVidro } from '../interface/CartaoVidro'
import estilos from './ConteudoAula.module.css'

interface ContentCardProps {
    children: ReactNode
    className?: string
}

function ContentCard({ children, className = '' }: ContentCardProps) {
    return (
        <CartaoVidro hover={false} className={`${estilos.cartaoConteudo} ${className}`}>
            {children}
        </CartaoVidro>
    )
}

interface TextSectionProps {
    section: SecaoTextoAulaTipo
}

function TextSection({ section }: TextSectionProps) {
    const Icon = section.type === 'callout' ? LuLightbulb : LuBookOpenText
    return (
        <ContentCard className={section.type === 'callout' ? estilos.cartaoConteudoAtivo : ''}>
            <div className={estilos.conteiner}>
                <Icon aria-hidden='true' className={estilos.icone} />
                <div>
                    <h2 className={estilos.titulo}>{section.title}</h2>
                    <p className={estilos.textoConteudo}>{section.content}</p>
                </div>
            </div>
        </ContentCard>
    )
}

interface ExampleSectionProps {
    section: SecaoExemploAulaTipo
}

function ExampleSection({ section }: ExampleSectionProps) {
    return (
        <ContentCard>
            <p className={estilos.texto}>{section.label || 'Exemplo'}</p>
            <h2 className={estilos.tituloDestaque}>{section.title}</h2>
            <pre
                aria-label={`${section.label || 'Exemplo'}: ${section.title}`}
                className={estilos.blocoCodigo}
            >
                <code>{section.content}</code>
            </pre>
            <p className={estilos.textoConteudo}>{section.explanation}</p>
        </ContentCard>
    )
}

type ListLessonSection = SecaoErrosComunsAulaTipo | SecaoResumoAulaTipo | SecaoProximosPassosAulaTipo

interface ListSectionProps {
    section: ListLessonSection
}

function ListSection({ section }: ListSectionProps) {
    const isMistakes = section.type === 'common-mistakes'
    const Icon = isMistakes ? LuCircleAlert : LuListChecks
    return (
        <ContentCard className={isMistakes ? estilos.cartaoConteudoErros : ''}>
            <div className={estilos.conteinerIconeErros}>
                <Icon
                    aria-hidden='true'
                    className={`${estilos.iconeErrosIcone} ${isMistakes ? estilos.iconeErros : estilos.iconePadrao}`}
                />
                <h2 className={estilos.titulo}>{section.title}</h2>
            </div>
            <ul className={estilos.lista}>
                {section.items.map((item, index) =>
                    typeof item === 'string' ? (
                        <li key={`${item}-${index}`} className={estilos.item}>
                            <LuCircleCheck aria-hidden='true' className={estilos.iconeConcluido} />
                            {item}
                        </li>
                    ) : (
                        <li key={`${item.title}-${index}`} className={estilos.itemSubtituloTitulo}>
                            <h3 className={estilos.subtituloTitulo}>{item.title}</h3>
                            <p className={estilos.textoDescricao}>{item.description}</p>
                        </li>
                    )
                )}
            </ul>
        </ContentCard>
    )
}

interface ReflectionSectionProps {
    section: SecaoReflexaoAulaTipo
}

function ReflectionSection({ section }: ReflectionSectionProps) {
    return (
        <ContentCard className={estilos.cartaoConteudoTextoPausaPensar}>
            <p className={estilos.textoPausaPensar}>Pausa para pensar</p>
            <h2 className={estilos.tituloDestaque}>{section.title}</h2>
            <p className={estilos.textoEnunciado}>{section.prompt}</p>
            <details className={estilos.detalhes}>
                <summary className={estilos.resumoVerResposta}>
                    Ver uma resposta sugerida <LuChevronDown aria-hidden='true' className={estilos.iconeSeta} />
                </summary>
                <p className={estilos.textoRespostaSugerida}>{section.suggestedAnswer}</p>
            </details>
        </ContentCard>
    )
}

interface GuidedPracticeSectionProps {
    section: SecaoPraticaGuiadaAulaTipo
}

function GuidedPracticeSection({ section }: GuidedPracticeSectionProps) {
    return (
        <ContentCard className={estilos.cartaoConteudoTexto}>
            <p className={estilos.texto}>Prática guiada</p>
            <h2 className={estilos.tituloDestaque}>{section.title}</h2>
            <p className={estilos.textoProblema}>
                <span className={estilos.subtituloTitulo}>Problema: </span>
                {section.problem}
            </p>
            <ol className={estilos.listaRotulo}>
                {section.steps.map((step, index) => (
                    <li key={`${section.id}-${index}`} className={estilos.itemRotulo}>
                        <span className={estilos.rotulo}>{index + 1}</span>
                        {step}
                    </li>
                ))}
            </ol>
            <p className={estilos.textoVerificacao}>
                <span className={estilos.subtituloTitulo}>Confira: </span>
                {section.check}
            </p>
        </ContentCard>
    )
}

interface LessonContentProps {
    sections?: SecaoAulaTipo[]
}

export function ConteudoAula({ sections = [] }: LessonContentProps) {
    if (sections.length === 0) return null

    return sections.map((section) => {
        switch (section.type) {
            case 'text':
            case 'callout':
                return <TextSection key={section.id} section={section} />
            case 'example':
                return <ExampleSection key={section.id} section={section} />
            case 'reflection':
                return <ReflectionSection key={section.id} section={section} />
            case 'guided-practice':
                return <GuidedPracticeSection key={section.id} section={section} />
            case 'common-mistakes':
            case 'summary':
            case 'next-steps':
                return <ListSection key={section.id} section={section} />
        }
    })
}
