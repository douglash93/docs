# 03 — Configuração de um projeto Ionic inicial

## Objetivo

Preparar um projeto Ionic com Angular no Ubuntu/WSL e estabelecer uma rotina de execução e desenvolvimento apoiada pelo Docker.

## 1. Confirmar o diretório de trabalho

O projeto utilizado durante a jornada foi:

```bash
~/projects/ionic/slideshow-app
```

Acesse o diretório:

```bash
mkdir -p ~/projects/ionic
cd ~/projects/ionic
```

Se o projeto já existir:

```bash
cd ~/projects/ionic/slideshow-app
```

Antes de criar um novo projeto, confirme se não existe uma aplicação anterior para evitar sobrescrever arquivos.

## 2. Verificar Node.js e npm

No Ubuntu:

```bash
node --version
npm --version
```

O histórico registrou uma execução com **Node.js v24.24.0** durante uma tentativa de inicialização que apresentou erro relacionado à execução de processo (`spawn`/`ps`). Esse registro identifica o ambiente observado naquele momento, mas não prova que a versão do Node tenha sido a causa raiz.

Registre as versões efetivamente instaladas:

```bash
node -v
npm -v
```

Se o projeto exigir outra versão, consulte o `package.json`, o arquivo de lock e os requisitos das dependências antes de trocar a versão do Node.

## 3. Instalar e verificar Ionic CLI

Se a CLI ainda não estiver disponível:

```bash
npm install -g @ionic/cli
```

Valide:

```bash
ionic --version
```

## 4. Criar ou abrir o projeto

Para criar uma aplicação Ionic com Angular, a CLI pode ser utilizada assim:

```bash
ionic start slideshow-app blank --type=angular
```

Se a aplicação já existe, não execute novamente o comando de criação. Entre no diretório e confira a estrutura:

```bash
cd ~/projects/ionic/slideshow-app
ls -la
```

Arquivos e diretórios esperados em um projeto Ionic/Angular podem incluir `package.json`, `src/`, `angular.json` e arquivos de configuração do TypeScript. A estrutura exata depende da versão e do template escolhido.

## 5. Instalar dependências e iniciar a aplicação

Dentro da pasta do projeto:

```bash
npm install
```

Para executar o servidor de desenvolvimento:

```bash
ionic serve
```

Se for necessário disponibilizar o servidor além do loopback do container ou da VM, configure o host conforme a topologia de rede utilizada, por exemplo:

```bash
ionic serve --host=0.0.0.0
```

A porta padrão deve ser confirmada na saída do comando. Não presuma que toda configuração de Docker publica automaticamente a porta do servidor.

## 6. Dockerfile e execução em container

O Dockerfile deve ficar na raiz do projeto. Atenção ao nome: a convenção é `Dockerfile`, com D maiúsculo e sem extensão.

Verifique:

```bash
ls -la
```

Um arquivo chamado `dockerfile` em minúsculas pode funcionar em contextos Linux se for explicitamente indicado, mas não corresponde ao nome convencional usado por ferramentas e documentação. Padronize para `Dockerfile`.

Exemplo de Dockerfile de desenvolvimento (ajuste a versão base conforme os requisitos reais do projeto):

```dockerfile
FROM node:24

WORKDIR /workspace

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 8100

CMD ["npm", "run", "start", "--", "--host=0.0.0.0"]
```

Este exemplo pressupõe que o `package.json` tenha um script `start` e que o servidor escute na porta 8100. Se o projeto usa outro script ou porta, adapte o comando e o `EXPOSE`.

Exemplo de build:

```bash
docker build -t slideshow-app .
```

Exemplo de execução com bind mount para desenvolvimento:

```bash
docker run --rm -it \
  -p 8100:8100 \
  -v "$PWD:/workspace" \
  -v /workspace/node_modules \
  slideshow-app
```

O bind mount compartilha o código do Ubuntu com o container. O volume anônimo em `/workspace/node_modules` evita que a pasta `node_modules` do host substitua a instalada no container.

> O Dockerfile e o comando acima são uma referência reproduzível, não uma transcrição garantida do arquivo final usado na sessão. Compare com o `package.json` e com os arquivos atuais antes de executar.

## 7. Investigar erro de processo `spawn`/`ps`

Durante uma tentativa de execução, o histórico mostrou um erro de processo com argumentos semelhantes a:

```text
path: 'ps',
spawnargs: [ '-o', 'pid', '--no-headers', '--ppid', 35 ]
Node.js v24.24.0
```

Esse trecho indica que uma ferramenta tentou executar o comando Linux `ps`. Ele não é suficiente, isoladamente, para determinar a causa.

Diagnóstico inicial no Ubuntu/container:

```bash
command -v ps
ps --version
ps -o pid --no-headers
```

Se o comando não existir no container, verifique a distribuição da imagem e instale o pacote que fornece `ps` (normalmente `procps`) no Dockerfile. Se `ps` existir, investigue o erro completo e o processo que o invocou antes de alterar versões.

## 8. Checklist de conclusão

- [ ] Diretório `~/projects/ionic/slideshow-app` confirmado.
- [ ] `node -v` e `npm -v` executam.
- [ ] Ionic CLI disponível.
- [ ] Dependências instaladas.
- [ ] `ionic serve` inicia a aplicação.
- [ ] Projeto possui Dockerfile com nome convencional, se a execução em container fizer parte da etapa.
- [ ] Porta e script de inicialização conferidos no `package.json`.
- [ ] Problemas de execução registrados com mensagem completa.

## Próxima etapa

Com o projeto Ionic funcional, prossiga para [04 — Android Studio e ambiente Android](04-android-studio.md).
