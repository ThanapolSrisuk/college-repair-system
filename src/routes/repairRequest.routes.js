const router=require('express').Router();
const c=require('../controllers/repairRequest.controller');
const v=require('../middlewares/validateRepairRequest');
router.param('id',(req,res,next,id)=>{
  if(!/^[1-9][0-9]*$/.test(id)) return res.status(400).json({success:false,message:'รหัสต้องเป็นจำนวนเต็มบวก'});
  next();
});
router.get('/',c.getAll);
router.get('/:id',c.getById);
router.post('/',v.validateCreate,c.create);
router.put('/:id/accept',c.accept);
router.put('/:id',v.validateUpdate,c.update);
router.delete('/:id',c.remove);
module.exports=router;
