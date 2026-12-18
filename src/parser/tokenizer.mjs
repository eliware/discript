import syntaxError from "./errors.mjs";

const TOKEN_RE =
  /\s+|\/\/[^\n]*|#[^\n]*|\/\*[\s\S]*?\*\/|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(\d+(?:\.\d+)?)|([A-Za-z_$][\w$]*)|(=>|\.\.\.|\?\.|\*\*|\?\?|\+=|-=|\*=|\/=|%=|==|!=|>=|<=|&&|\|\||>|<|\+|-|\*|\/|%|!|\?)|([()[\].,;=:{}`])/y;

export default function tokenize(source) {
  const tokens = [];
  let index = 0;
  let line = 1;
  let column = 1;
  while (index < source.length) {
    TOKEN_RE.lastIndex = index;
    const match = TOKEN_RE.exec(source);
    if (!match)
      throw syntaxError(`Unexpected input near: ${source.slice(index, index + 20)}`, {
        line,
        column,
        offset: index,
      });
    const start = index;
    const location = { line, column, offset: start };
    index = TOKEN_RE.lastIndex;
    for (let offset = start; offset < index; offset += 1) {
      if (source[offset] === "\n") {
        line += 1;
        column = 1;
      } else column += 1;
    }
    if (
      match[0].trim() === "" ||
      match[0].startsWith("//") ||
      match[0].startsWith("#") ||
      match[0].startsWith("/*")
    )
      continue;
    const token = { location: { ...location, endOffset: index } };
    if (match[1]) tokens.push({ type: "string", value: decodeString(match[1]), ...token });
    else if (match[2]) tokens.push({ type: "number", value: Number(match[2]), ...token });
    else if (match[3]) tokens.push({ type: "identifier", value: match[3], ...token });
    else if (match[4]) tokens.push({ type: "operator", value: match[4], ...token });
    else tokens.push({ type: match[5], value: match[5], ...token });
  }
  return tokens;
}

function decodeString(value) {
  if (value[0] === '"') return JSON.parse(value);
  return value
    .slice(1, -1)
    .replace(
      /\\([\\'"nrt])/g,
      (_match, escaped) => ({ "\\": "\\", "'": "'", '"': '"', n: "\n", r: "\r", t: "\t" })[escaped],
    );
}
