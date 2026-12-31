import Link from "next/link";
import Mascot from "@/components/Mascot";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-start gap-8 px-4 py-16 md:flex-row md:items-center">
      <Mascot className="w-40 shrink-0" />
      <div>
        <h1 className="text-3xl font-extrabold md:text-4xl">Chưa có thuật ngữ này</h1>
        <p className="mt-3 text-lg">Có thể từ này sắp được giải nghĩa. Trong lúc chờ, xem các thuật ngữ đã có nhé.</p>
        <Link href="/thuat-ngu" className="btn mt-6">
          Xem tất cả thuật ngữ
        </Link>
      </div>
    </div>
  );
}
