import { ScrollText } from "@/components/fx"

export default function Statement() {
  return (
    <section className="relative overflow-x-clip bg-white pb-28 sm:pb-40">
      <div className="relative mx-auto max-w-[1000px] px-6">
        <ScrollText
          text="We don’t hand over code and disappear. We sit with your team, build in the open, and stay on to support and improve everything we ship."
          highlight={["support", "improve"]}
          className="text-[2rem] leading-[1.15] font-bold tracking-[-0.03em] text-ink sm:text-[3.4rem]"
        />
      </div>
    </section>
  )
}
