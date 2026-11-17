# ASTRA CLI 0.4.0

Requer Node.js 20 ou superior.

Na pasta `cli`, execute `npm.cmd link` no Windows para registrar o comando `astra`. Depois, execute `astra`.

- `/config`: configura endpoint, chave e modelo OpenRouter.
- `/model code`: seleciona ASTRA CODE.
- `/files`, `/read`: inspeciona arquivos no diretório atual.
- `/write`: grava arquivo somente após confirmação.
- `/run`: executa comando somente após confirmação explícita.

A chave fica em `~/.astra/config.json`. Proteja sua conta e não compartilhe esse arquivo. A CLI não controla mouse, teclado ou aplicativos gráficos. Ela oferece leitura/gravação explícita de arquivos e execução de comandos autorizada pelo usuário.
