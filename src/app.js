const express = require('express');
const routes = require('./routes/repairRequest.routes');
const app = express();

app.use(express.json());
app.get('/', (req, res) => res.json({ message: 'Repair API พร้อมใช้งาน', version: 'v1' }));
app.use('/api/v1/repair-requests', routes);
app.use((req, res) => res.status(404).json({ success: false, message: 'ไม่พบเส้นทาง ' + req.originalUrl }));
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status = err.status || 500;
  res.status(status).json({ success: false, message: err.type === 'entity.parse.failed'
    ? 'รูปแบบ JSON ไม่ถูกต้อง' : 'ไม่สามารถประมวลผลคำขอได้' });
});

module.exports = app;
if (require.main === module) require('./index').start();
