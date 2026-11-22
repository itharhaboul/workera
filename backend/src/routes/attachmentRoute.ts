import { Router, Response, NextFunction } from 'express';
import multer from 'multer';
import { verificationAuth, AuthRequest } from '../middleware/verificationAuth';
import { MAX_FILE_SIZE } from '../services/attachmentService';
import {
  createAttachmentController,
  getAttachmentsController,
} from '../controllers/attachmentController';

const router = Router(); // RELIE UNE URL A UN CONTROLLEUR

// multer garde le fichier en mémoire (RAM) le temps de la requête
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE, files: 1 },
});

// multer signale ses erreurs à Express, pas au controller : on les attrape ici
function uploadSingleFile(req: AuthRequest, res: Response, next: NextFunction) {
  upload.single('file')(req, res, (err: any) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ error: "File must be at most 5 MB" });
      }
      return res.status(400).json({ error: err.message });
    }
    if (err) {
      return res.status(500).json({ error: "Something went wrong" });
    }
    next();
  });
}

// montée sur /api/tasks  →  /api/tasks/:id/attachments
router.get('/:id/attachments', verificationAuth, getAttachmentsController);
router.post('/:id/attachments', verificationAuth, uploadSingleFile, createAttachmentController);

export default router;