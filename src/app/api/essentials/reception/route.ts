import { createHmac, timingSafeEqual } from "node:crypto";
import { database, setting } from "@/lib/demo-server";

const url = "https://www.vilar.ca/api/essentials/reception";
const number = /^\+[1-9]\d{7,14}$/;
const reject = (status = 403) =>
  new Response(null, { status, headers: { "Cache-Control": "no-store" } });
const say = (text: string) => "<Say>" + text + "</Say>";
const xml = (body: string) =>
  new Response(
    '<?xml version="1.0" encoding="UTF-8"?><Response>' +
      body +
      "<Hangup/></Response>",
    {
      headers: {
        "Content-Type": "text/xml; charset=utf-8",
        "Cache-Control": "no-store",
      },
    },
  );
const unavailable = () =>
  xml(
    say("We could not save a request. Please contact the property directly."),
  );
export async function POST(req: Request) {
  const token = setting("TWILIO_AUTH_TOKEN"),
    account = setting("TWILIO_ACCOUNT_SID");
  if (
    process.env.VERCEL_ENV !== "production" ||
    token.length < 24 ||
    !/^AC[\da-f]{32}$/i.test(account)
  )
    return reject(503);
  const completed = req.url === url + "?step=completed";
  if (!completed && req.url !== url && req.url !== url + "?step=callback")
    return reject();
  if (
    !req.headers
      .get("content-type")
      ?.startsWith("application/x-www-form-urlencoded")
  )
    return reject(415);
  if (Number(req.headers.get("content-length")) > 32768) return reject(413);
  const raw = await req.text();
  if (Buffer.byteLength(raw) > 32768) return reject(413);
  const params = new URLSearchParams(raw);
  const keys = Array.from(params.keys()).sort();
  if (new Set(keys).size !== keys.length || keys.length > 150) return reject();
  const field = (k: string) => params.get(k) || "";
  const mac = createHmac("sha1", token)
    .update(req.url + keys.map((k) => k + field(k)).join(""))
    .digest("base64");
  const actual = Buffer.from(req.headers.get("x-twilio-signature") || "");
  if (
    actual.length !== mac.length ||
    !timingSafeEqual(actual, Buffer.from(mac)) ||
    field("AccountSid") !== account ||
    field("Direction") !== "inbound" ||
    !number.test(field("To")) ||
    !/^CA[0-9a-f]{32}$/i.test(field("CallSid"))
  )
    return reject();
  const save = async (topic: string | null) =>
    (await database("rpc/essentials_reception", {
      p_line: field("To"),
      p_sid: field("CallSid"),
      p_topic: topic,
      p_caller: topic ? field("From") : null,
    })) === true;
  try {
    if (completed) {
      const seconds = field("CallDuration");
      if (field("CallStatus") !== "completed" || !/^\d{1,6}$/.test(seconds))
        return reject(400);
      await database("rpc/essentials_call_duration", {
        p_line: field("To"),
        p_sid: field("CallSid"),
        p_seconds: Number(seconds),
      });
      return new Response(null, { status: 204 });
    }
    if (!number.test(field("From"))) return unavailable();
    if (req.url === url) {
      if (!(await save(null))) return unavailable();
      return xml(
        say(
          "Hi, I’m Lya, the automated receptionist. For emergencies, contact emergency services or your building’s emergency line. This inbox is not monitored for emergencies.",
        ) +
          '<Gather input="speech dtmf" language="en-CA" timeout="4" speechTimeout="auto" numDigits="1" action="' +
          url +
          '?step=callback" method="POST">' +
          say(
            "To request a callback and share your number with the landlord, say repairs or press one, leasing or two, general or three. Otherwise, hang up.",
          ) +
          "</Gather>" +
          say("No request was saved."),
      );
    }
    const speech = field("SpeechResult").toLowerCase();
    if (/emergency|danger|gas leak|fire|urgent/.test(speech))
      return xml(
        say(
          "This line cannot dispatch help. For immediate danger, contact emergency services. No request was saved.",
        ),
      );
    const option =
      field("Digits") ||
      (/repair|maintenance|broken/.test(speech)
        ? "1"
        : /leasing|lease|vacancy|tour/.test(speech)
          ? "2"
          : /general|callback|call back/.test(speech)
            ? "3"
            : "");
    const topic =
      option === "1"
        ? "Repair"
        : option === "2"
          ? "Leasing"
          : option === "3"
            ? "General"
            : null;
    if (!topic || !(await save(topic))) return unavailable();
    return xml(
      say(
        "Your " +
          topic.toLowerCase() +
          " callback request is in the landlord’s inbox. Goodbye.",
      ),
    );
  } catch {
    if (completed) return reject(503);
    return unavailable();
  }
}
