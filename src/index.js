const app = require('./app');
function start() {
  const port = process.env.PORT || 3000;
  return app.listen(port, () => console.log('Repair API listening on port ' + port));
}
module.exports = { start };
if (require.main === module) start();
