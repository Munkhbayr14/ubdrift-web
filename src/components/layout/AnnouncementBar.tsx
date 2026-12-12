export function AnnouncementBar({ text }: { text: string }) {
  return (
    <div className="bg-accent px-gutter py-2 text-center text-sm font-semibold text-balance text-accent-fg">
      {text}
    </div>
  )
}
