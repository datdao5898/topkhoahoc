import Link from "next/link";
import Logo from "@/components/Logo";
import { FollowButton } from "@/components/FollowFacebook";

export default function Header() {
  return (
    <header className="sticky top-0 z-50 border-b-2 border-ink bg-sun">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4">
        <Link href="/" className="shrink-0" aria-label="TopKhoaHoc – trang chủ">
          <Logo withTagline />
        </Link>
        <nav className="flex items-center gap-5 text-sm font-bold max-sm:gap-3">
          {/* Trên điện thoại logo đã dẫn về trang chủ, bỏ bớt link cho khỏi tràn. */}
          <Link href="/" className="decoration-2 underline-offset-4 hover:underline max-sm:hidden">
            Hôm nay
          </Link>
          <Link href="/thuat-ngu" className="decoration-2 underline-offset-4 hover:underline">
            <span className="max-sm:hidden">Tất cả thuật ngữ</span>
            <span className="sm:hidden">Thuật ngữ</span>
          </Link>
          <FollowButton />
        </nav>
      </div>
    </header>
  );
}
