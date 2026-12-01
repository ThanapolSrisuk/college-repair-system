const router = require('express').Router();
const controller = require('../controllers/repairRequest.controller');
const { validateCreate, validateUpdate } = require('../middlewares/validateRepairRequest');

router.get('/', controller.getAll);
router.post('/', validateCreate, controller.create);
router.get('/:id', controller.load, controller.getById);
router.put('/:id', validateUpdate, controller.load, controller.update);
router.delete('/:id', controller.load, controller.remove);
module.exports = router;
