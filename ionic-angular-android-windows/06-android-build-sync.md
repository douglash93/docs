# Build Automatizado e Instalação Android — Ionic, Angular e Capacitor com Docker

**Versão:** 1.0  
**Sistema operacional:** Windows 11 + WSL2 Ubuntu  
**Ambiente de desenvolvimento:** Docker + Ionic + Angular  
**Plataforma de destino:** Android  
**Ferramentas nativas:** Java, Android SDK, Gradle e ADB  
**Projeto de referência:** `slideshow-app`

---

## 1. Objetivo

Documentar a configuração e o processo de build automatizado de uma aplicação Ionic/Angular para Android, utilizando Docker para a compilação web e WSL2 para as operações nativas do Android.

O objetivo é permitir que todo o processo, desde a compilação Angular até a instalação do APK em um dispositivo físico, seja executado por um único script.

Ao final, será possível executar:

```bash
./build-and-install.sh
```

O script será responsável por:

1. Verificar a conexão com o dispositivo Android.
2. Compilar a aplicação Angular dentro do Docker.
3. Sincronizar os arquivos web com o projeto Android através do Capacitor.
4. Compilar o APK utilizando Gradle.
5. Verificar a existência do APK.
6. Transferir o APK para o dispositivo via ADB.
7. Instalar ou atualizar a aplicação.
8. Remover o arquivo temporário do dispositivo.

---

## 2. Arquitetura da solução

Durante a configuração, foi necessário separar as responsabilidades entre o ambiente Docker e o WSL.

A principal decisão foi não instalar Java, Android SDK e Gradle dentro do container Docker.

Essas ferramentas permanecem instaladas no Ubuntu/WSL, enquanto o Docker é responsável pela compilação da aplicação web.

### 2.1. Visão geral

```text
┌─────────────────────────────────────────────┐
│                 Windows 11                  │
│                                             │
│  ┌───────────────────────────────────────┐  │
│  │                 WSL2                  │  │
│  │               Ubuntu                  │  │
│  │                                       │  │
│  │  ┌─────────────────────────────────┐  │  │
│  │  │             Docker              │  │  │
│  │  │                                 │  │  │
│  │  │  Node.js + Ionic CLI            │  │  │
│  │  │  Angular Build                  │  │  │
│  │  │  Capacitor Sync                 │  │  │
│  │  └────────────────┬────────────────┘  │  │
│  │                   │                   │  │
│  │                   ▼                   │  │
│  │           Projeto Android             │  │
│  │                   │                   │  │
│  │                   ▼                   │  │
│  │           Gradle + Java 21            │  │
│  │                   │                   │  │
│  │                   ▼                   │  │
│  │              APK Debug                │  │
│  │                   │                   │  │
│  │                   ▼                   │  │
│  │                  ADB                  │  │
│  └───────────────────┬───────────────────┘  │
│                      │                      │
└──────────────────────┼──────────────────────┘
                       │ USB
                       ▼
              ┌─────────────────┐
              │  Android Phone  │
              │                 │
              │  Instalação APK │
              └─────────────────┘
```

### 2.2. Divisão de responsabilidades

| Componente | Responsabilidade |
|---|---|
| Docker | Ambiente isolado para Node.js e Ionic |
| Angular CLI | Compilação da aplicação web |
| Capacitor CLI | Sincronização dos arquivos web com Android |
| WSL Ubuntu | Ambiente de execução das ferramentas nativas |
| Java JDK 21 | Runtime utilizado pelo Gradle |
| Android SDK | Ferramentas e bibliotecas de desenvolvimento Android |
| Gradle Wrapper | Compilação do projeto Android |
| ADB | Comunicação e instalação no dispositivo |
| USBIPD | Disponibilização do dispositivo USB para o WSL |

Essa divisão evita duplicar ferramentas e mantém o ambiente Docker mais simples.

---

## 3. Pré-requisitos

Antes de executar o processo, os seguintes componentes precisam estar configurados.

### 3.1. Windows e WSL2

- Windows 11 atualizado.
- WSL2 habilitado.
- Distribuição Ubuntu instalada.
- Docker funcionando dentro do Ubuntu.
- USBIPD instalado no Windows.

O dispositivo Android precisa estar disponível para o WSL por meio do USBIPD.

### 3.2. Ferramentas instaladas no WSL

| Ferramenta | Configuração |
|---|---|
| Java | OpenJDK 21 |
| Android SDK | `/home/ah93d/Android/Sdk` |
| ADB | Android Debug Bridge |
| Gradle | Utilização do Gradle Wrapper do projeto |
| Docker | Docker Engine e Docker Compose |

Variáveis de ambiente utilizadas:

```bash
ANDROID_HOME="$HOME/Android/Sdk"
ANDROID_SDK_ROOT="$HOME/Android/Sdk"
```

As duas variáveis apontam para o mesmo diretório do Android SDK.

### 3.3. Verificação das ferramentas

Java:

```bash
java -version
```

ADB:

```bash
adb version
```

Android SDK:

```bash
echo "$ANDROID_HOME"
echo "$ANDROID_SDK_ROOT"
```

Docker:

```bash
docker --version
docker compose version
```

Gradle Wrapper:

```bash
cd ~/projects/ionic/slideshow-app/android

./gradlew --version
```

---

## 4. Configuração do projeto Ionic

### 4.1. Estrutura relevante

A estrutura utilizada no projeto é semelhante a:

```text
slideshow-app/
│
├── android/
│   ├── app/
│   │   └── build/
│   │       └── outputs/
│   │           └── apk/
│   │               └── debug/
│   │                   └── app-debug.apk
│   │
│   └── gradlew
│
├── src/
│
├── www/
│
├── angular.json
├── capacitor.config.ts
├── compose.yaml
├── Dockerfile
├── package.json
└── build-and-install.sh
```

O diretório `www` contém os arquivos gerados pelo build Angular e utilizados pelo Capacitor.

### 4.2. Configuração do Angular

No arquivo `angular.json`, foi configurado o diretório de saída:

```json
"outputPath": {
  "base": "www",
  "browser": ""
}
```

Essa configuração faz com que o build Angular gere os arquivos diretamente em `www`.

Isso é importante porque o Capacitor utiliza esse diretório para sincronizar os arquivos web com o projeto Android.

### 4.3. Configuração do Capacitor

No arquivo `capacitor.config.ts`:

```typescript
import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'io.ionic.starter',
  appName: 'slideshow-app',
  webDir: 'www'
};

export default config;
```

O parâmetro `webDir` informa ao Capacitor onde encontrar os arquivos compilados da aplicação web.

O diretório configurado deve corresponder ao diretório de saída do Angular.

### 4.4. Scripts do package.json

O projeto utiliza os seguintes scripts relevantes:

```json
"scripts": {
  "ng": "ng",
  "start": "ng serve",
  "build": "ng build",
  "watch": "ng build --watch --configuration development"
}
```

O script `build` será utilizado durante a automação.

O script `watch` permanece disponível para desenvolvimento, permitindo recompilar automaticamente a aplicação quando os arquivos forem modificados.

---

## 5. Configuração do Docker

### 5.1. Dockerfile

O container utiliza a imagem oficial do Node.js 24 baseada no Debian Bookworm Slim.

```dockerfile
FROM node:24-bookworm-slim

WORKDIR /workspace

RUN npm install -g @ionic/cli

EXPOSE 8100

USER node

CMD ["ionic", "serve", "--host", "0.0.0.0", "--port", "8100"]
```

Responsabilidades:

- Disponibilizar Node.js.
- Instalar o Ionic CLI.
- Definir o diretório de trabalho.
- Executar o servidor Ionic por padrão.
- Utilizar um usuário não privilegiado.

Não instalamos Java ou Android SDK nessa imagem porque a compilação nativa será realizada no WSL.

### 5.2. compose.yaml

Configuração utilizada:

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

### 5.3. Entendendo os volumes

Existem dois volumes importantes:

```yaml
volumes:
  - .:/workspace
  - node_modules:/workspace/node_modules
```

O primeiro é um bind mount:

```yaml
- .:/workspace
```

Ele compartilha o diretório do projeto entre o WSL e o container.

O segundo é um volume nomeado:

```yaml
- node_modules:/workspace/node_modules
```

Ele mantém as dependências instaladas dentro de um volume Docker.

Isso evita depender diretamente de módulos instalados no sistema de arquivos do Windows ou do Ubuntu.

### 5.4. Verificação do Compose

Validar a configuração:

```bash
docker compose config
```

Listar os serviços:

```bash
docker compose config --services
```

Resultado esperado:

```text
ionic
```

---

## 6. Preparação da conexão Android

Para instalar o APK diretamente no celular, o ADB precisa reconhecer o dispositivo dentro do WSL.

### 6.1. Preparar o dispositivo

No Android:

1. Habilitar as opções de desenvolvedor.
2. Habilitar a depuração USB.
3. Conectar o aparelho ao computador.
4. Autorizar a depuração USB quando solicitado.

### 6.2. Verificar o USBIPD no Windows

Abrir o PowerShell e executar:

```powershell
usbipd list
```

O dispositivo utilizado durante a configuração apresentou uma entrada semelhante a:

```text
BUSID  VID:PID    DEVICE
2-3    04e8:6860  S21 FE de Douglas, SAMSUNG Mobile USB Modem, ADB Interface
```

O identificador `2-3` corresponde ao BUSID observado durante a configuração.

### 6.3. Conectar o dispositivo ao WSL

Quando necessário, executar no PowerShell:

```powershell
usbipd attach --wsl --busid 2-3
```

O estado esperado é `Attached`.

### 6.4. Verificar no Ubuntu

No terminal do Ubuntu:

```bash
adb devices -l
```

Resultado esperado:

```text
List of devices attached
RXCT8024XXF device usb:1-1 product:r9sxxx model:SM_G990E device:r9s transport_id:1
```

O identificador `RXCT8024XXF` é o serial observado durante a configuração deste ambiente.

O estado `device` indica que o aparelho está autorizado e disponível para comunicação.

Se aparecer `unauthorized`, é necessário verificar a solicitação de autorização de depuração USB no próprio aparelho.

---

## 7. Entendendo o processo de build

Antes de automatizar, é importante compreender a sequência de operações.

### 7.1. Build Angular

O primeiro passo é compilar a aplicação web:

```bash
npm run build
```

O Angular gera os arquivos finais no diretório:

```text
www/
```

Esses arquivos representam a versão web da aplicação.

### 7.2. Capacitor Sync

Depois do build Angular, executamos:

```bash
npx cap sync android
```

O comando sincroniza os arquivos web e as configurações necessárias com o projeto Android.

É importante executar o build Angular antes do sync.

Caso contrário, o Capacitor poderá sincronizar arquivos antigos ou inexistentes.

### 7.3. Build Android com Gradle

Com o projeto sincronizado, podemos compilar o APK:

```bash
cd android

./gradlew assembleDebug
```

O Gradle Wrapper utiliza a versão de Gradle definida pelo próprio projeto.

O arquivo gerado fica em:

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

O sufixo `Debug` indica que estamos gerando uma versão de desenvolvimento.

### 7.4. Instalação via ADB

O fluxo de instalação validado utiliza duas operações:

Primeiro, transferir o APK:

```bash
adb push \
  android/app/build/outputs/apk/debug/app-debug.apk \
  /data/local/tmp/app-debug.apk
```

Depois, instalar no Android:

```bash
adb shell pm install -r -t /data/local/tmp/app-debug.apk
```

Parâmetros utilizados:

| Parâmetro | Significado |
|---|---|
| `-r` | Reinstala mantendo os dados existentes quando permitido |
| `-t` | Permite instalar APKs de teste |

Após a instalação:

```bash
adb shell rm -f /data/local/tmp/app-debug.apk
```

O arquivo temporário é removido para não ocupar espaço desnecessariamente.

---

## 8. Automação do processo

Para evitar executar todos esses comandos manualmente, foi criado o script `build-and-install.sh`.

O script concentra as operações e interrompe a execução quando um comando falha.

### 8.1. Criar o arquivo

Na raiz do projeto:

```bash
touch build-and-install.sh
```

Editar:

```bash
nano build-and-install.sh
```

### 8.2. Conteúdo completo

```bash
#!/bin/bash
#! Execute: ./build-and-install.sh

set -Eeuo pipefail

PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
APK_PATH="$PROJECT_DIR/android/app/build/outputs/apk/debug/app-debug.apk"

cd "$PROJECT_DIR"

echo "===================================="
echo " IONIC - BUILD AND INSTALL"
echo "===================================="

# 1. Verificar ADB
echo ""
echo "[1/5] Verificando conexão Android..."

if ! command -v adb >/dev/null 2>&1; then
    echo "ERRO: ADB não encontrado no WSL."
    exit 1
fi

adb start-server

DEVICE_COUNT=$(adb devices | awk 'NR > 1 && $2 == "device" {count++} END {print count+0}')

if [ "$DEVICE_COUNT" -ne 1 ]; then
    echo ""
    echo "ERRO: Esperado exatamente um dispositivo autorizado."
    adb devices -l
    echo ""
    echo "Se o celular não aparecer:"
    echo "1. Verifique o USB no Windows com: usbipd list"
    echo "2. Se estiver Shared, execute no PowerShell:"
    echo "   usbipd attach --wsl --busid 2-3"
    echo "3. Verifique novamente com: adb devices -l"
    exit 1
fi

DEVICE_ID=$(adb devices | awk 'NR > 1 && $2 == "device" {print $1}')

echo "Dispositivo conectado: $DEVICE_ID"

# 2. Build Angular + Capacitor Sync
echo ""
echo "[2/5] Build Angular + Capacitor Sync..."

docker compose run --rm ionic sh -lc '
    if [ ! -x node_modules/.bin/ng ] || [ ! -x node_modules/.bin/cap ]; then
        npm ci
    fi

    npm run build &&
    npx cap sync android
'

# 3. Build Android
echo ""
echo "[3/5] Compilando APK..."

cd "$PROJECT_DIR/android"

./gradlew assembleDebug

# 4. Verificar APK
echo ""
echo "[4/5] Verificando APK..."

if [ ! -s "$APK_PATH" ]; then
    echo "ERRO: APK não encontrado ou vazio."
    exit 1
fi

# 5. Transferir e instalar APK
echo ""
echo "[5/5] Preparando conexão com o dispositivo..."

REMOTE_APK="/data/local/tmp/app-debug.apk"

# Aguardar o dispositivo
adb -s "$DEVICE_ID" wait-for-device

# Validar comunicação antes da transferência
adb -s "$DEVICE_ID" shell echo "ADB OK"

echo ""
echo "[5/5] Transferindo APK para o dispositivo..."

adb -s "$DEVICE_ID" push "$APK_PATH" "$REMOTE_APK"

echo ""
echo "[5/5] Instalando APK..."

adb -s "$DEVICE_ID" shell pm install -r -t "$REMOTE_APK"

echo ""
echo "Removendo APK temporário..."

adb -s "$DEVICE_ID" shell rm -f "$REMOTE_APK"

echo ""
echo "===================================="
echo " PROCESSO CONCLUÍDO COM SUCESSO!"
echo "===================================="
```

### 8.3. Permissão de execução

Depois de salvar o arquivo:

```bash
chmod +x build-and-install.sh
```

Verificar:

```bash
ls -l build-and-install.sh
```

O arquivo deverá apresentar permissão de execução.

---

## 9. Explicação do script

### 9.1. Tratamento de erros

A primeira configuração importante é:

```bash
set -Eeuo pipefail
```

Ela estabelece um comportamento mais rigoroso para o script:

- `-e`: interrompe a execução quando um comando falha, respeitando as exceções previstas pelo Bash.
- `-E`: propaga o comportamento de traps `ERR` para funções e outros contextos.
- `-u`: trata variáveis não definidas como erro.
- `-o pipefail`: faz um pipeline falhar quando algum comando intermediário falha.

Isso evita que o script continue normalmente depois de uma etapa crítica apresentar erro.

### 9.2. Identificação da pasta do projeto

```bash
PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
```

O caminho do projeto é identificado a partir da localização do próprio script.

Dessa forma, o script não depende de ter sido iniciado a partir de um diretório específico.

O caminho do APK também é definido a partir dessa variável:

```bash
APK_PATH="$PROJECT_DIR/android/app/build/outputs/apk/debug/app-debug.apk"
```

### 9.3. Verificação do dispositivo

Antes de iniciar a compilação, o script verifica se o ADB está disponível:

```bash
if ! command -v adb >/dev/null 2>&1; then
    echo "ERRO: ADB não encontrado no WSL."
    exit 1
fi
```

Depois inicia o servidor ADB:

```bash
adb start-server
```

E identifica quantos dispositivos autorizados estão conectados:

```bash
DEVICE_COUNT=$(adb devices | awk 'NR > 1 && $2 == "device" {count++} END {print count+0}')
```

A condição exige exatamente um dispositivo.

Essa validação evita instalar o APK em um aparelho errado quando há mais de um dispositivo conectado.

### 9.4. Build e sincronização dentro do Docker

O trecho:

```bash
docker compose run --rm ionic sh -lc '
    if [ ! -x node_modules/.bin/ng ] || [ ! -x node_modules/.bin/cap ]; then
        npm ci
    fi

    npm run build &&
    npx cap sync android
'
```

executa um container temporário utilizando o serviço `ionic`.

Antes de compilar, verifica se os executáveis locais do Angular e do Capacitor estão disponíveis.

Caso não estejam, executa:

```bash
npm ci
```

O `npm ci` instala as dependências conforme o arquivo `package-lock.json`.

Em seguida:

```bash
npm run build
```

Compila a aplicação Angular.

Somente se o build for bem-sucedido, executa:

```bash
npx cap sync android
```

O operador `&&` garante essa sequência.

O parâmetro `--rm` remove o container temporário depois da execução.

### 9.5. Build Android

Depois que o container termina, o script retorna ao diretório Android:

```bash
cd "$PROJECT_DIR/android"
```

Executa:

```bash
./gradlew assembleDebug
```

A compilação acontece no WSL, utilizando Java e o ambiente Android configurado fora do Docker.

### 9.6. Validação do APK

O script verifica se o APK existe e possui conteúdo:

```bash
if [ ! -s "$APK_PATH" ]; then
    echo "ERRO: APK não encontrado ou vazio."
    exit 1
fi
```

Isso evita tentar transferir um arquivo inexistente ou vazio.

### 9.7. Transferência e instalação

A transferência utiliza:

```bash
adb -s "$DEVICE_ID" push "$APK_PATH" "$REMOTE_APK"
```

A instalação utiliza:

```bash
adb -s "$DEVICE_ID" shell pm install -r -t "$REMOTE_APK"
```

Essa sequência foi escolhida após um problema observado com o comando tradicional `adb install --no-streaming`.

O comando de instalação direta apresentou uma falha ao tentar abrir o arquivo temporário no dispositivo.

A transferência separada com `adb push`, seguida da instalação com `pm install`, foi testada e funcionou corretamente.

---

## 10. Execução do processo automatizado

Com o ambiente configurado, a rotina de build pode ser executada a partir da raiz do projeto.

### 10.1. Entrar no projeto

```bash
cd ~/projects/ionic/slideshow-app
```

### 10.2. Verificar o dispositivo

```bash
adb devices -l
```

O aparelho deve aparecer com estado `device`.

### 10.3. Executar o script

```bash
./build-and-install.sh
```

Para acompanhar detalhadamente a execução:

```bash
bash -x ./build-and-install.sh
```

A opção `-x` habilita o modo de rastreamento do Bash, mostrando os comandos executados.

Isso é especialmente útil durante o diagnóstico de falhas.

---

## 11. Fluxo de desenvolvimento e instalação

É importante separar o desenvolvimento web da instalação no dispositivo Android.

### 11.1. Desenvolvimento com Watch Mode

Durante o desenvolvimento, o Angular pode permanecer observando alterações:

```bash
docker compose run --rm ionic npm run watch
```

O processo monitora os arquivos e recompila a aplicação quando necessário.

### 11.2. Instalação no Android

Antes de executar o script:

1. Salvar as alterações.
2. Interromper o Watch Mode com `Ctrl+C`.
3. Executar o script de build e instalação.

```bash
./build-and-install.sh
```

**Atenção:** não é recomendado executar o Watch Mode simultaneamente com o script de build e instalação.

Ambos podem escrever nos arquivos gerados dentro de `www`, provocando conflitos ou sincronização de arquivos incompletos.

### 11.3. Sequência resumida

```text
Desenvolvimento Angular
        │
        ▼
Watch Mode no Docker
        │
        ▼
Salvar alterações
        │
        ▼
Interromper Watch Mode
        │
        ▼
Executar build-and-install.sh
        │
        ▼
Build Angular
        │
        ▼
Capacitor Sync
        │
        ▼
Gradle assembleDebug
        │
        ▼
Verificar APK
        │
        ▼
ADB Push
        │
        ▼
Instalar no Android
        │
        ▼
Processo concluído
```

---

## 12. Problemas encontrados e soluções

Durante a implementação, alguns problemas foram investigados.

### 12.1. Falha no comando adb install

**Problema:**

A utilização de:

```bash
adb install --no-streaming -r -t app-debug.apk
```

apresentou falha ao tentar abrir o arquivo temporário no dispositivo.

**Diagnóstico:**

A comunicação ADB estava funcionando, mas a operação de instalação direta não estava concluindo corretamente.

**Solução:**

Separar a transferência e a instalação:

```bash
adb push app-debug.apk /data/local/tmp/app-debug.apk
```

Depois:

```bash
adb shell pm install -r -t /data/local/tmp/app-debug.apk
```

Resultado:

```text
Success
```

### 12.2. Transferência do APK aparentemente travada

**Problema:**

Em algumas execuções, a transferência do APK parecia permanecer parada em 1%.

**Testes realizados:**

- Verificação da conexão com `adb devices -l`.
- Teste de comunicação com `adb shell echo`.
- Transferência de arquivos pequenos.
- Transferência de arquivos de teste com aproximadamente 5 MB.
- Comparação de hashes SHA256 de um arquivo transferido.
- Transferência manual do APK real.

O arquivo de teste transferido apresentou hashes idênticos na origem e no destino.

A transferência manual do APK também foi concluída com sucesso.

**Resultado:**

Uma execução posterior do script completo foi concluída normalmente, incluindo a transferência e a instalação.

Não foi possível estabelecer uma causa definitiva para as interrupções anteriores.

Portanto, o fluxo validado foi mantido sem introduzir alterações adicionais no script.

### 12.3. Verificação do USBIPD

Quando o aparelho não aparece no ADB, verificar primeiro no PowerShell:

```powershell
usbipd list
```

Se necessário, anexar novamente o dispositivo:

```powershell
usbipd attach --wsl --busid 2-3
```

Depois, no Ubuntu:

```bash
adb devices -l
```

### 12.4. Dependências Node.js ausentes no container

O script verifica a presença dos executáveis:

```bash
node_modules/.bin/ng
node_modules/.bin/cap
```

Se algum deles estiver ausente, executa:

```bash
npm ci
```

Isso permite recuperar as dependências antes do build.

### 12.5. Warnings do Gradle

Durante as compilações foram observados avisos relacionados a funcionalidades depreciadas do Gradle.

Também foi gerado um relatório de avisos.

Esses avisos não impediram a compilação atual, que terminou com:

```text
BUILD SUCCESSFUL
```

Devem ser acompanhados em futuras atualizações das dependências, especialmente para evitar incompatibilidades com versões posteriores do Gradle.

---

## 13. Resultado validado

O processo completo foi executado com sucesso.

Durante a validação, foram observados:

```text
[1/5] Verificando conexão Android...
Dispositivo conectado: RXCT8024XXF

[2/5] Build Angular + Capacitor Sync...

[3/5] Compilando APK...

BUILD SUCCESSFUL

[4/5] Verificando APK...

[5/5] Transferindo APK para o dispositivo...

1 file pushed

[5/5] Instalando APK...

Success

Removendo APK temporário...

====================================
 PROCESSO CONCLUÍDO COM SUCESSO!
====================================
```

O APK foi transferido e instalado corretamente no Samsung S21 FE utilizado durante os testes.

A aplicação também foi aberta corretamente no dispositivo.

---

## 14. Comandos de referência

| Operação | Comando |
|---|---|
| Entrar no projeto | `cd ~/projects/ionic/slideshow-app` |
| Subir o ambiente | `docker compose up -d` |
| Verificar containers | `docker compose ps` |
| Acompanhar logs | `docker compose logs -f ionic` |
| Executar Watch Mode | `docker compose run --rm ionic npm run watch` |
| Verificar dispositivos | `adb devices -l` |
| Verificar Java | `java -version` |
| Verificar Gradle | `cd android && ./gradlew --version` |
| Executar build completo | `./build-and-install.sh` |
| Executar com rastreamento | `bash -x ./build-and-install.sh` |

---

## 15. Considerações finais

A automação foi construída para aproveitar as responsabilidades de cada ambiente.

O Docker mantém o ambiente de desenvolvimento web isolado e reproduzível, enquanto o WSL disponibiliza as ferramentas nativas necessárias para gerar e instalar o APK.

A decisão de manter Java, Android SDK, Gradle e ADB fora do container evita aumentar desnecessariamente a imagem Docker e simplifica a comunicação com o dispositivo USB.

O resultado é um fluxo de build automatizado que reduz operações manuais e permite instalar rapidamente novas versões da aplicação no dispositivo físico.

**Comando principal:**

```bash
./build-and-install.sh
```

**Resultado esperado:** aplicação Ionic/Angular compilada, sincronizada, empacotada como APK e instalada no dispositivo Android.