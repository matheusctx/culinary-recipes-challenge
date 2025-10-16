import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { RecipeController } from '../controllers/recipe.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

router.post('/auth/register', AuthController.register);
router.post('/auth/login', AuthController.login);

router.post('/receitas', authMiddleware, RecipeController.create);
router.get('/receitas', authMiddleware, RecipeController.list);
router.get('/receitas/:id', authMiddleware, RecipeController.get);
router.put('/receitas/:id', authMiddleware, RecipeController.update);
router.delete('/receitas/:id', authMiddleware, RecipeController.remove);
router.get('/receitas/:id/print', authMiddleware, RecipeController.print);

export default router;
