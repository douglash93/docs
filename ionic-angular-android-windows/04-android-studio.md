# 04 — Configuração do Android e Android Studio

## Objetivo

Preparar as ferramentas Android necessárias para compilar a aplicação Ionic/Angular empacotada com Capacitor e gerar um APK instalável.

## 1. Instalar o Android Studio no Windows

1. Baixe o Android Studio pelo site oficial: <https://developer.android.com/studio>.
2. Execute o instalador.
3. Inclua os componentes recomendados pelo assistente, especialmente Android SDK, Android SDK Platform-Tools e Android SDK Build-Tools.
4. Abra o Android Studio e conclua o assistente inicial.
5. Aguarde o download dos componentes selecionados.

A instalação no Windows é a opção adotada neste fluxo. O projeto pode permanecer no Ubuntu/WSL, mas ferramentas Android e acesso ao dispositivo precisam estar configurados de maneira coerente entre os ambientes.

## 2. Conferir SDK e ferramentas

No Android Studio, abra **Tools → SDK Manager** (ou a opção equivalente na tela inicial).

Confira:

- Android SDK Location.
- Pelo menos uma Android SDK Platform compatível com o projeto.
- Android SDK Build-Tools.
- Android SDK Platform-Tools (inclui `adb`).
- Command-line Tools, quando necessários.

Anote o caminho efetivo do SDK exibido no Android Studio. Não copie um caminho de exemplo sem confirmar a localização real da instalação.

## 3. Configurar variáveis de ambiente no Windows

Se for utilizar `adb` no PowerShell, inclua a pasta `platform-tools` do SDK no `Path` do usuário ou do sistema.

Exemplo de caminho comum (confirme no SDK Manager):

```text
%LOCALAPPDATA%\Android\Sdk\platform-tools
```

Abra um novo PowerShell e valide:

```powershell
adb version
```

Se o comando não for reconhecido, confirme o caminho no SDK Manager e revise a variável `Path`.

## 4. Preparar o projeto Ionic para Android

No Ubuntu, entre no projeto:

```bash
cd ~/projects/ionic/slideshow-app
```

Confirme que Capacitor está configurado no projeto:

```bash
cat package.json
```

Se o projeto ainda não tiver a plataforma Android adicionada, siga a documentação da versão de Capacitor instalada. Em projetos que utilizam Capacitor, os comandos usuais são:

```bash
npm install @capacitor/android
npx cap add android
```

Não repita `cap add android` se a pasta/plataforma Android já existir. Para sincronizar alterações web e plugins nativos:

```bash
npm run build
npx cap sync android
```

O script de build deve ser confirmado no `package.json`; em alguns projetos Ionic, o comando pode ser `ionic build` em vez de `npm run build`.

## 5. Abrir o projeto Android no Android Studio

A pasta nativa normalmente fica em:

```text
~/projects/ionic/slideshow-app/android
```

Abra o projeto Android pelo Android Studio. Se o projeto estiver no filesystem do WSL, utilize o fluxo de abertura/importação suportado pela versão instalada do Android Studio. Evite manter cópias divergentes do mesmo projeto em diretórios diferentes.

Aguarde a sincronização do Gradle e a resolução de dependências. Se houver erro, leia a primeira falha real do Gradle, não apenas a última linha resumida.

## 6. Compatibilidade de ambiente

O Android Studio, o SDK, o JDK e o Gradle precisam ser compatíveis com a versão do projeto Capacitor/Android. Quando ocorrer falha de build:

1. Leia a mensagem completa.
2. Identifique se o problema está no JDK, Gradle, Android Gradle Plugin ou SDK.
3. Confira os requisitos oficiais da versão do Capacitor usada.
4. Ajuste uma variável por vez e execute novamente.

Não atualize indiscriminadamente Gradle, plugins e SDK sem conferir a matriz de compatibilidade.

## 7. Checklist de conclusão

- [ ] Android Studio instalado e iniciado.
- [ ] SDK Manager acessível.
- [ ] Android SDK Platform instalada.
- [ ] Platform-Tools e Build-Tools instalados.
- [ ] `adb version` funciona no terminal em que será utilizado.
- [ ] Plataforma Android do Capacitor existe no projeto.
- [ ] `npx cap sync android` termina sem erro.
- [ ] Projeto Android abre e sincroniza no Android Studio.

## Próxima etapa

Com o projeto Android sincronizado, prossiga para [05 — APK, ADB e debug em dispositivo](05-apk-debug-android.md).
