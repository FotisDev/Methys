import type { ReactNode } from "react";
import { cn } from "@/_lib/utils/cn";

// Edge-to-edge product grid shared by every listing: photos almost touch,
// text sits under each one. 2 columns on phones, 3 on tablets, 4 on desktop.
export default function ProductGrid({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-0.5 gap-y-4",
        className,
      )}
    >
      {children}
    </div>
  );
}
