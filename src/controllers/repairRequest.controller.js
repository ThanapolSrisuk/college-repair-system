const model=require('../models/repairRequest.model');
function send(res,data,code=200) {
  if(data) return res.status(code).json({success:true,data});
  const messages={400:'ตรวจรหัสช่าง',404:'ไม่พบใบแจ้งซ่อม',409:'ช่างรับงานแล้ว'};
  if(code===200) code=404;
  return res.status(code).json({success:false,message:messages[code]});
}
exports.getAll=async(req,res)=>{
  const data=await model.findAll(req.query);
  res.json({success:true,count:data.length,data});
};
exports.getById=async(req,res)=>send(res,await model.findById(req.params.id));
exports.create=async(req,res)=>send(res,await model.create(req.body),201);
exports.update=async(req,res)=>send(res,await model.update(req.params.id,req.body));
exports.remove=async(req,res)=>{
  const code=await model.remove(req.params.id);
  if(code===204) return res.status(204).end();
  send(res,null,code);
};
exports.accept=async(req,res)=>{
  const tech=req.body?.technicianId;
  if(typeof tech!=='string'||!tech.trim()) return send(res,null,400);
  const result=await model.accept(req.params.id,tech);
  send(res,result.data,result.code);
};
