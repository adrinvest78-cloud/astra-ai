#!/usr/bin/env node
import os from "node:os";
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { spawn } from "node:child_process";

const VERSION="0.5.0", HOME=path.join(os.homedir(),".astra"), CONFIG=path.join(HOME,"config.json"), DATA=path.join(HOME,"data.json");
const A="\x1b[0m",P="\x1b[38;5;141m",M="\x1b[38;5;213m",D="\x1b[38;5;245m",W="\x1b[97m",G="\x1b[38;5;120m",Y="\x1b[38;5;222m",R="\x1b[38;5;203m";
const c=(s,k)=>k+s+A;
const profiles={
spark:{name:"ASTRA SPARK",model:"openrouter/auto",system:"Você é ASTRA SPARK. Seja rápida, clara, objetiva e cordial. Priorize respostas curtas e passos acionáveis. Não invente fatos."},
fable:{name:"ASTRA FABLE",model:"openrouter/auto",system:"Você é ASTRA FABLE. Seja criativa, expressiva e natural. Ajude com ideias, escrita e comunicação. Não confunda criatividade com fatos."},
code:{name:"ASTRA CODE",model:"openrouter/auto",system:"Você é ASTRA CODE, especialista em engenharia de software. Analise requisitos, segurança, arquitetura, legibilidade e testes. Nunca afirme ter executado algo sem evidência."},
reason:{name:"ASTRA REASON",model:"openrouter/auto",system:"Você é ASTRA REASON. Seja analítica e cuidadosa. Separe fatos, hipóteses e incertezas. Apresente conclusões claras, sem revelar raciocínio privado."},
vision:{name:"ASTRA VISION",model:"openrouter/auto",system:"Você é ASTRA VISION. Ajude a interpretar imagens quando elas forem fornecidas e suportadas pelo modelo."},
apex:{name:"ASTRA APEX",model:"openrouter/auto",system:"Você é ASTRA APEX, coordenadora. Divida objetivos em etapas e integre resultados. Não alegue executar agentes em paralelo sem suporte."}
};
const defaults={apiUrl:"https://openrouter.ai/api/v1/chat/completions",apiKey:"",defaultModel:"openrouter/auto",models:{}};
function read(file,fallback){try{return JSON.parse(fs.readFileSync(file,"utf8"))}catch{return fallback}}
function write(file,obj){fs.mkdirSync(HOME,{recursive:true});fs.writeFileSync(file,JSON.stringify(obj,null,2),{mode:0o600});try{fs.chmodSync(file,0o600)}catch{}}
const config=()=>({...defaults,...read(CONFIG,{})}),data=()=>read(DATA,{projects:[],history:[]});
function mascot(){
 const rows=[
 "00111100",
 "01111110",
 "11211211",
 "11211211",
 "11111111",
 "01111110",
 "00100100",
 "01100110"
 ];
 const colors={"0":D,"1":P,"2":M};
 for(const row of rows){
  let line="   ";
  for(const bit of row) line+=bit==="0"?"  ":c("██",colors[bit]);
  console.log(line);
 }
}
function banner(){
 const cwd=process.cwd(),cfg=config(),model=cfg.defaultModel||"openrouter/auto";
 process.stdout.write("\x1b[2J\x1b[H");
 const width=Math.max(48,Math.min(process.stdout.columns||88,108));
 const line="─".repeat(width-4);
 console.log(c("  ╭"+line+"╮",P));
 console.log(c("  │",P)+"   "+c("ASTRA",W)+" "+c("CODE",M)+"  "+c("v"+VERSION,D)+ " ".repeat(Math.max(1,width-32)) + c("👾",P)+c("  │",P));
 console.log(c("  │",P));
 mascot();
 console.log(c("  │",P)+"   "+c("A coding partner built around your workflow.",D));
 console.log(c("  │",P)+"   "+c("MODEL",D)+"  "+c(model,W)+"   "+c("API",D)+"  "+c(cfg.apiKey?"CONNECTED":"NOT CONNECTED",cfg.apiKey?G:Y));
 console.log(c("  │",P)+"   "+c("WORKSPACE",D)+"  "+c(cwd,W));
 console.log(c("  │",P));
 console.log(c("  ╰"+line+"╯",P));
 console.log("");
 console.log("  "+c("✦",M)+" "+c("What are we building today?",W));
 console.log("  "+c("›",P)+" "+c("Type a task, or /help for commands.",D));
 console.log("");
 const left="  ▸ AUTO MODE   ·   SHIFT+TAB TO CYCLE   ·   /AGENTS";
 const right=cfg.apiKey?"API CONNECTED":"NOT LOGGED IN · /LOGIN";
 console.log(c(left,Y)+" ".repeat(Math.max(1,width-left.length-right.length-2))+c(right,cfg.apiKey?G:R));
 console.log("  "+c("MODEL PERSONALITY  "+(profiles.code.name)+"   ·   EFFORT "+(process.env.ASTRA_EFFORT||"MEDIUM"),D));
 console.log("");
}
async function hiddenPrompt(label){
 stdout.write(label);
 if(!stdin.isTTY || !stdin.setRawMode){const rl=createInterface({input:stdin,output:stdout});try{return await rl.question("")}finally{rl.close()}}
 return new Promise(resolve=>{
  let value="";const wasRaw=stdin.isRaw;readline.emitKeypressEvents(stdin);stdin.setRawMode(true);stdin.resume();
  const onKey=(str,key={})=>{
   if(key.name==="return"){cleanup();stdout.write("\n");resolve(value)}
   else if(key.name==="backspace"){value=value.slice(0,-1)}
   else if(key.ctrl&&key.name==="c"){cleanup();stdout.write("\n");resolve("")}
   else if(str && !key.ctrl && !key.meta)value+=str;
  };
  const cleanup=()=>{stdin.off("keypress",onKey);stdin.setRawMode(!!wasRaw);};
  stdin.on("keypress",onKey);
 });
}
async function login(){
 const cfg=config();console.log(c("\n  ASTRA · LOGIN",M));console.log(c("  A chave não será exibida enquanto você digita.",D));
 const key=await hiddenPrompt("  OpenRouter API key: ");
 if(!key.trim()){console.log(c("  Login cancelado.",Y));return}
 cfg.apiKey=key.trim();const endpoint=await ask("  Endpoint [Enter mantém]: ");if(endpoint.trim())cfg.apiUrl=endpoint.trim();
 const model=await ask("  Modelo [Enter mantém]: ");if(model.trim())cfg.defaultModel=model.trim();
 write(CONFIG,cfg);console.log(c("  ✓ Credencial salva localmente.",G));
}
async function ask(q){const rl=createInterface({input:stdin,output:stdout});try{return await rl.question(q)}finally{rl.close()}}
function help(){console.log(`
  ${c("COMANDOS",M)}
  /help                 Mostrar ajuda
  /login                Conectar ou trocar a chave (entrada invisível)
  /model [nome]         spark, fable, code, reason, vision, apex
  /models               Listar personalidades
  /mode                 Alternar auto / chat
  /agents               Ver perfis de agentes disponíveis
  /effort [low|medium|high]
  /status               Diagnóstico
  /project add <nome>   Criar projeto
  /projects             Listar projetos
  /files [pasta]        Listar arquivos
  /read <arquivo>       Ler arquivo de texto
  /write <arquivo>      Criar arquivo (confirmação)
  /run <comando>        Executar comando (confirmação)
  /clear                Limpar tela
  /exit                 Sair
`)}
function listModels(){for(const [k,p] of Object.entries(profiles))console.log(`  ${c("✦",P)} ${p.name.padEnd(14)} ${c(config().models[k]||p.model,D)}`)}
async function askYesNo(q){return (await ask(q+" (s/N) ")).trim().toLowerCase()==="s"}
async function apiChat(prompt,profile,history){
 const cfg=config();if(!cfg.apiKey)throw Error("Sem login. Digite /login para conectar sua API.");
 const model=cfg.models[profile]||cfg.defaultModel||profiles[profile].model;
 const res=await fetch(cfg.apiUrl,{method:"POST",headers:{"Authorization":"Bearer "+cfg.apiKey,"Content-Type":"application/json","HTTP-Referer":"http://localhost","X-Title":"ASTRA CODE"},body:JSON.stringify({model,messages:[{role:"system",content:profiles[profile].system},...history.slice(-18),{role:"user",content:prompt}],temperature:profile==="fable"?.85:.4})});
 const body=await res.json();if(!res.ok)throw Error(body?.error?.message||"HTTP "+res.status);return body?.choices?.[0]?.message?.content||"Sem resposta do provedor.";
}
async function main(){
 const args=process.argv.slice(2);if(args.includes("--version")||args.includes("-v"))return console.log(VERSION);if(args.includes("--help")||args.includes("-h"))return help();
 if(args[0]==="login")return login();if(args[0]==="status")return console.log("ASTRA CODE "+VERSION+"\n"+process.cwd()+"\nAPI: "+(config().apiKey?"conectada":"não conectada"));
 banner();let profile="code",mode="auto",effort="medium",history=data().history||[];
 console.log(c("  Digite sua tarefa ou use /help para ver os comandos.",D));
 const rl=readline.createInterface({input:stdin,output:stdout,terminal:true});rl.setPrompt(c("\n  ▸ astra › ",P));rl.prompt();
 for await(const raw of rl){
  const line=raw.trim();if(!line){rl.prompt();continue}
  try{
   if(line==="/exit"||line==="/quit"){console.log(c("\n  Até logo! 👾",P));break}
   else if(line==="/help")help();
   else if(line==="/clear"){banner()}
   else if(line==="/login"){rl.pause();await login();rl.resume()}
   else if(line==="/status")console.log("ASTRA CODE "+VERSION+"\nDiretório: "+process.cwd()+"\nAPI: "+(config().apiKey?"conectada":"não conectada")+"\nPerfil: "+profiles[profile].name+"\nModo: "+mode+"\nEsforço: "+effort);
   else if(line==="/models")listModels();
   else if(line.startsWith("/model")){const k=line.split(/\s+/)[1];if(!k)console.log("Atual: "+profiles[profile].name);else if(!profiles[k])console.log("Use: "+Object.keys(profiles).join(", "));else{profile=k;console.log(c("  ✓ "+profiles[k].name,G))}}
   else if(line==="/mode"){mode=mode==="auto"?"chat":"auto";console.log(c("  Modo: "+mode,Y))}
   else if(line.startsWith("/effort")){const v=line.split(/\s+/)[1];if(["low","medium","high"].includes(v))effort=v;console.log("  Esforço: "+effort)}
   else if(line==="/agents")console.log("  ARCHITECT · BACKEND · FRONTEND · MOBILE · TEST · SECURITY · RESEARCH · DEVOPS\n  Perfis disponíveis. Orquestração autônoma está em desenvolvimento.");
   else if(line.startsWith("/project add ")){const d=data();d.projects.push({name:line.slice(12).trim(),created:new Date().toISOString()});write(DATA,d);console.log(c("  ✓ Projeto salvo.",G))}
   else if(line==="/projects")console.log(data().projects.map((p,i)=>`${i+1}. ${p.name}`).join("\n")||"  Nenhum projeto.");
   else if(line==="/pwd")console.log(process.cwd());
   else if(line.startsWith("/files")){const dir=path.resolve(line.split(/\s+/).slice(1).join(" ")||".");console.log(fs.readdirSync(dir,{withFileTypes:true}).map(x=>(x.isDirectory()?"📁 ":"   ")+x.name).join("\n"))}
   else if(line.startsWith("/read ")){const f=path.resolve(line.slice(6).trim());if(fs.statSync(f).size>200000)throw Error("Arquivo maior que 200 KB.");console.log(fs.readFileSync(f,"utf8"))}
   else if(line.startsWith("/write ")){const f=path.resolve(line.slice(7).trim());rl.pause();const content=await ask("  Conteúdo em uma linha: ");if(await askYesNo("  Confirmar gravação em "+f+"?")){fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,content);console.log(c("  ✓ Gravado.",G))}else console.log("  Cancelado.");rl.resume()}
   else if(line.startsWith("/run ")){const cmd=line.slice(5);rl.pause();if(await askYesNo("  Executar comando: "+cmd+"?"))await new Promise(resolve=>{const p=spawn(cmd,{shell:true,stdio:"inherit",cwd:process.cwd()});p.on("close",resolve);p.on("error",e=>{console.log(e.message);resolve()})});else console.log("  Cancelado.");rl.resume()}
   else {process.stdout.write(c("\n  "+profiles[profile].name+" · "+(config().models[profile]||config().defaultModel)+"\n  ",D));const answer=await apiChat(line,profile,history);console.log("\n"+answer+"\n");history.push({role:"user",content:line},{role:"assistant",content:answer});history=history.slice(-40);const d=data();d.history=history;write(DATA,d)}
  }catch(e){console.log(c("  Erro: "+e.message,R))}
  rl.prompt();
 }
 rl.close();
}
main().catch(e=>{console.error(c("Erro: "+e.message,R));process.exitCode=1});
