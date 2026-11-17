# ASTRA AI — roadmap técnico

## Etapa 1 — Base (este pacote)
- Monorepo npm
- Web React/Vite
- Mobile Expo
- CLI Node/TypeScript
- API Express
- Contratos compartilhados

## Etapa 2 — Serviços reais
- Definir provedor de inferência e política de chaves.
- Implementar autenticação e autorização no servidor.
- PostgreSQL + migrações.
- Persistência de conversas e projetos.
- Contratos versionados entre Web, Mobile, CLI e API.

## Etapa 3 — ASTRA CORE
- Model registry honesto: registrar apenas modelos realmente acessíveis.
- Model router com limites, timeouts e telemetria sem segredos.
- Planner, executor e verificador.
- Aprovação para ações destrutivas e efeitos externos.

## Etapa 4 — ASTRADEV
- Ferramentas de leitura/edição restritas ao workspace.
- Diff antes de gravar alterações.
- Executor de comandos com lista de permissões e aprovação.
- Testes em CMD, PowerShell 5.1 e PowerShell 7+.

## Etapa 5 — Produto
- Web completa, app Android, sincronização e publicação.
- Testes automatizados, revisão de segurança e acessibilidade.
- Assinatura de código para distribuição Windows, se houver binário.

Cada etapa precisa de implementação e testes reais antes de ser declarada concluída.
