import { type IconType } from 'react-icons'
import { LuArrowLeft, LuArrowRight, LuCircleCheck, LuCompass, LuLightbulb, LuSparkles } from 'react-icons/lu'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState, type ReactNode } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Navigate, useNavigate } from 'react-router-dom'
import { AlternadorTema } from '../../componentes/interface/ControlesTema'
import { useAutenticacao } from '../../hooks/useAutenticacao'
import { useUsuario } from '../../hooks/useUsuario'
import type { NivelExperienciaTipo, ObjetivoAprendizadoTipo } from '../../tipos/Usuario'
import estilos from './PrimeirosPassos.module.css'

const primeirosPassosSchema = z.object({
    experienceLevel: z.enum(['never-programmed', 'some-contact', 'basic-knowledge'], {
        message: 'Escolha sua experiência atual para continuar.'
    }),
    learningGoal: z.enum(['learn-from-zero', 'web-development', 'review-knowledge', 'build-projects'], {
        message: 'Escolha seu objetivo principal para continuar.'
    })
})

type FormValues = z.infer<typeof primeirosPassosSchema>

type ChoiceOption<T extends string> = {
    value: T
    label: string
    description?: string
}

const experienceOptions: ChoiceOption<NivelExperienciaTipo>[] = [
    {
        value: 'never-programmed',
        label: 'Nunca programei',
        description: 'Quero começar com explicações simples e sem pressa.'
    },
    {
        value: 'some-contact',
        label: 'Já tive algum contato',
        description: 'Já vi alguns conceitos, mas preciso organizar a base.'
    },
    {
        value: 'basic-knowledge',
        label: 'Já conheço o básico',
        description: 'Quero reforçar fundamentos e seguir com mais segurança.'
    }
]

const goalOptions: ChoiceOption<ObjetivoAprendizadoTipo>[] = [
    { value: 'learn-from-zero', label: 'Aprender programação do zero' },
    { value: 'web-development', label: 'Aprender desenvolvimento web' },
    { value: 'review-knowledge', label: 'Reforçar conhecimentos' },
    { value: 'build-projects', label: 'Criar projetos' }
]

interface ChoiceCardProps<T extends string> {
    option: ChoiceOption<T>
    name: string
    selected: boolean
    onChange: (value: T) => void
}

function ChoiceCard<T extends string>({ option, name, selected, onChange }: ChoiceCardProps<T>) {
    return (
        <label
            className={`${estilos.conteiner} ${selected ? estilos.conteinerSelecionado : estilos.conteinerPadrao}`}
        >
            <input
                className={estilos.campoOpcao}
                type='radio'
                name={name}
                value={option.value}
                checked={selected}
                onChange={() => onChange(option.value)}
            />
            <span className={estilos.rotulo}>
                <span
                    aria-hidden='true'
                    className={`${estilos.rotuloSelecionadoRotulo} ${selected ? estilos.rotuloSelecionado : estilos.rotuloPadrao}`}
                >
                    {selected && <LuCircleCheck className={estilos.icone} />}
                </span>
                <span>
                    <span className={estilos.rotuloItem}>{option.label}</span>
                    {option.description && (
                        <span className={estilos.rotuloDescricao}>{option.description}</span>
                    )}
                </span>
            </span>
        </label>
    )
}

type OnboardingStep = {
    icon: IconType
    eyebrow: string
    title: string
    description: string
    content: ReactNode
    nextLabel: string
}

type OnboardingStepIndex = 0 | 1 | 2

export function PrimeirosPassos() {
    const { concluirPrimeirosPassos, consultarUsuario, ehNivelExperiencia, ehObjetivoAprendizado } =
        useUsuario()
    const { usuarioFirebase, atualizarUsuario } = useAutenticacao()
    const navigate = useNavigate()
    const [step, setStep] = useState<OnboardingStepIndex>(0)
    const [isLoading, setIsLoading] = useState(true)
    const [loadError, setLoadError] = useState('')
    const [saveError, setSaveError] = useState('')
    const [completed, setCompleted] = useState(false)
    const {
        control,
        handleSubmit,
        reset,
        watch,
        formState: { errors, isSubmitting }
    } = useForm<FormValues>({
        resolver: zodResolver(primeirosPassosSchema)
    })
    const experienceLevel = watch('experienceLevel')
    const learningGoal = watch('learningGoal')

    useEffect(() => {
        let active = true
        if (!usuarioFirebase) return undefined

        void consultarUsuario(usuarioFirebase.uid)
            .then((profile) => {
                if (!active) return
                if (profile?.onboardingCompleted === true) {
                    setCompleted(true)
                    return
                }
                reset({
                    ...(ehNivelExperiencia(profile?.experienceLevel)
                        ? { experienceLevel: profile.experienceLevel }
                        : {}),
                    ...(ehObjetivoAprendizado(profile?.learningGoal)
                        ? { learningGoal: profile.learningGoal }
                        : {})
                })
                setIsLoading(false)
            })
            .catch(() => {
                if (active) {
                    setLoadError(
                        'Não foi possível carregar este início agora. Atualize a página e tente novamente.'
                    )
                    setIsLoading(false)
                }
            })

        return () => {
            active = false
        }
    }, [reset, usuarioFirebase])

    if (completed) return <Navigate to='/dashboard' replace />

    async function finishOnboarding({
        experienceLevel: selectedExperienceLevel,
        learningGoal: selectedLearningGoal
    }: FormValues): Promise<void> {
        if (!usuarioFirebase || isSubmitting) return
        setSaveError('')
        const retorno = await concluirPrimeirosPassos(usuarioFirebase.uid, {
            experienceLevel: selectedExperienceLevel,
            learningGoal: selectedLearningGoal
        })

        if (retorno == 'sucesso') {
            // Atualiza o contexto para a rota protegida saber que os primeiros passos foram concluídos
            await atualizarUsuario()
            navigate('/dashboard', { replace: true })
        } else {
            setSaveError(retorno)
        }
    }

    const steps: [OnboardingStep, OnboardingStep, OnboardingStep] = [
        {
            icon: LuSparkles,
            eyebrow: 'Boas-vindas',
            title: `Que bom ter você aqui${usuarioFirebase?.displayName ? `, ${usuarioFirebase.displayName}` : ''}.`,
            description:
                'O LearnDev organiza seu estudo em explicações, prática e revisão. Você não precisa ter experiência prévia para começar.',
            content: (
                <p className={estilos.textoVamosFazer}>
                    Vamos fazer duas perguntas rápidas para deixar a experiência inicial mais adequada ao seu
                    momento.
                </p>
            ),
            nextLabel: 'Continuar'
        },
        {
            icon: LuCompass,
            eyebrow: 'Sua experiência',
            title: 'Como está sua relação com programação?',
            description:
                'Isso é apenas uma referência inicial para o seu aprendizado. Ela não classifica nem compara estudantes.',
            content: (
                <fieldset
                    className={estilos.grupoCampos}
                    aria-invalid={errors.experienceLevel ? 'true' : undefined}
                    aria-describedby={errors.experienceLevel ? 'experience-level-error' : undefined}
                >
                    <legend className={estilos.campoOpcao}>Escolha sua experiência atual</legend>
                    <Controller
                        name='experienceLevel'
                        control={control}
                        render={({ field }) => (
                            <>
                                {experienceOptions.map((option) => (
                                    <ChoiceCard<NivelExperienciaTipo>
                                        key={option.value}
                                        option={option}
                                        name={field.name}
                                        selected={field.value === option.value}
                                        onChange={field.onChange}
                                    />
                                ))}
                            </>
                        )}
                    />
                    {errors.experienceLevel && (
                        <p id='experience-level-error' role='alert' className={estilos.textoAlerta}>
                            {errors.experienceLevel.message}
                        </p>
                    )}
                </fieldset>
            ),
            nextLabel: 'Continuar'
        },
        {
            icon: LuLightbulb,
            eyebrow: 'Seu objetivo',
            title: 'O que você quer conquistar primeiro?',
            description: 'Você poderá ajustar seus caminhos de estudo conforme o LearnDev evoluir.',
            content: (
                <fieldset
                    className={estilos.grupoCampos}
                    aria-invalid={errors.learningGoal ? 'true' : undefined}
                    aria-describedby={errors.learningGoal ? 'learning-goal-error' : undefined}
                >
                    <legend className={estilos.campoOpcao}>Escolha seu objetivo principal</legend>
                    <Controller
                        name='learningGoal'
                        control={control}
                        render={({ field }) => (
                            <>
                                {goalOptions.map((option) => (
                                    <ChoiceCard<ObjetivoAprendizadoTipo>
                                        key={option.value}
                                        option={option}
                                        name={field.name}
                                        selected={field.value === option.value}
                                        onChange={field.onChange}
                                    />
                                ))}
                            </>
                        )}
                    />
                    {errors.learningGoal && (
                        <p id='learning-goal-error' role='alert' className={estilos.textoAlerta}>
                            {errors.learningGoal.message}
                        </p>
                    )}
                </fieldset>
            ),
            nextLabel: 'Concluir e ir ao painel'
        }
    ]

    const currentStep = steps[step]
    const Icon = currentStep.icon
    const canContinue =
        step === 0 || (step === 1 && Boolean(experienceLevel)) || (step === 2 && Boolean(learningGoal))

    function goBack(): void {
        setStep((current) => (current === 2 ? 1 : 0))
    }

    function goForward(): void {
        setStep((current) => (current === 0 ? 1 : 2))
    }

    return (
        <main className={estilos.conteinerSecao}>
            <section className={estilos.secao}>
                <div className={estilos.conteinerRotuloLearndev}>
                    <span className={estilos.rotuloLearndev}>LearnDev</span>
                    <div className={estilos.conteinerRotuloPasso}>
                        <span className={estilos.rotuloPasso}>Passo {step + 1} de 3</span>
                        <AlternadorTema />
                    </div>
                </div>

                {isLoading ? (
                    <p className={estilos.textoPreparandoOnboarding}>Preparando seu onboarding...</p>
                ) : loadError ? (
                    <div className={estilos.conteinerErroCarregamento}>{loadError}</div>
                ) : (
                    <>
                        <span className={estilos.rotuloIcone}>
                            <Icon className={estilos.iconeSecao} />
                        </span>
                        <p className={estilos.textoChamada}>{currentStep.eyebrow}</p>
                        <h1 className={estilos.titulo}>{currentStep.title}</h1>
                        <p className={estilos.textoDescricao}>{currentStep.description}</p>
                        <div className={estilos.conteinerConteudo}>{currentStep.content}</div>
                        {saveError && (
                            <p role='alert' className={estilos.textoAlertaSecao}>
                                {saveError}
                            </p>
                        )}
                        <div className={estilos.conteinerBotaoVoltar}>
                            {step > 0 ? (
                                <button
                                    type='button'
                                    onClick={goBack}
                                    disabled={isSubmitting}
                                    className={estilos.botaoVoltar}
                                >
                                    <LuArrowLeft className={estilos.iconeVoltar} />
                                    Voltar
                                </button>
                            ) : (
                                <span />
                            )}
                            <button
                                type='button'
                                onClick={
                                    step === 2
                                        ? () => {
                                              void handleSubmit(finishOnboarding)()
                                          }
                                        : goForward
                                }
                                disabled={!canContinue || isSubmitting}
                                className={estilos.botao}
                            >
                                {isSubmitting ? 'Salvando...' : currentStep.nextLabel}
                                <LuArrowRight className={estilos.iconeVoltar} />
                            </button>
                        </div>
                    </>
                )}
            </section>
        </main>
    )
}
