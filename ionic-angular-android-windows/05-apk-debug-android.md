# 05 — Geração do APK e debug em dispositivo Android

## Objetivo

Gerar um APK de debug, transferi-lo para um dispositivo Android físico e instalar a aplicação usando Android Debug Bridge (ADB).

## 1. Preparar o projeto

No Ubuntu:

```bash
cd ~/projects/ionic/slideshow-app
```

Gere os arquivos web e sincronize a plataforma Android:

```bash
npm run build
npx cap sync android
```

Se o script de build do projeto tiver outro nome, utilize o script definido em `package.json`.

## 2. Gerar o APK de debug

O APK pode ser gerado pelo Android Studio ou pelo Gradle Wrapper.

A partir da pasta `android`:

```bash
cd android
./gradlew assembleDebug
```

No Windows, se executar o wrapper diretamente no PowerShell, o arquivo correspondente é `gradlew.bat`. Use o terminal e o filesystem coerentes com o local em que o projeto está instalado.

O caminho de saída observado nesta jornada foi:

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

Confirme que o arquivo existe antes de tentar instalá-lo.

No Ubuntu:

```bash
ls -lh app/build/outputs/apk/debug/app-debug.apk
```

Se estiver dentro da pasta `android`. A partir da raiz do projeto:

```bash
ls -lh android/app/build/outputs/apk/debug/app-debug.apk
```

## 3. Preparar o dispositivo

1. No Android, habilite as opções de desenvolvedor.
2. Habilite **Depuração USB**.
3. Conecte o dispositivo ao computador por USB.
4. Desbloqueie a tela e aceite a autorização de depuração quando o Android apresentar a solicitação.
5. Use um cabo que suporte transferência de dados.

A habilitação de opções de desenvolvedor e depuração deve ser feita no próprio dispositivo e pode variar conforme fabricante e versão do Android.

## 4. Validar a conexão com ADB

No terminal em que o ADB está disponível:

```bash
adb version
adb devices
```

O dispositivo deve aparecer na listagem. Se aparecer como `unauthorized`, desbloqueie o aparelho e aceite a chave RSA. Se não aparecer, verifique cabo, porta USB, driver no Windows e disponibilidade do ADB no ambiente escolhido.

Evite executar comandos ADB em dois ambientes diferentes ao mesmo tempo sem entender como cada um acessa o dispositivo.

## 5. Instalar o APK

O comando efetivamente registrado no histórico foi executado no Ubuntu, a partir da raiz do projeto:

```bash
adb install --no-streaming -r -t android/app/build/outputs/apk/debug/app-debug.apk
```

Significado das opções:

- `install`: instala um APK no dispositivo conectado.
- `--no-streaming`: desativa a instalação por streaming.
- `-r`: reinstala preservando os dados do aplicativo quando possível.
- `-t`: permite instalar APK de teste.

Resultado registrado:

```text
Performing Push Install
android/app/build/outputs/apk/debug/app-debug.apk: 1 file pushed, 0 skipped.
Success
```

A saída `Success` confirmou que a instalação foi concluída naquele dispositivo.

## 6. Abrir e validar a aplicação

No dispositivo:

1. Localize o aplicativo instalado.
2. Abra-o.
3. Confirme se a tela inicial carrega.
4. Verifique os fluxos principais da aplicação.
5. Se houver falha, colete logs antes de tentar corrigir.

Comandos úteis:

```bash
adb devices
adb logcat
```

Para filtrar logs por um identificador conhecido, use filtros adequados ao pacote e à plataforma. Não descarte o log completo antes de identificar a origem da falha.

## 7. Gerar novamente após alterações

Quando houver mudanças no código web:

```bash
cd ~/projects/ionic/slideshow-app
npm run build
npx cap sync android
cd android
./gradlew assembleDebug
```

Depois instale novamente o APK:

```bash
adb install --no-streaming -r -t app/build/outputs/apk/debug/app-debug.apk
```

Esse último comando pressupõe que o terminal esteja na pasta `android`. Se estiver na raiz do projeto, use o caminho `android/app/build/outputs/apk/debug/app-debug.apk`.

## 8. Problemas comuns

### `adb` não é reconhecido

- Confirme a instalação de Android SDK Platform-Tools.
- Confira o `Path` do Windows ou a forma de disponibilizar `adb` no Ubuntu.
- Abra um novo terminal após alterar variáveis de ambiente.

### Dispositivo não aparece

- Confirme Depuração USB.
- Desbloqueie o dispositivo e aceite a autorização.
- Teste outro cabo/porta USB.
- No Windows, verifique o driver USB do fabricante, se aplicável.

### Dispositivo aparece como `unauthorized`

- Desbloqueie o aparelho.
- Aceite a solicitação de autorização RSA.
- Execute `adb devices` novamente.

### APK não encontrado

- Confirme que `assembleDebug` terminou com sucesso.
- Verifique o caminho relativo a partir do diretório atual.
- Confirme a existência do arquivo com `ls -lh`.

### Build Android falha

- Leia a primeira mensagem de erro relevante do Gradle.
- Confira JDK, Gradle, Android Gradle Plugin e SDK.
- Verifique a compatibilidade com a versão do Capacitor do projeto.

## 9. Checklist de conclusão

- [ ] Build web concluído.
- [ ] `npx cap sync android` concluído.
- [ ] `assembleDebug` concluído.
- [ ] `app-debug.apk` existe no caminho esperado.
- [ ] `adb devices` lista o dispositivo como autorizado.
- [ ] `adb install --no-streaming -r -t ...` retorna `Success`.
- [ ] Aplicação abre no dispositivo e foi validada.

## Resultado final da jornada

O histórico registra a instalação bem-sucedida do APK de debug no dispositivo Android por meio do ADB. A saída final foi `Success`, confirmando a conclusão da etapa de instalação.

A partir daqui, o ciclo de desenvolvimento consiste em alterar o código Ionic/Angular, gerar o build web, sincronizar o Capacitor, compilar o APK e instalá-lo novamente no dispositivo.
