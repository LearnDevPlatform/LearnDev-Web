import type { Timestamp } from 'firebase/firestore'
import type { DocumentoFirestoreTipo, DocumentoComDatasTipo } from './Comum'
import type { PerfilPublicoTipo } from './Usuario'

export type RelacaoSeguirTipo = DocumentoFirestoreTipo &
    DocumentoComDatasTipo & {
        followerUid: string
        targetUid: string
        createdAt?: Timestamp
    }

export type TotaisSeguidoresTipo = {
    followers: number
    following: number
}

export type ItemListaSeguidoresTipo = {
    relation: RelacaoSeguirTipo
    profile: PerfilPublicoTipo
}
