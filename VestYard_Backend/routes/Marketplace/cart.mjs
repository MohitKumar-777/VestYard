import express from 'express';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';

const router = express.Router();
const prisma = new PrismaClient();

// Helper to get user ID from request (cookie or header)
const getUserId = (req) => {
    if (req.user?.user_id) return req.user.user_id;

    // Check header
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
    return null; // Guest or invalid
};

// Get User Cart
router.get('/cart', async (req, res) => {
    try {
        const user_id = getUserId(req);

        if (!user_id) {
            return res.status(401).json({ error: 'User not authenticated' });
        }

        let cart = await prisma.cart.findUnique({
            where: { user_id },
            include: {
                items: {
                    include: { product: true }
                }
            },
        });

        if (!cart) {
            cart = await prisma.cart.create({
                data: { user_id },
                include: { items: { include: { product: true } } },
            });
        }

        res.json(cart.items);
    } catch (error) {
        console.error('Error fetching cart:', error);
        res.status(500).json({ error: 'Failed to fetch cart' });
    }
});

// Add to Cart
router.post('/cart/add', async (req, res) => {
    try {
        const user_id = getUserId(req);
        const { product_id, quantity } = req.body;

        if (!user_id) return res.status(401).json({ error: 'Unauthorized' });

        let cart = await prisma.cart.findUnique({ where: { user_id } });
        if (!cart) {
            cart = await prisma.cart.create({ data: { user_id } });
        }

        const item = await prisma.cartItem.upsert({
            where: {
                cart_id_product_id: {
                    cart_id: cart.cart_id,
                    product_id: parseInt(product_id),
                },
            },
            update: {
                quantity: { increment: quantity || 1 },
            },
            create: {
                cart_id: cart.cart_id,
                product_id: parseInt(product_id),
                quantity: quantity || 1,
            },
            include: { product: true }
        });

        res.json(item);
    } catch (error) {
        console.error('Error adding to cart:', error);
        res.status(500).json({ error: 'Failed to add to cart' });
    }
});

// Remove from Cart
router.delete('/cart/delete', async (req, res) => {
    try {
        const user_id = getUserId(req);
        const { product_id } = req.body;

        if (!user_id) return res.status(401).json({ error: 'Unauthorized' });

        const cart = await prisma.cart.findUnique({ where: { user_id } });
        if (!cart) return res.status(404).json({ error: 'Cart not found' });

        await prisma.cartItem.delete({
            where: {
                cart_id_product_id: {
                    cart_id: cart.cart_id,
                    product_id: parseInt(product_id),
                },
            },
        });

        res.json({ message: 'Item removed' });
    } catch (error) {
        console.error('Error removing from cart:', error);
        res.status(500).json({ error: 'Failed to remove item' });
    }
});

// Increment Quantity
router.put('/cart/increment', async (req, res) => {
    try {
        const user_id = getUserId(req);
        const { product_id } = req.body;

        if (!user_id) return res.status(401).json({ error: 'Unauthorized' });

        const cart = await prisma.cart.findUnique({ where: { user_id } });
        if (!cart) return res.status(404).json({ error: 'Cart not found' });

        const item = await prisma.cartItem.update({
            where: {
                cart_id_product_id: {
                    cart_id: cart.cart_id,
                    product_id: parseInt(product_id)
                }
            },
            data: {
                quantity: { increment: 1 }
            }
        });

        res.json(item);
    } catch (error) {
        res.status(500).json({ error: 'Failed to increment' });
    }
});

// Decrement Quantity
router.put('/cart/decrement', async (req, res) => {
    try {
        const user_id = getUserId(req);
        const { product_id } = req.body;

        if (!user_id) return res.status(401).json({ error: 'Unauthorized' });

        const cart = await prisma.cart.findUnique({ where: { user_id } });
        if (!cart) return res.status(404).json({ error: 'Cart not found' });

        // Logic to verify quantity > 1 or remove?
        const currentItem = await prisma.cartItem.findUnique({
            where: { cart_id_product_id: { cart_id: cart.cart_id, product_id: parseInt(product_id) } }
        });

        if (currentItem.quantity <= 1) {
            // Remove if 1
            await prisma.cartItem.delete({
                where: { cart_id_product_id: { cart_id: cart.cart_id, product_id: parseInt(product_id) } }
            });
            return res.json({ message: 'Item removed', quantity: 0 });
        }

        const item = await prisma.cartItem.update({
            where: {
                cart_id_product_id: {
                    cart_id: cart.cart_id,
                    product_id: parseInt(product_id)
                }
            },
            data: {
                quantity: { decrement: 1 }
            }
        });

        res.json(item);
    } catch (error) {
        res.status(500).json({ error: 'Failed to decrement' });
    }
});

export default router;
