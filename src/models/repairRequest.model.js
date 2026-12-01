const STATUSES = ['รอดำเนินการ', 'กำลังซ่อม', 'รออะไหล่', 'ซ่อมเสร็จ'];
const requests = new Map();
let nextId = 1;

function create({ computerId, roomId, reporterId, symptom }) {
  const item = {
    requestId: nextId++, computerId, roomId, reporterId, symptom,
    technicianId: null, status: STATUSES[0], resultNote: '',
    createdAt: new Date().toISOString(), completedAt: null
  };
  requests.set(item.requestId, item);
  return item;
}

create({ computerId: 'LAB1-PC01', roomId: 'LAB1', reporterId: 'std001', symptom: 'เปิดเครื่องไม่ติด' });

function findAll({ status, roomId } = {}) {
  return [...requests.values()].filter(item =>
    (!status || item.status === status) && (!roomId || item.roomId === roomId));
}

const editable = ['computerId', 'roomId', 'symptom', 'status', 'technicianId', 'resultNote'];

function update(item, body) {
  for (const key of editable) {
    if (Object.hasOwn(body, key)) item[key] = body[key];
  }
  if (item.status === 'ซ่อมเสร็จ') {
    item.completedAt ??= new Date().toISOString();
  } else {
    item.completedAt = null;
  }
  return item;
}

module.exports = {
  STATUSES, editable, create, update, findAll,
  findById: id => requests.get(id),
  remove: id => requests.delete(id)
};
