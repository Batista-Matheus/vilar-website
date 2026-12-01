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
        "mx-auto w-full max-w-[280px] rounded-[2.4rem] border border-white/[0.08] bg-obsidian p-2 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.45)]",
        className,
      )}
    >
      <div className="overflow-hidden rounded-[2rem] bg-zinc-surface">
        <div className="flex items-center justify-center bg-white py-2">
          <div className="h-1.5 w-16 rounded-full bg-zinc-300" />
        </div>
        <div className="flex flex-col gap-4 bg-white p-4 pb-5">{children}</div>
        <div className="border-t border-zinc-200/70 bg-white px-4 py-3">
          <div className="grid grid-cols-4 gap-1 text-center text-[9px] text-zinc-400">
            {["Home", "Access", "Book", "Ask"].map((label) => (
              <div key={label} className="rounded-lg py-1.5">
                <div className="mx-auto mb-1 size-1.5 rounded-full bg-zinc-300" />
                {label}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
