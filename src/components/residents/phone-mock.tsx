import { cn } from "@/lib/utils";

export function PhoneMock({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mx-auto w-full max-w-[280px] rounded-[2.4rem] border border-zinc-800 bg-obsidian p-2 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.45)]",
        className,
      )}
    >
      <div className="overflow-hidden rounded-[2rem] bg-white">
        <div className="flex items-center justify-center bg-zinc-50 py-2">
          <div className="h-1.5 w-16 rounded-full bg-zinc-300" />
        </div>
        <div className="min-h-[420px] p-4">{children}</div>
      </div>
    </div>
  );
}
