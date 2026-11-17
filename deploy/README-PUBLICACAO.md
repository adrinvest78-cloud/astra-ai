# Publicação ASTRA em astra.ai

## Domínios definidos
- Web: https://astra.ai
- API: https://api.astra.ai

## 1. Publicar a API (Render)
1. Envie o repositório para um repositório Git privado.
2. No Render, crie um Blueprint usando `deploy/render.yaml`.
3. Aguarde o serviço `astra-api` ficar saudável em `/health`.
4. Em Settings > Custom Domains, adicione `api.astra.ai`.
5. Copie os registros DNS que o Render mostrar. Configure-os no provedor onde o domínio `astra.ai` está registrado.
6. Aguarde o certificado TLS/HTTPS ficar ativo.
7. Confirme que `https://api.astra.ai/health` responde com `status: ok`.
8. No painel do serviço, confira se `CORS_ORIGINS` contém `https://astra.ai,https://www.astra.ai`.

## 2. Publicar a Web (Vercel)
1. Importe o mesmo repositório na Vercel.
2. Configure `deploy/web` como Root Directory, Framework Preset `Other`, sem Build Command e Output Directory `.`.
3. Em Settings > Domains, adicione `astra.ai` e, se quiser, `www.astra.ai`.
4. A Vercel mostrará os registros DNS específicos. Copie exatamente esses registros para o provedor do domínio.
5. Aguarde a validação e o HTTPS.
6. A tela de login já aponta por padrão para `https://api.astra.ai`.

## 3. Teste obrigatório
- Abra https://astra.ai
- Crie uma conta de teste.
- Saia e entre novamente.
- Confirme `https://api.astra.ai/health`.
- Teste a partir de uma rede externa e de um celular.

## Atenção
Não consigo alterar DNS, criar hospedagem ou publicar o site sem acesso autorizado às contas do registrador do domínio e dos serviços de hospedagem. O pacote deixa a estrutura preparada, mas não significa que os domínios já estejam ativos.

Antes de abrir cadastro ao público, migre o armazenamento JSON para banco de dados gerenciado e coloque as chamadas aos modelos atrás de um proxy no servidor. Não coloque chaves de IA compartilhadas no JavaScript da Web.
