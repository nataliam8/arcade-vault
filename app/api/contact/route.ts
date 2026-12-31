import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: NextRequest) {
  const contactEmail = process.env.CONTACT_EMAIL;
  if (!contactEmail) {
    return NextResponse.json(
      { ok: false, error: "CONTACT_EMAIL no está configurado en el servidor" },
      { status: 500 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Cuerpo JSON inválido" }, { status: 400 });
  }

  const { name, email, msg } = body as Record<string, unknown>;

  if (!name || typeof name !== "string" || name.trim() === "") {
    return NextResponse.json({ ok: false, error: "El campo 'name' es requerido" }, { status: 400 });
  }
  if (!email || typeof email !== "string" || email.trim() === "") {
    return NextResponse.json({ ok: false, error: "El campo 'email' es requerido" }, { status: 400 });
  }
  if (!msg || typeof msg !== "string" || msg.trim() === "") {
    return NextResponse.json({ ok: false, error: "El campo 'msg' es requerido" }, { status: 400 });
  }

  try {
    await resend.emails.send({
      from: "Arcade Vault <onboarding@resend.dev>",
      to: contactEmail,
      subject: "[Arcade Vault] Nuevo mensaje de contacto",
      html: `
        <h2>Nuevo mensaje de contacto — Arcade Vault</h2>
        <p><strong>Nombre:</strong> ${name.trim()}</p>
        <p><strong>Correo:</strong> ${email.trim()}</p>
        <p><strong>Mensaje:</strong></p>
        <p style="white-space: pre-wrap;">${msg.trim()}</p>
      `,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error desconocido al enviar el correo";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

export function GET() {
  return NextResponse.json({ error: "Método no permitido" }, { status: 405 });
}

export function PUT() {
  return NextResponse.json({ error: "Método no permitido" }, { status: 405 });
}

export function DELETE() {
  return NextResponse.json({ error: "Método no permitido" }, { status: 405 });
}
