import type { Timestamp } from 'firebase/firestore'
export type DocumentoFirestoreTipo = {
    id: string
}

export type DocumentoComDatasTipo = {
    createdAt?: Timestamp
    updatedAt?: Timestamp
}

// Tema escolhido pelo usuário e tema mostrado na tela
export type ModoTemaTipo = 'claro' | 'escuro' | 'sistema'
export type TemaAplicadoTipo = 'claro' | 'escuro'
