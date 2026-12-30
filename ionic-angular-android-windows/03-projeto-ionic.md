# 03 — Configuração de um projeto Ionic inicial

## Objetivo

Preparar um projeto Ionic com Angular no Ubuntu/WSL e estabelecer uma rotina de execução e desenvolvimento apoiada pelo Docker Compose.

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

Se o projeto exigir outra versão, consulte o `package.json`, o arquivo de lock e os requisitos das dependências antes de trocar a versão.

> Nesta configuração, o ambiente de desenvolvimento da aplicação é executado no container. Portanto, a versão do Node instalada no Ubuntu não precisa ser usada para iniciar o Ionic dentro do container.

## 3. Instalar e verificar Ionic CLI

Se a CLI ainda não estiver disponível no Ubuntu e você também quiser executar comandos Ionic diretamente no host:

```bash
npm install -g @ionic/cli
```

Valide:

```bash
ionic --version
```

A imagem Docker também instala a Ionic CLI globalmente. Assim, não é necessário instalar a CLI no Ubuntu para iniciar a aplicação pelo Compose.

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

Arquivos e diretórios esperados em um projeto Ionic/Angular podem incluir `package.json`, `package-lock.json`, `src/`, `angular.json` e arquivos de configuração do TypeScript. A estrutura exata depende da versão e do template escolhido.

O `package-lock.json` é importante para a configuração atual do container, pois o `compose.yaml` utiliza `npm ci` na inicialização quando as dependências Ionic ainda não estão presentes no volume `node_modules`.

## 5. Instalar dependências e iniciar a aplicação

A configuração atual instala as dependências pelo próprio container, quando necessário. O comando de inicialização está definido no `compose.yaml`; por isso, o fluxo normal não exige executar `npm install` ou `ionic serve` diretamente no Ubuntu.

Na raiz do projeto, onde estão o `Dockerfile` e o `compose.yaml`, inicie o ambiente:

```bash
docker compose up
```

O serviço publica a porta `8100` do container na porta `8100` do host. Com o servidor iniciado, acesse:

```text
http://localhost:8100
```

Para iniciar em segundo plano:

```bash
docker compose up -d
```

Para acompanhar os logs:

```bash
docker compose logs -f ionic
```

Para interromper e remover os containers e a rede criados pelo Compose:

```bash
docker compose down
```

O volume nomeado `node_modules` não é removido pelo comando `docker compose down` padrão. Isso permite preservar as dependências entre reinicializações do container.

## 6. Dockerfile

O arquivo `Dockerfile` fica na raiz do projeto. Atenção ao nome: a convenção utilizada é `Dockerfile`, com D maiúsculo e sem extensão.

Conteúdo atual:

```dockerfile
FROM node:24-bookworm-slim

WORKDIR /workspace

# Instala o Ionic CLI como root
RUN npm install -g @ionic/cli

# Expõe a porta do Ionic
EXPOSE 8100

# Executa os próximos processos como usuário node
USER node

CMD ["ionic", "serve", "--host", "0.0.0.0", "--port", "8100"]
```

### Entendendo as instruções

- `FROM node:24-bookworm-slim`: utiliza a imagem oficial do Node.js 24 baseada no Debian Bookworm em sua variante slim.
- `WORKDIR /workspace`: define o diretório de trabalho dentro do container.
- `RUN npm install -g @ionic/cli`: instala a Ionic CLI globalmente durante a construção da imagem. Essa instrução é executada como root.
- `EXPOSE 8100`: documenta a porta utilizada pelo servidor Ionic no container.
- `USER node`: define o usuário `node` para os processos seguintes da imagem.
- `CMD [...]`: define o comando padrão para iniciar o servidor Ionic, escutando em todas as interfaces na porta 8100.

O `compose.yaml` define um comando próprio para o serviço e, portanto, substitui o `CMD` padrão durante a execução com Docker Compose. O `CMD` continua sendo o comportamento padrão da imagem quando ela é executada sem uma substituição de comando.

## 7. Docker Compose (`compose.yaml`)

O arquivo `compose.yaml` também fica na raiz do projeto, ao lado do `Dockerfile`. Ele descreve como construir e executar o ambiente de desenvolvimento.

Conteúdo atual:

```yaml
services:
  ionic:
    build:
      context: .
      dockerfile: Dockerfile

    container_name: ionic-dev

    user: "1000:1000"

    ports:
      - "8100:8100"

    volumes:
      - .:/workspace
      - node_modules:/workspace/node_modules

    command: >
      sh -c "
      if [ ! -d node_modules/@ionic ]; then npm ci; fi &&
      ionic serve --host 0.0.0.0 --port 8100
      "

    stdin_open: true
    tty: true

volumes:
  node_modules:
```

### Entendendo a configuração

- `services.ionic`: declara o serviço que executa a aplicação Ionic.
- `build.context: .`: utiliza o diretório atual como contexto de build.
- `build.dockerfile: Dockerfile`: informa explicitamente qual Dockerfile deve ser utilizado.
- `container_name: ionic-dev`: define o nome do container.
- `user: "1000:1000"`: executa o processo do serviço com UID e GID 1000. Essa configuração prevalece sobre o usuário padrão definido na imagem para esse serviço.
- `ports`: publica a porta 8100 do container na porta 8100 do host.
- `.:/workspace`: monta o diretório atual do projeto em `/workspace`, permitindo que as alterações feitas nos arquivos do host sejam refletidas no container.
- `node_modules:/workspace/node_modules`: monta um volume nomeado separado para as dependências, evitando que o bind mount do projeto substitua a pasta `node_modules` do container.
- `command`: executa um shell que verifica se `node_modules/@ionic` existe. Se não existir, executa `npm ci`; em seguida, inicia o servidor Ionic na porta 8100 e ouvindo em `0.0.0.0`.
- `stdin_open` e `tty`: mantêm a entrada padrão aberta e alocam um terminal para o container.
- `volumes.node_modules`: declara o volume nomeado utilizado para armazenar as dependências.

**Observação sobre `npm ci`:** o comando utiliza o `package-lock.json` para instalar as versões registradas no lockfile e requer que esse arquivo esteja presente e consistente com o `package.json`. A verificação feita pelo Compose é a existência de `node_modules/@ionic`; se essa pasta existir, o `npm ci` não será executado nessa inicialização.

## 8. Comandos úteis para o ciclo de desenvolvimento

Execute os comandos a partir da raiz do projeto, onde está o `compose.yaml`.

Construir ou reconstruir a imagem:

```bash
docker compose build
```

Iniciar o serviço:

```bash
docker compose up
```

Iniciar em segundo plano:

```bash
docker compose up -d
```

Verificar os containers:

```bash
docker compose ps
```

Acompanhar os logs:

```bash
docker compose logs -f ionic
```

Abrir um shell no container em execução:

```bash
docker compose exec ionic sh
```

Parar o ambiente:

```bash
docker compose down
```

Se o Dockerfile for alterado, reconstrua a imagem antes de iniciar novamente:

```bash
docker compose up --build
```

## 9. Investigar erro de processo `spawn`/`ps`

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

## 10. Checklist de conclusão

- [ ] Diretório `~/projects/ionic/slideshow-app` confirmado.
- [ ] `package.json` e `package-lock.json` presentes e consistentes.
- [ ] Dockerfile presente na raiz do projeto.
- [ ] `compose.yaml` presente na raiz do projeto.
- [ ] Imagem construída sem erros.
- [ ] Serviço `ionic` iniciado pelo Docker Compose.
- [ ] Aplicação acessível em `http://localhost:8100`.
- [ ] Logs do container sem erros de inicialização.

## Próxima etapa

Com o projeto Ionic funcional no Docker, prossiga para [04 — Android Studio e ambiente Android](04-android-studio.md).
