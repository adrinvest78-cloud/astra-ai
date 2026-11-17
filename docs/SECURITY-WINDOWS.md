# Segurança no Windows

Este pacote contém código-fonte e configuração de tarefas do Visual Studio Code. Não inclui arquivos `.cmd`, `.bat`, `.ps1` ou `.exe`.

O Smart App Control é uma proteção do Windows. Não existe uma alteração de código que garanta que todo arquivo ou ferramenta será aceito: reputação, assinatura, origem do arquivo, versão do Windows e políticas locais podem influenciar o resultado.

Práticas adotadas:
- sem executáveis próprios incluídos;
- sem scripts PowerShell codificados ou ofuscados;
- sem download e execução de payloads remotos;
- sem elevação automática;
- sem alteração de Defender, SmartScreen ou Smart App Control;
- sem comandos destrutivos;
- o comando `init` da CLI cria um arquivo novo e não sobrescreve um existente.

As tarefas do VS Code chamam o npm instalado localmente para instalar dependências e iniciar serviços. Elas são visíveis em `.vscode/tasks.json` e podem ser inspecionadas antes da execução.

Se o Windows mostrar um alerta, não desative a proteção. Verifique a origem dos programas e consulte o suporte oficial do Windows.
