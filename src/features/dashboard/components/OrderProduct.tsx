import { useState, type ReactNode } from "react";
import { Package } from "lucide-react";

interface OrderProductProps {
  name: string;
  /** Short line under the name, e.g. SKU or material. */
  detail?: string;
  image?: string;
  /** DetailRow lines under the product. */
  children: ReactNode;
}

/** The product block of an order page, the same in every role. */
export default function OrderProduct({ name, detail, image, children }: OrderProductProps) {
  const [imageFailed, setImageFailed] = useState(false);
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-4">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-zinc-800">
          {image && !imageFailed ? (
            <img src={image} alt="" className="h-full w-full object-cover" onError={() => setImageFailed(true)} />
          ) : (
            <Package size={28} className="text-zinc-600" aria-hidden />
          )}
        </div>
        <div className="min-w-0">
          <p className="text-lg font-bold leading-tight text-white">{name}</p>
          {detail && <p className="mt-1 text-[13px] text-zinc-400">{detail}</p>}
        </div>
      </div>
      <div className="flex flex-col">{children}</div>
    </div>
  );
}
