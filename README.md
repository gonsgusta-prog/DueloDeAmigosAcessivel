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
