# ASTRA AI 0.8.0

## Entregue nesta versão
- Web bloqueada por tela de login/cadastro até autenticação bem-sucedida.
- App mobile com tela de login/cadastro e campo de servidor API.
- API com bcrypt (custo 12), JWT com expiração de 12 horas, rate limit em autenticação, Helmet, CORS configurável e validação de entrada.
- Segredo JWT obrigatório em produção.
- Configuração de origem permitida por `CORS_ORIGINS`.
- Guia de publicação pública.

## Ainda necessário antes de abrir ao público
- Hospedar Web e API, configurar domínio e HTTPS. Nenhum link público foi provisionado.
- Migrar arquivo JSON para PostgreSQL para escalabilidade/concorrência.
- Proxy de IA no servidor, armazenamento seguro de credenciais de provedor e cotas por usuário.
- Recuperação de senha, verificação de e-mail, MFA opcional, termos e política de privacidade.
- Testes completos do app em dispositivos Android/iOS.

## Segurança
O login é simples e tem poucas telas. A segurança fica principalmente no backend: hash de senha, sessão expirada, rate limit, cabeçalhos de segurança e CORS. O arquivo de dados deve ficar em armazenamento persistente privado.
