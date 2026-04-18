import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('Seeding marketplace...');

    const products = Array.from({ length: 12 }).map((_, i) => ({
        name: `VestYard Product ${i + 1}`,
        slug: `vestyard-product-${i + 1}`,
        description: `High quality product ${i + 1} for your business needs.`,
        price: (i + 1) * 150.00,
        image_url: "https://via.placeholder.com/300?text=Product+" + (i + 1),
        category: i % 2 === 0 ? "Movable" : "Stationary",
        stock: 100
    }));

    for (const product of products) {
        const exists = await prisma.product.findUnique({
            where: { slug: product.slug }
        });

        if (!exists) {
            await prisma.product.create({
                data: product
            });
            console.log(`Created product: ${product.name}`);
        } else {
            console.log(`Product already exists: ${product.name}`);
        }
    }

    console.log('Seeding completed.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
