const pool = require('../config/db');
const STATUSES = ['รอดำเนินการ','กำลังซ่อม','รออะไหล่','ซ่อมเสร็จ'];
const select = `SELECT r.request_id AS requestId, r.computer_id AS computerId,
 c.room_id AS roomId, reporter_id AS reporterId, technician_id AS technicianId,
 symptom, status, result_note AS resultNote, created_at AS createdAt, completed_at AS completedAt
 FROM repair_requests r JOIN computers c ON c.computer_id=r.computer_id`;

async function findAll({status,roomId}) {
  let sql = select + ' WHERE 1=1';
  const values = [];
  if (status) { sql += ' AND status=?'; values.push(status); }
  if (roomId) { sql += ' AND c.room_id=?'; values.push(roomId); }
  return (await pool.execute(sql + ' ORDER BY request_id',values))[0];
}
async function findById(id,db=pool) {
  const [rows] = await db.execute(select+' WHERE request_id=?',[id]);
  return rows[0];
}
async function create({computerId,reporterId,symptom}) {
  const [r] = await pool.execute(
    'INSERT INTO repair_requests (computer_id,reporter_id,symptom) VALUES (?,?,?)',
    [computerId,reporterId,symptom]);
  return findById(r.insertId);
}
async function update(id,data) {
  const fields = [], values = [];
  // ใช้ชื่อคอลัมน์จากรายการที่กำหนดเท่านั้น
  for (const [key,col] of Object.entries({symptom:'symptom',status:'status',resultNote:'result_note'})) {
    if (data[key] !== undefined) { fields.push(col+'=?'); values.push(data[key]); }
  }
  if (data.status) {
    fields.push("completed_at=IF(?='ซ่อมเสร็จ',NOW(),NULL)");
    values.push(data.status);
  }
  await pool.execute('UPDATE repair_requests SET '+fields.join(',')+' WHERE request_id=?',[...values,id]);
  return findById(id);
}
async function remove(id) {
  const [r] = await pool.execute('DELETE FROM repair_requests WHERE request_id=? AND technician_id IS NULL',[id]);
  return r.affectedRows ? 204 : (await findById(id) ? 409 : 404);
}
async function accept(id,tech) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    // ล็อกใบงานไว้จนจบ เพื่อให้ช่างคนถัดไปเห็นผลหลังคนแรกบันทึก
    const [rows] = await conn.execute('SELECT technician_id FROM repair_requests WHERE request_id=? FOR UPDATE',[id]);
    if (!rows.length || rows[0].technician_id) {
      await conn.rollback();
      return {code:rows.length ? 409 : 404};
    }
    const [users] = await conn.execute("SELECT user_id FROM users WHERE user_id=? AND role='technician'",[tech]);
    if (!users.length) { await conn.rollback(); return {code:400}; }
    await conn.execute("UPDATE repair_requests SET technician_id=?, status='กำลังซ่อม', completed_at=NULL WHERE request_id=?",[tech,id]);
    await conn.execute("INSERT INTO repair_logs (request_id,action,by_user) VALUES (?,'accept',?)",[id,tech]);
    const data = await findById(id,conn);
    await conn.commit();
    return {code:200,data};
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally { conn.release(); }
}
module.exports = {STATUSES,findAll,findById,create,update,remove,accept};
