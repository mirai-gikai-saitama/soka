// Run alongside Lite check:json. Pass the generated out-json directory to check HTML.
import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
const read = (name) =>
  JSON.parse(
    readFileSync(new URL("../data/" + name + ".json", import.meta.url), "utf8")
  );
const sessions = readdirSync(new URL("../data/sessions/", import.meta.url))
  .filter((f) => f.endsWith(".json"))
  .map((f) => read("sessions/" + f.slice(0, -5)));
const members = read("members"),
  flash = read("flash"),
  budgets = read("budgets"),
  themes = read("themes");
const problems = [],
  review = [],
  check = (ok, id) => {
    if (!ok) problems.push(id);
  };
const unique = (xs, id) => check(new Set(xs).size === xs.length, id);
const people = new Map(members.map((m) => [m.id, m]));
const clean = (s) =>
  s.normalize("NFKC").replace(/\s/g, "").replaceAll("﨑", "崎");
const dates = new Map(
  sessions.map((s) => [s.session.id, s.session.start_date])
);
const unlinked = new Map();
const questions = new Map(),
  meetings = new Map(),
  routes = new Set([
    "/",
    "/sessions/",
    "/members/",
    "/committees/",
    "/budget/",
    "/themes/",
  ]);
const profile = new Map(members.map((m) => [m.id, new Set()]));
let bills = 0,
  topics = 0,
  speeches = 0;
function link(id, url) {
  check(people.has(id), id);
  profile.get(id)?.add(url);
}
unique(
  members.map((m) => m.id),
  "members"
);
unique(
  sessions.map((s) => s.session.id),
  "sessions"
);
for (const m of members) {
  routes.add("/members/" + m.id + "/");
  check(m.official_profile_url?.startsWith("http"), m.id);
}
for (const s of sessions) {
  const { id, name, slug, start_date: start, end_date: end } = s.session;
  check(
    start <= end &&
      name.startsWith("令和" + (+start.slice(0, 4) - 2018) + "年") &&
      /定例会|臨時会/.test(name),
    id
  );
  const url = "/sessions/" + slug + "/";
  for (const page of ["", "bills/", "questions/"]) routes.add(url + page);
  unique(
    s.bills.map((b) => b.bill_number),
    id + " 議案番号"
  );
  unique(
    s.general_questions.map((q) =>
      [q.session_day, q.question_type, q.question_order].join()
    ),
    id + " 質問順"
  );
  unique(
    s.committee_meetings.map((m) => m.committee_slug + m.meeting_date),
    id + " 開催日"
  );
  for (const b of s.bills) {
    check(b.council_session_id === id && b.pdf_url && b.status, b.id);
    routes.add("/bills/" + b.id + "/");
    bills++;
  }
  for (const q of s.general_questions) {
    const path = "/questions/" + q.id + "/";
    const day = new Date(Date.parse(start) + 86400000 * (q.session_day - 1))
      .toISOString()
      .slice(0, 10);
    check(day <= end && q.council_session_id === id && q.source_url, q.id);
    routes.add(path);
    questions.set(path, q);
    topics += q.topics.length;
    if (!q.questioner_id) {
      unlinked.set(
        q.questioner_name,
        (unlinked.get(q.questioner_name) ?? 0) + 1
      );
      if (members.some((m) => clean(m.name) === clean(q.questioner_name)))
        review.push(q.id + " 質問者ID未登録");
    }
    if (q.questioner_id) {
      check(
        clean(people.get(q.questioner_id)?.name ?? "") ===
          clean(q.questioner_name),
        q.id
      );
      link(q.questioner_id, path);
      for (const [j, t] of q.topics.entries()) {
        link(q.questioner_id, path + "#topic-" + (j + 1));
        if (t.answerer_name === q.questioner_name) review.push(q.id + " 話者");
      }
    }
  }
  for (const m of s.committee_meetings) {
    const list = "/committees/" + m.committee_slug + "/",
      path = list + m.id + "/";
    check(
      start <= m.meeting_date && m.meeting_date <= end && m.source_url,
      m.id
    );
    routes.add(list);
    routes.add(path);
    meetings.set(path, list);
    unique(
      (m.attendance ?? []).map((x) => x.member_id),
      m.id
    );
    for (const a of m.attendance ?? []) link(a.member_id, path);
    const agenda = new Set();
    for (const t of s.committee_meeting_topics.filter(
      (t) => t.meeting_id === m.id
    )) {
      const num = clean(t.title).match(/^第(\d+)号議案/)?.[1];
      if (num) {
        check(!agenda.has(num), m.id + " 第" + num + "号議案の重複");
        agenda.add(num);
      }
      if (
        num &&
        !s.bills.some((b) =>
          ["議案第" + num + "号", "第" + num + "号議案"].includes(b.bill_number)
        )
      )
        review.push(t.id);
    }
    const count = clean(m.summary).match(/付託議案(\d+)件/);
    if (count) check(agenda.size === Number(count[1]), m.id + " 付託議案数");
  }
}
for (const d of flash) {
  const path = "/flash/" + d.id + "/";
  routes.add(path);
  for (const id of d.memberIds ?? []) {
    link(id, path);
    check(
      d.chat.some(
        (m) =>
          m.side === "q" &&
          clean(m.who).startsWith(clean(people.get(id)?.name ?? ""))
      ),
      d.id + id
    );
  }
  const names = new Set(
    d.chat
      .filter((m) => m.side === "q")
      .map((m) => clean(m.who).replace(/(議員|副?委員長?)$/, ""))
  );
  for (const name of names) {
    const matches = members.filter((m) => clean(m.name) === name);
    if (matches.length !== 1 || !d.memberIds?.includes(matches[0].id))
      review.push(d.id + " " + name + " 本人未確認");
  }
  let prev = 0;
  for (const [j, m] of d.chat.entries()) {
    if (m.side !== "sys") {
      speeches++;
      check(!!m.who, d.id);
    }
    if (m.side === "sys" && !m.tm) continue;
    const tm = m.tm?.match(/^録画(?:(\d+)時間)?(\d+)分(?:([0-5]\d)秒)?頃$/);
    check(!!tm && (!tm[1] || Number(tm[2]) < 60), d.id + "#msg-" + j + " 録画時刻");
    if (!tm) continue;
    const sec = Number(tm[1] || 0) * 3600 + Number(tm[2]) * 60 + Number(tm[3] || 0);
    if (sec < prev) review.push(d.id + "#msg-" + j);
    prev = sec;
  }
}
for (const b of budgets)
  check(
    Object.values(b.expenses).reduce((a, x) => a + x, 0) === b.total,
    b.year
  );
for (const t of themes)
  for (const [i, s] of t.steps.entries())
    check(
      dates.has(s.sessionId) &&
        (!i || dates.get(t.steps[i - 1].sessionId) <= dates.get(s.sessionId)),
      t.id
    );
let pages = 0,
  links = 0;
if (process.argv[2]) {
  const root = resolve(process.argv[2]),
    dest = new Map(),
    edges = new Map();
  for (const f of readdirSync(root, { recursive: true }).filter((f) =>
    /\.html$/.test(f)
  )) {
    const path = "/" + f.replaceAll("\\", "/").replace(/index\.html$/, "");
    const html = readFileSync(join(root, f), "utf8");
    pages++;
    dest.set(
      path,
      new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))
    );
    const hrefs = new Set(
      [...html.matchAll(/<a\b[^>]*?\shref="([^"]+)"/g)]
        .map((m) => m[1])
        .filter((x) => x.startsWith("/soka/") || x.startsWith("#"))
        .map((x) => (x.startsWith("#") ? path + x : x.slice(5)))
    );
    edges.set(path, hrefs);
    if (path.startsWith("/members/") && html.includes('class="activity"')) {
      const activity = html.split('class="activity"')[1].split("<aside")[0];
      edges.set(
        "activity" + path,
        new Set(
          [...activity.matchAll(/href="\/soka([^"]+)"/g)].map((m) => m[1])
        )
      );
    }
  }
  for (const path of routes) check(dest.has(path), path);
  for (const [from, hrefs] of edges)
    for (const url of hrefs) {
      if (from.startsWith("activity")) continue;
      links++;
      const [path, hash] = url.split("#");
      check(dest.has(path), from + " → " + url);
      if (hash && !dest.get(path)?.has(hash)) {
        const num = Number(hash.match(/^topic-(\d+)$/)?.[1]);
        if (path === "/themes/" && themes.some((t) => t.id === hash)) continue;
        if (!(num > 0 && num <= questions.get(path)?.topics.length))
          review.push(from + " → " + url);
      }
    }
  for (const [id, expected] of profile) {
    const path = "/members/" + id + "/",
      actual = edges.get("activity" + path);
    for (const url of expected) check(actual?.has(url), id + " " + url);
    for (const url of actual ?? [])
      if (/^\/(questions|flash|committees)\/.+/.test(url))
        check(expected.has(url), id + " extra " + url);
  }
  for (const [path, list] of meetings)
    check(edges.get(list)?.has(path), list + path);
  for (const { session: s } of sessions)
    check(edges.get("/sessions/")?.has("/sessions/" + s.slug + "/"), s.id);
}
console.log(
  JSON.stringify(
    {
      sessions: sessions.length,
      bills,
      questions: questions.size,
      topics,
      meetings: meetings.size,
      members: members.length,
      flash: flash.length,
      speeches,
      budgets: budgets.length,
      themes: themes.length,
      pages,
      links,
      problems,
      review,
      unlinkedQuestions: Object.fromEntries(unlinked),
    },
    null,
    2
  )
);
if (problems.length) process.exitCode = 1;
