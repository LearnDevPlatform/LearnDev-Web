// Página que o usuário tentou abrir antes de ser levado para o login
export type RotaDestinoTipo = {
    pathname: string
}

export type EstadoNavegacaoTipo = {
    from: RotaDestinoTipo
    moderationDenied?: true
}
