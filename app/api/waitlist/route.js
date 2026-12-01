import { createHash } from "node:crypto";
import { validEmail } from "../../../lib/waitlist";

export async function POST(request) {
  const json = request.headers
    .get("content-type")
    ?.includes("application/json");
  const pending = process.env.MAILCHIMP_DOUBLE_OPT_IN === "true";
  let source = "hero";
  function respond(status) {
    const state =
      status === 200
        ? pending
          ? "pending"
          : "subscribed"
        : status === 400
          ? "invalid"
          : "failed";
    if (json) return Response.json({ ok: status === 200, state }, { status });
    return Response.redirect(
      new URL(
        "/?waitlist=" +
          state +
          "#waitlist-" +
          (source === "hero" ? "hero" : "closing"),
        request.url,
      ),
      303,
    );
  }
  let data;
  try {
    data = json
      ? await request.json()
      : Object.fromEntries(await request.formData());
  } catch {
    return respond(400);
  }
  if (data?.company) return respond(200);
  if (
    !validEmail(data?.email) ||
    !["hero", "closing", "header"].includes(data.source)
  )
    return respond(400);
  source = data.source;
  const email = data.email.trim().toLowerCase();
  const {
    MAILCHIMP_API_KEY: key,
    MAILCHIMP_AUDIENCE_ID: list,
    MAILCHIMP_SERVER_PREFIX: dc,
  } = process.env;
  if (!key || !list || !/^us\d+$/.test(dc || "")) return respond(502);
  const member = createHash("md5").update(email).digest("hex");
  const url =
    "https://" +
    dc +
    ".api.mailchimp.com/3.0/lists/" +
    encodeURIComponent(list) +
    "/members/" +
    member;
  const options = {
    headers: {
      Authorization: "Bearer " + key,
      "Content-Type": "application/json",
    },
    signal: AbortSignal.timeout(10000),
  };
  try {
    const saved = await fetch(url, {
      ...options,
      method: "PUT",
      body: JSON.stringify({
        email_address: email,
        status_if_new: pending ? "pending" : "subscribed",
      }),
    });
    if (!saved.ok) return respond(502);
    const tagged = await fetch(url + "/tags", {
      ...options,
      method: "POST",
      body: JSON.stringify({
        tags: ["waitlist", "source:" + source].map((name) => ({
          name,
          status: "active",
        })),
      }),
    });
    return respond(tagged.ok ? 200 : 502);
  } catch {
    return respond(502);
  }
}
