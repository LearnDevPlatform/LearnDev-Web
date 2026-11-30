import { Destaque } from '../../componentes/secoes/Destaque'
import { ComoFunciona } from '../../componentes/secoes/ComoFunciona'
import { TrilhasAprendizado } from '../../componentes/secoes/TrilhasAprendizado'
import { SecaoComunidade } from '../../componentes/secoes/SecaoComunidade'
import { Estatisticas } from '../../componentes/secoes/Estatisticas'
import { PerguntasFrequentes } from '../../componentes/secoes/PerguntasFrequentes'
import { ChamadaFinal } from '../../componentes/secoes/ChamadaFinal'

// Página inicial (pública): cada seção é um componente da pasta componentes/secoes
export function Inicial() {
    return (
        <>
            <Destaque />
            <ComoFunciona />
            <TrilhasAprendizado />
            <SecaoComunidade />
            <Estatisticas />
            <PerguntasFrequentes />
            <ChamadaFinal />
        </>
    )
}
