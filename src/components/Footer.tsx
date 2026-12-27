export default function Footer() {
  return (
    <footer className="relative border-t border-[var(--line-soft)] bg-[var(--bg-void)] px-5 pb-28 pt-8 sm:px-6 md:px-10 md:pb-32 lg:px-12">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-2 text-[11px] tracking-wider text-[var(--text-low)]">
        <span>© {new Date().getFullYear()} LUNA_PROTOCOL</span>
        <span>CC BY-SA 3.0 UNPORTED</span>
      </div>
    </footer>
  );
}
