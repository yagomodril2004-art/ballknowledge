import { positions } from "./lang.js";
import { club } from "./engine.js";
export function board(r, db, t, en, btn, esc) {
  const { m, q, answers, found, order, sel, done, errors } = r;
  const name = (id) => esc(db.players[id]);
  const reveal = (id) => done || found.includes(id);
  const who = (id) => (found.includes(id) ? "yes" : done ? "answer" : "");
  const line = (a, b, c = "") =>
    `<div class="line ${c}"><span>${a}</span><strong>${b}</strong></div>`;
  const title = (x) => "<h2>" + x + "</h2>";
  const list = (a) => a.join("");
  const team = (x) => x[1] + " · " + x[2] + " · " + t("wc") + " · " + t(x[3]);
  const choices = () =>
    r.options
      ? `<div class="picks"><small>${t("options")}</small><div>${r.options
          .map((id) => {
            const tried = r.seen.includes(JSON.stringify(id));
            return btn(
              "option",
              m === 8 ? esc(id) : name(id),
              id,
              tried ? (found.includes(id) ? "yes" : "no") : "",
              tried,
            );
          })
          .join("")}</div></div>`
      : "";
  const search = () =>
    done
      ? ""
      : choices() +
        `<div class="search"><input autocomplete="off" aria-label="${t(m === 8 ? "club" : "search")}" placeholder="⌕　${t(m === 8 ? "club" : "search")}…" id="query"><div id="options"></div></div>`;
  const step = (x) =>
    esc(club(x)) + (x.includes("*") ? " <small>" + t("loan") + "</small>" : "");
  switch (m) {
    case 0:
      return (
        title(
          t(["appear", "starts", "goals"][q[2]]) +
            " · " +
            (q[0] === "★" ? t("world") : q[0]) +
            " · " +
            q[1],
        ) +
        "<p>" +
        t("scope") +
        "</p>" +
        search() +
        list(
          q[3].map(([id, v, f], i) =>
            line(
              i + 1 + "　" + f,
              reveal(id)
                ? name(id) + "　" + v
                : r.d === 0
                  ? name(id)
                      .split(" ")
                      .map((x) => x[0] + "…")
                      .join(" ")
                  : "—",
              who(id),
            ),
          ),
        )
      );
    case 1:
      return (
        (!done && r.d === 0
          ? "<p>" +
            t("nations") +
            " · " +
            r.groups
              .map((g) => g.label.split(" · ")[0])
              .sort()
              .join(" / ") +
            "</p>"
          : "") +
        list(
          r.groups.map(({ ids, label }, i) =>
            reveal(i) ? line(label, ids.map(name).join(" · "), who(i)) : "",
          ),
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
        (done
          ? title(name(q[0]))
          : (r.d === 0 ? title(q[1][0][1].split(" · ")[0]) : "") + search()) +
        list(
          q[1].map(([id, why], i) =>
            line(
              i + 1,
              done || i <= errors + r.hints
                ? name(id) + (done ? " · " + why : "")
                : "?",
            ),
          ),
        ) +
        (done ? "" : btn("skip", t("skip"), "", "", errors + r.hints >= 4))
      );
    case 3:
      return (
        title(t("line") + " · " + q[0]) +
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
        (done || r.hints ? title(q[1] + " · " + q[2]) : "") +
        (done
          ? t("wc") + " · " + q[3]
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
        title(q[0]) +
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
            reveal(i) ? line(a + " + " + b, c, who(i)) : "",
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
                          q[i][s] +
                            (r.d === 0 && s === 0
                              ? "<small>" + q[i][2] + "</small>"
                              : ""),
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
        title(done || errors >= 2 ? r.person : "?") +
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
        title(r.person) +
        (r.fragment ? "<p>" + t("part") + "</p>" : "") +
        (!done && r.d === 0 ? line(t("begins"), step(q[0])) : "") +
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
