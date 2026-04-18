import express from 'express';
import { PrismaClient } from '@prisma/client';
import cartRouter from './cart.mjs';
import reviewRouter from './review.mjs';

const router = express.Router();
const prisma = new PrismaClient();

router.use('/', cartRouter);
router.use('/', reviewRouter);

// Get all products with pagination
router.get('/products', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 12;
        const skip = (page - 1) * limit;

        const products = await prisma.product.findMany({
            skip,
            take: limit,
            orderBy: {
                created_at: 'desc',
            },
        });

        const total = await prisma.product.count();

        res.json({
            data: products,
            meta: {
                total,
                page,
                last_page: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        console.error('Error fetching products:', error);
        res.status(500).json({ error: 'Failed to fetch products' });
    }
});

// Get single product by slug
router.get('/products/:slug', async (req, res) => {
    try {
        const { slug } = req.params;
        const product = await prisma.product.findUnique({
            where: { slug },
        });

        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }

        res.json(product);
    } catch (error) {
        console.error('Error fetching product:', error);
        res.status(500).json({ error: 'Failed to fetch product' });
    }
});

// Get single product by ID
router.get('/products/id/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const product = await prisma.product.findUnique({
            where: { product_id: parseInt(id) },
        });

        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }

        res.json(product);
    } catch (error) {
        console.error('Error fetching product by ID:', error);
        res.status(500).json({ error: 'Failed to fetch product' });
    }
});

export default router;
