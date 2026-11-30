import { LuImageUp, LuTrash2, LuUpload } from 'react-icons/lu'
import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { useAvatar } from '../../hooks/useAvatar'
import { Avatar } from '../interface/Avatar'
import estilos from './EnvioAvatar.module.css'

interface AvatarUploaderProps {
    initials: string
    photoURL?: string
    disabled?: boolean
    onUpload: (photoURL: string) => Promise<void>
    onRemove: () => Promise<void>
    onBusyChange?: (isBusy: boolean) => void
}

type AvatarOperation = 'idle' | 'uploading' | 'removing'

export function EnvioAvatar({
    initials,
    photoURL = '',
    disabled = false,
    onUpload,
    onRemove,
    onBusyChange
}: AvatarUploaderProps) {
    const { uploadAvatar, validateAvatarFile } = useAvatar()
    const inputRef = useRef<HTMLInputElement | null>(null)
    const previewUrlRef = useRef<string | null>(null)
    const [selectedFile, setSelectedFile] = useState<File | null>(null)
    const [previewUrl, setPreviewUrl] = useState<string | null>(null)
    const [operation, setOperation] = useState<AvatarOperation>('idle')
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    function releasePreview(): void {
        if (previewUrlRef.current) {
            URL.revokeObjectURL(previewUrlRef.current)
            previewUrlRef.current = null
        }
    }

    useEffect(() => releasePreview, [])

    useEffect(() => {
        onBusyChange?.(operation !== 'idle')
    }, [onBusyChange, operation])

    function clearSelection(): void {
        releasePreview()
        setPreviewUrl(null)
        setSelectedFile(null)
        if (inputRef.current) inputRef.current.value = ''
    }

    function handleFileChange(event: ChangeEvent<HTMLInputElement>): void {
        const file = event.target.files?.[0] ?? null
        const validation = validateAvatarFile(file)
        setError('')
        setSuccess('')

        if (validation.valid === false) {
            clearSelection()
            setError(validation.error)
            return
        }

        releasePreview()
        const nextPreview = URL.createObjectURL(validation.file)
        previewUrlRef.current = nextPreview
        setPreviewUrl(nextPreview)
        setSelectedFile(validation.file)
    }

    async function handleUpload(): Promise<void> {
        if (!selectedFile || operation !== 'idle' || disabled) return
        setOperation('uploading')
        setError('')
        setSuccess('')

        try {
            // Integração de avatar: uploadAvatar documenta o POST autenticado para assinatura e o upload direto ao Cloudinary.
            const { secureUrl } = await uploadAvatar(selectedFile)
            await onUpload(secureUrl)
            clearSelection()
            setSuccess('Foto de perfil atualizada.')
        } catch (uploadError: unknown) {
            setError(
                uploadError instanceof Error
                    ? uploadError.message
                    : 'Não foi possível atualizar sua foto agora.'
            )
        } finally {
            setOperation('idle')
        }
    }

    async function handleRemove(): Promise<void> {
        if (!photoURL || operation !== 'idle' || disabled) return
        setOperation('removing')
        setError('')
        setSuccess('')

        try {
            await onRemove()
            clearSelection()
            setSuccess('Foto de perfil removida.')
        } catch (removeError: unknown) {
            setError(
                removeError instanceof Error
                    ? removeError.message
                    : 'Não foi possível remover sua foto agora.'
            )
        } finally {
            setOperation('idle')
        }
    }

    const isBusy = operation !== 'idle'
    const displayedPhotoURL = previewUrl ?? photoURL

    return (
        <section aria-labelledby='avatar-heading' className={estilos.conteiner}>
            <div className={estilos.conteinerAvatar}>
                <Avatar initials={initials} photoURL={displayedPhotoURL} size='lg' />
                <div className={estilos.conteinerFotoPerfil}>
                    <h2 id='avatar-heading' className={estilos.tituloFotoPerfil}>
                        Foto do perfil
                    </h2>
                    <p className={estilos.textoUseJpg}>
                        Use JPG, PNG ou WEBP com até 5 MB. A imagem é ajustada para um avatar quadrado.
                    </p>
                    <input
                        ref={inputRef}
                        type='file'
                        accept='image/jpeg,image/png,image/webp'
                        onChange={handleFileChange}
                        disabled={disabled || isBusy}
                        className={estilos.campoArquivo}
                        aria-describedby='avatar-file-help'
                    />
                    <p id='avatar-file-help' className={estilos.campoArquivo}>
                        Formatos aceitos: JPG, PNG ou WEBP. Tamanho máximo: 5 MB.
                    </p>
                    <div className={estilos.conteinerBotaoAlterarFoto}>
                        <button
                            type='button'
                            onClick={() => inputRef.current?.click()}
                            disabled={disabled || isBusy}
                            className={estilos.botaoAlterarFoto}
                        >
                            <LuImageUp aria-hidden='true' className={estilos.icone} /> Alterar foto
                        </button>
                        {photoURL && (
                            <button
                                type='button'
                                onClick={() => void handleRemove()}
                                disabled={disabled || isBusy}
                                className={estilos.botao}
                            >
                                <LuTrash2 aria-hidden='true' className={estilos.icone} />{' '}
                                {operation === 'removing' ? 'Removendo...' : 'Remover foto'}
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {selectedFile && (
                <div className={estilos.conteinerTextoImagemSelecionada}>
                    <p className={estilos.textoImagemSelecionada}>
                        Imagem selecionada: <span className={estilos.rotuloNome}>{selectedFile.name}</span>
                    </p>
                    <button
                        type='button'
                        onClick={() => void handleUpload()}
                        disabled={disabled || isBusy}
                        className={estilos.botaoIcone}
                    >
                        <LuUpload aria-hidden='true' className={estilos.icone} />{' '}
                        {operation === 'uploading' ? 'Enviando...' : 'Enviar foto'}
                    </button>
                </div>
            )}

            {error && (
                <p role='alert' className={estilos.textoAlerta}>
                    {error}
                </p>
            )}
            {success && (
                <p role='status' className={estilos.textoStatus}>
                    {success}
                </p>
            )}
        </section>
    )
}
