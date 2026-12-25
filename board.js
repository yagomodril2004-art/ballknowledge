import { pictures } from "./media.js";
import { positions } from "./lang.js";
import { question, flagCode } from "./rankings.js";
import { club } from "./engine.js";
export function board(r, db, t, en, btn, esc) {
  const { m, q, answers, found, order, sel, done, errors } = r;
  const { person, teams } = pictures(db, esc, en);
  const name = (id) => person(db.players[id]);
  const reveal = (id) => done || found.includes(id);
  const who = (id) => (found.includes(id) ? "yes" : done ? "answer" : "");
  const line = (a, b, c = "") =>
    `<div class="line ${c}"><span>${a}</span><strong>${b}</strong></div>`;
  const title = (x) => "<h2>" + x + "</h2>";
  const list = (a) => a.join("");
  const team = (x) =>
    teams(x[1]) +
    " · " +
    x[2] +
    " · " +
    t(x[6]) +
    (x[6] === "Euro" && x[2].startsWith("2021") ? " 2020" : "") +
    " · " +
    t(x[3]) +
    (done ? " · " + x[5] + "<br>" + teams(x[7][en]) : "");
  const search = () =>
    done
      ? ""
      : `<div class="search"><input autocomplete="off" aria-label="${t(m === 8 ? "club" : "search")}" placeholder="⌕　${t(m === 8 ? "club" : "search")}…" id="query"><div id="options"></div></div>`;
  const step = (x) =>
    teams(club(x)) +
    (x.includes("*") ? " <small>" + t("loan") + "</small>" : "");
  switch (m) {
    case 0:
      return (
        title(teams(question(q, en))) +
        search() +
        '<ol class="ranking">' +
        list(
          q[3].map(
            ([id, v, flag], i) =>
              `<li class="${who(id)}"><span>${i + 1}</span><img width="28" height="21" src="./flags/${flagCode(flag)}.svg" alt="${flag}">${reveal(id) ? `<strong>${name(id)}</strong><b>${v}</b>` : ""}</li>`,
          ),
        ) +
        "</ol>"
      );
    case 1:
      return (
        list(
          r.groups.map(({ ids, label, index }, i) => {
            if (!reveal(i)) return "";
            const rule = db.criteria[index];
            return `<section class="solved ${who(i)}"><h3>${teams(label[en])}</h3><div>${ids.map((id) => `<div>${name(id)}<small>${teams(rule.proof[id])}</small></div>`).join("")}</div></section>`;
          }),
        ) +
        (done
          ? ""
          : '<div class="grid four">' +
            list(
              order
                .filter(
                  (id) => !found.some((i) => r.groups[i].ids.includes(id)),
                )
                .map((id) =>
                  btn("select", name(id), id, sel.includes(id) ? "active" : ""),
                ),
            ) +
            '</div><div class="actions">' +
            btn("mix", t("mix")) +
            btn("clear", t("clear")) +
            btn("check", t("check"), "", "primary", sel.length !== 4) +
            "</div>")
      );
    case 2:
      return (
        (done ? title(name(q[0])) : search()) +
        list(
          q[1].map(([id, side, date, , , comp], i) =>
            line(
              i + 1,
              done || i <= errors + r.hints
                ? name(id) +
                    (done
                      ? `<small class="proof">${t(comp === "WC" ? "national" : "clubLink")} · ${teams(side)} · ${date}</small>`
                      : "")
                : "?",
            ),
          ),
        ) +
        (done ? "" : btn("skip", t("skip"), "", "", errors + r.hints >= 4))
      );
    case 3:
      return (
        title(t("line") + " · " + teams(q[0])) +
        "<p>" +
        team(q) +
        '</p><div class="grid two">' +
        list(
          order.map((id) =>
            btn(
              "pick",
              name(id),
              id,
              answers.includes(id)
                ? who(id)
                : r.seen.includes(JSON.stringify(id))
                  ? "no"
                  : "",
              done || r.seen.includes(JSON.stringify(id)),
            ),
          ),
        ) +
        "</div>"
      );
    case 4:
      return (
        (done ? title(name(q[0]) + " · " + q[4]) : "") +
        `<video controls muted playsinline loop preload="auto" src="./${r.index}.mp4"></video><p>${t("video")}</p>` +
        (done || r.hints ? title(teams(q[1]) + " · " + q[2]) : "") +
        (done
          ? t(q[5]) +
            " · " +
            t(q[7]) +
            " · " +
            q[3] +
            "<p>" +
            teams(q[6][en]) +
            "</p>"
          : '<section id="ready" hidden>' +
            search() +
            (errors === 4 && !r.hints ? btn("hint", t("hint")) : "") +
            '</section><section id="broken" hidden>' +
            t("broken") +
            btn("pass", t("next")) +
            "</section>")
      );
    case 5: {
      const rows = [
        ["LW", "LF", "CF", "RF", "RW"],
        ["SS", "AM"],
        ["LM", "CM", "RM"],
        ["LWB", "DM", "RWB"],
        ["LB", "CB", "RB"],
        ["SW"],
        ["GK"],
      ];
      return (
        (done
          ? ""
          : '<div class="actions">' +
            t("hide") +
            [1, 3]
              .map((i) => btn("hide", i, i, r.n === i ? "active" : ""))
              .join("") +
            "</div>") +
        title(teams(q[0])) +
        "<p>" +
        team(q) +
        "</p>" +
        search() +
        '<div class="field">' +
        list(
          rows.map((row) => {
            const players = q[4]
              .filter((x) => row.includes(x[1]))
              .sort((a, b) => row.indexOf(a[1]) - row.indexOf(b[1]));
            return players.length
              ? "<div>" +
                  list(
                    players.map(
                      ([id, pos]) =>
                        `<div class="${answers.includes(id) ? who(id) : ""}"><b>${en ? pos : positions[pos]}</b>${!answers.includes(id) || reveal(id) ? name(id) : "?"}</div>`,
                    ),
                  ) +
                  "</div>"
              : "";
          }),
        ) +
        "</div>"
      );
    }
    case 6:
    case 7:
      return (
        title(t(m === 6 ? "teams" : "coach")) +
        list(
          q.map(([a, b, c], i) =>
            reveal(i)
              ? line(person(a) + " + " + person(b), teams(c), who(i))
              : "",
          ),
        ) +
        (done
          ? ""
          : '<div class="grid two">' +
            [answers, order]
              .map(
                (ids, s) =>
                  '<div class="stack">' +
                  list(
                    ids
                      .filter((i) => !found.includes(i))
                      .map((i) =>
                        btn(
                          "pair",
                          person(q[i][s]),
                          s + "-" + i,
                          sel[s] === i ? "active" : "",
                        ),
                      ),
                  ) +
                  "</div>",
              )
              .join("") +
            "</div>")
      );
    case 8:
      return (
        title(done || errors >= 2 ? person(r.person) : "?") +
        "<p>" +
        t("part") +
        "</p>" +
        search() +
        list(
          q.map((x, i) =>
            line(
              x.slice(0, 4),
              i !== r.index || done ? step(x) : "?",
              i === r.index ? "active" : "",
            ),
          ),
        ) +
        (done ? line(t("points"), done === 1 ? 3 - errors : 0) : "")
      );
    case 9:
      return (
        title(person(r.person)) +
        (r.fragment ? "<p>" + t("part") + "</p>" : "") +
        list(
          (done ? answers : order).map(
            (x, i) =>
              `<div class="line ${who(i)}" data-row="${i}">${done ? q[x].slice(0, 4) : i + 1}<strong>${step(q[x])}</strong>${done || found.includes(i) ? "" : `<span class="grip" data-grip="${i}">⠿</span><button aria-label="${t("up")}" data-act="up" data-v="${i}">↑</button><button aria-label="${t("down")}" data-act="down" data-v="${i}">↓</button>`}</div>`,
          ),
        ) +
        (done
          ? ""
          : '<div class="actions">' +
            btn("mix", t("mix")) +
            btn("check", t("check"), "", "primary") +
            "</div>")
      );
  }
}
