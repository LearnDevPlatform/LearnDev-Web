import { LuShieldCheck } from 'react-icons/lu'
import { MolduraPagina, IntroducaoPagina } from '../../componentes/interface/MolduraPagina'
import estilos from './Privacidade.module.css'

const LEGAL_LAST_UPDATED = '4 de setembro de 2026'

const sections = [
    {
        title: '1. Finalidade desta política',
        content:
            'Esta política explica, de forma informativa, como o LearnDev trata os dados necessários para criar sua conta, oferecer recursos educacionais e viabilizar a comunidade. Ela deve ser revisada juridicamente antes de um lançamento público mais amplo.'
    },
    {
        title: '2. Dados da conta e perfil',
        content:
            'Armazenamos nome de exibição, username, bio e, quando o recurso estiver disponível, avatar. O e-mail e a senha são tratados pelo Firebase Authentication; a senha não é armazenada no Firestore. O e-mail não é exibido no perfil público.'
    },
    {
        title: '3. Dados educacionais',
        content:
            'Para oferecer acompanhamento individual, armazenamos o progresso de aulas, tentativas de questionários, tentativas práticas enviadas, resultados, histórico de prática e dados de conceitos que podem precisar de revisão. As respostas submetidas em práticas e seu histórico educacional são dados privados do usuário.'
    },
    {
        title: '4. Dados da comunidade',
        content:
            'Quando você participa da comunidade, armazenamos posts, respostas, reações e denúncias relacionadas ao uso desses recursos. O perfil público exibe somente as informações públicas necessárias para identificar o autor, como nome, username, bio e avatar quando disponível.'
    },
    {
        title: '5. Como usamos os dados',
        content:
            'Usamos os dados para autenticar sua conta, manter sua sessão, apresentar o conteúdo educacional, registrar seu próprio aprendizado, permitir sua participação na comunidade, atender denúncias e proteger o funcionamento da plataforma.'
    },
    {
        title: '6. Acesso e privacidade',
        content:
            'As regras de acesso do projeto separam dados públicos e privados. Progresso, tentativas de quiz, tentativas práticas, respostas de exercícios e dados de revisão não são exibidos em perfis públicos nem compartilhados automaticamente com outros estudantes.'
    },
    {
        title: '7. Compartilhamento e fornecedores',
        content:
            'O LearnDev utiliza serviços do Firebase para autenticação, banco de dados e infraestrutura relacionada. Não há venda de dados pessoais no escopo atual do projeto. Dados públicos da comunidade podem ser vistos por pessoas com acesso permitido àquela área.'
    },
    {
        title: '8. Retenção e segurança',
        content:
            'Mantemos os dados enquanto forem necessários para os recursos disponibilizados e para as obrigações aplicáveis. São usadas medidas técnicas proporcionais ao projeto, como autenticação e regras de acesso. Nenhuma medida de segurança elimina todos os riscos.'
    },
    {
        title: '9. Seus direitos e contato',
        content:
            'Você pode solicitar informações sobre seus dados e correção de informações pessoais pelos canais oficiais que forem divulgados pelo projeto. Direitos e procedimentos específicos devem ser avaliados conforme a legislação aplicável e a evolução da plataforma.'
    },
    {
        title: '10. Alterações nesta política',
        content:
            'Esta política pode ser atualizada para acompanhar mudanças técnicas, de funcionalidades ou obrigações aplicáveis. A versão vigente e a data de atualização permanecerão disponíveis nesta página.'
    }
]

export function Privacidade() {
    return (
        <MolduraPagina className={estilos.moldura}>
            <div className={estilos.conteiner}>
                <IntroducaoPagina
                    eyebrow='Institucional'
                    title='Política de Privacidade'
                    description='Entenda quais dados são usados no LearnDev e para qual finalidade.'
                />
                <article className={estilos.artigo}>
                    <div className={estilos.conteinerIcone}>
                        <LuShieldCheck aria-hidden='true' className={estilos.icone} />
                        <div>
                            <p className={estilos.textoVersao}>Versão 2026-09</p>
                            <p className={estilos.textoUltimaAtualizacao}>
                                Última atualização: {LEGAL_LAST_UPDATED}
                            </p>
                        </div>
                    </div>
                    <div className={estilos.conteinerTitulo}>
                        {sections.map((section) => (
                            <section key={section.title}>
                                <h2 className={estilos.titulo}>{section.title}</h2>
                                <p className={estilos.textoConteudo}>{section.content}</p>
                            </section>
                        ))}
                    </div>
                </article>
            </div>
        </MolduraPagina>
    )
}
