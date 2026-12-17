# Duelo de Amigos

Um jogo acessível de quizzes entre amigos, feito para criar desafios personalizados, compartilhar salas e acompanhar o placar de acertos.

O projeto combina uma interface web simples e responsiva com autenticação Google, persistência no Firestore e geração opcional de perguntas por IA usando a Gemini API.

## Visão geral

No Duelo de Amigos, cada pessoa pode criar ou entrar em uma sala, publicar quizzes e desafiar os amigos. Os participantes respondem às perguntas, acompanham o placar e podem compartilhar quizzes individuais por link.

A aplicação foi pensada para funcionar bem em celulares, com foco em legibilidade, navegação por teclado, mensagens de status acessíveis e controles de tamanho de texto.

## Funcionalidades

- Login com uma conta Google.
- Criação de salas e entrada por link de convite.
- Apelido personalizado para cada participante.
- Criação de quizzes com:
  - múltipla escolha;
  - múltipla seleção;
  - resposta digitada;
  - respostas numéricas com comparação normalizada.
- Salvamento de rascunhos no dispositivo.
- Edição, publicação, exclusão e compartilhamento de quizzes.
- Visualização dos dois quizzes com mais respostas na sala.
- Grade com os quizzes adicionais.
- Placar de acertos por participante.
- Remoção de jogadores e quizzes pelo responsável pela sala.
- Sinais sonoros para ações, avisos, acertos e erros.
- Geração de quizzes com IA, com revisão antes da publicação.
- Geração de quizzes às cegas, com publicação direta e edição liberada após a primeira resposta do criador.
- Até 20 perguntas por geração de quiz com IA.
- Interface responsiva e com recursos de acessibilidade.

## Tecnologias

- HTML5, CSS3 e JavaScript puro.
- [Firebase Authentication](https://firebase.google.com/docs/auth) para login com Google.
- Firestore via API REST para salas, participantes, quizzes e respostas.
- [Google Gemini API](https://ai.google.dev/gemini-api/docs) para geração de perguntas.
- [Netlify Functions](https://docs.netlify.com/functions/overview/) para manter a chave da Gemini API no servidor.
- Netlify para hospedagem e deploy contínuo.

## Estrutura do projeto

```text
.
├── index.html
├── style.css
├── game.js
├── netlify.toml
└── netlify
    └── functions
        └── generate-quiz.js
```

### Arquivos principais

- `index.html`: estrutura inicial da aplicação e carregamento dos scripts.
- `style.css`: tema visual, layout responsivo e estilos de acessibilidade.
- `game.js`: regras do jogo, navegação, autenticação, salas, quizzes, placar e integração com a IA.
- `netlify/functions/generate-quiz.js`: função serverless que valida o pedido e chama a Gemini API.
- `netlify.toml`: configuração de publicação e localização das funções Netlify.

## Configuração da Gemini API

A geração de quizzes usa o modelo `gemini-3.5-flash-lite` e aceita de 1 a 20 perguntas por solicitação.

A chave da API deve ser configurada como variável de ambiente no Netlify:

```text
GEMINI_API_KEY=sua_chave_da_gemini_api
```

Nunca coloque essa chave no `game.js`, no `index.html`, no README ou em qualquer arquivo versionado. A função `generate-quiz` lê a chave exclusivamente de `process.env.GEMINI_API_KEY`.

O endpoint utilizado pelo frontend é:

```text
/.netlify/functions/generate-quiz
```

A função recebe um `POST` com este formato:

```json
{
  "topic": "História do Brasil",
  "count": 5,
  "allowedTypes": ["choice", "selection", "text"]
}
```

## Configuração do Firebase

O projeto utiliza um projeto Firebase para autenticação e armazenamento dos dados do jogo.

Para configurar uma nova instalação:

1. Crie ou selecione um projeto no [Firebase Console](https://console.firebase.google.com/).
2. Ative o provedor de autenticação Google.
3. Configure o Firestore Database.
4. Ajuste as regras do Firestore para permitir apenas as operações necessárias ao jogo. Não reutilize as regras nem as credenciais de produção de outra pessoa sem revisá-las.
5. Atualize a configuração do Firebase no `game.js` se estiver usando outro projeto.
6. Cadastre os domínios locais e de produção autorizados no Firebase Authentication.

A configuração do Firebase presente no frontend identifica o projeto no navegador; ela não substitui as regras de segurança. Para publicar sua própria instalação, crie um projeto Firebase separado e substitua a configuração no `game.js`. Assim, seus usuários, dados, limites e custos ficam separados do projeto usado pelo autor.

As credenciais de um projeto Firebase para web podem ser visíveis no navegador, mas isso não torna o banco público automaticamente. O risco principal está nas regras do Firestore, no abuso de operações e na ausência de limites ou monitoramento. Nunca coloque neste repositório chaves privadas, tokens de servidor, credenciais de administrador ou a chave da Gemini API.

## Desenvolvimento local

Este é um projeto estático com uma função serverless. Para testar apenas a interface, pode ser usado qualquer servidor HTTP local, por exemplo:

```bash
python3 -m http.server 8080
```

Depois, abra:

```text
http://localhost:8080
```

Para testar também a função Netlify localmente, instale a CLI do Netlify e execute:

```bash
netlify dev
```

Configure a variável da Gemini API no ambiente local antes de iniciar:

```bash
export GEMINI_API_KEY="sua_chave_da_gemini_api"
```

Não faça commit de arquivos `.env` ou de qualquer arquivo que contenha a chave.

## Deploy no Netlify

O projeto já está configurado para deploy contínuo:

```toml
[build]
  publish = "."
  functions = "netlify/functions"
```

Para publicar pelo GitHub:

1. Conecte o repositório ao Netlify.
2. Use a branch `main` como branch de produção.
3. Configure `GEMINI_API_KEY` nas variáveis de ambiente do site.
4. Faça push das alterações para `main`.
5. Aguarde a conclusão do deploy.

A função precisa permanecer exatamente neste caminho:

```text
netlify/functions/generate-quiz.js
```

Se ela for movida para a raiz do repositório ou receber outro nome, o endpoint poderá retornar `404`.

## Guia completo: clonar e configurar uma instalação própria

As instruções abaixo criam uma instalação independente do projeto. A pessoa que fizer o procedimento terá seu próprio repositório, projeto Firebase, chave Gemini e site Netlify.

### 1. Pré-requisitos

Antes de começar, instale ou tenha acesso a:

- uma conta no GitHub;
- uma conta no [Firebase](https://console.firebase.google.com/);
- uma chave da [Gemini API](https://aistudio.google.com/app/apikey);
- uma conta no [Netlify](https://app.netlify.com/);
- Git instalado no computador, caso o trabalho seja feito pelo terminal.

### 2. Criar uma cópia do repositório

Há duas formas recomendadas.

#### Opção A: usar um fork no GitHub

1. Abra o repositório original no GitHub.
2. Toque ou clique em **Fork**.
3. Escolha sua conta ou organização.
4. Use o fork criado como seu repositório de produção.

#### Opção B: clonar e publicar em um repositório próprio

```bash
git clone https://github.com/gonsgusta-prog/DueloDeAmigosAcessivel.git
cd DueloDeAmigosAcessivel
```

Depois, crie um repositório vazio na sua conta do GitHub e troque a origem:

```bash
git remote remove origin
git remote add origin https://github.com/SEU_USUARIO/SEU_REPOSITORIO.git
git branch -M main
git push -u origin main
```

Substitua `SEU_USUARIO` e `SEU_REPOSITORIO` pelos valores da nova instalação.

### 3. Criar e configurar o Firebase

1. Abra o [Firebase Console](https://console.firebase.google.com/).
2. Crie um projeto novo. Não use o projeto de produção de outra pessoa.
3. Adicione um aplicativo Web ao projeto.
4. Copie a configuração exibida pelo Firebase.
5. Ative **Authentication → Sign-in method → Google**.
6. Crie o **Firestore Database**.
7. Configure regras do Firestore adequadas ao seu projeto antes de liberar o site.
8. Em **Authentication → Settings → Authorized domains**, adicione:
   - `localhost`, para testes locais;
   - o domínio `*.netlify.app` ou o domínio personalizado da instalação publicada.

No `game.js`, substitua a configuração do Firebase pela configuração do seu próprio aplicativo:

```js
firebase.initializeApp({
  apiKey: "SUA_CONFIGURACAO_FIREBASE",
  authDomain: "SEU_PROJETO.firebaseapp.com",
  projectId: "SEU_PROJECT_ID"
});
```

Use os valores fornecidos pelo Firebase. A configuração Web pode aparecer no navegador, mas as regras do Firestore devem impedir acessos indevidos.

### 4. Criar a chave da Gemini API

1. Abra o [Google AI Studio](https://aistudio.google.com/app/apikey).
2. Crie uma chave para um projeto sob seu controle.
3. Não cole a chave no `game.js`, no `README.md` ou em qualquer arquivo do repositório.
4. Guarde a chave para cadastrá-la como variável de ambiente no Netlify.

A função usa o modelo `gemini-3.5-flash-lite` e recebe a chave por `GEMINI_API_KEY`.

### 5. Conectar o repositório ao Netlify

1. Entre em [app.netlify.com](https://app.netlify.com/).
2. Escolha **Add new project** ou **Add new site**.
3. Selecione **Import an existing project**.
4. Escolha **GitHub** e autorize o acesso ao repositório próprio.
5. Selecione o repositório do fork ou da cópia publicada.
6. Escolha a branch `main` como branch de produção.
7. Configure os campos de build assim:

```text
Base directory: deixe vazio
Build command: deixe vazio
Publish directory: .
Functions directory: netlify/functions
```

O arquivo `netlify.toml` já contém a configuração de publicação e normalmente permite que o Netlify preencha a pasta de funções automaticamente.

### 6. Cadastrar a chave no Netlify

No painel do site Netlify:

1. Abra **Project configuration → Environment variables**.
2. Adicione uma variável chamada exatamente:

```text
GEMINI_API_KEY
```

3. Cole o valor da chave da Gemini API no campo de valor.
4. Aplique a variável ao contexto de produção e, se desejar, ao contexto de deploy previews.
5. Salve a configuração.

Não coloque a chave na URL, no código do frontend ou em um commit do Git.

### 7. Fazer o primeiro deploy

Se o site estiver conectado ao GitHub, faça um push para `main`:

```bash
git add .
git commit -m "chore: configura instalação própria"
git push origin main
```

O Netlify iniciará o deploy automaticamente. Aguarde o status **Published** ou ** production deploy** no painel do site.

### 8. Testar a função de geração

Depois do deploy, copie o domínio gerado pelo Netlify e teste a função:

```bash
curl -i -X POST "https://SEU_SITE.netlify.app/.netlify/functions/generate-quiz" \
  -H "Content-Type: application/json" \
  -d '{"topic":"História do Brasil","count":1,"allowedTypes":["choice"]}'
```

Uma resposta `200` deve retornar um JSON contendo `title` e `questions`. Respostas `404` normalmente indicam que a função não está em `netlify/functions/generate-quiz.js` ou que o deploy ainda não terminou. Respostas `500` podem indicar que `GEMINI_API_KEY` não foi cadastrada corretamente.

### 9. Checklist final

- [ ] O repositório próprio está na branch `main`.
- [ ] O projeto Firebase próprio está configurado no `game.js`.
- [ ] O login Google está habilitado.
- [ ] O Firestore está criado e protegido por regras revisadas.
- [ ] O domínio Netlify está nos domínios autorizados do Firebase.
- [ ] `GEMINI_API_KEY` está configurada no Netlify.
- [ ] `netlify/functions/generate-quiz.js` existe no repositório.
- [ ] O endpoint retorna `200` em um teste simples.
- [ ] Nenhuma chave privada foi commitada.

## Segurança e boas práticas

- Nunca publique chaves da Gemini API no GitHub.
- Use variáveis de ambiente no Netlify para credenciais e segredos.
- Mantenha as regras do Firestore revisadas antes de colocar o jogo em produção.
- Use um projeto Firebase próprio para cada instalação e não dependa do projeto de produção do autor.
- Ative App Check quando apropriado, monitore o uso e configure alertas de orçamento e consumo no Google Cloud/Firebase.
- Teste as regras do Firestore no Rules Playground ou no Firebase Emulator Suite antes de publicar.
- Valide os dados recebidos tanto no frontend quanto na função serverless.
- Ao expor uma chave acidentalmente, revogue-a e gere outra imediatamente.

## Status do projeto

O projeto está em desenvolvimento contínuo. A branch `main` contém a versão destinada ao deploy de produção.

## Licença

Este projeto é distribuído sob a licença [MIT](LICENSE). Você pode usar, copiar, modificar, publicar e distribuir o código, inclusive em projetos comerciais, desde que preserve o aviso de copyright e o texto da licença.

As configurações, dados, contas, chaves e recursos de serviços externos — como Firebase, Google Cloud, Gemini API e Netlify — não fazem parte da licença do código e devem ser substituídos pelos recursos do próprio usuário.
