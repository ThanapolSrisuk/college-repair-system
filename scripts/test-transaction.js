const pool=require('../src/config/db');
const assert=require('node:assert/strict');
async function test(){
  const db=await pool.getConnection();
  async function counts(){
    const [[r]]=await db.query('SELECT (SELECT COUNT(*) FROM repair_requests) AS requests, (SELECT COUNT(*) FROM repair_logs) AS logs');
    return [r.requests,r.logs];
  }
  const insert=async symptom=>(await db.execute(
    'INSERT INTO repair_requests (computer_id,reporter_id,symptom) VALUES (?,?,?)',
    ['LAB1-PC02','std001',symptom]))[0].insertId;
  const log=(id,user)=>db.execute("INSERT INTO repair_logs (request_id,action,by_user) VALUES (?,'create',?)",[id,user]);
  try {
    console.log('ลำดับตัวเลข [requests, logs]');
    const before=await counts();
    await db.beginTransaction();
    const id=await insert('ทดสอบ Transaction สำเร็จ');
    await log(id,'std001');
    await db.commit();
    const after=await counts();
    assert.deepEqual(after,before.map(n=>n+1));
    console.log('1 COMMIT',before,'→',after);
    await db.beginTransaction();
    const failedId=await insert('ทดสอบ Transaction ผิดพลาด');
    await assert.rejects(log(failedId,'nobody'),{code:'ER_NO_REFERENCED_ROW_2'});
    await db.rollback();
    const end=await counts();
    assert.deepEqual(end,after);
    console.log('2 ROLLBACK ER_NO_REFERENCED_ROW_2',after,'→',end);
    // เปิด strict mode เฉพาะการเชื่อมต่อทดสอบนี้
    await db.query("SET SESSION sql_mode='STRICT_TRANS_TABLES'");
    await db.beginTransaction();
    await assert.rejects(db.execute('UPDATE repair_requests SET status=? WHERE request_id=?',['สถานะมั่ว',id]),
      e=>[1265,1366].includes(e.errno));
    await db.rollback();
    console.log('3 Consistency ฐานข้อมูลปฏิเสธสถานะที่ผิด');
  } finally { await db.rollback(); db.release(); }
}
test().catch(e=>{console.error(e.message);process.exitCode=1}).finally(()=>pool.end());
