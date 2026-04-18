import express from 'express';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';

const router = express.Router();
const prisma = new PrismaClient();

// Helper to get user ID
const getUserId = (req) => {
    if (req.user?.user_id) return req.user.user_id;
    const token = req.headers['auth-token'] || req.headers['authorization']?.split(' ')[1];
    if (token) {
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            return decoded.user_id;
        } catch (e) {
            console.error("Token verification failed:", e.message);
            return null;
        }
    }
    return null;
};

// Get Reviews (Public)
router.get('/reviews', async (req, res) => {
    try {
        const product_id = parseInt(req.query.product_id);
        if (!product_id) return res.status(400).json({ error: 'Product ID required' });

        const reviews = await prisma.review.findMany({
            where: { product_id },
            include: { user: { select: { name: true, username: true, profile_picture: true } } },
            orderBy: { created_at: 'desc' }
        });

        res.json(reviews);
    } catch (error) {
        console.error('Error fetching reviews:', error);
        res.status(500).json({ error: 'Failed to fetch reviews' });
    }
});

// Add Review (Protected)
router.post('/reviews', async (req, res) => {
    try {
        const user_id = getUserId(req);
        const { product_id, rating, content } = req.body;

        if (!user_id) return res.status(401).json({ error: 'Unauthorized' });

        const review = await prisma.review.create({
            data: {
                product_id: parseInt(product_id),
                user_id,
                rating: parseInt(rating),
                content
            },
            include: { user: { select: { name: true } } }
        });

        res.json(review);
    } catch (error) {
        console.error('Error adding review:', error);
        res.status(500).json({ error: 'Failed to add review' });
    }
});

export default router;
