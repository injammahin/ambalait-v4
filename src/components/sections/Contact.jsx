import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faCheck } from "@fortawesome/free-solid-svg-icons"
import { services, contact } from "@/data/site"
import { cn } from "@/lib/utils"
import { SectionHead } from "@/components/fx/Section"
import { RollText } from "@/components/fx/premium"


const empty = { name: "", email: "", company: "", message: "" }

function validate(v) {
  const e = {}
  if (!v.name.trim()) e.name = "Enter your name."
  if (!/^\S+@\S+\.\S+$/.test(v.email)) e.email = "Enter an email address like name@company.com."
  if (v.message.trim().length < 10) e.message = "Tell us a little about the project (at least 10 characters)."
  return e
}

/* Underline field with a floating label and an animated focus line. */
function Field({ id, label, error, textarea, ...props }) {
  const Comp = textarea ? "textarea" : "input"
  return (
    <div className="group/f relative pt-6">
      <Comp
        id={id}
        placeholder=" "
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(
          "peer block w-full resize-none border-0 border-b bg-transparent pb-3 text-xl text-ink outline-none placeholder:text-transparent focus:outline-none sm:text-2xl",
          textarea && "min-h-28",
          error ? "border-destructive" : "border-ink/15"
        )}
        style={{ outline: "none" }}
        {...props}
      />
      <label
        htmlFor={id}
        className="pointer-events-none absolute top-6 left-0 origin-left text-xl text-ink/40 transition-all duration-300 peer-focus:-translate-y-6 peer-focus:scale-[0.6] peer-focus:text-cobalt-bright peer-[:not(:placeholder-shown)]:-translate-y-6 peer-[:not(:placeholder-shown)]:scale-[0.6] sm:text-2xl"
      >
        {label}
      </label>
      <span className="absolute bottom-0 left-0 h-[2px] w-full origin-left scale-x-0 bg-gradient-to-r from-cobalt-bright via-[#ff5a36] to-ion transition-transform duration-500 ease-[cubic-bezier(.76,0,.24,1)] peer-focus:scale-x-100" />
      {error && (
        <p id={`${id}-error`} className="absolute -bottom-6 left-0 text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}

export default function Contact() {
  const [values, setValues] = useState(empty)
  const [interest, setInterest] = useState([])
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(false)

  // when a "Let's talk" link lands here: highlight the form and put the cursor in "Your name"
  const [flash, setFlash] = useState(0)
  const formRef = useRef(null)
  useEffect(() => {
    const onArrive = (e) => {
      if (e.detail !== "#contact") return
      setFlash((n) => n + 1)
      setTimeout(() => formRef.current?.querySelector("input")?.focus({ preventScroll: true }), 350)
    }
    window.addEventListener("section:arrive", onArrive)
    return () => window.removeEventListener("section:arrive", onArrive)
  }, [])

  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.value }))
  const toggle = (id) => setInterest((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]))

  const onSubmit = (e) => {
    e.preventDefault()
    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length) return
    // TODO: send { ...values, interest } to your API endpoint here.
    setSent(true)
  }

  return (
    <section id="contact" className="scroll-mt-16 overflow-hidden bg-[#f5f4f2] pt-16 sm:pt-24 pb-14 sm:pb-16 relative">

      <div className="relative mx-auto max-w-[1400px] px-5 sm:px-10">
        <SectionHead
          index={6}
          label="Contact"
          lines={["Let’s build", { text: "it together.", accent: true }]}
          intro="Share a few lines about your project. A project lead will reply within one working day with next steps and a rough estimate."
        />

        <div id="contact-form" className="mt-16 grid scroll-mt-24 gap-14 lg:grid-cols-[minmax(0,20rem)_1fr]">
          <div className="space-y-8 text-sm">
            <div>
              <p className="text-ink/45">Email</p>
              <a href={`mailto:${contact.email}`} className="group mt-2 inline-block text-xl font-semibold">
                <RollText>{contact.email}</RollText>
              </a>
            </div>
            <div>
              <p className="text-ink/45">Studio</p>
              <p className="mt-2 text-xl font-semibold">{contact.address}</p>
            </div>
            <div>
              <p className="text-ink/45">Reply time</p>
              <p className="mt-2 text-xl font-semibold">Within one working day</p>
            </div>
          </div>

          <motion.div
            ref={formRef}
            key={flash}
            initial={flash ? { scale: 1, boxShadow: "0 40px 100px -50px rgb(13 21 48 / 0.35), 0 0 0 0px rgb(235 35 38 / 0)" } : false}
            animate={
              flash
                ? {
                    scale: [1, 1.012, 1],
                    boxShadow: [
                      "0 40px 100px -50px rgb(13 21 48 / 0.35), 0 0 0 0px rgb(235 35 38 / 0)",
                      "0 50px 110px -45px rgb(13 21 48 / 0.4), 0 0 0 6px rgb(235 35 38 / 0.22)",
                      "0 40px 100px -50px rgb(13 21 48 / 0.35), 0 0 0 0px rgb(235 35 38 / 0)",
                    ],
                  }
                : {}
            }
            transition={{ duration: 1.6, times: [0, 0.35, 1], ease: [0.22, 1, 0.36, 1] }}
            className="rounded-[2rem] bg-white p-7 shadow-[0_40px_100px_-50px_rgb(13_21_48/0.35)] sm:p-12"
          >
            <AnimatePresence mode="wait" initial={false}>
              {sent ? (
                <motion.div
                  key="sent"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="grid min-h-[28rem] place-items-center text-center"
                  role="status"
                >
                  <div>
                    <motion.span
                      initial={{ scale: 0, rotate: -90 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: "spring", stiffness: 200, damping: 14 }}
                      className="mx-auto grid size-20 place-items-center rounded-full bg-gradient-to-br from-cobalt-bright to-[#ff5a36] text-3xl text-white"
                    >
                      <FontAwesomeIcon icon={faCheck} />
                    </motion.span>
                    <h3 className="mt-8 text-4xl tracking-[-0.045em]">Message sent</h3>
                    <p className="mx-auto mt-3 max-w-sm text-ink/60">
                      Thanks, {values.name.split(" ")[0]}. We’ll reply to {values.email} within one working day.
                    </p>
                    <button
                      type="button"
                      className="group mt-8 text-sm font-semibold text-cobalt-bright"
                      onClick={() => {
                        setValues(empty)
                        setInterest([])
                        setSent(false)
                      }}
                    >
                      <RollText>Send another message</RollText>
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.form key="form" onSubmit={onSubmit} noValidate exit={{ opacity: 0 }} className="grid gap-10">
                  <fieldset>
                    <legend className="mb-4 text-sm font-medium text-ink/50">I’m interested in…</legend>
                    <div className="flex flex-wrap gap-2">
                      {services.map((s) => {
                        const on = interest.includes(s.id)
                        return (
                          <button
                            type="button"
                            key={s.id}
                            aria-pressed={on}
                            onClick={() => toggle(s.id)}
                            className={cn(
                              "group relative overflow-hidden rounded-full border px-5 py-2.5 text-sm font-semibold transition-all duration-300 active:scale-95",
                              on ? "border-ink bg-ink text-white" : "border-ink/15 text-ink hover:border-ink"
                            )}
                          >
                            <span className="flex items-center gap-2">
                              {on && <FontAwesomeIcon icon={faCheck} className="text-xs" />}
                              {s.title}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </fieldset>

                  <div className="grid gap-10 sm:grid-cols-2">
                    <Field id="name" label="Your name" autoComplete="name" value={values.name} onChange={set("name")} error={errors.name} />
                    <Field id="email" type="email" label="Work email" autoComplete="email" value={values.email} onChange={set("email")} error={errors.email} />
                  </div>
                  <Field id="company" label="Company (optional)" autoComplete="organization" value={values.company} onChange={set("company")} />
                  <Field id="message" textarea label="Tell us about the project" value={values.message} onChange={set("message")} error={errors.message} />

                  <button
                    type="submit"
                    className="group relative mt-2 inline-flex h-16 items-center justify-between gap-6 justify-self-start overflow-hidden rounded-full bg-ink pr-2 pl-8 text-lg font-semibold text-white"
                  >
                    <span className="absolute inset-0 translate-y-full rounded-full bg-cobalt-bright transition-transform duration-500 ease-[cubic-bezier(.76,0,.24,1)] group-hover:translate-y-0" />
                    <RollText className="relative">Send message</RollText>
                    <span className="relative grid size-12 place-items-center rounded-full bg-white text-ink transition-transform duration-500 group-hover:rotate-[-45deg]">
                      →
                    </span>
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
