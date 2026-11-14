import { Router} from "express";
import { verificationAuth} from '../middleware/verificationAuth';
import { addMemberController,getMembersByProjectController,updateMemberRoleController,} from '../controllers/projectMemberController';

const router=Router();

router.post('/:id/members', verificationAuth, addMemberController);
router.get('/:id/members',verificationAuth,getMembersByProjectController);
router.patch('/:id/members/:userId',verificationAuth,updateMemberRoleController);        

export default router;