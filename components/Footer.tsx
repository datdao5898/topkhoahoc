import Link from "next/link";
import Logo from "@/components/Logo";
import { TOPICS } from "@/lib/topics";
import { SITE } from "@/lib/site";

const link = "decoration-sun decoration-2 underline-offset-4 hover:underline";

export default function Footer() {
  return (
    <footer className="mt-16 bg-ink text-white">
      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 md:grid-cols-[1fr_minmax(0,26rem)]">
        <div>
          <Logo />
          <p className="mt-3 text-white/80">{SITE.tagline}. Thấy từ lạ trên mạng? Tra ở đây.</p>
        </div>
        <nav className="flex flex-wrap content-start gap-x-6 gap-y-3 font-bold md:pt-3">
          <Link href="/thuat-ngu" className={link}>
            Tất cả thuật ngữ
          </Link>
          {TOPICS.map((t) => (
            <Link key={t.slug} href={`/chu-de/${t.slug}`} className={link}>
              {t.category}
            </Link>
          ))}
          <Link href="/gioi-thieu" className={link}>
            Giới thiệu
          </Link>
          <a href={SITE.facebook} target="_blank" rel="noopener noreferrer" className={link}>
            Facebook
          </a>
          <Link href="/feed.xml" className={link}>
            RSS
          </Link>
        </nav>
        <p className="text-sm text-white/70">
          © {new Date().getFullYear()} {SITE.name}
        </p>
      </div>
    </footer>
  );
}
