import estilos from './ModalConfirmacao.module.css'

interface ModalConfirmacaoProps {
    exibir: boolean
    titulo: string
    texto: string
    confirmar: () => void
    cancelar: () => void
}

export function ModalConfirmacao({
    exibir,
    titulo,
    texto,
    confirmar,
    cancelar
}: ModalConfirmacaoProps) {

    if (!exibir) return null

    return (
        <div className={estilos.fundo}>
            <div className={estilos.conteiner}>

                <p className={estilos.titulo}>{titulo}</p>

                <div className={estilos.conteinerMensagem}>
                    <p className={estilos.mensagem}>{texto}</p>
                </div>

                <div className={estilos.conteinerBotoes}>
                    <button
                        className={estilos.botaoCancelar}
                        onClick={cancelar}
                        type="button"
                    >
                        Cancelar
                    </button>

                    <button
                        className={estilos.botaoConfirmar}
                        onClick={confirmar}
                        type="button"
                    >
                        Confirmar
                    </button>
                </div>

            </div>
        </div>
    )
}
