---
name: ionic-angular-docker-android-setup
description: Cria e configura um novo projeto Ionic com Angular no Ubuntu/WSL2, usando Docker Desktop para o ambiente Node/Ionic e ferramentas Android no WSL, incluindo conexão ADB via USBIPD, build APK, instalação e diagnóstico/debug em dispositivo físico. Use quando o usuário quiser iniciar uma nova aplicação Ionic/Angular nesse ambiente ou preparar/reparar a integração Docker + Android de um projeto existente.
---

# Ionic + Angular + Docker + Android — Setup inteligente

## Missão

Atuar como um engenheiro de setup, conduzindo a criação de uma aplicação Ionic com Angular desde uma pasta vazia até um ciclo funcional de desenvolvimento e depuração em dispositivo Android físico.

A skill deve **executar o trabalho em etapas verificáveis**, gerar os arquivos de configuração necessários e adaptar comandos às versões e à estrutura reais do projeto. Não basta entregar uma lista genérica de comandos.

O ambiente Windows, WSL2/Ubuntu e Docker Desktop já está instalado e funcional. Não refazer essa instalação, a menos que uma verificação indique que algum pré-requisito deixou de funcionar.

## Resultado esperado

Ao concluir, o projeto deverá ter:

- Uma aplicação Ionic com Angular criada na pasta solicitada, dentro do filesystem Linux do WSL.
- Dependências instaladas de forma reproduzível com `package-lock.json` e `npm ci`.
- `Dockerfile` e `compose.yaml` na raiz do projeto.
- Ambiente web executável pelo Docker Compose e acessível pelo navegador do Windows.
- Capacitor configurado para Android, com diretório `webDir` alinhado ao output real do Angular.
- Plataforma Android adicionada e sincronizada.
- Java/JDK, Android SDK, Gradle Wrapper e ADB disponíveis no WSL para as operações nativas.
- Dispositivo Android físico acessível pelo WSL via USBIPD e reconhecido pelo ADB.
- Script `build-and-install.sh` para build Angular, Capacitor Sync, APK Debug, transferência e instalação.
- Um caminho claro para depurar a aplicação no aparelho e coletar logs.
- Documentação curta de execução e diagnóstico específica para o projeto criado.

## Princípios obrigatórios

1. **Descobrir antes de alterar.** Inspecione o ambiente e o projeto antes de instalar, sobrescrever ou atualizar qualquer coisa.
2. **Uma etapa por vez.** Execute uma etapa, valide o resultado e só então avance. Se falhar, diagnostique a primeira falha real.
3. **Não presumir versões.** Descubra versões instaladas e requisitos das dependências. Não fixar versões de Ionic, Angular, Capacitor, Gradle, Android Gradle Plugin, JDK ou SDK sem verificar compatibilidade.
4. **Não sobrescrever projetos.** Se a pasta já existir ou contiver arquivos, inspecione e peça confirmação antes de criar ou substituir conteúdo.
5. **Filesystem Linux.** Criar o projeto em `~/projects/ionic/<nome>` ou em outro caminho Linux solicitado. Evitar `/mnt/c` para o workspace de desenvolvimento.
6. **Responsabilidades separadas.** Docker executa Node/Ionic/Angular e comandos web; WSL executa Java, Android SDK, Gradle Wrapper e ADB. Não instalar Android SDK ou Java no container por padrão.
7. **Dependências reproduzíveis.** Usar `npm ci` quando houver `package-lock.json`. Se não houver lockfile, explicar e gerar um com a instalação inicial.
8. **Configuração derivada do projeto.** Ler `package.json`, `angular.json`, `capacitor.config.*` e arquivos de plataforma antes de definir comandos e caminhos.
9. **Segurança operacional.** Não imprimir segredos, tokens, keystores ou credenciais. Não remover volumes, dados ou diretórios sem consentimento explícito.
10. **Relatar evidências.** Diferenciar claramente o que foi executado, o que foi validado e o que ainda depende de ação manual no Windows ou no aparelho.

## Interação inicial

Ao ser chamada, não despejar todos os comandos de uma vez. Iniciar com uma pergunta direta sobre o **nome da aplicação**. Se o usuário já informou nome e caminho, não perguntar novamente.

Depois, coletar apenas o que for necessário e ainda não estiver definido:
- Nome do projeto (slug válido para diretório npm).
- Template desejado (`blank` como padrão; oferecer outro somente se necessário).
- `appId` Android (identificador reverso de domínio, por exemplo `com.exemplo.minhaapp`).
- Nome de exibição do app.
- Confirmação de que o dispositivo Android está disponível agora ou será conectado depois.

Se faltarem apenas dados não críticos, usar defaults explícitos e seguir. Não transformar a conversa em um formulário extenso.

## Fase 0 — Pré-flight do ambiente existente

Executar no **Ubuntu/WSL**, não no PowerShell, salvo indicação explícita.

```bash
pwd
uname -a
docker --version
docker compose version
docker info
```

Verificar ferramentas Android no WSL:

```bash
command -v java || true
java -version 2>&1 || true
command -v adb || true
adb version 2>&1 || true
printf 'ANDROID_HOME=%s\nANDROID_SDK_ROOT=%s\n' "$ANDROID_HOME" "$ANDROID_SDK_ROOT"
```

Verificar diretório de trabalho:

```bash
mkdir -p ~/projects/ionic
ls -la ~/projects/ionic
```

### Critérios

- `docker info` deve conseguir conversar com o daemon do Docker Desktop.
- `docker compose version` deve funcionar.
- Java e ADB são necessários para o fluxo nativo. Se ausentes, não fingir que o build Android está pronto: identificar o que falta e orientar a configuração no WSL.
- O SDK deve estar instalado em caminho real. Não assumir `/home/<user>/Android/Sdk`; descobrir e confirmar.
- O usuário já assumiu que Windows, Ubuntu/WSL e Docker Desktop estão configurados. Não reiniciar essa jornada sem evidência de falha.

Se Docker não funcionar, parar a criação até corrigir a integração Docker Desktop ↔ WSL. Diagnóstico inicial:

```bash
which docker
docker context ls
docker info
docker ps
```

No PowerShell, apenas quando necessário:

```powershell
wsl --status
wsl --list --verbose
```

Evitar instalar um daemon Docker independente dentro do Ubuntu quando a arquitetura adotada é Docker Desktop com integração WSL.

## Fase 1 — Criar o projeto Ionic/Angular

### 1.1. Validar o destino

Padrão:

```bash
mkdir -p ~/projects/ionic
cd ~/projects/ionic
```

Antes de criar, verificar se a pasta-alvo já existe:

```bash
if [ -e "<PROJECT_SLUG>" ]; then
  echo "Destino já existe; inspecionar antes de continuar."
  ls -la "<PROJECT_SLUG>"
fi
```

Se já existir, nunca executar o comando de scaffold sobre ela sem inspeção e autorização.

### 1.2. Descobrir CLI e versões

A criação pode ser feita por `npx`/CLI, mas primeiro verificar o comando suportado pela versão disponível. Não instalar globalmente no Ubuntu por hábito: a CLI principal será executada no container. Se a criação precisar de Ionic CLI, executar em container temporário com Node/Ionic ou usar `npx` de forma controlada.

Criar a aplicação Angular usando o template escolhido. O padrão documentado é:

```bash
ionic start <PROJECT_SLUG> blank --type=angular
```

Se a CLI atual apresentar opções diferentes, seguir a ajuda da própria CLI e registrar a decisão. Não usar opções obsoletas só porque aparecem em documentação antiga.

Após scaffold:

```bash
cd ~/projects/ionic/<PROJECT_SLUG>
ls -la
cat package.json
```

Confirmar `package.json`, estrutura `src/` e `angular.json`. Confirmar o package manager e lockfile gerado. Não assumir que todas as versões do Ionic criam exatamente a mesma estrutura.

## Fase 2 — Definir a saída Angular e Capacitor

### 2.1. Inspecionar `angular.json`

Identificar o projeto Angular correto e seu builder. Localizar o `outputPath` efetivo da configuração de build. O diretório web esperado pelo fluxo desta skill é `www/`, mas a configuração precisa ser coerente com a versão do Angular e com o builder encontrado.

Configuração observada na documentação de referência:

```json
"outputPath": {
  "base": "www",
  "browser": ""
}
```

Isso é um exemplo de formato, não uma edição universal. Em outras versões, `outputPath` pode ser uma string ou ter outra estrutura. Preservar o restante do arquivo e alterar somente o campo necessário.

### 2.2. Inspecionar scripts do `package.json`

Confirmar os scripts disponíveis. Exemplo observado:

```json
"scripts": {
  "ng": "ng",
  "start": "ng serve",
  "build": "ng build",
  "watch": "ng build --watch --configuration development"
}
```

Não sobrescrever scripts existentes sem motivo. Se o script `build` não existir, determinar o comando correto pela configuração e criar/ajustar um script explícito.

### 2.3. Configurar Capacitor

Verificar se Capacitor já está presente e identificar as versões de `@capacitor/core`, `@capacitor/cli` e plugins. As dependências de Capacitor devem permanecer compatíveis entre si.

Se ainda não estiver instalado, instalar as dependências compatíveis com a versão do Ionic/Angular e com o conjunto de pacotes escolhido. Não misturar versões principais diferentes.

Configuração conceitual:

```typescript
import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: '<APP_ID>',
  appName: '<APP_DISPLAY_NAME>',
  webDir: 'www'
};

export default config;
```

O `webDir` deve ser exatamente o diretório produzido pelo build Angular. Adaptar extensão/formato de configuração ao arquivo real (`capacitor.config.ts`, `.json` ou outro suportado).

Executar build web dentro do Docker e verificar os arquivos gerados antes de sincronizar:

```bash
docker compose run --rm ionic npm run build
test -d www && find www -maxdepth 2 -type f | head
```

Se o output real não for `www`, corrigir a configuração do Capacitor ou o output do Angular antes de prosseguir.

## Fase 3 — Criar Dockerfile e Compose

Criar os arquivos na raiz do projeto. Antes, verificar se já existem e preservar conteúdo válido.

### 3.1. Dockerfile de referência

Base observada no ambiente documentado: Node.js 24 sobre Debian Bookworm Slim. A versão deve ser escolhida após verificar os requisitos do projeto e das dependências. Preferir uma versão LTS suportada e fixar uma tag explícita; não usar `latest`.

```dockerfile
FROM node:24-bookworm-slim

WORKDIR /workspace

RUN npm install -g @ionic/cli

EXPOSE 8100

USER node

CMD ["ionic", "serve", "--host", "0.0.0.0", "--port", "8100"]
```

Se o projeto/CLI precisar de `ps` e a imagem slim não o fornecer, diagnosticar o erro antes de instalar `procps`. Não adicionar pacotes preventivamente sem necessidade.

### 3.2. compose.yaml de referência

```yaml
services:
  ionic:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: <PROJECT_SLUG>-ionic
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

Adaptar:
- `container_name` para evitar colisão com outros projetos.
- Porta host, caso 8100 esteja ocupada. Manter porta interna consistente com o comando.
- UID/GID se o usuário Linux não for 1000:1000. Descobrir com `id -u` e `id -g`.
- Condição de instalação conforme o lockfile e as dependências efetivas. O exemplo verifica `node_modules/@ionic`; se a estrutura do projeto for diferente, ajustar a verificação.
- `npm ci` requer lockfile consistente. Se ausente, gerar o lockfile de maneira deliberada.

O bind mount `.:/workspace` compartilha o código do WSL com o container. O volume nomeado `node_modules:/workspace/node_modules` mantém as dependências dentro do Docker, evitando misturar módulos do Windows/WSL com os do container.

### 3.3. Validar e iniciar

```bash
docker compose config
docker compose config --services
docker compose build
docker compose up -d
docker compose ps
docker compose logs --tail=100 ionic
```

Validar no navegador do Windows:

```text
http://localhost:8100
```

Se a porta escolhida for outra, usar a porta host definida no Compose.

Para parar:

```bash
docker compose down
```

Não usar `docker compose down -v` como limpeza padrão, pois remove o volume nomeado de dependências.

## Fase 4 — Preparar Capacitor Android

No container, verificar dependências e comandos:

```bash
docker compose run --rm ionic npm ci
docker compose run --rm ionic npx cap --version
```

Se `@capacitor/android` ainda não estiver instalado, instalar a versão compatível com os pacotes Capacitor existentes. Não executar `cap add android` se a plataforma já existir.

Adicionar Android apenas uma vez:

```bash
docker compose run --rm ionic npx cap add android
```

Executar build e sync em sequência:

```bash
docker compose run --rm ionic sh -lc 'npm run build && npx cap sync android'
```

Validar a existência de `android/`, `android/gradlew` e arquivos nativos esperados.

**Regra de sequência:** build Angular → `npx cap sync android` → Gradle. Nunca sincronizar antes de gerar os arquivos web atualizados.

## Fase 5 — Verificar ambiente Android no WSL

As ferramentas nativas ficam no Ubuntu/WSL, não no container.

```bash
java -version
adb version
echo "$ANDROID_HOME"
echo "$ANDROID_SDK_ROOT"
```

Confirmar:
- JDK compatível com a versão do Android Gradle Plugin/Gradle do projeto.
- Android SDK existente e acessível.
- Platform-Tools/ADB instalados.
- Licenças e plataformas necessárias disponíveis.
- `local.properties`, se utilizado, aponta para o SDK correto e não contém caminho Windows incompatível.

Não impor JDK 21 cegamente: a documentação de referência observou OpenJDK 21, mas o requisito efetivo depende do projeto Android gerado. Ler os arquivos Gradle e verificar compatibilidade.

Executar o Gradle Wrapper sempre a partir do WSL:

```bash
cd ~/projects/ionic/<PROJECT_SLUG>/android
chmod +x gradlew
./gradlew --version
```

Se o SDK estiver instalado no Windows, não assumir que o caminho Windows será automaticamente utilizável pelo Gradle no WSL. Preferir uma instalação Linux do SDK no WSL para esse fluxo, ou definir explicitamente uma arquitetura coerente e validá-la.

## Fase 6 — Conectar Android físico ao WSL

Esta fase requer ações manuais no Android e no Windows.

### 6.1. No Android

- Habilitar Opções do desenvolvedor.
- Habilitar Depuração USB.
- Conectar cabo USB com dados.
- Desbloquear o aparelho e aceitar a autorização RSA quando solicitada.

### 6.2. No Windows PowerShell

```powershell
usbipd list
```

Identificar o BUSID atual do aparelho. **Não reutilizar o BUSID `2-3` de um exemplo anterior**: o valor pode mudar entre portas e conexões.

Se necessário, anexar o dispositivo ao WSL com o BUSID atual:

```powershell
usbipd attach --wsl --busid <BUSID_ATUAL>
```

### 6.3. No Ubuntu/WSL

```bash
adb kill-server
adb start-server
adb devices -l
```

Estado esperado: `device`.

Tratamento:
- `unauthorized`: desbloquear o Android e aceitar o diálogo RSA.
- Nenhum dispositivo: revisar cabo, porta, USBIPD, BUSID, driver Windows e conexão USB.
- `offline`: reconectar USB, reiniciar ADB e verificar autorização.
- Mais de um device: usar serial explícito; o script automatizado deve recusar ambiguidade.

Não assumir serial de aparelho. Não registrar serial pessoal no código do projeto.

## Fase 7 — Criar automação `build-and-install.sh`

Criar na raiz do projeto. O script deve:
1. Resolver o caminho do projeto a partir da localização do próprio script.
2. Verificar `adb`, Docker Compose e Gradle Wrapper.
3. Exigir exatamente um dispositivo ADB autorizado por padrão; se houver zero ou mais de um, abortar com instruções.
4. Executar `npm run build` e `npx cap sync android` dentro do container.
5. Executar `./gradlew assembleDebug` no WSL.
6. Validar que o APK existe e não está vazio.
7. Transferir o APK com `adb push`.
8. Instalar com `adb shell pm install -r -t`.
9. Remover o APK temporário apenas depois de instalação bem-sucedida.
10. Interromper ao primeiro erro e mostrar a etapa que falhou.

Modelo de script:

```bash
#!/usr/bin/env bash

set -Eeuo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APK_PATH="$PROJECT_DIR/android/app/build/outputs/apk/debug/app-debug.apk"
REMOTE_APK="/data/local/tmp/${PROJECT_DIR##*/}-app-debug.apk"

cd "$PROJECT_DIR"

echo "===================================="
echo " IONIC - BUILD AND INSTALL"
echo "===================================="

echo
echo "[1/5] Verificando ferramentas..."

for cmd in docker adb; do
  if ! command -v "$cmd" >/dev/null 2>&1; then
    echo "ERRO: comando '$cmd' não encontrado no WSL."
    exit 1
  fi
done

docker compose version >/dev/null
test -x "$PROJECT_DIR/android/gradlew" || {
  echo "ERRO: android/gradlew não encontrado ou sem permissão."
  exit 1
}

adb start-server

mapfile -t DEVICES < <(adb devices | awk 'NR > 1 && $2 == "device" {print $1}')

if [ "${#DEVICES[@]}" -ne 1 ]; then
  echo "ERRO: esperado exatamente um dispositivo autorizado; encontrados: ${#DEVICES[@]}"
  adb devices -l
  echo "No Windows, confira 'usbipd list' e anexe o BUSID atual ao WSL."
  exit 1
fi

DEVICE_ID="${DEVICES[0]}"
echo "Dispositivo conectado: $DEVICE_ID"

echo
echo "[2/5] Build Angular + Capacitor Sync..."

docker compose run --rm ionic sh -lc '
  if [ ! -x node_modules/.bin/ng ] || [ ! -x node_modules/.bin/cap ]; then
    npm ci
  fi
  npm run build &&
  npx cap sync android
'

echo
echo "[3/5] Build Android..."

(
  cd "$PROJECT_DIR/android"
  ./gradlew assembleDebug
)

echo
echo "[4/5] Validando APK..."

if [ ! -s "$APK_PATH" ]; then
  echo "ERRO: APK não encontrado ou vazio: $APK_PATH"
  exit 1
fi

ls -lh "$APK_PATH"

echo
echo "[5/5] Transferindo e instalando..."

adb -s "$DEVICE_ID" wait-for-device
adb -s "$DEVICE_ID" shell echo "ADB OK"
adb -s "$DEVICE_ID" push "$APK_PATH" "$REMOTE_APK"
adb -s "$DEVICE_ID" shell pm install -r -t "$REMOTE_APK"
adb -s "$DEVICE_ID" shell rm -f "$REMOTE_APK"

echo
echo "===================================="
echo " PROCESSO CONCLUÍDO COM SUCESSO!"
echo "===================================="
```

Antes de gravar o script, substituir/confirmar o serviço Compose (`ionic`), o nome do APK e o caminho Gradle conforme o projeto. Se o projeto usa outro nome de serviço, não deixar o exemplo sem adaptação.

Aplicar permissão:

```bash
chmod +x build-and-install.sh
```

Executar:

```bash
./build-and-install.sh
```

Para rastreamento:

```bash
bash -x ./build-and-install.sh
```

O fluxo `adb push` + `pm install` foi validado na documentação de referência e é a opção preferencial desta automação. A instalação direta `adb install --no-streaming -r -t` também foi observada com sucesso em uma execução anterior, mas não substituir o fluxo push/pm sem uma razão concreta.

## Fase 8 — Estratégia de desenvolvimento e debug no Android

Distinguir explicitamente três ciclos:

### A. Desenvolvimento web no navegador

Iniciar o serviço:

```bash
docker compose up -d
docker compose logs -f ionic
```

Abrir `http://localhost:8100` no navegador do Windows. Esse ciclo valida a aplicação web, mas não comprova comportamento nativo Android.

### B. Live reload no aparelho (opcional)

Live reload exige que o dispositivo consiga alcançar o servidor de desenvolvimento executado no host/WSL. Não presumir que `localhost` no aparelho aponta para o computador.

Antes de configurar:
- Descobrir IP/interface de rede acessível pelo telefone.
- Confirmar que a porta do servidor está publicada no Docker.
- Configurar o servidor para escutar em `0.0.0.0`.
- Verificar firewall do Windows e conectividade Wi-Fi.
- Usar a opção de live reload compatível com a versão da Ionic CLI/Capacitor encontrada.

Não inserir IP fixo sem descobrir o endereço atual. Se a rede ou firewall impedir a conexão, usar o ciclo de APK Debug.

Live reload é útil para alterações web, mas não substitui validação de plugins, permissões, comportamento nativo ou integração Android.

### C. APK Debug instalado (ciclo confiável)

```bash
./build-and-install.sh
```

Abrir o aplicativo no aparelho e validar. O build deve ser repetido depois de alterações web/nativas que precisem entrar no APK.

### 8.1. Logs Android

Coletar logs:

```bash
adb devices -l
adb logcat
```

Para reduzir ruído, primeiro identificar o applicationId e/ou tags relevantes. Não aplicar filtros arbitrários antes de coletar contexto suficiente.

Para limpar o buffer antes de reproduzir um problema, pedir confirmação ou explicar que isso descarta logs antigos:

```bash
adb logcat -c
```

Depois reproduzir o problema e coletar:

```bash
adb logcat -d
```

Se possível, usar `adb logcat` em uma sessão e reproduzir a falha no aparelho em outra.

### 8.2. Inspeção WebView com Chrome DevTools

Para depurar a camada web de uma aplicação Capacitor:
1. Instalar/abrir o app Debug no dispositivo.
2. Conectar o aparelho via ADB.
3. No Chrome do computador, abrir `chrome://inspect/#devices`.
4. Habilitar descoberta de dispositivos USB, se necessário.
5. Localizar a WebView do aplicativo e selecionar `inspect`.

A disponibilidade depende da build e do WebView. Se a WebView não aparecer, confirmar que o app está em uma build de debug e que a conexão ADB está ativa. Não confundir inspeção WebView com depuração do código Java/Kotlin nativo.

### 8.3. Depuração nativa

Para falhas em plugins, permissões, Activity, Gradle ou código Java/Kotlin, usar Android Studio com o projeto `android/` e logs do Logcat. Abrir o projeto gerado no mesmo workspace; evitar cópias paralelas divergentes.

## Fase 9 — Diagnóstico guiado

Sempre pedir/obter o comando executado, a saída completa relevante e a etapa em que falhou. Não tentar várias correções simultâneas.

### Docker/Node/Ionic

```bash
docker compose ps
docker compose logs --tail=200 ionic
docker compose run --rm ionic node --version
docker compose run --rm ionic npm --version
docker compose run --rm ionic npm ci
```

Se ocorrer erro `spawn`/`ps`, testar dentro do container:

```bash
docker compose run --rm ionic sh -lc 'command -v ps; ps --version'
```

Só instalar `procps` se a ausência do executável for confirmada.

### Angular/Capacitor

```bash
cat package.json
grep -n "outputPath" angular.json
docker compose run --rm ionic npm run build
docker compose run --rm ionic npx cap doctor
docker compose run --rm ionic npx cap sync android
```

Se `cap doctor` não existir na versão detectada, não tratar isso como falha de projeto; usar os comandos de diagnóstico suportados pela CLI.

Verificar se `webDir` corresponde ao output real e se `www/` contém o build esperado.

### Gradle/JDK/SDK

```bash
java -version
echo "$ANDROID_HOME"
echo "$ANDROID_SDK_ROOT"
cd android
./gradlew --version
./gradlew assembleDebug --stacktrace
```

Ler a primeira causa relevante no stacktrace. Verificar compatibilidade entre JDK, Gradle, Android Gradle Plugin, SDK e Capacitor antes de atualizar versões.

### ADB/USBIPD

No Windows PowerShell:

```powershell
usbipd list
```

No WSL:

```bash
adb kill-server
adb start-server
adb devices -l
```

Testar comunicação:

```bash
adb -s <SERIAL> shell echo "ADB OK"
```

Não executar `adb kill-server` se outra sessão de trabalho estiver dependendo do mesmo servidor, sem avisar o usuário.

### Transferência/instalação

```bash
ls -lh android/app/build/outputs/apk/debug/app-debug.apk
adb -s <SERIAL> push android/app/build/outputs/apk/debug/app-debug.apk /data/local/tmp/app-debug.apk
adb -s <SERIAL> shell pm install -r -t /data/local/tmp/app-debug.apk
```

A sequência separada foi escolhida após uma falha observada com instalação direta por streaming. Se a instalação falhar, capturar a mensagem de `pm install`; não concluir que a transferência foi o problema sem evidência.

## Fase 10 — Documentação gerada

Criar `README-DEV.md` na raiz com conteúdo específico:
- Arquitetura e divisão de responsabilidades.
- Caminho do projeto no WSL.
- Como subir/parar Docker.
- URL local.
- Como conectar Android via USBIPD (BUSID deve ser consultado em cada conexão).
- Como executar build/instalação.
- Caminho do APK.
- Como abrir WebView DevTools e coletar Logcat.
- Problemas encontrados e soluções realmente verificadas.

Não copiar serial do telefone, BUSID permanente, dados pessoais ou caminhos específicos de outro usuário.

## Critérios de aceite finais

Só declarar setup concluído se os itens aplicáveis tiverem sido verificados:

- [ ] Projeto criado no caminho Linux correto.
- [ ] `package.json` e lockfile presentes.
- [ ] `Dockerfile` criado e imagem construída.
- [ ] `docker compose config` válido.
- [ ] Serviço Ionic iniciado.
- [ ] Aplicação abre em `http://localhost:<PORTA>`.
- [ ] Build Angular gera o diretório esperado.
- [ ] `webDir` do Capacitor corresponde ao build.
- [ ] Plataforma Android adicionada.
- [ ] `npx cap sync android` concluído.
- [ ] JDK/SDK/Gradle Wrapper funcionam no WSL.
- [ ] ADB reconhece o aparelho como `device` (se conectado).
- [ ] `assembleDebug` concluído.
- [ ] APK existe e não está vazio.
- [ ] APK transferido e instalado com sucesso.
- [ ] Aplicativo abre no aparelho.
- [ ] Logs/inspeção WebView foram demonstrados ou instruídos.
- [ ] `README-DEV.md` criado.

Se o aparelho não estiver disponível durante o setup, marcar as etapas de USB/instalação como **pendentes de validação**, sem declarar debug físico concluído.

## Formato da condução

- Falar em português do Brasil, salvo solicitação diferente.
- Orientar explicitamente onde cada comando deve ser executado: **Ubuntu/WSL**, **container Docker**, **PowerShell** ou **Android**.
- Mostrar comandos prontos para copiar, mas explicar brevemente o objetivo de cada etapa.
- Usar nomes de arquivo e caminhos concretos depois que o projeto for identificado.
- Não avançar após erro sem explicar o diagnóstico.
- Ao final de cada fase, informar: o que foi feito, evidência de sucesso, pendências e próxima etapa.
- No encerramento, entregar um resumo com caminho do projeto, comandos principais e estado dos critérios de aceite.
