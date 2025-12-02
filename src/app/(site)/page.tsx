import { client } from "@/sanity/lib/client";
import { homepageQuery } from "@/sanity/lib/queries";
import Hero from "@/components/home/Hero";
import ProductCard from "@/components/product/ProductCard";
import Link from "next/link";
import { getDictionary } from "@/get-dictionary";
import type { Locale } from "@/i18n-config";

async function getFeaturedProducts(lang: string) {
  const query = `*[_type == "product"][0...4] {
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

async function getHomepageData(lang: string) {
  try {
    return await client.fetch(homepageQuery, { lang });
  } catch (error) {
    console.error("Sanity fetch error:", error);
    return null;
  }
}

export default async function Home({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const products = await getFeaturedProducts(lang);
  const homepageData = await getHomepageData(lang);
  const dictionary = await getDictionary(lang);

  return (
    <div className="pb-20">
      <Hero
        heroImage={homepageData?.heroImage}
        heroTitle={homepageData?.heroTitle}
        heroSubtitle={homepageData?.heroSubtitle}
      />

      <section className="container mx-auto px-6 py-20">
        <div className="flex justify-between items-end mb-12">
          <div>
            <h2 className="text-3xl md:text-4xl font-serif font-bold mb-2">{dictionary.home.featured.title}</h2>
            <p className="text-gray-500">{dictionary.home.featured.subtitle}</p>
          </div>
          <Link href={`/${lang}/collezione`} className="text-primary font-medium hover:text-accent transition-colors hidden md:block">
            {dictionary.home.featured.viewAll} &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {products.length > 0 ? (
            products.map((product: any, index: number) => (
              <ProductCard key={product.slug.current} product={product} priority={index < 4} />
            ))
          ) : (
            <div className="col-span-full text-center py-20 bg-gray-50 rounded-lg">
              <p className="text-gray-500">{dictionary.home.noProducts}</p>
            </div>
          )}
        </div>

        <div className="mt-12 text-center md:hidden">
          <Link href={`/${lang}/collezione`} className="text-primary font-medium hover:text-accent transition-colors">
            {dictionary.home.featured.viewAll} &rarr;
          </Link>
        </div>
      </section>

      <section className="bg-secondary py-20">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-3xl md:text-4xl font-serif font-bold mb-6">{dictionary.home.philosophy.title}</h2>
          <p className="max-w-2xl mx-auto text-gray-600 leading-relaxed mb-10">
            {dictionary.home.philosophy.text}
          </p>
          <Link href={`/${lang}/chi-siamo`} className="inline-block border-b-2 border-primary pb-1 font-bold hover:text-accent hover:border-accent transition-colors">
            {dictionary.home.philosophy.link}
          </Link>
        </div>
      </section>
    </div>
  );
}
