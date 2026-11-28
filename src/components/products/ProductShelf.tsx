import ProductCard from "./ProductCard";
import type { ProductInDetails } from "@/_lib/types";
import { cn } from "@/_lib/utils/cn";

// A titled product grid ("Shop the look" on journal posts and drops).
export default function ProductShelf({
  title,
  products,
}: {
  title: string;
  products: ProductInDetails[];
}) {
  if (products.length === 0) return null;

  return (
    <section className={cn("mt-16")}>
      <h2 className={cn("text-lg font-normal mb-6")}>{title}</h2>
      <div
        className={cn(
          "grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6",
        )}
      >
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
