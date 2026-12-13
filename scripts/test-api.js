require('dotenv').config({quiet:true});
const assert=require('node:assert/strict');
const url='http://127.0.0.1:'+(process.env.PORT||3000)+'/api/v1/repair-requests';
async function send(path,method,body,expected){
  const r=await fetch(url+path,{method,headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const result=await r.json();
  console.log(method,path,r.status,result.data?.status||result.message);
  assert.equal(r.status,expected);
  return result.data;
}
async function run(){
  const data=await send('','POST',{computerId:'LAB2-PC05',reporterId:'tch001',symptom:'screen blue'},201);
  const path='/'+data.requestId+'/accept';
  const item=await send(path,'PUT',{technicianId:'tec01'},200);
  assert.equal(item.status,'กำลังซ่อม');
  await send(path,'PUT',{technicianId:'tec02'},409);
  const r=await fetch(url+'/'+data.requestId);
  assert.equal((await r.json()).data.technicianId,'tec01');
  console.log('ผ่าน ใบงาน',data.requestId,'ยังเป็นของ tec01');
}
run().catch(e=>{console.error(e.message,e.cause?.code||'');process.exitCode=1});
