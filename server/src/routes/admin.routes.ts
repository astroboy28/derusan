import { Router } from 'express';
import { getUsers, updateUser, deleteUser, getServices, updateService } from '../controllers/admin.controller';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

router.use(authenticate, requireAdmin);

router.get('/users', getUsers);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);
router.get('/services', getServices);
router.put('/services/:id', updateService);

export default router;
