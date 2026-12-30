# Agent Skills — Guia de Referência Angular + Ionic

**Revisão:** 30/12/2026  
**Objetivo:** reunir Agent Skills úteis para desenvolvimento de aplicações com Angular, Ionic e Capacitor, servindo como referência para configurar agentes de IA durante o desenvolvimento.

## Stack de referência

- Angular moderno
- Ionic Framework com Angular
- Capacitor
- Android como plataforma inicial
- TypeScript
- Agentes-alvo: Codex e Claude Code

**Catálogo:** https://www.skills.sh/  
**Critério de manutenção:** conferir o `SKILL.md`, a documentação do repositório e a compatibilidade com as versões do projeto antes de instalar. O catálogo pode mudar independentemente deste documento.

---

# 1. Skills recomendadas

## 1.1 Conjunto principal

Estas são as skills que formam a base recomendada para um projeto Ionic + Angular + Capacitor existente.

| Skill | Repositório | Prioridade | Responsabilidade |
|---|---|---:|---|
| `angular-developer` | [angular/skills](https://github.com/angular/skills) | Essencial | Angular: arquitetura, componentes, Signals, forms, DI, routing, testes e tooling |
| `ionic-app-development` | [capawesome-team/skills](https://github.com/capawesome-team/skills) | Essencial | Ionic geral: componentes, layout, temas, CLI e troubleshooting |
| `ionic-angular` | [capawesome-team/skills](https://github.com/capawesome-team/skills) | Essencial | Padrões específicos da integração Ionic + Angular, navegação e lifecycle |
| `capacitor-angular` | [capawesome-team/skills](https://github.com/capawesome-team/skills) | Essencial | Integração Angular + Capacitor, serviços, plugins, NgZone e lifecycle |

### 1.1.1 angular-developer

**Instalação:**

```bash
npx skills add https://github.com/angular/skills --skill angular-developer
```

**Finalidade:** gerar código Angular e orientar decisões arquiteturais de acordo com a versão instalada no projeto.

**Abrangência observada no skill atual:**
- Componentes, diretivas, templates e queries.
- Signals, `linkedSignal`, `resource` e `httpResource`.
- Dependency Injection e serviços.
- Formulários: Signal Forms, Reactive Forms e Template-driven Forms.
- Routing, SSR, prerendering e hydration.
- Acessibilidade, animações e estilos.
- Testes, Angular CLI e migrações.

**Quando utilizar:** praticamente toda tarefa de implementação ou revisão de código Angular. A skill orienta o agente a verificar a versão do Angular antes de recomendar APIs e a validar o resultado com build.

**Observação de versão:** a skill atual menciona Signal Forms como opção para novos formulários em Angular v22 ou superior. A estratégia de formulários deve sempre considerar a versão efetiva do projeto e o padrão já adotado nele.

Referência: https://github.com/angular/skills/tree/main/angular-developer

### 1.1.2 ionic-app-development

**Instalação:**

```bash
npx skills add https://github.com/capawesome-team/skills --skill ionic-app-development
```

**Finalidade:** referência geral para desenvolvimento com Ionic Framework, independente do framework de integração.

**Abrangência:**
- Componentes Ionic e suas APIs.
- Layout, temas, estilos e utilitários.
- Ionic CLI e fluxo de desenvolvimento.
- Troubleshooting.
- Orientações gerais para Ionic Angular, React e Vue.

**Quando utilizar:** construção e manutenção da interface Ionic, componentes visuais, layout, temas e dúvidas gerais do framework.

**Regra de roteamento:** quando a tarefa depender de padrões específicos do Angular — por exemplo, lifecycle integrado ao Angular ou arquitetura de páginas — complementar com `ionic-angular`.

Referência: https://github.com/capawesome-team/skills/tree/main/skills/ionic-app-development

### 1.1.3 ionic-angular

**Instalação:**

```bash
npx skills add https://github.com/capawesome-team/skills --skill ionic-angular
```

**Finalidade:** orientar padrões específicos de desenvolvimento Ionic com Angular.

**Abrangência descrita pelo repositório:**
- Navegação.
- Lifecycle hooks do Ionic.
- Formulários.
- Arquitetura standalone e NgModule.

**Quando utilizar:** implementação de páginas, navegação, integração do lifecycle do Ionic com componentes Angular e decisões arquiteturais próprias do Ionic Angular.

Referência: https://github.com/capawesome-team/skills/tree/main/skills/ionic-angular

### 1.1.4 capacitor-angular

**Instalação:**

```bash
npx skills add https://github.com/capawesome-team/skills --skill capacitor-angular
```

**Finalidade:** orientar padrões específicos para aplicações Capacitor desenvolvidas com Angular.

**Abrangência descrita pelo repositório:**
- Estrutura de projetos Angular com Capacitor.
- Uso de plugins em serviços e componentes Angular.
- Integração com `NgZone` para listeners de plugins.
- Lifecycle hooks, injeção de dependências e roteamento com deep links.
- Detecção de plataforma por ambiente.

**Quando utilizar:** criação de serviços de integração nativa, consumo de plugins, eventos nativos e tratamento de diferenças entre web e runtime nativo.

**Limite de responsabilidade:** não é a skill principal para criar um app Capacitor do zero, atualizar versões do Capacitor ou configurar um plugin específico.

Referência: https://github.com/capawesome-team/skills/tree/main/skills/capacitor-angular

---

## 1.2 Skills complementares

Instalar conforme a necessidade identificada no projeto. Evitar instalar várias skills que cobrem o mesmo domínio sem uma justificativa concreta.

| Skill | Repositório | Quando utilizar |
|---|---|---|
| `capacitor-expert` | capawesome-team/skills | Referência abrangente para arquitetura, CLI, plugins, plataformas e troubleshooting Capacitor |
| `capacitor-app-development` | capawesome-team/skills | Tarefas gerais de desenvolvimento, configuração e manutenção de app Capacitor |
| `capacitor-plugins` | capawesome-team/skills | Instalar, configurar e utilizar plugins Capacitor oficiais ou comunitários |
| `capacitor-mcp` | capawesome-team/skills | Configurar o MCP de documentação do Capacitor |
| `ionic-expert` | capawesome-team/skills | Referência abrangente Ionic; considerar apenas se a cobertura geral de `ionic-app-development` for insuficiente |
| `ionic-app-upgrades` | capawesome-team/skills | Migração entre versões principais do Ionic |
| `capacitor-app-upgrades` | capawesome-team/skills | Migração entre versões principais do Capacitor e integrações relacionadas |
| `ionic-app-creation` | capawesome-team/skills | Criar uma aplicação Ionic nova com integração de framework e Capacitor |
| `capacitor-app-creation` | capawesome-team/skills | Criar uma aplicação Capacitor do zero |
| `capacitor-android-dex-optimization` | capawesome-team/skills | Configurar otimização DEX/R8 para requisitos específicos de publicação Android |

### Escolha entre skills sobrepostas

- `ionic-app-development` + `ionic-angular` é a combinação preferida para o desenvolvimento cotidiano de Ionic Angular.
- `ionic-expert` é uma alternativa mais abrangente; não instalar automaticamente junto das duas anteriores sem avaliar sobreposição.
- `capacitor-angular` é a referência específica da integração Angular/Capacitor.
- `capacitor-expert` e `capacitor-app-development` têm escopos amplos que podem se sobrepor. Começar com `capacitor-expert` como referência geral e adicionar skills mais específicas, como `capacitor-plugins`, quando necessário.
- Skills de criação e upgrade são orientadas a tarefas pontuais; não precisam necessariamente permanecer instaladas em todos os projetos.

Catálogo Capawesome: https://github.com/capawesome-team/skills

## 1.3 Skill oficial Angular para criação de projetos

### angular-new-app

**Instalação:**

```bash
npx skills add https://github.com/angular/skills --skill angular-new-app
```

**Finalidade:** orientar a criação e estruturação de uma nova aplicação Angular usando Angular CLI.

**Quando utilizar:** criação de um projeto Angular novo. Para um projeto Ionic Angular, avaliar primeiro se o fluxo deve ser iniciado pelo Ionic CLI e pela skill `ionic-app-creation`, em vez de criar uma aplicação Angular genérica.

Referência: https://github.com/angular/skills

---

# 2. MCP — documentação dinâmica

Uma Agent Skill contém instruções e conhecimento que orientam o agente. Um servidor MCP disponibiliza ferramentas que o agente pode chamar durante a execução. Algumas skills do repositório Capawesome existem especificamente para configurar esses servidores MCP.

## 2.1 ionic-framework-mcp

**Instalação da skill de configuração:**

```bash
npx skills add https://github.com/capawesome-team/skills --skill ionic-framework-mcp
```

**Endpoint do servidor:**

```text
https://ionic-framework-mcp.capawesome.io/mcp
```

**Finalidade:** conectar o agente à documentação do Ionic Framework, incluindo referência de componentes e exemplos de uso.

**Capacidades documentadas:**
- Buscar documentação por palavra-chave.
- Obter páginas completas de documentação.
- Listar componentes e suas APIs.
- Obter exemplos por framework (`angular`, `react`, `vue` ou `javascript`).
- Consultar posts recentes do blog Ionic.

**Versões:** a documentação está disponível para Ionic Framework v9 (padrão) e v8. Configurar/solicitar a versão principal correspondente ao `@ionic/angular` ou `@ionic/core` do projeto.

**Quando utilizar:** consultas de APIs, propriedades, eventos, métodos, CSS Shadow Parts, CSS custom properties e exemplos oficiais de componentes Ionic.

**Importante:** `ionic-framework-mcp` é uma Agent Skill cujo objetivo é auxiliar a configurar o MCP. O servidor MCP é o endpoint remoto; não são a mesma coisa.

Referência: https://capawesome.io/docs/ai/mcp/ionic-framework/

## 2.2 capacitor-mcp

**Skill:** `capacitor-mcp` — disponível no repositório Capawesome.

**Finalidade:** configurar o servidor MCP de documentação do Capacitor, incluindo documentação atual e lista de plugins.

**Quando utilizar:** tarefas que dependam de APIs do Capacitor, disponibilidade de plugins e documentação atualizada do runtime nativo.

Referência: https://github.com/capawesome-team/skills

---

# 3. Configuração recomendada

## 3.1 Projeto Ionic + Angular + Capacitor existente

Começar com estas quatro skills:

1. `angular-developer`
2. `ionic-app-development`
3. `ionic-angular`
4. `capacitor-angular`

Adicionar `capacitor-expert` se houver trabalho frequente com configuração nativa, CLI, arquitetura ou troubleshooting do Capacitor.

## 3.2 Projeto novo

Avaliar o fluxo de criação antes de instalar:

- `ionic-app-creation`: criação de um app Ionic com framework e Capacitor.
- `capacitor-app-creation`: criação de um app Capacitor do zero.
- `angular-new-app`: criação de um app Angular genérico.

Não instalar todas automaticamente: escolher o fluxo correspondente à arquitetura desejada.

## 3.3 Configuração ampliada

Adicionar conforme o escopo:

- `capacitor-plugins` para integração com plugins.
- `ionic-framework-mcp` para consulta dinâmica da documentação Ionic.
- `capacitor-mcp` para consulta dinâmica da documentação Capacitor.
- `ionic-app-upgrades` e/ou `capacitor-app-upgrades` para migrações de versões principais.

---

# 4. Relação entre tarefas e skills

| Responsabilidade | Skill principal | Complemento, se necessário |
|---|---|---|
| Arquitetura Angular | `angular-developer` | — |
| Componentes, Signals e serviços Angular | `angular-developer` | — |
| Formulários Angular | `angular-developer` | `ionic-angular` para integração com componentes/formulários Ionic |
| Interface e componentes mobile | `ionic-app-development` | `ionic-angular` |
| Navegação e lifecycle Ionic Angular | `ionic-angular` | `ionic-app-development` |
| Integração Angular/Capacitor | `capacitor-angular` | `capacitor-expert` |
| Plugins Capacitor em Angular | `capacitor-angular` | `capacitor-plugins` |
| Configuração Android e troubleshooting nativo | `capacitor-expert` | skill específica do plugin, quando existir |
| Documentação Ionic atualizada | `ionic-framework-mcp` | Servidor MCP Ionic |
| Documentação Capacitor atualizada | `capacitor-mcp` | Servidor MCP Capacitor |
| Criação de app Ionic | `ionic-app-creation` | `ionic-app-development` |
| Criação de app Capacitor | `capacitor-app-creation` | `capacitor-expert` |
| Upgrade Ionic | `ionic-app-upgrades` | — |
| Upgrade Capacitor | `capacitor-app-upgrades` | — |

---

# 5. Considerações para o projeto de slideshow

Projeto de referência: aplicação Ionic + Angular para apresentação automática de fotos e vídeos de um álbum do Google Fotos, com Android como plataforma inicial.

| Funcionalidade | Área técnica | Skills relevantes |
|---|---|---|
| Estrutura da aplicação | Angular + Ionic | `angular-developer`, `ionic-app-development`, `ionic-angular` |
| Seleção de álbum | Integração com Google Photos | `angular-developer`; documentação oficial Google Photos |
| Seleção e obtenção de mídias | API/integração de mídia | `capacitor-angular`; skill específica de plugin, se aplicável |
| Reprodução de fotos e vídeos | HTML Media + Ionic | `ionic-app-development`, `ionic-angular` |
| Controle da apresentação | Angular Signals | `angular-developer` |
| Navegação entre mídias | Angular + Ionic | `ionic-angular`, `ionic-app-development` |
| Integração Android | Capacitor | `capacitor-angular`, `capacitor-expert` |
| Permissões e recursos nativos | Android + Capacitor | `capacitor-expert` e documentação oficial do plugin/API utilizado |
| Lifecycle e retomada da apresentação | Ionic + Capacitor | `ionic-angular`, `capacitor-angular` |

**Importante:** as skills Angular, Ionic e Capacitor não substituem a documentação oficial das APIs externas. Para Google Photos, permissões Android e acesso à mídia, consultar as documentações específicas e confirmar limitações atuais das APIs antes de definir a arquitetura.

---

# 6. Skills não recomendadas como dependências padrão

## 6.1 angular-best-practices

Repositório: https://github.com/alfredoperez/angular-best-practices

**Status:** arquivado em 28/03/2026. O próprio repositório informa que não é mais mantido e recomenda utilizar a skill oficial do Angular em `angular/skills`.

**Recomendação:** não instalar em novos projetos. Manter apenas como referência histórica, se necessário.

## 6.2 Áreas complementares ainda não validadas como skills específicas

Os nomes abaixo apareciam na versão anterior como se fossem skills disponíveis, mas não foram confirmados nesta revisão como skills atuais do catálogo oficial Angular/Capawesome:

- `angular-testing`
- `angular-performance`
- `angular-security`
- `rxjs`
- `SignalStore`

Esses tópicos continuam importantes, mas devem ser tratados como áreas de conhecimento. Antes de recomendar uma instalação, localizar uma skill concreta, conferir seu repositório, conteúdo e manutenção. `SignalStore`, em particular, é uma tecnologia/padrão de gerenciamento de estado, não deve ser listado como Agent Skill sem uma skill identificada com esse nome.

---

# 7. Referências oficiais e catálogos

- Catálogo de skills: https://www.skills.sh/
- Angular Skills: https://github.com/angular/skills
- Angular Developer: https://github.com/angular/skills/tree/main/angular-developer
- Capawesome Skills: https://github.com/capawesome-team/skills
- Ionic Framework MCP: https://capawesome.io/docs/ai/mcp/ionic-framework/
- Angular Documentation: https://angular.dev/
- Ionic Documentation: https://ionicframework.com/docs
- Capacitor Documentation: https://capacitorjs.com/docs
- Google Photos API: https://developers.google.com/photos

---

# 8. Critérios para adicionar ou atualizar skills

Antes de instalar ou atualizar uma skill, verificar:

- [ ] O repositório e o diretório da skill ainda existem?
- [ ] O `SKILL.md` possui `name` e `description` válidos?
- [ ] O nome e o comando de instalação correspondem ao catálogo/repositório atual?
- [ ] O repositório possui manutenção ativa ou uma justificativa para uso sem manutenção?
- [ ] A skill é compatível com as versões utilizadas no projeto?
- [ ] A skill possui documentação e exemplos úteis?
- [ ] Complementa as skills existentes sem duplicar instruções?
- [ ] Possui procedência confiável e licença identificável?
- [ ] Existem alertas de segurança ou instruções que executam comandos/scripts?
- [ ] A skill realmente é necessária para o escopo atual?

**Princípio:** priorizar poucas skills de qualidade, com responsabilidades bem definidas. Instalar especializações sob demanda e manter a documentação de roteamento no `AGENTS.md` e nas instruções específicas dos agentes.

**Atualização:** consultar os repositórios upstream periodicamente. O catálogo `skills.sh` é um índice útil, mas a fonte de verdade para conteúdo, escopo e instruções deve ser o repositório da skill.

---

*Documento de referência — Agent Skills para Angular + Ionic.*
