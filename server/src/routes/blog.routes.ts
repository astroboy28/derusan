import { Router } from 'express';
import { getPosts, getPost, createPost, updatePost, deletePost, getCategories, getAllPostsAdmin } from '../controllers/blog.controller';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

// Public
router.get('/posts', getPosts);
router.get('/posts/:slug', getPost);
router.get('/categories', getCategories);

// Admin
router.get('/admin/posts', authenticate, requireAdmin, getAllPostsAdmin);
router.post('/admin/posts', authenticate, requireAdmin, createPost);
router.put('/admin/posts/:id', authenticate, requireAdmin, updatePost);
router.delete('/admin/posts/:id', authenticate, requireAdmin, deletePost);

export default router;
