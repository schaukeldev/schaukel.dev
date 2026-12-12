import type { Transporter } from "nodemailer"
import nodemailer from "nodemailer"

let transporter: Transporter | undefined

const getTransporter = () => {
  if (transporter) return transporter

  const { smtp } = useRuntimeConfig()
  transporter = nodemailer.createTransport({
    host: smtp.host,
    port: Number(smtp.port),
    secure: String(smtp.secure) === "true",
    auth: smtp.user
      ? { user: smtp.user, pass: smtp.pass }
      : undefined,
  })

  return transporter
}

export const sendContactMail = async (payload: Pick<ContactPayload, "email" | "message">) => {
  const { smtp } = useRuntimeConfig()

  await getTransporter().sendMail({
    from: smtp.from,
    to: smtp.to,
    replyTo: payload.email,
    subject: `Contact form: ${payload.email}`,
    text: payload.message,
  })
}
