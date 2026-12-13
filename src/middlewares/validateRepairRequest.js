const {STATUSES} = require('../models/repairRequest.model');
const valid = (s,min,max) => typeof s==='string' && s.trim().length>=min && s.length<=max;
function validateCreate(req,res,next) {
  const b=req.body||{};
  if(!valid(b.computerId,1,20)||!valid(b.reporterId,1,20)||!valid(b.symptom,5,255))
    return res.status(400).json({success:false,message:'ระบุ computerId, reporterId และ symptom ยาว 5–255 ตัวอักษร'});
  next();
}
function validateUpdate(req,res,next) {
  const b=req.body||{};
  const keys=Object.keys(b);
  if(!keys.length || keys.some(k=>!['status','symptom','resultNote'].includes(k)) ||
    (b.status!==undefined && !STATUSES.includes(b.status)) ||
    (b.symptom!==undefined && !valid(b.symptom,5,255)) ||
    (b.resultNote!==undefined && !valid(b.resultNote,0,255)))
    return res.status(400).json({success:false,message:'ตรวจ status, symptom หรือ resultNote ใช้ /accept เพื่อรับงาน'});
  next();
}
module.exports={validateCreate,validateUpdate};
