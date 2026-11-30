# Como rodar o LearnDev Web (passo a passo)

O arquivo `.env.local` com a configuração do Firebase já está incluído
(é o mesmo projeto Firebase do app mobile). Não é preciso preencher nada.

## 1. Instalar o Node.js (uma vez por computador)

Baixe e instale a versão **LTS** em https://nodejs.org.
Depois feche e abra o VS Code.

## 2. Rodar

1. Extraia o ZIP.
2. No VS Code: **Arquivo → Abrir Pasta** → escolha a pasta `LearnDev-Web`.
3. Abra o terminal (**Terminal → Novo Terminal**) e rode:

```
npm install
npm run dev
```

4. Abra o endereço que aparecer no terminal (normalmente http://localhost:5173).

Para conferir os tipos do TypeScript: `npm run typecheck`.

## 3. Mandar para o GitHub (repositório depa1va/LearnDev)

Esta versão apagou e moveu arquivos (por exemplo as pastas `dados/` e `utilitarios/`).
Para o GitHub ficar igual a esta versão:

1. Abra a pasta do repositório clonado no seu computador.
2. Apague tudo **menos** a pasta `.git` (e a `node_modules`, se existir).
3. Copie para lá todo o conteúdo desta pasta `LearnDev-Web`.
4. No terminal, dentro da pasta do repositório:

```
npm install
npm run build
git add -A
git commit -m "Ajusta o projeto ao padrão das aulas de PW3"
git push
```

O `.env.local` não vai para o GitHub (está no `.gitignore`).

## Se der erro

| Problema | Solução |
| --- | --- |
| "a execução de scripts foi desabilitada neste sistema" | use `npm.cmd install` e `npm.cmd run dev` |
| Erro `auth/invalid-api-key` no navegador | confira se o arquivo `.env.local` está na raiz da pasta |
| Foto de perfil não funciona no `npm run dev` | ela usa as rotas `/api` da Vercel e só funciona no site publicado (o e-mail de confirmação é enviado pelo próprio Firebase quando a API não responde) |
