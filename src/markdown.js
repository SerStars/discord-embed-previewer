// a renderer for the subset of Discord message markdown that Text Display components use
// input is escaped first, so the output is safe to {@html}

function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// undo escaping for a value we're about to put in an attribute via escapeHtml again
function unescapeHtml(text) {
  return text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&");
}

const TIMESTAMP_FORMATS = {
  t: { hour: "numeric", minute: "2-digit" },
  T: { hour: "numeric", minute: "2-digit", second: "2-digit" },
  d: { day: "2-digit", month: "2-digit", year: "numeric" },
  D: { day: "numeric", month: "long", year: "numeric" },
  f: {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  },
  F: {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  },
};

function relativeTime(date) {
  const rtf = new Intl.RelativeTimeFormat("en-US", { numeric: "auto" });
  const seconds = (date.getTime() - Date.now()) / 1000;
  const units = [
    ["year", 31536000],
    ["month", 2592000],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
    ["second", 1],
  ];
  for (const [unit, size] of units) {
    if (Math.abs(seconds) >= size || unit === "second") {
      return rtf.format(Math.round(seconds / size), unit);
    }
  }
}

function formatTimestamp(seconds, style = "f") {
  const date = new Date(Number(seconds) * 1000);
  if (Number.isNaN(date.getTime())) return null;
  if (style === "R") return relativeTime(date);
  return date.toLocaleString(
    "en-US",
    TIMESTAMP_FORMATS[style] ?? TIMESTAMP_FORMATS.f,
  );
}

function linkHtml(url, label) {
  const href = escapeHtml(unescapeHtml(url));
  return `<a class="md-link" href="${href}" target="_blank" rel="noreferrer noopener">${label}</a>`;
}

/**
 * renders inline markdown. `stash` keeps finished HTML out of later passes
 * it's restored by `render`
 */
function renderInline(text, stash) {
  const keep = (html) => `\u0000${stash.push(html) - 1}\u0000`;

  // inline code
  text = text.replace(
    /(`{1,2})([^`]|[^`][\s\S]*?[^`])\1(?!`)/g,
    (_, __, code) => keep(`<code class="md-inline-code">${code.trim()}</code>`),
  );

  // masked links
  text = text.replace(
    /\[([^\]\n]+)\]\(\s*(?:&lt;)?(https?:\/\/[^\s)]+?)(?:&gt;)?\s*\)/g,
    (_, label, url) => keep(linkHtml(url, renderInline(label, stash))),
  );

  // <https://...> and bare https://... links
  text = text.replace(/&lt;(https?:\/\/[^\s]+?)&gt;/g, (_, url) =>
    keep(linkHtml(url, url)),
  );
  text = text.replace(/https?:\/\/[^\s<\u0000]+[^\s<.,:;"')\]\u0000]/g, (url) =>
    keep(linkHtml(url, url)),
  );

  // timestamps
  text = text.replace(
    /&lt;t:(-?\d+)(?::([tTdDfFR]))?&gt;/g,
    (match, seconds, style) => {
      const formatted = formatTimestamp(seconds, style);
      if (!formatted) return match;
      // hovering a timestamp shows the full date and time
      const full = formatTimestamp(seconds, "F");
      return keep(
        `<span class="md-timestamp" tabindex="0" data-tooltip="${escapeHtml(full)}">${escapeHtml(formatted)}</span>`,
      );
    },
  );

  // custom emoji
  text = text.replace(/&lt;(a?):(\w+):(\d+)&gt;/g, (_, animated, name, id) =>
    keep(
      `<img class="md-emoji" alt=":${name}:" title=":${name}:" src="https://cdn.discordapp.com/emojis/${id}.${animated ? "gif" : "webp"}?size=48">`,
    ),
  );

  // mentions
  text = text
    .replace(/&lt;@!?\d+&gt;/g, () =>
      keep('<span class="md-mention">@user</span>'),
    )
    .replace(/&lt;@&amp;\d+&gt;/g, () =>
      keep('<span class="md-mention">@role</span>'),
    )
    .replace(/&lt;#\d+&gt;/g, () =>
      keep('<span class="md-mention">#channel</span>'),
    )
    .replace(/@(everyone|here)\b/g, (_, who) =>
      keep(`<span class="md-mention">@${who}</span>`),
    );

  // emphasis
  text = text
    .replace(
      /\|\|([\s\S]+?)\|\|/g,
      '<span class="md-spoiler" tabindex="0">$1</span>',
    )
    .replace(/\*\*\*([\s\S]+?)\*\*\*/g, "<strong><em>$1</em></strong>")
    .replace(/\*\*([\s\S]+?)\*\*/g, "<strong>$1</strong>")
    .replace(/__([\s\S]+?)__/g, "<u>$1</u>")
    .replace(/~~([\s\S]+?)~~/g, "<s>$1</s>")
    .replace(/\*(?!\s)([\s\S]+?)\*/g, "<em>$1</em>")
    .replace(/(^|[^\w])_(?!\s)([\s\S]+?)_(?!\w)/g, "$1<em>$2</em>");

  return text;
}

function restore(html, stash) {
  let previous;
  do {
    previous = html;
    html = html.replace(
      /[\u0000\u0001](\d+)[\u0000\u0001]/g,
      (_, i) => stash[Number(i)],
    );
  } while (html !== previous);
  return html;
}

function renderBlocks(lines, stash) {
  const blocks = [];
  let paragraph = [];
  let list = null;

  const flushParagraph = () => {
    if (paragraph.length) {
      blocks.push(
        `<p class="md-paragraph">${paragraph.map((l) => renderInline(l, stash)).join("<br>")}</p>`,
      );
      paragraph = [];
    }
  };
  const flushList = () => {
    if (list) {
      const tag = list.ordered ? "ol" : "ul";
      const start =
        list.ordered && list.start !== 1 ? ` start="${list.start}"` : "";
      blocks.push(
        `<${tag} class="md-list"${start}>${list.items.map((i) => `<li>${renderInline(i, stash)}</li>`).join("")}</${tag}>`,
      );
      list = null;
    }
  };
  const flush = () => {
    flushParagraph();
    flushList();
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    let match;

    if (/^\u0001\d+\u0001$/.test(line.trim())) {
      // a code block on its own line
      flush();
      blocks.push(line.trim());
    } else if ((match = line.match(/^(#{1,3}) (.+)$/))) {
      flush();
      const level = match[1].length;
      blocks.push(
        `<h${level} class="md-heading md-h${level}">${renderInline(match[2], stash)}</h${level}>`,
      );
    } else if ((match = line.match(/^-# (.+)$/))) {
      flush();
      blocks.push(
        `<small class="md-subtext">${renderInline(match[1], stash)}</small>`,
      );
    } else if ((match = line.match(/^&gt;&gt;&gt; ([\s\S]*)$/))) {
      // quotes
      flush();
      blocks.push(
        `<blockquote class="md-quote">${renderBlocks([match[1], ...lines.slice(i + 1)], stash)}</blockquote>`,
      );
      break;
    } else if (line.startsWith("&gt; ")) {
      flush();
      const quoted = [];
      while (i < lines.length && lines[i].startsWith("&gt; ")) {
        quoted.push(lines[i].slice(5));
        i++;
      }
      i--;
      blocks.push(
        `<blockquote class="md-quote">${renderBlocks(quoted, stash)}</blockquote>`,
      );
    } else if ((match = line.match(/^\s*(?:([-*])|(\d+)\.) (.+)$/))) {
      flushParagraph();
      const ordered = !!match[2];
      if (!list || list.ordered !== ordered) {
        flushList();
        list = { ordered, start: ordered ? Number(match[2]) : 1, items: [] };
      }
      list.items.push(match[3]);
    } else if (line.trim() === "") {
      flush();
    } else {
      flushList();
      paragraph.push(line);
    }
  }
  flush();

  return blocks.join("");
}

/** renders Discord markdown to HTML */
export function render(markdown) {
  const stash = [];

  let text = escapeHtml(markdown.replace(/[\u0000\u0001]/g, ""));

  // code blocks first, so nothing inside them is parsed
  // they're stashed with a different marker so the block parser can tell them apart
  text = text.replace(
    /```(?:([\w+-]+)\n)?\n?([\s\S]*?)```/g,
    (_, __, code) =>
      `\u0001${stash.push(`<pre class="md-code-block"><code>${code.replace(/\n$/, "")}</code></pre>`) - 1}\u0001`,
  );

  return restore(renderBlocks(text.split("\n"), stash), stash);
}
