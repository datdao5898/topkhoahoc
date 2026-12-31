import Mascot from "@/components/Mascot";

export default function Logo({ withTagline = false }: { withTagline?: boolean }) {
  return (
    <span className="flex items-center gap-2">
      <Mascot className="h-11 w-auto" />
      <span className="flex flex-col leading-none">
        <span className="text-xl font-extrabold tracking-tight">TopKhoaHoc</span>
        {withTagline && <span className="mt-1 text-xs font-medium max-sm:hidden">Mỗi ngày một thuật ngữ</span>}
      </span>
    </span>
  );
}
