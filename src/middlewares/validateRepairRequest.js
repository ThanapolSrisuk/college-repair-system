const { STATUSES, editable } = require('../models/repairRequest.model');

function validate(create) {
  return (req, res, next) => {
    const body = req.body ?? {};
    const errors = [];
    for (const key of ['computerId', 'roomId', ...(create ? ['reporterId'] : [])]) {
      if ((create || key in body) && (typeof body[key] !== 'string' || !body[key].trim())) {
        errors.push('กรุณาระบุ ' + key);
      }
    }
    if ((create || 'symptom' in body) &&
        (typeof body.symptom !== 'string' || body.symptom.trim().length < 5)) {
      errors.push('symptom ต้องยาวอย่างน้อย 5 ตัวอักษร');
    }
    if (!create) {
      if (!editable.some(key => Object.hasOwn(body, key))) errors.push('กรุณาระบุข้อมูลที่ต้องการแก้ไข');
      if ('status' in body && !STATUSES.includes(body.status)) errors.push('สถานะไม่ถูกต้อง');
      if (body.technicianId != null && (typeof body.technicianId !== 'string' || !body.technicianId.trim())) {
        errors.push('รหัสช่างไม่ถูกต้อง');
      }
      if ('resultNote' in body && typeof body.resultNote !== 'string') errors.push('ผลการซ่อมต้องเป็นข้อความ');
    }
    if (errors.length) return res.status(400).json({ success: false, errors });
    next();
  };
}

module.exports = { validateCreate: validate(true), validateUpdate: validate(false) };
