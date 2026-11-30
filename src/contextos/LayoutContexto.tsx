import { createContext, useState, type ReactNode } from 'react'

interface LayoutProviderProps {
    children: ReactNode
}

type LayoutTipoContexto = {
    menuAbertoContexto: boolean
    setMenuAbertoContexto: (menu: boolean) => void
}

// Controla o menu da área logada (aberto ou fechado no celular)
export const LayoutContexto = createContext<LayoutTipoContexto>({
    menuAbertoContexto: false,
    setMenuAbertoContexto: () => {}
})

export const LayoutProvider = ({ children }: LayoutProviderProps) => {
    const [menuAbertoContexto, setMenuAbertoContexto] = useState(false)

    return (
        <LayoutContexto.Provider value={{ menuAbertoContexto, setMenuAbertoContexto }}>
            {children}
        </LayoutContexto.Provider>
    )
}
