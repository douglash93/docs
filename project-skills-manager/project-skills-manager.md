# Skills universais para projetos de software

Referência para projetos iniciados do zero com agentes como Codex e Claude Code. A seleção independe da linguagem e da stack. Revise as instruções de cada skill antes de instalar.

## 1. Base recomendada

| Skill | Quando usar | Prioridade |
|---|---|---|
| [agents-md-write](https://github.com/khasky/agent-skills) | Criar e atualizar o AGENTS.md com comandos e convenções reais | Alta |
| [design-doc-write](https://github.com/khasky/agent-skills) | Registrar requisitos, alternativas e decisões de arquitetura | Alta |
| [test-write](https://github.com/khasky/agent-skills) | Criar testes de comportamento e regressão | Alta |
| [code-review](https://github.com/khasky/agent-skills) | Revisar alterações antes de integrar | Alta |
| [bug-fix](https://github.com/khasky/agent-skills) | Reproduzir erros, investigar a causa e verificar a correção | Alta |
| [code-docs-write](https://github.com/khasky/agent-skills) | Documentar arquitetura, módulos, interfaces e operação conforme o código cresce | Alta, após existir código |

Os nomes acima seguem o repositório atual de Khasky. O antigo awesome-agent-skills foi arquivado. Confira a lista de dependências entre skills no README antes de instalar apenas uma delas.

## 2. Suas duas escolhas de documentação

| Skill | Papel |
|---|---|
| [awesome-code-docs](https://www.skills.sh/khasky/awesome-agent-skills/awesome-code-docs) | Nome anterior da skill de geração de documentação a partir do código. Na coleção atual, procure code-docs-write. |
| [technical-documentation](https://www.skills.sh/vincentkoc/vstack/technical-documentation) | Criação, revisão e auditoria de documentação técnica, navegação e consistência dos documentos. |

As duas podem se sobrepor. Minha sugestão é começar com a geração baseada no código e adicionar technical-documentation quando houver uma necessidade recorrente de revisão editorial ou auditoria da documentação. Evite executar as duas para reescrever os mesmos arquivos sem definir o escopo.

## 3. Complementares

| Skill | Fonte | Quando usar |
|---|---|---|
| brainstorming | obra/superpowers | Explorar requisitos e alternativas antes de uma mudança relevante |
| writing-plans | obra/superpowers | Dividir uma especificação em etapas verificáveis |
| code-standards | khasky/agent-skills | Definir ou revisar convenções de código |
| code-cleanup | khasky/agent-skills | Simplificar código preservando comportamento |
| code-explain | khasky/agent-skills | Entender rapidamente um repositório existente |

O brainstorming do Superpowers prevê apresentação e aprovação do design antes da implementação. Considere esse fluxo ao escolher a skill para tarefas pequenas.

## 4. Sob demanda

| Skill | Quando usar |
|---|---|
| architecture-audit | Avaliar limites de módulos e dependências |
| security-audit | Revisar riscos de segurança, segredos e autenticação |
| dependency-upgrade | Planejar e executar atualizações de dependências com validação |
| test-gap-audit | Identificar lacunas na cobertura de comportamentos |
| regression-sweep | Verificar regressões e comandos de validação |
| api-design | Planejar contratos HTTP quando houver API |

Essas skills estão em [khasky/agent-skills](https://github.com/khasky/agent-skills). Algumas alteram arquivos ou executam comandos. Leia as instruções e delimite a tarefa.

## 5. Comandos de instalação

Execute na raiz do projeto para uma instalação local. Os comandos são exemplos de seleção individual. Verifique as dependências indicadas pelo repositório antes de utilizá-las.

```bash
npx skills add https://github.com/khasky/agent-skills --skill agents-md-write
npx skills add https://github.com/khasky/agent-skills --skill design-doc-write
npx skills add https://github.com/khasky/agent-skills --skill test-write
npx skills add https://github.com/khasky/agent-skills --skill code-review
npx skills add https://github.com/khasky/agent-skills --skill bug-fix
npx skills add https://github.com/khasky/agent-skills --skill code-docs-write
```

Complementares de planejamento e documentação

```bash
npx skills add https://github.com/obra/superpowers --skill brainstorming
npx skills add https://github.com/obra/superpowers --skill writing-plans
npx skills add https://github.com/vincentkoc/vstack --skill technical-documentation
```

Para Codex e Claude Code, confira as opções de seleção de agentes no instalador. Evite instalar simultaneamente o plugin completo e as mesmas skills individualmente.

## 6. Fluxo de uso

| Etapa | Skills sugeridas |
|---|---|
| Entender o produto | brainstorming |
| Registrar decisões | design-doc-write |
| Preparar instruções do repositório | agents-md-write |
| Planejar entregas | writing-plans |
| Implementar e testar | test-write |
| Validar uma entrega | code-review |
| Corrigir defeitos | bug-fix |
| Documentar a evolução | code-docs-write |
| Preparar uma versão | security-audit, regression-sweep conforme o risco |

## 7. Adoção gradual

1. Comece com instruções do agente e decisões essenciais ao projeto.
2. Adicione testes e revisão desde as primeiras funcionalidades.
3. Gere documentação proporcional ao código existente.
4. Inclua auditorias conforme os riscos e a complexidade aumentarem.
5. Acrescente skills específicas da stack quando a tecnologia estiver definida.

O AGENTS.md deve conter comandos reais, limites e convenções do projeto. Skills fornecem procedimentos para tarefas específicas. Evite repetir o conteúdo completo de uma skill nas instruções permanentes.

## 8. Referências

- [Coleção Khasky](https://github.com/khasky/agent-skills)
- [Coleção Superpowers](https://github.com/obra/superpowers)
- [Technical documentation](https://www.skills.sh/vincentkoc/vstack/technical-documentation)
- [Padrão Agent Skills](https://agentskills.io/)

Nomes e comandos podem mudar. Consulte o README dos repositórios antes da instalação. Os comandos não foram executados neste levantamento.
