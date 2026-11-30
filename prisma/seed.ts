import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {

    await prisma.orderItem.deleteMany()
    await prisma.order.deleteMany()
    await prisma.productVariant.deleteMany()
    await prisma.product.deleteMany()

    const products = [
        {
            name: 'Sauvage Eau de Parfum',
            brand: 'Dior',
            slug: 'dior-sauvage-edp',
            description: 'Una fragancia fresca y amaderada con una estela envolvente y misteriosa, ideal para noches y ocasiones especiales.',
            olfactoryFamily: 'Amaderado Especiado',
            notesTop: 'Bergamota de Calabria',
            notesHeart: 'Pimienta de Sichuan, Lavanda, Anís estrellado',
            notesBase: 'Ambroxan, Vainilla de Papúa',
            gender: 'Hombre',
            variants: [
                { sizeMl: 10, type: 'Decant', price: 65000, stock: 12, sku: 'DIOR-SAU-10D', imageUrl: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=600&q=80' },
                { sizeMl: 60, type: 'Sellado', price: 480000, stock: 5, sku: 'DIOR-SAU-60S', imageUrl: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=600&q=80' },
                { sizeMl: 100, type: 'Sellado', price: 640000, stock: 3, sku: 'DIOR-SAU-100S', imageUrl: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=600&q=80' },
            ],
        },
        {
            name: 'Khamrah',
            brand: 'Lattafa',
            slug: 'lattafa-khamrah',
            description: 'Perfume árabe gourmand cálido y especiado con notas dulces de dátiles, canela y praliné.',
            olfactoryFamily: 'Oriental Especiado',
            notesTop: 'Canela, Nuez moscada, Bergamota',
            notesHeart: 'Dátiles, Praliné, Nardos',
            notesBase: 'Vainilla, Haba tonka, Mirra, Madera de ámbar',
            gender: 'Unisex',
            variants: [
                { sizeMl: 10, type: 'Decant', price: 28000, stock: 20, sku: 'LAT-KHA-10D', imageUrl: 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=600&q=80' },
                { sizeMl: 100, type: 'Sellado', price: 195000, stock: 8, sku: 'LAT-KHA-100S', imageUrl: 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=600&q=80' },
            ],
        },
        {
            name: 'Libre Eau de Parfum',
            brand: 'Yves Saint Laurent',
            slug: 'ysl-libre-edp',
            description: 'La tensión entre la sensualidad ardiente de la flor de azahar de Marruecos y la audacia de la lavanda francesa.',
            olfactoryFamily: 'Floral Oriental',
            notesTop: 'Lavanda, Mandarina, Grosellas negras',
            notesHeart: 'Lavanda, Flor de azahar del naranjo, Jazmín',
            notesBase: 'Vainilla de Madagascar, Almizcle, Cedro',
            gender: 'Mujer',
            variants: [
                { sizeMl: 50, type: 'Sellado', price: 460000, stock: 4, sku: 'YSL-LIB-50S', imageUrl: 'https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?w=600&q=80' },
                { sizeMl: 90, type: 'Tester', price: 490000, stock: 2, sku: 'YSL-LIB-90T', imageUrl: 'https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?w=600&q=80' },
            ],
        },
    ]

    for (const p of products){
        const { variants, ...productData } = p
        await prisma.product.create({
            data: {
                ...productData,
                variants:{
                    create: variants
                }
            }
        })
    }

    console.log('Catálogo inicial cargado con éxito.');
}

main()
    .catch((e) =>{
        console.error(e);
        process.exit(1)
    })
    .finally(async () =>{
        await prisma.$disconnect();
    })