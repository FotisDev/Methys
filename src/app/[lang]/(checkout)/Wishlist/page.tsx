import WishlistPageComponent from "@/components/pages/wishlistPage";
import { cn } from "@/_lib/utils/cn";

export default function WishlistPage() {
  return (
    <>
      <section className={cn("padding-y px-0.5 bg-white")}>
        <WishlistPageComponent />
      </section>
    </>
  );
}
