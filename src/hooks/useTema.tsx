import { useContext } from 'react'
import { TemaContexto } from '../contextos/TemaContexto'

// Custom Hook para ler e trocar o tema (claro, escuro ou sistema)
export function useTema() {

    // Esse hook depende do contexto de tema (TemaContexto.tsx) para ser executado
    const temaContexto = useContext(TemaContexto)

    if (temaContexto === undefined) {
        throw new Error('Falta o <TemaProvider> na aplicação!')
    }

    return temaContexto
}
