import { Router} from "express";
import { verificationAuth} from '../middleware/verificationAuth';
import { addMemberController,getMembersByProjectController} from '../controllers/projectMemberController';

const router=Router();

router.post('/:id/members', verificationAuth, addMemberController);
router.get('/:id/members',verificationAuth,getMembersByProjectController);

export default router;