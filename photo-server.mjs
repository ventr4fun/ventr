import http from "node:http";
import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root=path.resolve(process.env.VENTR_PHOTO_DIR||path.join(path.dirname(fileURLToPath(import.meta.url)),"../photo-data"));
const pending=path.join(root,"pending"),approved=path.join(root,"approved");
const usernames=path.join(root,"usernames");
await fs.mkdir(pending,{recursive:true});await fs.mkdir(approved,{recursive:true});await fs.mkdir(usernames,{recursive:true});
const namesByProfile=new Map();
for(const file of await fs.readdir(usernames)){
 if(!file.endsWith(".json"))continue;
 const entry=JSON.parse(await fs.readFile(path.join(usernames,file),"utf8"));
 if(typeof entry.id==="string"&&/^[a-z0-9._]{3,20}$/.test(entry.username)&&!namesByProfile.has(entry.id))namesByProfile.set(entry.id,entry.username);
}
let nameUpdates=Promise.resolve();
function updateNameInOrder(fn){const result=nameUpdates.then(fn);nameUpdates=result.catch(()=>{});return result}
const validId=s=>typeof s==="string"&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(s);
const [action,id]=process.argv.slice(2);
if(action){
 if(action==="list"){for(const name of await fs.readdir(pending)){if(name.endsWith(".json")){const p=JSON.parse(await fs.readFile(path.join(pending,name),"utf8"));console.log(name.slice(0,-5),p.place,p.by||"Community member",p.at?new Date(p.at).toISOString():"Date unavailable")}}}
 else if(action==="preview"&&validId(id)){
  const p=JSON.parse(await fs.readFile(path.join(pending,id+".json"),"utf8"));
  const dir=path.join(root,"review");await fs.mkdir(dir,{recursive:true});
  const file=path.join(dir,id+".jpg");await fs.writeFile(file,Buffer.from(p.image.split(",")[1],"base64"));console.log(file);
 }
 else if(action==="remove"&&validId(id)){await fs.unlink(path.join(approved,id+".json"));console.log("Removed.")}
 else if((action==="approve"||action==="reject")&&validId(id)){
  const from=path.join(pending,id+".json");
  if(action==="approve")await fs.rename(from,path.join(approved,id+".json"));else await fs.unlink(from);
  console.log(action==="approve"?"Approved.":"Rejected.");
 }else{console.error("Use list, preview ID, approve ID, reject ID, or remove ID.");process.exitCode=1}
}else{
 function reply(res,status,body,type="application/json"){res.writeHead(status,{"Content-Type":type,"Access-Control-Allow-Origin":"*","Access-Control-Allow-Methods":"GET, POST, OPTIONS","Access-Control-Allow-Headers":"Content-Type","Cache-Control":"no-store"});res.end(type==="application/json"?JSON.stringify(body):body)}
 http.createServer(async(req,res)=>{try{
  const url=new URL(req.url,"http://localhost");
  if(req.method==="OPTIONS")return reply(res,200,{});
  if(req.method==="POST"&&url.pathname==="/usernames/claim"){
   let body="";for await(const chunk of req){body+=chunk.toString("utf8");if(body.length>1000)return reply(res,413,{})}
   const p=JSON.parse(body),name=typeof p.username==="string"?p.username.toLowerCase():"";
   if(!/^[a-z0-9._]{3,20}$/.test(name)||name.startsWith(".")||name.endsWith(".")||name.includes("..")||typeof p.id!=="string"||!/^[a-z0-9]{4,24}$/.test(p.id))return reply(res,400,{});
   const result=await updateNameInOrder(async()=>{
    const existing=namesByProfile.get(p.id);
    if(existing&&existing!==name)return {status:409,body:{error:"Username is permanent"}};
    const file=path.join(usernames,"u-"+name+".json");
    try{await fs.writeFile(file,JSON.stringify({id:p.id,username:name}),{flag:"wx"})}
    catch(e){if(e.code!=="EEXIST")throw e;const old=JSON.parse(await fs.readFile(file,"utf8"));if(old.id!==p.id)return {status:409,body:{error:"Username taken"}}}
    namesByProfile.set(p.id,name);return {status:200,body:{username:name}};
   });
   return reply(res,result.status,result.body);
  }
  if(req.method==="GET"&&url.pathname==="/photos/index"){
   const entries=[];for(const name of await fs.readdir(approved)){if(name.endsWith(".json")){const p=JSON.parse(await fs.readFile(path.join(approved,name),"utf8"));entries.push(p)}}
   const index={};entries.sort((a,b)=>a.at-b.at).forEach(p=>{index[p.place]={id:p.id,by:p.by||"Community member",at:p.at}});return reply(res,200,index);
  }
  if(req.method==="GET"&&url.pathname.startsWith("/photos/image/")){
   const id=url.pathname.split("/").pop();if(!validId(id))return reply(res,404,{});
   const p=JSON.parse(await fs.readFile(path.join(approved,id+".json"),"utf8"));
   return reply(res,200,Buffer.from(p.image.split(",")[1],"base64"),"image/jpeg");
  }
  if(req.method==="POST"&&url.pathname==="/photos"){
   let body="",size=0;for await(const chunk of req){size+=chunk.length;if(size>2500000)return reply(res,413,{error:"Photo too large"});body+=chunk.toString("utf8")}
   const p=JSON.parse(body);
   if(!p.consent||typeof p.place!=="string"||!/^[a-zA-Z0-9_-]{1,100}$/.test(p.place)||typeof p.image!=="string"||!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(p.image))return reply(res,400,{error:"Invalid photo"});
   const image=Buffer.from(p.image.split(",")[1],"base64");if(image.length<4||image[0]!==255||image[1]!==216)return reply(res,400,{error:"Invalid photo"});
   const by=typeof p.by==="string"?p.by.trim().slice(0,30):"";
   if(!by)return reply(res,400,{error:"Display name required"});
   const id=randomUUID();await fs.writeFile(path.join(pending,id+".json"),JSON.stringify({id,place:p.place,image:p.image,by,at:Date.now()}));
   return reply(res,201,{id,status:"pending"});
  }
  reply(res,404,{});
 }catch(e){reply(res,e.code==="ENOENT"?404:400,{error:"Request could not be completed"})}}
 ).listen(Number(process.env.PORT||8787),()=>console.log("Ventr photo service listening on port "+(process.env.PORT||8787)));
}
