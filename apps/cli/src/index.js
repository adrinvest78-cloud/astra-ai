#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const args = process.argv.slice(2);
const version = '0.1.0';

const MODELS = [
  { id: 'astra-spark', name: 'ASTRA SPARK', role: 'Respostas rápidas e tarefas simples', state: 'planejado' },
  { id: 'astra-fable', name: 'ASTRA FABLE', role: 'Criatividade, escrita e conteúdo', state: 'planejado' },
  { id: 'astra-code', name: 'ASTRA CODE', role: 'Programação, análise e depuração de código', state: 'planejado' },
  { id: 'astra-reason', name: 'ASTRA REASON', role: 'Raciocínio, planejamento e análise complexa', state: 'planejado' },
  { id: 'astra-vision', name: 'ASTRA VISION', role: 'Interpretação de imagens e visão computacional', state: 'planejado' },
  { id: 'astra-apex', name: 'ASTRA APEX', role: 'Coordenação e integração da família ASTRA', state: 'planejado' }
];

const AGENTS = [
  { id: 'architect', name: 'AGENT ARCHITECT', role: 'Arquitetura e estrutura do sistema' },
  { id: 'backend', name: 'AGENT BACKEND', role: 'APIs, banco de dados e serviços' },
  { id: 'frontend', name: 'AGENT FRONTEND', role: 'Interfaces e experiência do usuário' },
  { id: 'ai', name: 'AGENT AI', role: 'Modelos, inferência e inteligência artificial' },
  { id: 'training', name: 'AGENT TRAINING', role: 'Datasets, treinamento e avaliação' },
  { id: 'code', name: 'AGENT CODE', role: 'Programação e revisão de código' },
  { id: 'security', name: 'AGENT SECURITY', role: 'Segurança e proteção' },
  { id: 'test', name: 'AGENT TEST', role: 'Testes automatizados e validação' },
  { id: 'research', name: 'AGENT RESEARCH', role: 'Pesquisa técnica e documentação' },
  { id: 'mobile', name: 'AGENT MOBILE', role: 'Aplicativo Android' },
  { id: 'devops', name: 'AGENT DEVOPS', role: 'Infraestrutura, instalação e implantação' },
  { id: 'design', name: 'AGENT DESIGN', role: 'Identidade visual e experiência de uso' }
];

const help = `ASTRADEV ${version}
Agente de desenvolvimento ASTRA — base inicial

Uso:
  astradev --help
  astradev --version
  astradev doctor
  astradev status
  astradev models
  astradev agents
  astradev init [pasta]

Comandos:
  doctor       Verifica Node.js, npm e pasta atual
  status       Exibe diagnóstico do sistema e da API ASTRA
  models       Lista a família de modelos ASTRA e seus estados
  agents       Lista os agentes planejados do ecossistema ASTRA
  init         Cria um arquivo ASTRA_PROJECT.md na pasta escolhida

Segurança:
  Esta versão não executa comandos arbitrários nem altera arquivos sem ação explícita.
`;
function report(message){ console.log(`[ASTRADEV] ${message}`); }

if(args.includes('--help') || args.includes('-h') || args.length===0){ console.log(help); process.exit(0); }
if(args.includes('--version') || args.includes('-v')){ console.log(version); process.exit(0); }

const command=args[0];

if(command==='doctor'){
  report(`Node ${process.version}`);
  report(`Sistema ${os.platform()} ${os.arch()}`);
  report(`Diretório ${process.cwd()}`);
  report('Diagnóstico básico concluído. Nenhum comando externo foi executado.');
} else if(command==='status'){
  const totalMem = os.totalmem();
  const freeMem = os.freemem();
  const memPercent = ((freeMem / totalMem) * 100).toFixed(1);
  report(`Node ${process.version}`);
  report(`Sistema ${os.platform()} ${os.arch()}`);
  report(`Memória total: ${(totalMem / 1024 / 1024 / 1024).toFixed(2)} GB`);
  report(`Memória livre: ${(freeMem / 1024 / 1024 / 1024).toFixed(2)} GB (${memPercent}%)`);
  report(`Diretório ${process.cwd()}`);
  report('Diagnóstico concluído.');
} else if(command==='models'){
  report('Família de modelos ASTRA (estados reais, sem treinamento próprio afirmado):');
  for (const m of MODELS) {
    console.log(`  ${m.id.padEnd(16)} | ${m.name.padEnd(16)} | ${m.state.padEnd(10)} | ${m.role}`);
  }
} else if(command==='agents'){
  report('Agentes planejados do ecossistema ASTRA:');
  for (const a of AGENTS) {
    console.log(`  ${a.id.padEnd(14)} | ${a.name.padEnd(24)} | ${a.role}`);
  }
} else if(command==='init'){
  const target=path.resolve(args[1] || '.');
  const file=path.join(target,'ASTRA_PROJECT.md');
  if(!fs.existsSync(target) || !fs.statSync(target).isDirectory()){
    console.error('Pasta de destino não encontrada.'); process.exit(2);
  }
  if(fs.existsSync(file)){
    console.error(`O arquivo já existe: ${file}. Nada foi sobrescrito.`); process.exit(3);
  }
  fs.writeFileSync(file, '# Projeto ASTRA\n\nDescreva aqui o objetivo, stack e instruções do projeto.\n', {flag:'wx'});
  report(`Arquivo criado: ${file}`);
} else {
  console.error(`Comando desconhecido: ${command}\nUse astradev --help.`);
  process.exit(1);
}
