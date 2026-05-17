/**
 * POST /api/contact
 *
 * Contactフォーム送信処理 (Cloudflare Pages Functions)
 *
 * フロー:
 * 1. Turnstile トークン検証
 * 2. 入力バリデーション(必須項目、文字数)
 * 3. Resend API でメール送信
 *
 * 必要な環境変数(Cloudflare Pagesダッシュボードで設定):
 * - TURNSTILE_SECRET_KEY
 * - RESEND_API_KEY
 * - CONTACT_TO_EMAIL
 * - CONTACT_FROM_EMAIL
 */

type Env = {
  TURNSTILE_SECRET_KEY: string;
  RESEND_API_KEY: string;
  CONTACT_TO_EMAIL: string;
  CONTACT_FROM_EMAIL: string;
};

type PagesFunction<E = Env> = (context: {
  request: Request;
  env: E;
}) => Promise<Response>;

export const onRequestPost: PagesFunction = async ({ request, env }) => {
  try {
    const fd = await request.formData();
    const name = String(fd.get("name") ?? "").trim();
    const email = String(fd.get("email") ?? "").trim();
    const subject = String(fd.get("subject") ?? "").trim();
    const message = String(fd.get("message") ?? "").trim();
    const turnstileToken = String(fd.get("cf-turnstile-response") ?? "");

    // 1. 入力バリデーション
    if (!email || !subject || !message) {
      return json({ error: "必須項目を入力してください。" }, 400);
    }
    if (email.length > 254 || subject.length > 200 || message.length > 5000) {
      return json({ error: "入力内容が長すぎます。" }, 400);
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return json({ error: "メールアドレスの形式が正しくありません。" }, 400);
    }

    // 2. Turnstile 検証
    if (!turnstileToken) {
      return json({ error: "認証に失敗しました。再度お試しください。" }, 400);
    }
    const tsRes = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          secret: env.TURNSTILE_SECRET_KEY,
          response: turnstileToken,
        }),
      },
    );
    const tsData = (await tsRes.json()) as { success: boolean };
    if (!tsData.success) {
      return json({ error: "認証に失敗しました。再度お試しください。" }, 400);
    }

    // 3. Resend でメール送信
    const emailRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: env.CONTACT_FROM_EMAIL,
        to: env.CONTACT_TO_EMAIL,
        reply_to: email,
        subject: `[お問い合わせ] ${subject}`,
        text: `お名前: ${name || "(未入力)"}\nメール: ${email}\n\n${message}`,
      }),
    });

    if (!emailRes.ok) {
      const errText = await emailRes.text();
      console.error("Resend error:", errText);
      return json(
        { error: "送信に失敗しました。時間を置いてお試しください。" },
        500,
      );
    }

    return json({ success: true });
  } catch (err) {
    console.error("Contact API error:", err);
    return json({ error: "サーバーエラーが発生しました。" }, 500);
  }
};

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}
