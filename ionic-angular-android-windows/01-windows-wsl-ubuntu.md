# 01 — Preparação do Windows, WSL 2 e Ubuntu

## Objetivo

Preparar o Windows para executar uma distribuição Linux pelo WSL 2. Esta etapa deve ser concluída antes de instalar e configurar o Docker Desktop.

## 1. Preparar o Windows Update

Esta etapa merece atenção especial: durante a preparação do ambiente, o Windows Update foi um ponto de bloqueio e consumiu tempo até que as atualizações pendentes fossem instaladas.

1. Abra **Configurações → Windows Update**.
2. Selecione **Verificar se há atualizações**.
3. Instale as atualizações disponíveis, inclusive atualizações cumulativas e componentes necessários.
4. Reinicie o computador quando solicitado.
5. Volte ao Windows Update e verifique novamente.
6. Repita o ciclo até não haver atualizações pendentes que exijam instalação ou reinicialização.

Não trate uma reinicialização como prova de que o processo terminou. Após reiniciar, volte à tela do Windows Update e confirme o estado.

### Se o Windows Update ficar travado

- Aguarde um período razoável quando o sistema indicar que está baixando ou instalando.
- Reinicie apenas quando o Windows solicitar ou quando o processo estiver claramente sem progresso.
- Após reiniciar, verifique novamente se há atualizações pendentes.
- Não avance para uma sequência de alterações no WSL enquanto o próprio Windows ainda estiver aguardando atualizações ou reinicializações.
- Se continuar falhando, registre o código de erro exibido e consulte a solução oficial da Microsoft para aquele código.

## 2. Verificar os requisitos de virtualização

O WSL 2 depende da plataforma de máquina virtual e da virtualização de hardware.

1. Abra o Gerenciador de Tarefas.
2. Acesse **Desempenho → CPU**.
3. Verifique se **Virtualização** aparece como habilitada.
4. Se estiver desabilitada, será necessário habilitá-la no firmware UEFI/BIOS do equipamento. A opção costuma ter nome relacionado a Intel VT-x/VT-d ou AMD-V/SVM, dependendo do fabricante.

Não altere opções de firmware sem identificar corretamente o equipamento e a opção correspondente.

## 3. Verificar os recursos opcionais do Windows

Abra o **PowerShell como Administrador** e execute:

```powershell
$features = @(
    "Microsoft-Windows-Subsystem-Linux",
    "VirtualMachinePlatform"
)

foreach ($feature in $features) {
    Get-WindowsOptionalFeature -Online -FeatureName $feature |
        Select-Object FeatureName, State, RestartRequired
}
```

Os dois recursos relevantes são:

- `Microsoft-Windows-Subsystem-Linux`
- `VirtualMachinePlatform`

Se algum estiver desabilitado, habilite-o:

```powershell
dism.exe /online /enable-feature /featurename:Microsoft-Windows-Subsystem-Linux /all /norestart
dism.exe /online /enable-feature /featurename:VirtualMachinePlatform /all /norestart
```

Reinicie o Windows após habilitar os recursos.

## 4. Instalar ou atualizar o WSL

No PowerShell como Administrador:

```powershell
wsl --install
```

Para instalar uma distribuição específica, quando necessário:

```powershell
wsl --list --online
wsl --install -d Ubuntu
```

Se o WSL já estiver instalado:

```powershell
wsl --update
wsl --status
```

A disponibilidade do nome exato da distribuição pode variar. Use `wsl --list --online` para conferir as opções oferecidas pelo próprio sistema.

## 5. Validar a distribuição Ubuntu

Depois da instalação, abra o Ubuntu pelo menu Iniciar. Na primeira inicialização, informe um nome de usuário Linux e uma senha.

No terminal Ubuntu:

```bash
whoami
pwd
uname -a
```

Atualize os pacotes:

```bash
sudo apt update
sudo apt upgrade -y
```

No PowerShell, confirme que a distribuição está usando WSL 2:

```powershell
wsl --list --verbose
```

A coluna `VERSION` deve mostrar `2` para a distribuição Ubuntu. Se necessário:

```powershell
wsl --set-version Ubuntu 2
```

Se o nome exibido pela listagem for diferente de `Ubuntu`, use exatamente o nome apresentado.

## 6. Estrutura de trabalho no Ubuntu

A aplicação de referência foi trabalhada no sistema de arquivos Linux, sob:

```bash
~/projects/ionic/slideshow-app
```

Crie a estrutura-base, se ainda não existir:

```bash
mkdir -p ~/projects/ionic
cd ~/projects/ionic
```

É recomendável manter o código de projetos Linux no sistema de arquivos da distribuição WSL, em vez de trabalhar diretamente em `/mnt/c`, especialmente para fluxos intensivos em arquivos e ferramentas Node.js.

## 7. Checklist de conclusão

- [ ] Windows Update sem atualizações/reinicializações pendentes.
- [ ] Virtualização habilitada.
- [ ] `Microsoft-Windows-Subsystem-Linux` habilitado.
- [ ] `VirtualMachinePlatform` habilitado.
- [ ] `wsl --status` executa sem erro.
- [ ] Ubuntu instalado e inicializado.
- [ ] `wsl --list --verbose` mostra Ubuntu na versão 2.
- [ ] `sudo apt update` e `sudo apt upgrade` concluídos.

## Problemas e observações

**O Windows Update atrasou a preparação:** não pule esta etapa. Conclua as atualizações e reinicializações antes de investigar problemas de WSL; isso reduz variáveis durante o diagnóstico.

**Ubuntu aparece como WSL 1:** converta a distribuição com `wsl --set-version <NomeDaDistribuição> 2` e valide novamente com `wsl -l -v`.

## Próxima etapa

Com Windows, WSL 2 e Ubuntu validados, prossiga para [02 — Docker Desktop e integração com Ubuntu](02-docker-windows-ubuntu.md).
