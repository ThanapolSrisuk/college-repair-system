const db=require('../src/config/db');
const assert=require('node:assert/strict');
async function demo(){
  // จำลองผลเมื่อเงื่อนไขเป็นจริงทุกแถวด้วยการนับเท่านั้น
  const [[{n}]]=await db.query('SELECT COUNT(*) AS n FROM users');
  console.log('จำลองผลแบบไม่ปลอดภัย (จำนวนผู้ใช้ทั้งหมด)',n,'แถว');
  const sql='SELECT user_id FROM users WHERE user_id=?';
  const [known]=await db.execute(sql,['std001']);
  assert.equal(known.length,1);
  const [rows]=await db.execute(sql,["x' OR '1'='1"]);
  console.log('Parameterized Query',rows.length,'แถว');
  assert.equal(rows.length,0);
}
demo().catch(e=>{console.error(e.message);process.exitCode=1}).finally(()=>db.end());
