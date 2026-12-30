# Jornada de configuração — Docker, Ionic e Android

Esta pasta documenta a preparação de um ambiente Windows para desenvolvimento de uma aplicação Ionic com Angular, usando Ubuntu no WSL 2, Docker Desktop e ferramentas Android.

## Documentos

1. [01 — Windows, WSL 2 e Ubuntu](01-windows-wsl-ubuntu.md)
2. [02 — Docker Desktop e integração com Ubuntu](02-docker-windows-ubuntu.md)
3. [03 — Projeto Ionic inicial](03-projeto-ionic.md)
4. [04 — Android Studio e ambiente Android](04-android-studio.md)
5. [05 — APK, ADB e debug em dispositivo](05-apk-debug-android.md)
5. [05 — Android Build Sync](06-android-build-sync.md)

## Premissas e rastreabilidade

- Sistema hospedeiro: Windows.
- Terminal de desenvolvimento Linux: Ubuntu executado no WSL 2.
- Aplicação de referência: `slideshow-app`, localizada no ambiente Linux em `~/projects/ionic/slideshow-app`.
- Stack observada no projeto: Ionic, Angular, Node.js, Capacitor e Android.
- O histórico confirma a instalação do APK de debug por ADB, com resultado `Success`.
- O histórico disponível não fixa todas as versões de Windows, Ubuntu, Docker Desktop, Android Studio, SDK ou dependências. Por isso, este guia não inventa números de versão: registre os valores efetivos durante a execução.

## Como usar

Siga os documentos na ordem. Em cada etapa, execute os comandos no terminal indicado e valide o resultado antes de avançar. Comandos do PowerShell e do Ubuntu não são intercambiáveis.

> **Importante:** caminhos como `~/projects/ionic/slideshow-app` pertencem ao Ubuntu/WSL. Caminhos como `C:\...` pertencem ao Windows.
