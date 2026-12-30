# 02 — Docker no Windows e integração com Ubuntu

## Objetivo

Instalar o Docker Desktop no Windows e habilitar o uso do Docker a partir do terminal Ubuntu no WSL 2.

## 1. Instalar o Docker Desktop

1. Baixe o instalador no site oficial: <https://docs.docker.com/desktop/setup/install/>.
2. Execute o instalador para Windows.
3. Quando a instalação oferecer a opção de backend, utilize o mecanismo baseado em WSL 2.
4. Conclua a instalação e reinicie ou encerre/inicie a sessão conforme solicitado.
5. Abra o Docker Desktop e aguarde até que o mecanismo Docker esteja em execução.

O Docker Desktop é a aplicação de gerenciamento no Windows. O Docker Engine disponibiliza a execução dos containers, e o Docker CLI é a interface de linha de comando usada no terminal.

## 2. Confirmar o backend WSL 2

No Docker Desktop:

1. Abra **Settings**.
2. Entre em **General**.
3. Confirme que a opção **Use the WSL 2 based engine** está habilitada.
4. Aplique as alterações se necessário.

Os nomes podem variar ligeiramente conforme a versão do Docker Desktop.

## 3. Habilitar a integração com Ubuntu

No Docker Desktop:

1. Abra **Settings → Resources → WSL Integration**.
2. Habilite a integração com a distribuição Ubuntu instalada.
3. Aplique e reinicie o Docker Desktop, se solicitado.

A integração permite executar o Docker CLI no Ubuntu e encaminhar os comandos para o mecanismo gerenciado pelo Docker Desktop. Em uma configuração com Docker Desktop, não é necessário instalar um segundo Docker Engine dentro da distribuição Ubuntu.

## 4. Validar no Ubuntu

Abra o terminal Ubuntu e execute:

```bash
docker --version
docker compose version
docker info
```

Depois teste a execução de um container:

```bash
docker run hello-world
```

O teste deve baixar a imagem, criar e executar o container e apresentar uma mensagem confirmando que o Docker está funcionando.

Confira também:

```bash
docker ps
docker ps -a
```

## 5. Validar o acesso ao daemon

Se o comando Docker retornar erro de conexão com o daemon:

1. Confirme que o Docker Desktop está aberto e com o mecanismo em execução.
2. Confirme que o Ubuntu está habilitado em **WSL Integration**.
3. No PowerShell, confira a distribuição:

```powershell
wsl --list --verbose
```

4. Se necessário, reinicie o WSL:

```powershell
wsl --shutdown
```

5. Abra novamente o Docker Desktop, aguarde a inicialização e reabra o Ubuntu.

Evite instalar e iniciar outro daemon Docker dentro do Ubuntu enquanto estiver usando a integração do Docker Desktop, pois isso pode criar uma configuração duplicada e confusa.

## 6. Comandos de diagnóstico úteis

No Ubuntu:

```bash
which docker
docker context ls
docker info
docker ps
```

No PowerShell:

```powershell
wsl --status
wsl --list --verbose
```

## 7. Checklist de conclusão

- [ ] Docker Desktop instalado e iniciado no Windows.
- [ ] Backend WSL 2 habilitado.
- [ ] Integração com Ubuntu habilitada.
- [ ] `docker --version` funciona no Ubuntu.
- [ ] `docker compose version` funciona no Ubuntu.
- [ ] `docker info` consegue consultar o mecanismo.
- [ ] `docker run hello-world` termina com sucesso.

## Próxima etapa

Com o Docker acessível no Ubuntu, prossiga para [03 — Projeto Ionic inicial](03-projeto-ionic.md).
