# Publicar a ASTRA em astra.ai

Domínios escolhidos:
- Web: https://astra.ai
- API: https://api.astra.ai

O pacote agora contém arquivos de configuração de deploy para Vercel (Web) e Render (API), além de uma cópia pronta da Web em `deploy/web/index.html`.

## Publicar a API no Render
1. Envie o projeto para um repositório Git privado.
2. Crie um Blueprint no Render usando `deploy/render.yaml`.
3. Aguarde o serviço `astra-api` ficar saudável em `/health`.
4. Em Settings > Custom Domains, adicione `api.astra.ai`.
5. Copie os registros DNS que o Render mostrar e configure-os no provedor onde o domínio está registrado.
6. Aguarde o HTTPS ficar ativo.
7. Verifique `https://api.astra.ai/health`.

O Blueprint configura `JWT_SECRET` gerado pelo Render, CORS para `https://astra.ai` e `https://www.astra.ai`, e disco persistente para os dados.

## Publicar a Web na Vercel
1. Importe o repositório na Vercel.
2. Configure `deploy/web` como Root Directory, Framework Preset `Other`, sem Build Command e Output Directory `.`.
3. Em Settings > Domains, adicione `astra.ai` e, opcionalmente, `www.astra.ai`.
4. Copie os registros DNS exibidos pela Vercel para o provedor do domínio.
5. Aguarde a validação e o certificado HTTPS.

A tela de login da Web já vem configurada para usar `https://api.astra.ai`. O App mobile também usa esse endereço como padrão.

## Testes antes de divulgar
- `https://api.astra.ai/health` deve responder com `status: ok`.
- `https://astra.ai` deve mostrar a tela de login.
- Criar conta, sair e entrar novamente.
- Testar a partir de uma rede externa e de um celular.

## Limitações importantes
Não consigo alterar DNS, criar hospedagem ou publicar os domínios sem acesso autorizado às contas do registrador e dos serviços de hospedagem. Os arquivos de deploy estão preparados, mas os domínios não ficam ativos automaticamente.

Antes de abrir cadastro ao público, migre o armazenamento JSON para banco de dados gerenciado e coloque chamadas aos modelos atrás de um proxy no servidor. Não coloque chaves de IA compartilhadas no JavaScript da Web.

## Login social (Google, Facebook e GitHub)
A tela Web exibe os três provedores, mas eles ficam desativados nesta versão. O fluxo OAuth completo ainda precisa ser implementado no backend e cada aplicativo precisa ser registrado no console do respectivo provedor, com Client ID, Client Secret e URLs de callback. Não é seguro simular um login social ou aceitar apenas um nome de usuário vindo do navegador.
