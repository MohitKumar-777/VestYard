import express from 'express';
import { PrismaClient } from '@prisma/client';
import { isAuthenticatedUser } from '../../middlewares/jwt-authenticator.mjs';

const router = express.Router();
const prisma = new PrismaClient();

// GET /address - Get user addresses
router.get('/',
  isAuthenticatedUser,
  async (req, res, next) => {
    try {
      const userId = req.user?.user_id || req.user?.id || req.query.user_id;
      if (!userId) {
        return res.status(400).json({ success: false, message: 'User id missing' });
      }

      // Option A — return all columns (safer if you are unsure of exact field names)
      const addresses = await prisma.address.findMany({
        where: { user_id: userId },
      });

      // Option B — explicit select using schema field names (example)
      // const addresses = await prisma.address.findMany({
      //   where: { user_id: userId },
      //   select: {
      //     address_id: true,
      //     type: true,
      //     formatted: true,
      //     lat: true,
      //     lng: true,
      //     created_at: true,
      //     updated_at: true
      //   }
      // });

      return res.json({ success: true, addresses });
    } catch (error) {
      console.error('Error fetching addresses:', error);
      return res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// POST /address - Create or update an address
router.post('/', isAuthenticatedUser, async (req, res, next) => {
  try {
    const { type, formatted, lat, lng } = req.body;
    
    if (!type || !formatted || !lat || !lng) {
      return res.status(400).json({ 
        success: false, 
        message: 'Missing required fields: type, formatted, lat, lng' 
      });
    }
    
    // Check if address of this type already exists for user
    const existingAddress = await prisma.address.findFirst({
      where: {
        user_id: req.user.user_id,
        type: type
      }
    });
    
    let address;
    
    if (existingAddress) {
      // Update existing address
      address = await prisma.address.update({
        where: { address_id: existingAddress.address_id },
        data: { formatted, lat, lng },
        select: {
          address_id: true,
          type: true,
          formatted: true,
          lat: true,
          lng: true,
        },
      });
    } else {
      // Create new address
      address = await prisma.address.create({
        data: {
          user_id: req.user.user_id,
          type,
          formatted,
          lat,
          lng
        },
        select: {
          address_id: true,
          type: true,
          formatted: true,
          lat: true,
          lng: true,
        },
      });
    }
    
    res.status(201).json({ success: true, data: address });
  } catch (err) {
    console.error('Error saving address:', err);
    next(err);
  }
});

export default router;