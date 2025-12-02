import { client } from "@/sanity/lib/client";
import ProductCard from "@/components/product/ProductCard";
import Link from "next/link";
import type { Locale } from "@/i18n-config";

// Revalidate every hour
export const revalidate = 3600;

async function getAllProducts(lang: string) {
    const query = `*[_type == "product"]{
    "name": name[$lang],
    slug,
    price,
    images,
    "categories": categories[]->title
  }`;

    try {
        return await client.fetch(query, { lang });
    } catch (error) {
        console.error("Sanity fetch error:", error);
        return [];
    }
}

async function getCategories() {
    try {
        return await client.fetch(`*[_type == "category"] {
      title,
      slug
    }`);
    } catch (error) {
        console.error("Sanity fetch error:", error);
        return [];
    }
}

export default async function CollectionPage({ params }: { params: Promise<{ lang: Locale }> }) {
    const { lang } = await params;
    const products = await getAllProducts(lang);
    const categories = await getCategories();

    return (
        <div className="container mx-auto px-6 py-12">
            <h1 className="text-4xl font-serif font-bold mb-8 text-center">
                Tutta la Collezione
            </h1>

            <div className="flex flex-col md:flex-row gap-12">
                {/* Sidebar Filters */}
                <aside className="w-full md:w-64 flex-shrink-0">
                    <div className="sticky top-24">
                        <h3 className="font-bold text-lg mb-4 border-b pb-2">Categorie</h3>
                        <ul className="space-y-2">
                            <li>
                                <Link
                                    href={`/${lang}/collezione`}
                                    className="block font-bold text-primary transition-colors"
                                >
                                    Tutti i prodotti
                                </Link>
                            </li>
                            {categories.map((category: any) => (
                                <li key={category.slug.current}>
                                    <Link
                                        href={`/${lang}/collezione/categoria/${category.slug.current}`}
                                        className="block text-gray-500 hover:text-primary transition-colors"
                                    >
                                        {category.title}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </aside>

                {/* Product Grid */}
                <div className="flex-1">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                        {products.length > 0 ? (
                            products.map((product: any, index: number) => (
                                <ProductCard key={product.slug.current} product={product} priority={index < 4} />
                            ))
                        ) : (
                            <div className="col-span-full text-center py-20 bg-gray-50 rounded-lg">
                                <p className="text-gray-500">Nessun prodotto trovato.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
