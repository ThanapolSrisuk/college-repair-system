const express=require('express');
const app=express();
app.use(express.json());
app.get('/',(req,res)=>res.json({message:'Repair API พร้อมใช้งาน',version:'v1'}));
app.use('/api/v1/repair-requests',require('./routes/repairRequest.routes'));
app.use((req,res)=>res.status(404).json({success:false,message:'ไม่พบเส้นทาง'}));
app.use((err,req,res,next)=>{
  const bad=err.code==='ER_NO_REFERENCED_ROW_2'||err.type==='entity.parse.failed';
  console.error(err.code||err.type);
  res.status(bad?400:500).json({success:false,message:bad?'ตรวจ JSON และรหัสอ้างอิง':'ตรวจ Terminal และการเชื่อมต่อฐานข้อมูล'});
});
module.exports=app;
