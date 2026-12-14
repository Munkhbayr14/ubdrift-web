export function AnnouncementBar({ text }: { text: string }) {
  return (
    <div className="bg-accent px-gutter py-3 text-center lg:py-2 text-sm font-semibold text-balance text-accent-fg">
      {text}
    </div>
  )
}
