import { client } from "@/sanity/lib/client";
import ProductCard from "@/components/product/ProductCard";
import Link from "next/link";
import { notFound } from "next/navigation";

// Revalidate every hour
export const revalidate = 3600;

// Generate static params for all categories
export async function generateStaticParams() {
    try {
        const categories = await client.fetch(`*[_type == "category"]{ "slug": slug.current }`);
        return categories.map((category: any) => ({
            category: category.slug,
        }));
    } catch (error) {
        console.error("Error generating static params:", error);
        return [];
    }
}

async function getProducts(categorySlug: string) {
    const query = `*[_type == "product" && references(*[_type == "category" && slug.current == "${categorySlug}"]._id)]{
    name,
    slug,
    price,
    images,
    "categories": categories[]->title
  }`;

    try {
        return await client.fetch(query);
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

export default async function CategoryPage({
    params,
}: {
    params: Promise<{ category: string }>;
}) {
    const { category } = await params;
    const products = await getProducts(category);
    const categories = await getCategories();

    // Verify category exists
    const currentCategory = categories.find((c: any) => c.slug.current === category);

    if (!currentCategory && products.length === 0) {
        // Optional: Handle 404 or empty state
    }

    return (
        <div className="container mx-auto px-6 py-12">
            <h1 className="text-4xl font-serif font-bold mb-8 text-center">
                Collezione {currentCategory?.title || category}
            </h1>

            <div className="flex flex-col md:flex-row gap-12">
                {/* Sidebar Filters */}
                <aside className="w-full md:w-64 flex-shrink-0">
                    <div className="sticky top-24">
                        <h3 className="font-bold text-lg mb-4 border-b pb-2">Categorie</h3>
                        <ul className="space-y-2">
                            <li>
                                <Link
                                    href="/collezione"
                                    className="block text-gray-500 hover:text-primary transition-colors"
                                >
                                    Tutti i prodotti
                                </Link>
                            </li>
                            {categories.map((cat: any) => (
                                <li key={cat.slug.current}>
                                    <Link
                                        href={`/collezione/categoria/${cat.slug.current}`}
                                        className={`block hover:text-primary transition-colors ${category === cat.slug.current ? 'font-bold text-primary' : 'text-gray-500'}`}
                                    >
                                        {cat.title}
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
                                <p className="text-gray-500">Nessun prodotto trovato in questa categoria.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
