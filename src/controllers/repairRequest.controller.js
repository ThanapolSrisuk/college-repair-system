const model = require('../models/repairRequest.model');

exports.getAll = (req, res) => {
  const data = model.findAll(req.query);
  res.json({ success: true, count: data.length, data });
};

exports.load = (req, res, next) => {
  req.repair = model.findById(Number(req.params.id));
  if (!req.repair) return res.status(404).json({ success: false, message: 'ไม่พบคำขอแจ้งซ่อม' });
  next();
};

exports.getById = (req, res) => res.json({ success: true, data: req.repair });
exports.create = (req, res) => res.status(201).json({ success: true, data: model.create(req.body) });
exports.update = (req, res) => res.json({ success: true, data: model.update(req.repair, req.body) });

exports.remove = (req, res) => {
  if (req.repair.technicianId) {
    return res.status(409).json({ success: false, message: 'ช่างรับงานแล้ว ไม่สามารถยกเลิกได้' });
  }
  model.remove(req.repair.requestId);
  res.status(204).end();
};
