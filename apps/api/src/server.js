import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const app=express();
const PORT=Number(process.env.PORT||4310);
const HOST=process.env.HOST||'0.0.0.0';
const IS_PROD=process.env.NODE_ENV==='production';
const JWT_SECRET=process.env.JWT_SECRET;
if(IS_PROD && (!JWT_SECRET || JWT_SECRET.length<32)){
 console.error('[ASTRA] Configure JWT_SECRET com pelo menos 32 caracteres antes de iniciar em produção.');
 process.exit(1);
}
const SECRET=JWT_SECRET||'local-development-only-change-before-deploy-32chars';
const JWT_EXPIRES_IN='12h';
const allowedOrigins=(process.env.CORS_ORIGINS||'http://127.0.0.1:5173,http://localhost:5173,http://127.0.0.1:5500').split(',').map(x=>x.trim()).filter(Boolean);
const appUrl=process.env.APP_URL||'';
app.disable('x-powered-by');
app.use(helmet({crossOriginResourcePolicy:{policy:'cross-origin'}}));
app.use(cors({origin(origin,cb){
 if(!origin || (!IS_PROD && origin==='null') || allowedOrigins.includes(origin) || (appUrl && origin===appUrl)) return cb(null,true);
 return cb(new Error('Origem não autorizada pelo CORS'));
},methods:['GET','POST','OPTIONS'],allowedHeaders:['Content-Type','Authorization']}));
app.use(express.json({limit:'256kb'}));
app.use('/auth',rateLimit({windowMs:15*60*1000,limit:30,standardHeaders:'draft-7',legacyHeaders:false,message:{error:'Muitas tentativas. Aguarde alguns minutos.'}}));

const MEMORY_FILE=path.resolve(process.env.ASTRA_MEMORY_FILE||path.join(process.cwd(),'memory.json'));
function readMemory(){try{if(!fs.existsSync(MEMORY_FILE))return{users:{},conversations:{},projects:{},settings:{}};return JSON.parse(fs.readFileSync(MEMORY_FILE,'utf8'))}catch{return{users:{},conversations:{},projects:{},settings:{}}}}
function writeMemory(data){fs.mkdirSync(path.dirname(MEMORY_FILE),{recursive:true});const tmp=MEMORY_FILE+'.tmp';fs.writeFileSync(tmp,JSON.stringify(data,null,2),{mode:0o600});fs.renameSync(tmp,MEMORY_FILE);try{fs.chmodSync(MEMORY_FILE,0o600)}catch{}}
let store=readMemory();
const getUsers=()=>store.users||{};
function sign(user){return jwt.sign({userId:user.id},SECRET,{expiresIn:JWT_EXPIRES_IN,issuer:'astra-api',audience:'astra-client'})}
function auth(req,res,next){const token=(req.headers.authorization||'').replace(/^Bearer\s+/i,'');if(!token)return res.status(401).json({error:'Faça login para continuar.'});try{req.user=jwt.verify(token,SECRET,{issuer:'astra-api',audience:'astra-client'});next()}catch{return res.status(401).json({error:'Sessão expirada. Entre novamente.'})}}
function cleanUser(u){return{id:u.id,username:u.username,createdAt:u.createdAt}}
app.get('/health',(_req,res)=>res.json({name:'ASTRA API',status:'ok',version:'1.0.0',authentication:'enabled'}));
app.get('/auth/providers',(_req,res)=>res.json({providers:{google:false,facebook:false,github:false},message:'Login social ainda não foi configurado.'}));
app.post('/auth/register',async(req,res)=>{
 const username=String(req.body?.username||'').trim().toLowerCase();
 const password=String(req.body?.password||'');
 if(!/^[a-z0-9._-]{3,24}$/.test(username))return res.status(400).json({error:'Use um usuário de 3 a 24 caracteres: letras, números, ponto, _ ou -.'});
 if(password.length<10)return res.status(400).json({error:'Use uma senha com pelo menos 10 caracteres.'});
 if(password.length>128)return res.status(400).json({error:'Senha muito longa.'});
 if(Object.values(getUsers()).some(u=>u.username===username))return res.status(409).json({error:'Este usuário já existe.'});
 const user={id:crypto.randomUUID(),username,passwordHash:await bcrypt.hash(password,12),createdAt:new Date().toISOString()};
 store.users={...getUsers(),[user.id]:user};writeMemory(store);
 return res.status(201).json({token:sign(user),user:cleanUser(user)});
});
app.post('/auth/login',async(req,res)=>{
 const username=String(req.body?.username||'').trim().toLowerCase(),password=String(req.body?.password||'');
 const user=Object.values(getUsers()).find(u=>u.username===username);
 if(!user || !(await bcrypt.compare(password,user.passwordHash)))return res.status(401).json({error:'Usuário ou senha incorretos.'});
 return res.json({token:sign(user),user:cleanUser(user)});
});
app.get('/auth/me',auth,(req,res)=>{const user=Object.values(getUsers()).find(u=>u.id===req.user.userId);if(!user)return res.status(401).json({error:'Conta não encontrada.'});res.json({user:cleanUser(user)})});
app.post('/auth/logout',(_req,res)=>res.status(204).end());
app.get('/memory',auth,(_req,res)=>res.json({memory:{}}));
app.post('/memory',auth,(req,res)=>{const{key,value}=req.body||{};if(!key)return res.status(400).json({error:'Chave obrigatória.'});store.settings=store.settings||{};store.settings[`${req.user.userId}:${key}`]={value,updatedAt:new Date().toISOString()};writeMemory(store);res.json({ok:true})});
app.post('/conversations',auth,(req,res)=>{const message=String(req.body?.message||'').trim();if(!message)return res.status(400).json({error:'Mensagem obrigatória.'});const id=crypto.randomUUID();const userMessage={id,role:'user',content:message,createdAt:new Date().toISOString()};const assistantMessage={id:crypto.randomUUID(),role:'assistant',content:'A API de conversas está autenticada. Conecte um provedor de IA para gerar respostas.',createdAt:new Date().toISOString()};store.conversations=store.conversations||{};store.conversations[req.user.userId]=[...(store.conversations[req.user.userId]||[]),userMessage,assistantMessage].slice(-500);writeMemory(store);res.status(201).json({conversationId:id,messages:[userMessage,assistantMessage]})});
app.get('/conversations',auth,(req,res)=>res.json({conversations:store.conversations?.[req.user.userId]||[]}));
app.use((err,_req,res,_next)=>{console.error('[ASTRA API]',err.message);res.status(err.message.includes('CORS')?403:500).json({error:err.message.includes('CORS')?'Origem não autorizada.':'Erro interno.'})});
app.listen(PORT,HOST,()=>console.log(`[ASTRA API] ouvindo em ${HOST}:${PORT}`));
