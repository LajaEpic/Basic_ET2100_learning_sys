/**
 * Bộ tiền xử lý tự động mã nguồn C/C++ (ET2100 Auto-Instrumentor).
 *
 * - Phân tích an toàn bằng bộ tokenizer nhận diện đầy đủ comment (`//`, `/* *\/`),
 *   string literals (`"..."`, `R"(...)"`), char literals (`'...'`) và chỉ thị tiền xử lý (`#...`).
 * - Tự động phát hiện cấu trúc dữ liệu chuẩn ET2100 (mảng tĩnh, `std::vector`,
 *   Linked List `Node*`/`Pnode`, Binary Tree/BST/AVL `left`/`right`/`LP`/`RP`,
 *   `std::stack`/`std::queue`/`std::priority_queue`/`Stack`/`Queue`, đồ thị danh sách kề)
 *   và các hàm người dùng (kể cả hàm đệ quy).
 * - Chèn macro trace kèm đúng số dòng gốc (`origLine`, 1-based) của Monaco Editor,
 *   tự bọc `{ ... }` cho lệnh điều khiển 1 dòng không có ngoặc nhọn.
 */

import {
  ET2100_VIZ_HEADER,
  ET2100_VIZ_HEADER_LINE_COUNT,
} from "./et2100VizHeader";

export interface InstrumentOptions {
  /** Nếu mã đã có sẵn macro VIZ_* thì chỉ chèn header, không chèn tự động đè lên */
  preserveManualMacros?: boolean;
  /** Bật/tắt chế độ chèn tự động (mặc định true) */
  autoInstrument?: boolean;
}

export type DetectedStructureKind =
  | "array"
  | "linked_list"
  | "tree"
  | "stack"
  | "queue"
  | "priority_queue"
  | "graph";

export interface DetectedStructureInfo {
  name: string;
  kind: DetectedStructureKind;
}

export interface InstrumentedResult {
  code: string;
  instrumented: boolean;
  headerLineCount: number;
  detectedStructures: DetectedStructureInfo[];
  detectedFunctions: string[];
  warnings: string[];
}

/* -------------------------------------------------------------------------- */
/*  1. Tokenizer an toàn (giữ chính xác offset & số dòng gốc 1-based)         */
/* -------------------------------------------------------------------------- */

type TokenKind =
  | "ident"
  | "number"
  | "string"
  | "char"
  | "punct"
  | "comment"
  | "preproc"
  | "whitespace";

interface Token {
  kind: TokenKind;
  text: string;
  start: number;
  end: number;
  line: number; // 1-based line number in original sourceCode
}

const MULTI_CHAR_PUNCTS = [
  "<<=",
  ">>=",
  "->*",
  "::",
  "->",
  "++",
  "--",
  "<<",
  ">>",
  "<=",
  ">=",
  "==",
  "!=",
  "&&",
  "||",
  "+=",
  "-=",
  "*=",
  "/=",
  "%=",
  "&=",
  "|=",
  "^=",
];

function isIdentStart(ch: string): boolean {
  const c = ch.charCodeAt(0);
  return (c >= 65 && c <= 90) || (c >= 97 && c <= 122) || c === 95;
}

function isIdentPart(ch: string): boolean {
  const c = ch.charCodeAt(0);
  return isIdentStart(ch) || (c >= 48 && c <= 57);
}

function isDigit(ch: string): boolean {
  const c = ch.charCodeAt(0);
  return c >= 48 && c <= 57;
}

function tokenizeCpp(source: string): Token[] {
  const tokens: Token[] = [];
  const len = source.length;
  let i = 0;
  let line = 1;
  let atLineStart = true;

  while (i < len) {
    const ch = source[i];

    // Whitespace
    if (ch === " " || ch === "\t" || ch === "\r" || ch === "\n" || ch === "\f" || ch === "\v") {
      const start = i;
      const startLine = line;
      while (
        i < len &&
        (source[i] === " " ||
          source[i] === "\t" ||
          source[i] === "\r" ||
          source[i] === "\n" ||
          source[i] === "\f" ||
          source[i] === "\v")
      ) {
        if (source[i] === "\n") {
          line += 1;
          atLineStart = true;
        }
        i += 1;
      }
      tokens.push({
        kind: "whitespace",
        text: source.slice(start, i),
        start,
        end: i,
        line: startLine,
      });
      continue;
    }

    // Preprocessor directive (#...)
    if (ch === "#" && atLineStart) {
      const start = i;
      const startLine = line;
      while (i < len) {
        if (source[i] === "\\" && i + 1 < len) {
          if (source[i + 1] === "\r" && source[i + 2] === "\n") {
            line += 1;
            i += 3;
            continue;
          }
          if (source[i + 1] === "\n") {
            line += 1;
            i += 2;
            continue;
          }
        }
        if (source[i] === "\n") break;
        i += 1;
      }
      tokens.push({
        kind: "preproc",
        text: source.slice(start, i),
        start,
        end: i,
        line: startLine,
      });
      atLineStart = false;
      continue;
    }

    // Line comment //
    if (ch === "/" && source[i + 1] === "/") {
      const start = i;
      const startLine = line;
      i += 2;
      while (i < len && source[i] !== "\n") {
        i += 1;
      }
      tokens.push({
        kind: "comment",
        text: source.slice(start, i),
        start,
        end: i,
        line: startLine,
      });
      atLineStart = false;
      continue;
    }

    // Block comment /* ... */
    if (ch === "/" && source[i + 1] === "*") {
      const start = i;
      const startLine = line;
      i += 2;
      while (i < len) {
        if (source[i] === "\n") line += 1;
        if (source[i] === "*" && source[i + 1] === "/") {
          i += 2;
          break;
        }
        i += 1;
      }
      tokens.push({
        kind: "comment",
        text: source.slice(start, i),
        start,
        end: i,
        line: startLine,
      });
      atLineStart = false;
      continue;
    }

    // Raw string literal R"delim(...)delim"
    if (ch === "R" && source[i + 1] === '"') {
      const start = i;
      const startLine = line;
      i += 2;
      let delim = "";
      while (i < len && source[i] !== "(" && source[i] !== "\n" && delim.length <= 16) {
        delim += source[i];
        i += 1;
      }
      if (i < len && source[i] === "(") {
        i += 1;
        const closing = `)${delim}"`;
        while (i < len) {
          if (source.startsWith(closing, i)) {
            i += closing.length;
            break;
          }
          if (source[i] === "\n") line += 1;
          i += 1;
        }
        tokens.push({
          kind: "string",
          text: source.slice(start, i),
          start,
          end: i,
          line: startLine,
        });
        atLineStart = false;
        continue;
      }
      // Fallback if malformed raw string
      i = start;
    }

    // Normal string literal "..."
    if (ch === '"') {
      const start = i;
      const startLine = line;
      i += 1;
      while (i < len) {
        if (source[i] === "\\") {
          if (source[i + 1] === "\n") line += 1;
          i += 2;
          continue;
        }
        if (source[i] === "\n") line += 1;
        if (source[i] === '"') {
          i += 1;
          break;
        }
        i += 1;
      }
      tokens.push({
        kind: "string",
        text: source.slice(start, i),
        start,
        end: i,
        line: startLine,
      });
      atLineStart = false;
      continue;
    }

    // Char literal '...'
    if (ch === "'") {
      const start = i;
      const startLine = line;
      i += 1;
      while (i < len) {
        if (source[i] === "\\") {
          i += 2;
          continue;
        }
        if (source[i] === "\n") line += 1;
        if (source[i] === "'") {
          i += 1;
          break;
        }
        i += 1;
      }
      tokens.push({
        kind: "char",
        text: source.slice(start, i),
        start,
        end: i,
        line: startLine,
      });
      atLineStart = false;
      continue;
    }

    // Identifier
    if (isIdentStart(ch)) {
      const start = i;
      const startLine = line;
      i += 1;
      while (i < len && isIdentPart(source[i])) {
        i += 1;
      }
      tokens.push({
        kind: "ident",
        text: source.slice(start, i),
        start,
        end: i,
        line: startLine,
      });
      atLineStart = false;
      continue;
    }

    // Number literal
    if (isDigit(ch)) {
      const start = i;
      const startLine = line;
      i += 1;
      while (i < len && (isIdentPart(source[i]) || source[i] === ".")) {
        i += 1;
      }
      tokens.push({
        kind: "number",
        text: source.slice(start, i),
        start,
        end: i,
        line: startLine,
      });
      atLineStart = false;
      continue;
    }

    // Multi-char or single-char punctuation
    let matchedPunct = "";
    for (const p of MULTI_CHAR_PUNCTS) {
      if (source.startsWith(p, i)) {
        matchedPunct = p;
        break;
      }
    }
    const punct = matchedPunct || ch;
    tokens.push({
      kind: "punct",
      text: punct,
      start: i,
      end: i + punct.length,
      line,
    });
    i += punct.length;
    atLineStart = false;
  }

  return tokens;
}

/* -------------------------------------------------------------------------- */
/*  2. Mô hình Scope & Bảng kiểu ET2100                                       */
/* -------------------------------------------------------------------------- */

type VarRole =
  | "scalar"
  | "array_vec"
  | "array_c"
  | "array_ptr"
  | "list_ptr"
  | "tree_ptr"
  | "stack"
  | "queue"
  | "priority_queue"
  | "graph";

interface TrackedVar {
  name: string;
  role: VarRole;
  initialized: boolean;
  isLoopIndex?: boolean;
  /** Biểu thức kích thước tĩnh (nếu có) hoặc tên biến kích thước */
  sizeHint?: string;
}

type UserTypeRole = "list_node" | "tree_node" | "stack_struct" | "queue_struct";

interface TypeRegistry {
  structRoles: Map<string, UserTypeRole>;
  /** Alias trỏ tới con trỏ node (VD: typedef Node* Pnode; typedef BNode* Tree;) */
  pointerAliases: Map<string, "list_ptr" | "tree_ptr" | "stack" | "queue">;
  /** Alias giá trị (VD: typedef struct Node Node;) */
  valueAliases: Map<string, string>;
}

interface TextEdit {
  pos: number;
  order: number;
  text: string;
}

const CONTROL_KEYWORDS = new Set([
  "if",
  "else",
  "for",
  "while",
  "do",
  "switch",
  "case",
  "default",
  "return",
  "break",
  "continue",
  "goto",
  "try",
  "catch",
  "throw",
  "sizeof",
  "decltype",
  "alignof",
  "new",
  "delete",
  "operator",
]);

const SCALAR_TYPE_WORDS = new Set([
  "int",
  "long",
  "short",
  "signed",
  "unsigned",
  "char",
  "bool",
  "float",
  "double",
  "size_t",
  "int64_t",
  "uint64_t",
  "int32_t",
  "uint32_t",
  "ll",
  "ull",
  "string",
]);

const TYPE_QUALIFIERS = new Set([
  "const",
  "static",
  "volatile",
  "register",
  "inline",
  "extern",
  "mutable",
  "constexpr",
  "struct",
  "class",
  "typename",
  "auto",
]);

const LOOP_INDEX_NAMES = new Set([
  "i",
  "j",
  "k",
  "mid",
  "l",
  "r",
  "low",
  "high",
  "left",
  "right",
  "idx",
  "pos",
  "p",
  "q",
]);

function escapeCppString(s: string): string {
  return s.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\r?\n/g, " ");
}

/* -------------------------------------------------------------------------- */
/*  3. Tiện ích điều hướng trên luồng codeTokens                              */
/* -------------------------------------------------------------------------- */

function findMatchingDelim(
  tokens: Token[],
  openIdx: number,
  openText: string,
  closeText: string
): number {
  let depth = 0;
  for (let i = openIdx; i < tokens.length; i++) {
    const t = tokens[i].text;
    if (t === openText) depth += 1;
    else if (t === closeText) {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function findMatchingAngle(tokens: Token[], openIdx: number): number {
  let depth = 0;
  for (let i = openIdx; i < tokens.length; i++) {
    const t = tokens[i].text;
    if (t === "<") depth += 1;
    else if (t === ">") {
      depth -= 1;
      if (depth === 0) return i;
    } else if (t === ">>") {
      depth -= 2;
      if (depth <= 0) return i;
    } else if (t === ";" || t === "{" || t === "}") {
      return -1;
    }
  }
  return -1;
}

function findStatementEnd(tokens: Token[], startIdx: number, maxEnd: number): number {
  let parenDepth = 0;
  let bracketDepth = 0;
  for (let i = startIdx; i < maxEnd; i++) {
    const t = tokens[i].text;
    if (t === "(") parenDepth += 1;
    else if (t === ")") parenDepth = Math.max(0, parenDepth - 1);
    else if (t === "[") bracketDepth += 1;
    else if (t === "]") bracketDepth = Math.max(0, bracketDepth - 1);
    else if (t === "{" && parenDepth === 0 && bracketDepth === 0) {
      const closeBrace = findMatchingDelim(tokens, i, "{", "}");
      if (closeBrace === -1 || closeBrace >= maxEnd) return maxEnd - 1;
      i = closeBrace;
    } else if (t === ";" && parenDepth === 0 && bracketDepth === 0) {
      return i;
    }
  }
  return maxEnd - 1;
}

/* -------------------------------------------------------------------------- */
/*  4. Pass 1: Thu thập struct/class & typedef chuẩn ET2100                   */
/* -------------------------------------------------------------------------- */

function classifyStructFields(structName: string, bodyTokens: Token[]): UserTypeRole | null {
  const fieldNames = new Set<string>();
  for (let i = 0; i < bodyTokens.length; i++) {
    const tok = bodyTokens[i];
    if (tok.kind !== "ident") continue;
    // Bỏ qua các từ khóa kiểu và hàm
    const next = bodyTokens[i + 1]?.text;
    if (next === ";" || next === "," || next === "[" || next === "=" || next === ")") {
      fieldNames.add(tok.text);
    }
  }

  const hasLeftRight =
    (fieldNames.has("left") && fieldNames.has("right")) ||
    (fieldNames.has("Left") && fieldNames.has("Right"));
  const hasLpRp = fieldNames.has("LP") && fieldNames.has("RP");
  const hasNext = fieldNames.has("next") || fieldNames.has("Next");
  const hasFR =
    (fieldNames.has("F") && fieldNames.has("R")) ||
    (fieldNames.has("front") && fieldNames.has("rear"));
  const hasTop = fieldNames.has("top") && !hasNext && !hasLeftRight;

  if (hasLeftRight) return "tree_node";
  if (hasLpRp) {
    if (hasNext) return "list_node";
    if (/list|dlist|dll/i.test(structName)) return "list_node";
    return "tree_node";
  }
  if (hasNext) return "list_node";
  if (hasFR) return "queue_struct";
  if (hasTop && /stack/i.test(structName)) return "stack_struct";
  return null;
}

function resolveBaseStructRole(name: string, reg: TypeRegistry): UserTypeRole | undefined {
  const direct = reg.structRoles.get(name);
  if (direct) return direct;
  const aliased = reg.valueAliases.get(name);
  if (aliased) return reg.structRoles.get(aliased);
  return undefined;
}

function collectTypeRegistry(tokens: Token[]): TypeRegistry {
  const reg: TypeRegistry = {
    structRoles: new Map(),
    pointerAliases: new Map(),
    valueAliases: new Map(),
  };

  let i = 0;
  while (i < tokens.length) {
    const t = tokens[i];

    // struct Name { ... } [alias, *ptrAlias];
    if (t.kind === "ident" && (t.text === "struct" || t.text === "class")) {
      const isTypedef = i > 0 && tokens[i - 1].text === "typedef";
      let nameIdx = i + 1;
      let structName = "";
      if (tokens[nameIdx]?.kind === "ident") {
        structName = tokens[nameIdx].text;
        nameIdx += 1;
      }
      // Bỏ qua kế thừa `struct A : public B`
      while (
        nameIdx < tokens.length &&
        tokens[nameIdx].text !== "{" &&
        tokens[nameIdx].text !== ";"
      ) {
        nameIdx += 1;
      }
      if (tokens[nameIdx]?.text === "{") {
        const closeIdx = findMatchingDelim(tokens, nameIdx, "{", "}");
        if (closeIdx !== -1) {
          const bodyTokens = tokens.slice(nameIdx + 1, closeIdx);
          const role = classifyStructFields(structName, bodyTokens);
          if (role && structName) {
            reg.structRoles.set(structName, role);
          }

          // Nếu là `typedef struct Node { ... } Node, *Pnode;`
          if (isTypedef && role) {
            let k = closeIdx + 1;
            let isPtr = false;
            while (k < tokens.length && tokens[k].text !== ";") {
              if (tokens[k].text === "*") {
                isPtr = true;
              } else if (tokens[k].kind === "ident") {
                const alias = tokens[k].text;
                if (isPtr) {
                  if (/stack/i.test(alias)) reg.pointerAliases.set(alias, "stack");
                  else if (/queue/i.test(alias)) reg.pointerAliases.set(alias, "queue");
                  else if (role === "tree_node") reg.pointerAliases.set(alias, "tree_ptr");
                  else if (role === "list_node") reg.pointerAliases.set(alias, "list_ptr");
                } else {
                  reg.structRoles.set(alias, role);
                }
                isPtr = false;
              } else if (tokens[k].text === ",") {
                isPtr = false;
              }
              k += 1;
            }
          }
          i = closeIdx + 1;
          continue;
        }
      }
    }

    // typedef Node* Pnode; / typedef struct Node* List; / typedef Pnode Stack;
    if (t.kind === "ident" && t.text === "typedef") {
      const semi = findStatementEnd(tokens, i + 1, tokens.length);
      if (semi > i + 1 && tokens[semi]?.text === ";") {
        // Bỏ qua `typedef struct { ... }` vì đã xử lý ở trên
        const slice = tokens.slice(i + 1, semi);
        if (!slice.some((x) => x.text === "{")) {
          const idents = slice.filter((x) => x.kind === "ident" && x.text !== "struct" && x.text !== "const");
          const hasStar = slice.some((x) => x.text === "*");
          if (idents.length >= 2) {
            const base = idents[0].text;
            const alias = idents[idents.length - 1].text;
            const baseRole = resolveBaseStructRole(base, reg);
            const basePtrAlias = reg.pointerAliases.get(base);
            if (hasStar && baseRole) {
              if (/stack/i.test(alias)) reg.pointerAliases.set(alias, "stack");
              else if (/queue/i.test(alias)) reg.pointerAliases.set(alias, "queue");
              else if (baseRole === "tree_node") reg.pointerAliases.set(alias, "tree_ptr");
              else if (baseRole === "list_node") reg.pointerAliases.set(alias, "list_ptr");
            } else if (basePtrAlias) {
              if (/stack/i.test(alias)) reg.pointerAliases.set(alias, "stack");
              else if (/queue/i.test(alias)) reg.pointerAliases.set(alias, "queue");
              else reg.pointerAliases.set(alias, basePtrAlias);
            } else if (baseRole) {
              reg.valueAliases.set(alias, base);
            }
          }
        }
        i = semi + 1;
        continue;
      }
    }

    // using Pnode = Node*;
    if (t.kind === "ident" && t.text === "using" && tokens[i + 2]?.text === "=") {
      const alias = tokens[i + 1]?.text;
      const semi = findStatementEnd(tokens, i + 3, tokens.length);
      if (alias && semi > i + 3 && tokens[semi]?.text === ";") {
        const rhs = tokens.slice(i + 3, semi);
        const hasStar = rhs.some((x) => x.text === "*");
        const base = rhs.find((x) => x.kind === "ident" && x.text !== "struct" && x.text !== "const")?.text;
        if (base) {
          const baseRole = resolveBaseStructRole(base, reg);
          const basePtrAlias = reg.pointerAliases.get(base);
          if (hasStar && baseRole) {
            if (/stack/i.test(alias)) reg.pointerAliases.set(alias, "stack");
            else if (/queue/i.test(alias)) reg.pointerAliases.set(alias, "queue");
            else if (baseRole === "tree_node") reg.pointerAliases.set(alias, "tree_ptr");
            else if (baseRole === "list_node") reg.pointerAliases.set(alias, "list_ptr");
          } else if (basePtrAlias) {
            reg.pointerAliases.set(alias, basePtrAlias);
          } else if (baseRole) {
            reg.valueAliases.set(alias, base);
          }
        }
        i = semi + 1;
        continue;
      }
    }

    i += 1;
  }

  return reg;
}

/* -------------------------------------------------------------------------- */
/*  5. Phân tích khai báo biến / tham số hàm                                  */
/* -------------------------------------------------------------------------- */

interface ParsedTypeInfo {
  baseRole:
    | "scalar"
    | "char_scalar"
    | "vector_1d"
    | "vector_2d"
    | "stack"
    | "queue"
    | "priority_queue"
    | "list_node"
    | "tree_node"
    | "list_ptr"
    | "tree_ptr"
    | "unknown";
  nextIdx: number;
}

function parseTypeSpec(
  tokens: Token[],
  startIdx: number,
  endIdx: number,
  reg: TypeRegistry
): ParsedTypeInfo {
  let i = startIdx;
  while (i < endIdx && TYPE_QUALIFIERS.has(tokens[i].text)) {
    i += 1;
  }
  if (i >= endIdx) return { baseRole: "unknown", nextIdx: startIdx };

  // Bỏ qua tiền tố std::
  if (tokens[i].text === "std" && tokens[i + 1]?.text === "::") {
    i += 2;
  }
  if (i >= endIdx || tokens[i].kind !== "ident") {
    return { baseRole: "unknown", nextIdx: startIdx };
  }

  const head = tokens[i].text;

  // STL containers
  if (head === "vector" || head === "stack" || head === "queue" || head === "priority_queue") {
    let j = i + 1;
    let is2D = false;
    if (j < endIdx && tokens[j].text === "<") {
      const closeAngle = findMatchingAngle(tokens, j);
      if (closeAngle === -1 || closeAngle >= endIdx) {
        return { baseRole: "unknown", nextIdx: startIdx };
      }
      if (head === "vector") {
        const inner = tokens.slice(j + 1, closeAngle).map((t) => t.text);
        if (inner.includes("vector")) {
          is2D = true;
        }
      }
      j = closeAngle + 1;
    }
    if (head === "vector") {
      return { baseRole: is2D ? "vector_2d" : "vector_1d", nextIdx: j };
    }
    return { baseRole: head, nextIdx: j };
  }

  // Multi-word scalar types: long long, unsigned int, ...
  if (SCALAR_TYPE_WORDS.has(head)) {
    let j = i + 1;
    let isChar = head === "char";
    while (j < endIdx && SCALAR_TYPE_WORDS.has(tokens[j].text)) {
      if (tokens[j].text === "char") isChar = true;
      j += 1;
    }
    return { baseRole: isChar ? "char_scalar" : "scalar", nextIdx: j };
  }

  // Pointer typedef alias (Pnode, Tree, Stack, Queue)
  const ptrAlias = reg.pointerAliases.get(head);
  if (ptrAlias) {
    return { baseRole: ptrAlias, nextIdx: i + 1 };
  }

  // User struct/class
  const structRole = resolveBaseStructRole(head, reg);
  if (structRole) {
    if (structRole === "stack_struct") return { baseRole: "stack", nextIdx: i + 1 };
    if (structRole === "queue_struct") return { baseRole: "queue", nextIdx: i + 1 };
    return { baseRole: structRole, nextIdx: i + 1 };
  }

  return { baseRole: "unknown", nextIdx: startIdx };
}

function classifyDeclaredVar(
  typeInfo: ParsedTypeInfo,
  name: string,
  ptrDepth: number,
  isCArray: boolean
): VarRole | null {
  switch (typeInfo.baseRole) {
    case "vector_2d":
      if (/^(adj|graph|g|ke|edges|neighbors)$/i.test(name)) return "graph";
      return "array_vec";
    case "vector_1d":
      return isCArray ? null : "array_vec";
    case "stack":
      return "stack";
    case "queue":
      return "queue";
    case "priority_queue":
      return "priority_queue";
    case "list_ptr":
      return "list_ptr";
    case "tree_ptr":
      return "tree_ptr";
    case "list_node":
      return ptrDepth >= 1 ? "list_ptr" : null;
    case "tree_node":
      return ptrDepth >= 1 ? "tree_ptr" : null;
    case "char_scalar":
      if (isCArray) return null;
      if (ptrDepth <= 1) return "scalar";
      return null;
    case "scalar":
      if (isCArray) return "array_c";
      if (ptrDepth === 1) return "array_ptr";
      if (ptrDepth === 0) return "scalar";
      return null;
    default:
      return null;
  }
}

function parseDeclarationStatement(
  tokens: Token[],
  startIdx: number,
  endIdx: number,
  reg: TypeRegistry
): { vars: TrackedVar[]; hasInitializer: boolean } | null {
  if (startIdx >= endIdx) return null;
  if (CONTROL_KEYWORDS.has(tokens[startIdx].text)) return null;

  const typeInfo = parseTypeSpec(tokens, startIdx, endIdx, reg);
  if (typeInfo.baseRole === "unknown") return null;

  let i = typeInfo.nextIdx;
  // Loại bỏ trường hợp biểu thức ép kiểu `int(x)` hoặc `vector<int>(n)`
  if (i >= endIdx || tokens[i].text === "(" || tokens[i].text === "::") {
    return null;
  }

  const vars: TrackedVar[] = [];
  let hasAnyInit = false;

  while (i < endIdx) {
    let ptrDepth = 0;
    while (
      i < endIdx &&
      (tokens[i].text === "*" || tokens[i].text === "&" || tokens[i].text === "const")
    ) {
      if (tokens[i].text === "*") ptrDepth += 1;
      i += 1;
    }

    if (i >= endIdx || tokens[i].kind !== "ident") {
      return vars.length > 0 ? { vars, hasInitializer: hasAnyInit } : null;
    }

    const varName = tokens[i].text;
    i += 1;

    // Kiểm tra mảng C `a[100]` hoặc `a[]`
    let isCArray = false;
    let sizeHint: string | undefined;
    while (i < endIdx && tokens[i].text === "[") {
      isCArray = true;
      const closeBr = findMatchingDelim(tokens, i, "[", "]");
      if (closeBr === -1 || closeBr >= endIdx) break;
      if (!sizeHint && closeBr > i + 1) {
        sizeHint = tokens
          .slice(i + 1, closeBr)
          .map((t) => t.text)
          .join("");
      }
      i = closeBr + 1;
    }

    // Kiểm tra khởi tạo `= ...` hoặc `(...)` hoặc `{...}`
    let initialized = false;
    if (i < endIdx && (tokens[i].text === "=" || tokens[i].text === "(" || tokens[i].text === "{")) {
      initialized = true;
      hasAnyInit = true;
      // Bỏ qua tới dấu `,` cùng cấp hoặc hết câu lệnh
      let pDepth = 0;
      let bDepth = 0;
      let brDepth = 0;
      while (i < endIdx) {
        const tx = tokens[i].text;
        if (tx === "(") pDepth += 1;
        else if (tx === ")") pDepth = Math.max(0, pDepth - 1);
        else if (tx === "{") bDepth += 1;
        else if (tx === "}") bDepth = Math.max(0, bDepth - 1);
        else if (tx === "[") brDepth += 1;
        else if (tx === "]") brDepth = Math.max(0, brDepth - 1);
        else if (tx === "," && pDepth === 0 && bDepth === 0 && brDepth === 0) {
          break;
        }
        i += 1;
      }
    }

    // Vector/stack/queue/graph luôn có default constructor hợp lệ ngay khi khai báo
    const role = classifyDeclaredVar(typeInfo, varName, ptrDepth, isCArray);
    if (role) {
      const autoInit =
        role === "array_vec" ||
        role === "stack" ||
        role === "queue" ||
        role === "priority_queue" ||
        role === "graph";
      vars.push({
        name: varName,
        role,
        initialized: initialized || autoInit,
        sizeHint,
      });
    }

    if (i < endIdx && tokens[i].text === ",") {
      i += 1;
      continue;
    }
    break;
  }

  if (vars.length === 0) return null;
  return { vars, hasInitializer: hasAnyInit };
}

function parseFunctionParams(
  tokens: Token[],
  openParenIdx: number,
  closeParenIdx: number,
  reg: TypeRegistry
): TrackedVar[] {
  const params: TrackedVar[] = [];
  let segStart = openParenIdx + 1;
  let angleDepth = 0;
  let parenDepth = 0;

  const processSegment = (s: number, e: number) => {
    if (s >= e) return;
    // Bỏ qua giá trị mặc định `= ...`
    let effEnd = e;
    for (let k = s; k < e; k++) {
      if (tokens[k].text === "=") {
        effEnd = k;
        break;
      }
    }
    const parsed = parseDeclarationStatement(tokens, s, effEnd, reg);
    if (parsed) {
      for (const v of parsed.vars) {
        v.initialized = true;
        params.push(v);
      }
    }
  };

  for (let i = openParenIdx + 1; i < closeParenIdx; i++) {
    const tx = tokens[i].text;
    if (tx === "<") angleDepth += 1;
    else if (tx === ">") angleDepth = Math.max(0, angleDepth - 1);
    else if (tx === "(") parenDepth += 1;
    else if (tx === ")") parenDepth = Math.max(0, parenDepth - 1);
    else if (tx === "," && angleDepth === 0 && parenDepth === 0) {
      processSegment(segStart, i);
      segStart = i + 1;
    }
  }
  processSegment(segStart, closeParenIdx);
  return params;
}

/* -------------------------------------------------------------------------- */
/*  6. Bộ sinh mã macro trace theo ngữ cảnh Scope                             */
/* -------------------------------------------------------------------------- */

interface SnapshotHint {
  preferRole?: VarRole;
  preferVar?: string;
  swapInfo?: { arrName: string; idx1: string; idx2: string };
}

class InstrumentContext {
  tokens: Token[];
  reg: TypeRegistry;
  edits: TextEdit[] = [];
  scopeStack: TrackedVar[][] = [];
  detectedStructuresMap = new Map<string, DetectedStructureKind>();
  detectedFunctions: string[] = [];
  warnings: string[] = [];
  private editSeq = 0;

  constructor(tokens: Token[], reg: TypeRegistry) {
    this.tokens = tokens;
    this.reg = reg;
  }

  addEdit(pos: number, order: number, text: string) {
    this.editSeq += 1;
    this.edits.push({ pos, order: order * 10000 + this.editSeq, text });
  }

  pushScope(initial: TrackedVar[] = []) {
    this.scopeStack.push([...initial]);
    for (const v of initial) {
      this.registerDetectedStructure(v);
    }
  }

  popScope() {
    this.scopeStack.pop();
  }

  declareVar(v: TrackedVar) {
    const top = this.scopeStack[this.scopeStack.length - 1];
    if (!top) return;
    const existing = top.find((item) => item.name === v.name);
    if (existing) {
      existing.role = v.role;
      existing.initialized = v.initialized;
      existing.isLoopIndex = v.isLoopIndex;
      existing.sizeHint = v.sizeHint;
    } else {
      top.push(v);
    }
    this.registerDetectedStructure(v);
  }

  markInitialized(name: string) {
    for (let s = this.scopeStack.length - 1; s >= 0; s--) {
      const found = this.scopeStack[s].find((v) => v.name === name);
      if (found) {
        found.initialized = true;
        return;
      }
    }
  }

  lookupVar(name: string): TrackedVar | undefined {
    for (let s = this.scopeStack.length - 1; s >= 0; s--) {
      const found = this.scopeStack[s].find((v) => v.name === name);
      if (found) return found;
    }
    return undefined;
  }

  getVisibleVars(): TrackedVar[] {
    const seen = new Set<string>();
    const result: TrackedVar[] = [];
    for (let s = this.scopeStack.length - 1; s >= 0; s--) {
      const frame = this.scopeStack[s];
      for (let i = frame.length - 1; i >= 0; i--) {
        const v = frame[i];
        if (!seen.has(v.name)) {
          seen.add(v.name);
          result.push(v);
        }
      }
    }
    return result;
  }

  private registerDetectedStructure(v: TrackedVar) {
    if (v.role === "array_vec" || v.role === "array_c" || v.role === "array_ptr") {
      this.detectedStructuresMap.set(v.name, "array");
    } else if (v.role === "list_ptr") {
      this.detectedStructuresMap.set(v.name, "linked_list");
    } else if (v.role === "tree_ptr") {
      this.detectedStructuresMap.set(v.name, "tree");
    } else if (v.role === "stack" || v.role === "queue" || v.role === "priority_queue") {
      this.detectedStructuresMap.set(v.name, v.role);
    } else if (v.role === "graph") {
      this.detectedStructuresMap.set(v.name, "graph");
    }
  }

  private findArraySizeExpr(arrVar: TrackedVar, visible: TrackedVar[]): string | null {
    if (arrVar.role === "array_vec") return "-1";
    const sizeCandidate = visible.find(
      (v) =>
        v.role === "scalar" &&
        v.initialized &&
        /^(n|N|len|size|length|m|cnt|count)$/i.test(v.name)
    );
    if (sizeCandidate) return `static_cast<int>(${sizeCandidate.name})`;
    if (arrVar.role === "array_c") return "-1";
    return null;
  }

  private pickHighlightIndices(visible: TrackedVar[]): [string, string] {
    const indices: string[] = [];
    // Ưu tiên biến chỉ số vòng lặp
    for (const v of visible) {
      if (v.role === "scalar" && v.initialized && v.isLoopIndex) {
        indices.push(`static_cast<int>(${v.name})`);
        if (indices.length >= 2) break;
      }
    }
    if (indices.length < 2) {
      for (const v of visible) {
        if (
          v.role === "scalar" &&
          v.initialized &&
          !v.isLoopIndex &&
          LOOP_INDEX_NAMES.has(v.name)
        ) {
          const expr = `static_cast<int>(${v.name})`;
          if (!indices.includes(expr)) {
            indices.push(expr);
            if (indices.length >= 2) break;
          }
        }
      }
    }
    return [indices[0] ?? "-1", indices[1] ?? "-1"];
  }

  buildTraceSnippet(
    origLine: number,
    iterLabel: string,
    desc: string,
    hint?: SnapshotHint
  ): string {
    const visible = this.getVisibleVars();
    const parts: string[] = [];

    // 1. Mức 1: Ghi nhận tối đa 8 biến vô hướng đang hoạt động trong scope
    const scalars = visible
      .filter((v) => v.role === "scalar" && v.initialized)
      .slice(0, 8);
    for (const s of scalars) {
      parts.push(`VIZ_VAR("${escapeCppString(s.name)}", ${s.name});`);
    }

    // 2. Mức 2: Snapshot cấu trúc dữ liệu chính
    if (hint?.swapInfo) {
      const targetArr = visible.find((v) => v.name === hint.swapInfo!.arrName);
      if (targetArr) {
        const sizeExpr = this.findArraySizeExpr(targetArr, visible);
        if (sizeExpr !== null) {
          parts.push(
            `VIZ_ARR_SWAP("${escapeCppString(targetArr.name)}", ${targetArr.name}, ${sizeExpr}, static_cast<int>(${hint.swapInfo.idx1}), static_cast<int>(${hint.swapInfo.idx2}));`
          );
          parts.push(
            `VIZ_FLUSH_STEP(${origLine}, "${escapeCppString(iterLabel)}", "${escapeCppString(desc)}");`
          );
          return parts.join(" ");
        }
      }
    }

    const snapCmd = this.buildPrimaryStructureCmd(visible, hint);
    if (snapCmd) {
      parts.push(snapCmd);
    }

    parts.push(
      `VIZ_FLUSH_STEP(${origLine}, "${escapeCppString(iterLabel)}", "${escapeCppString(desc)}");`
    );
    return parts.join(" ");
  }

  private buildPrimaryStructureCmd(
    visible: TrackedVar[],
    hint?: SnapshotHint
  ): string | null {
    const trees = visible.filter((v) => v.role === "tree_ptr" && v.initialized);
    const lists = visible.filter((v) => v.role === "list_ptr" && v.initialized);
    const sqs = visible.filter(
      (v) =>
        (v.role === "stack" || v.role === "queue" || v.role === "priority_queue") &&
        v.initialized
    );
    const graphs = visible.filter((v) => v.role === "graph" && v.initialized);
    const arrays = visible.filter(
      (v) =>
        (v.role === "array_vec" || v.role === "array_c" || v.role === "array_ptr") &&
        v.initialized
    );

    const makeTreeCmd = (): string | null => {
      if (trees.length === 0) return null;
      const root =
        trees.find((v) => /^(root|T|tree|bst|avl)$/i.test(v.name)) ??
        trees[trees.length - 1];
      const active =
        (hint?.preferVar &&
          trees.find((v) => v.name === hint.preferVar && v.name !== root.name)) ||
        trees.find((v) => v.name !== root.name);
      const activeExpr = active ? active.name : "nullptr";
      return `VIZ_TREE("${escapeCppString(root.name)}", ${root.name}, ${activeExpr});`;
    };

    const makeListCmd = (): string | null => {
      if (lists.length === 0) return null;
      const head =
        lists.find((v) => /^(head|first|list|L|H)$/i.test(v.name)) ??
        lists[lists.length - 1];
      const active =
        (hint?.preferVar &&
          lists.find((v) => v.name === hint.preferVar && v.name !== head.name)) ||
        lists.find((v) => v.name !== head.name);
      const activeExpr = active ? active.name : "nullptr";
      return `VIZ_LIST("${escapeCppString(head.name)}", ${head.name}, ${activeExpr});`;
    };

    const makeSqCmd = (): string | null => {
      if (sqs.length === 0) return null;
      const target =
        (hint?.preferVar && sqs.find((v) => v.name === hint.preferVar)) || sqs[0];
      return `VIZ_STACK_QUEUE("${target.role}", "${escapeCppString(target.name)}", ${target.name});`;
    };

    const makeGraphCmd = (): string | null => {
      if (graphs.length === 0) return null;
      const g = graphs[0];
      const visVar = visible.find(
        (v) =>
          (v.role === "array_vec" || v.role === "array_c") &&
          v.initialized &&
          /^(vis|visited|used|mark|checked)$/i.test(v.name)
      );
      const currVertex = visible.find(
        (v) =>
          v.role === "scalar" &&
          v.initialized &&
          /^(u|curr|cur|v|node|vertex|start)$/i.test(v.name)
      );
      const visExpr = visVar ? visVar.name : "nullptr";
      const curExpr = currVertex ? `static_cast<int>(${currVertex.name})` : "-1";
      return `VIZ_GRAPH("${escapeCppString(g.name)}", ${g.name}, ${visExpr}, ${curExpr});`;
    };

    const makeArrayCmd = (): string | null => {
      if (arrays.length === 0) return null;
      const target =
        (hint?.preferVar && arrays.find((v) => v.name === hint.preferVar)) || arrays[0];
      const sizeExpr = this.findArraySizeExpr(target, visible);
      if (sizeExpr === null) return null;
      const [hi1, hi2] = this.pickHighlightIndices(visible);
      return `VIZ_ARR("${escapeCppString(target.name)}", ${target.name}, ${sizeExpr}, ${hi1}, ${hi2});`;
    };

    // Ưu tiên loại cấu trúc vừa bị thao tác trực tiếp trên dòng hiện tại
    if (hint?.preferRole === "tree_ptr") return makeTreeCmd();
    if (hint?.preferRole === "list_ptr") return makeListCmd();
    if (
      hint?.preferRole === "stack" ||
      hint?.preferRole === "queue" ||
      hint?.preferRole === "priority_queue"
    ) {
      return makeSqCmd();
    }
    if (hint?.preferRole === "graph") return makeGraphCmd();
    if (
      hint?.preferRole === "array_vec" ||
      hint?.preferRole === "array_c" ||
      hint?.preferRole === "array_ptr"
    ) {
      return makeArrayCmd();
    }

    return makeTreeCmd() ?? makeListCmd() ?? makeGraphCmd() ?? makeSqCmd() ?? makeArrayCmd();
  }
}

/* -------------------------------------------------------------------------- */
/*  7. Duyệt câu lệnh & chèn điểm chụp an toàn                                */
/* -------------------------------------------------------------------------- */

function sliceContainsCin(tokens: Token[], startIdx: number, endIdx: number): boolean {
  for (let i = startIdx; i < endIdx - 1; i++) {
    if (tokens[i].text === "cin" && tokens[i + 1].text === ">>") {
      return true;
    }
  }
  return false;
}

function markCinTargetsInitialized(
  ctx: InstrumentContext,
  tokens: Token[],
  startIdx: number,
  endIdx: number
) {
  let inCin = false;
  for (let i = startIdx; i < endIdx; i++) {
    if (tokens[i].text === "cin") {
      inCin = true;
      continue;
    }
    if (inCin && tokens[i].text === ">>" && tokens[i + 1]?.kind === "ident") {
      ctx.markInitialized(tokens[i + 1].text);
    } else if (tokens[i].text === ";" || tokens[i].text === ")") {
      inCin = false;
    }
  }
}

function extractSwapInfo(
  tokens: Token[],
  startIdx: number,
  endIdx: number
): { arrName: string; idx1: string; idx2: string } | null {
  for (let i = startIdx; i < endIdx; i++) {
    if (tokens[i].kind === "ident" && tokens[i].text === "swap" && tokens[i + 1]?.text === "(") {
      const closeParen = findMatchingDelim(tokens, i + 1, "(", ")");
      if (closeParen === -1 || closeParen > endIdx) return null;

      // Tìm dấu `,` cấp cao nhất trong swap(arg1, arg2)
      let commaIdx = -1;
      let depth = 0;
      for (let k = i + 2; k < closeParen; k++) {
        const tx = tokens[k].text;
        if (tx === "(" || tx === "[") depth += 1;
        else if (tx === ")" || tx === "]") depth = Math.max(0, depth - 1);
        else if (tx === "," && depth === 0) {
          commaIdx = k;
          break;
        }
      }
      if (commaIdx === -1) return null;

      const arg1 = tokens.slice(i + 2, commaIdx);
      const arg2 = tokens.slice(commaIdx + 1, closeParen);
      const parseSubscript = (arg: Token[]) => {
        if (arg.length >= 4 && arg[0].kind === "ident" && arg[1].text === "[" && arg[arg.length - 1].text === "]") {
          return {
            arr: arg[0].text,
            idx: arg
              .slice(2, arg.length - 1)
              .map((t) => t.text)
              .join(" "),
          };
        }
        return null;
      };

      const s1 = parseSubscript(arg1);
      const s2 = parseSubscript(arg2);
      if (s1 && s2 && s1.arr === s2.arr) {
        return { arrName: s1.arr, idx1: s1.idx, idx2: s2.idx };
      }
    }
  }
  return null;
}

function analyzeExpressionStatement(
  ctx: InstrumentContext,
  tokens: Token[],
  startIdx: number,
  endIdx: number
): { shouldTrace: boolean; iterLabel: string; desc: string; hint?: SnapshotHint } {
  // Bỏ qua câu lệnh thuần xuất dữ liệu `cout << ...;`
  if (
    tokens[startIdx]?.text === "cout" ||
    (tokens[startIdx]?.text === "std" &&
      tokens[startIdx + 1]?.text === "::" &&
      tokens[startIdx + 2]?.text === "cout") ||
    tokens[startIdx]?.text === "printf" ||
    tokens[startIdx]?.text === "cerr"
  ) {
    return { shouldTrace: false, iterLabel: "", desc: "" };
  }

  // 1. cin >> ...
  if (sliceContainsCin(tokens, startIdx, endIdx)) {
    markCinTargetsInitialized(ctx, tokens, startIdx, endIdx);
    return {
      shouldTrace: true,
      iterLabel: "Nhập dữ liệu",
      desc: "Đọc dữ liệu đầu vào",
    };
  }

  // 2. swap(a[i], a[j])
  const swapInfo = extractSwapInfo(tokens, startIdx, endIdx);
  if (swapInfo) {
    return {
      shouldTrace: true,
      iterLabel: "Hoán đổi",
      desc: `Hoán đổi ${swapInfo.arrName}[${swapInfo.idx1}] và ${swapInfo.arrName}[${swapInfo.idx2}]`,
      hint: { preferRole: "array_vec", preferVar: swapInfo.arrName, swapInfo },
    };
  }

  // 3. Nối con trỏ ->next / ->prev / ->LP / ->RP / ->left / ->right
  for (let i = startIdx; i < endIdx - 2; i++) {
    if (tokens[i].text === "->" && tokens[i + 1]?.kind === "ident") {
      const field = tokens[i + 1].text;
      const isAssign = tokens[i + 2]?.text === "=";
      if (isAssign) {
        const ptrName = tokens[i - 1]?.kind === "ident" ? tokens[i - 1].text : undefined;
        if (field === "left" || field === "right" || field === "Left" || field === "Right" || field === "LP" || field === "RP") {
          const isListField =
            (field === "LP" || field === "RP") &&
            ptrName &&
            ctx.lookupVar(ptrName)?.role === "list_ptr";
          return {
            shouldTrace: true,
            iterLabel: "Nối con trỏ",
            desc: `Cập nhật nhánh ${ptrName ?? "node"}->${field}`,
            hint: {
              preferRole: isListField ? "list_ptr" : "tree_ptr",
              preferVar: ptrName,
            },
          };
        }
        if (field === "next" || field === "Next" || field === "prev" || field === "Prev") {
          return {
            shouldTrace: true,
            iterLabel: "Nối con trỏ",
            desc: `Cập nhật liên kết ${ptrName ?? "node"}->${field}`,
            hint: { preferRole: "list_ptr", preferVar: ptrName },
          };
        }
      }
    }
  }

  // 4. Thao tác container (.push, .pop, .push_back, .pop_back, .emplace)
  for (let i = startIdx; i < endIdx - 2; i++) {
    if (tokens[i].text === "." && tokens[i + 1]?.kind === "ident" && tokens[i + 2]?.text === "(") {
      const method = tokens[i + 1].text;
      if (
        method === "push" ||
        method === "pop" ||
        method === "push_back" ||
        method === "pop_back" ||
        method === "emplace" ||
        method === "emplace_back"
      ) {
        const objName = tokens[i - 1]?.kind === "ident" ? tokens[i - 1].text : undefined;
        const tracked = objName ? ctx.lookupVar(objName) : undefined;
        if (tracked) {
          return {
            shouldTrace: true,
            iterLabel: method,
            desc: `Thực hiện ${objName}.${method}(...)`,
            hint: { preferRole: tracked.role, preferVar: objName },
          };
        }
      }
    }
  }

  // 5. Gán biến hoặc phần tử mảng / con trỏ
  const firstTok = tokens[startIdx];
  if (firstTok?.kind === "ident") {
    const tracked = ctx.lookupVar(firstTok.text);
    const secondText = tokens[startIdx + 1]?.text;

    if (
      secondText === "=" ||
      secondText === "+=" ||
      secondText === "-=" ||
      secondText === "*=" ||
      secondText === "/=" ||
      secondText === "%=" ||
      secondText === "++" ||
      secondText === "--"
    ) {
      if (tracked) {
        ctx.markInitialized(tracked.name);
        return {
          shouldTrace: true,
          iterLabel: "Cập nhật",
          desc: `Cập nhật ${tracked.name}`,
          hint:
            tracked.role === "list_ptr" || tracked.role === "tree_ptr"
              ? { preferRole: tracked.role, preferVar: tracked.name }
              : undefined,
        };
      }
    }

    // Gán phần tử mảng: a[i] = ...
    if (secondText === "[" && tracked && (tracked.role === "array_vec" || tracked.role === "array_c" || tracked.role === "array_ptr")) {
      const closeBr = findMatchingDelim(tokens, startIdx + 1, "[", "]");
      if (closeBr !== -1 && closeBr < endIdx) {
        const afterBr = tokens[closeBr + 1]?.text;
        if (
          afterBr === "=" ||
          afterBr === "+=" ||
          afterBr === "-=" ||
          afterBr === "++" ||
          afterBr === "--"
        ) {
          return {
            shouldTrace: true,
            iterLabel: "Gán phần tử",
            desc: `Cập nhật phần tử mảng ${tracked.name}`,
            hint: { preferRole: tracked.role, preferVar: tracked.name },
          };
        }
      }
    }
  }

  // Tiền tố ++i / --i
  if ((firstTok?.text === "++" || firstTok?.text === "--") && tokens[startIdx + 1]?.kind === "ident") {
    const tracked = ctx.lookupVar(tokens[startIdx + 1].text);
    if (tracked) {
      return {
        shouldTrace: true,
        iterLabel: "Cập nhật",
        desc: `Cập nhật ${tracked.name}`,
      };
    }
  }

  return { shouldTrace: false, iterLabel: "", desc: "" };
}

/**
 * Duyệt một câu lệnh bắt đầu tại `idx`, trả về chỉ số token kế tiếp sau câu lệnh đó.
 * `allowWrap`: true khi câu lệnh là thân đơn (không có `{}`) của `if` / `else` / `for` / `while`.
 */
function walkStatement(
  ctx: InstrumentContext,
  idx: number,
  maxEnd: number,
  options: { allowWrap?: boolean; insideSwitch?: boolean; loopHeaderLine?: number } = {}
): number {
  const { tokens } = ctx;
  if (idx >= maxEnd) return maxEnd;
  const tok = tokens[idx];

  // Bỏ qua nhãn case / default trong switch
  if (tok.kind === "ident" && (tok.text === "case" || tok.text === "default")) {
    let k = idx + 1;
    while (k < maxEnd && tokens[k].text !== ":") k += 1;
    return k < maxEnd ? k + 1 : maxEnd;
  }

  // Câu lệnh rỗng `;`
  if (tok.text === ";") {
    return idx + 1;
  }

  // Khối lệnh `{ ... }`
  if (tok.text === "{") {
    const closeIdx = findMatchingDelim(tokens, idx, "{", "}");
    if (closeIdx === -1 || closeIdx >= maxEnd) return maxEnd;

    ctx.pushScope();
    if (options.loopHeaderLine) {
      const hasCinInLoop = sliceContainsCin(tokens, idx + 1, closeIdx);
      if (hasCinInLoop) {
        // Nếu vòng lặp đọc cin, đi hết thân rồi mới chụp ở cuối vòng lặp
        walkBlockBody(ctx, idx + 1, closeIdx, false);
        const snap = ctx.buildTraceSnippet(
          options.loopHeaderLine,
          "Vòng lặp",
          `Hoàn tất bước lặp dòng ${options.loopHeaderLine}`
        );
        ctx.addEdit(tokens[closeIdx].start, 10, ` ${snap} `);
      } else {
        const snap = ctx.buildTraceSnippet(
          options.loopHeaderLine,
          "Vòng lặp",
          `Bước lặp tại dòng ${options.loopHeaderLine}`
        );
        ctx.addEdit(tokens[idx].end, 10, ` ${snap} `);
        walkBlockBody(ctx, idx + 1, closeIdx, false);
      }
    } else {
      walkBlockBody(ctx, idx + 1, closeIdx, false);
    }
    ctx.popScope();
    return closeIdx + 1;
  }

  // if (cond) thenStmt [else elseStmt]
  if (tok.kind === "ident" && tok.text === "if" && tokens[idx + 1]?.text === "(") {
    const closeParen = findMatchingDelim(tokens, idx + 1, "(", ")");
    if (closeParen === -1 || closeParen >= maxEnd) return maxEnd;

    markCinTargetsInitialized(ctx, tokens, idx + 2, closeParen);

    // Nếu câu lệnh if bản thân nằm trực tiếp trong một braceless loop cần bọc `{}`
    const wrapStartPos = tokens[idx].start;
    const afterThen = walkStatement(ctx, closeParen + 1, maxEnd, { allowWrap: true });
    let endStmtIdx = afterThen;

    if (endStmtIdx < maxEnd && tokens[endStmtIdx].text === "else") {
      if (tokens[endStmtIdx + 1]?.text === "if") {
        endStmtIdx = walkStatement(ctx, endStmtIdx + 1, maxEnd, { allowWrap: false });
      } else {
        endStmtIdx = walkStatement(ctx, endStmtIdx + 1, maxEnd, { allowWrap: true });
      }
    }

    if (options.loopHeaderLine && options.allowWrap) {
      const snap = ctx.buildTraceSnippet(
        options.loopHeaderLine,
        "Vòng lặp",
        `Bước lặp tại dòng ${options.loopHeaderLine}`
      );
      ctx.addEdit(wrapStartPos, 1, "{ ");
      ctx.addEdit(wrapStartPos, 10, `${snap} `);
      const lastTok = tokens[Math.max(idx, endStmtIdx - 1)];
      ctx.addEdit(lastTok.end, 20, " }");
    }
    return endStmtIdx;
  }

  // for (init; cond; inc) bodyStmt
  if (tok.kind === "ident" && tok.text === "for" && tokens[idx + 1]?.text === "(") {
    const closeParen = findMatchingDelim(tokens, idx + 1, "(", ")");
    if (closeParen === -1 || closeParen >= maxEnd) return maxEnd;

    ctx.pushScope();
    // Phân tích khai báo biến trong init của `for`
    let firstSemi = -1;
    let hasColon = false;
    let pDepth = 0;
    for (let k = idx + 2; k < closeParen; k++) {
      const tx = tokens[k].text;
      if (tx === "(") pDepth += 1;
      else if (tx === ")") pDepth = Math.max(0, pDepth - 1);
      else if (tx === ";" && pDepth === 0) {
        firstSemi = k;
        break;
      } else if (tx === ":" && pDepth === 0) {
        hasColon = true;
        firstSemi = k;
        break;
      }
    }
    if (firstSemi !== -1) {
      const initDecl = parseDeclarationStatement(tokens, idx + 2, firstSemi, ctx.reg);
      if (initDecl) {
        for (const v of initDecl.vars) {
          v.initialized = true;
          if (!hasColon && v.role === "scalar") {
            v.isLoopIndex = true;
          }
          ctx.declareVar(v);
        }
      }
    }

    const bodyStart = closeParen + 1;
    const isBlock = tokens[bodyStart]?.text === "{";
    const afterBody = walkStatement(ctx, bodyStart, maxEnd, {
      allowWrap: !isBlock,
      loopHeaderLine: tok.line,
    });
    ctx.popScope();

    if (options.loopHeaderLine && options.allowWrap) {
      const snap = ctx.buildTraceSnippet(
        options.loopHeaderLine,
        "Vòng lặp",
        `Bước lặp tại dòng ${options.loopHeaderLine}`
      );
      ctx.addEdit(tokens[idx].start, 1, "{ ");
      ctx.addEdit(tokens[idx].start, 10, `${snap} `);
      const lastTok = tokens[Math.max(idx, afterBody - 1)];
      ctx.addEdit(lastTok.end, 20, " }");
    }
    return afterBody;
  }

  // while (cond) bodyStmt
  if (tok.kind === "ident" && tok.text === "while" && tokens[idx + 1]?.text === "(") {
    const closeParen = findMatchingDelim(tokens, idx + 1, "(", ")");
    if (closeParen === -1 || closeParen >= maxEnd) return maxEnd;

    markCinTargetsInitialized(ctx, tokens, idx + 2, closeParen);

    const bodyStart = closeParen + 1;
    const isBlock = tokens[bodyStart]?.text === "{";
    const afterBody = walkStatement(ctx, bodyStart, maxEnd, {
      allowWrap: !isBlock,
      loopHeaderLine: tok.line,
    });

    if (options.loopHeaderLine && options.allowWrap) {
      const snap = ctx.buildTraceSnippet(
        options.loopHeaderLine,
        "Vòng lặp",
        `Bước lặp tại dòng ${options.loopHeaderLine}`
      );
      ctx.addEdit(tokens[idx].start, 1, "{ ");
      ctx.addEdit(tokens[idx].start, 10, `${snap} `);
      const lastTok = tokens[Math.max(idx, afterBody - 1)];
      ctx.addEdit(lastTok.end, 20, " }");
    }
    return afterBody;
  }

  // do { ... } while (cond);
  if (tok.kind === "ident" && tok.text === "do") {
    const bodyStart = idx + 1;
    const isBlock = tokens[bodyStart]?.text === "{";
    const afterBody = walkStatement(ctx, bodyStart, maxEnd, {
      allowWrap: !isBlock,
      loopHeaderLine: tok.line,
    });
    if (afterBody < maxEnd && tokens[afterBody].text === "while") {
      const semi = findStatementEnd(tokens, afterBody, maxEnd);
      return semi + 1;
    }
    return afterBody;
  }

  // switch (expr) { ... }
  if (tok.kind === "ident" && tok.text === "switch" && tokens[idx + 1]?.text === "(") {
    const closeParen = findMatchingDelim(tokens, idx + 1, "(", ")");
    if (closeParen === -1 || closeParen >= maxEnd) return maxEnd;
    if (tokens[closeParen + 1]?.text === "{") {
      const closeBrace = findMatchingDelim(tokens, closeParen + 1, "{", "}");
      if (closeBrace !== -1 && closeBrace < maxEnd) {
        ctx.pushScope();
        walkBlockBody(ctx, closeParen + 2, closeBrace, true);
        ctx.popScope();
        return closeBrace + 1;
      }
    }
    return closeParen + 1;
  }

  // return [expr];
  if (tok.kind === "ident" && tok.text === "return") {
    const semi = findStatementEnd(tokens, idx, maxEnd);
    if (!options.insideSwitch) {
      const snap = ctx.buildTraceSnippet(
        tok.line,
        "Return",
        `Trả về tại dòng ${tok.line}`
      );
      if (options.allowWrap) {
        ctx.addEdit(tokens[idx].start, 1, "{ ");
        ctx.addEdit(tokens[idx].start, 10, `${snap} `);
        ctx.addEdit(tokens[semi].end, 20, " }");
      } else {
        ctx.addEdit(tokens[idx].start, 10, `${snap} `);
      }
    }
    return semi + 1;
  }

  // break / continue / goto
  if (
    tok.kind === "ident" &&
    (tok.text === "break" || tok.text === "continue" || tok.text === "goto")
  ) {
    const semi = findStatementEnd(tokens, idx, maxEnd);
    return semi + 1;
  }

  // Câu lệnh đơn (khai báo hoặc biểu thức) kết thúc bằng `;`
  const semi = findStatementEnd(tokens, idx, maxEnd);
  if (semi >= maxEnd || tokens[semi].text !== ";") {
    return maxEnd;
  }

  // Kiểm tra khai báo biến
  const decl = parseDeclarationStatement(tokens, idx, semi, ctx.reg);
  if (decl) {
    for (const v of decl.vars) {
      ctx.declareVar(v);
    }
    const shouldEmitDecl =
      !options.insideSwitch &&
      (decl.hasInitializer ||
        decl.vars.some((v) => v.role === "array_vec" || v.role === "list_ptr" || v.role === "tree_ptr"));

    if (options.loopHeaderLine && options.allowWrap) {
      ctx.addEdit(tokens[idx].start, 1, "{ ");
      const snap = ctx.buildTraceSnippet(
        tok.line,
        "Vòng lặp",
        `Khởi tạo ${decl.vars.map((v) => v.name).join(", ")}`
      );
      ctx.addEdit(tokens[semi].end, 10, ` ${snap}`);
      ctx.addEdit(tokens[semi].end, 20, " }");
    } else if (shouldEmitDecl) {
      const primary = decl.vars[0];
      const snap = ctx.buildTraceSnippet(
        tok.line,
        "Khởi tạo",
        `Khởi tạo ${decl.vars.map((v) => v.name).join(", ")}`,
        primary.role !== "scalar" ? { preferRole: primary.role, preferVar: primary.name } : undefined
      );
      if (options.allowWrap) {
        ctx.addEdit(tokens[idx].start, 1, "{ ");
        ctx.addEdit(tokens[semi].end, 10, ` ${snap}`);
        ctx.addEdit(tokens[semi].end, 20, " }");
      } else {
        ctx.addEdit(tokens[semi].end, 10, ` ${snap}`);
      }
    }
    return semi + 1;
  }

  // Câu lệnh biểu thức
  const exprInfo = analyzeExpressionStatement(ctx, tokens, idx, semi);
  if (options.loopHeaderLine && options.allowWrap) {
    // Luôn bọc `{ ... }` cho thân vòng lặp 1 dòng
    ctx.addEdit(tokens[idx].start, 1, "{ ");
    const snap = ctx.buildTraceSnippet(
      tok.line,
      exprInfo.shouldTrace ? exprInfo.iterLabel : "Vòng lặp",
      exprInfo.shouldTrace ? exprInfo.desc : `Bước lặp tại dòng ${options.loopHeaderLine}`,
      exprInfo.hint
    );
    ctx.addEdit(tokens[semi].end, 10, ` ${snap}`);
    ctx.addEdit(tokens[semi].end, 20, " }");
  } else if (exprInfo.shouldTrace) {
    const snap = ctx.buildTraceSnippet(
      tok.line,
      exprInfo.iterLabel,
      exprInfo.desc,
      exprInfo.hint
    );
    if (options.allowWrap) {
      ctx.addEdit(tokens[idx].start, 1, "{ ");
      ctx.addEdit(tokens[semi].end, 10, ` ${snap}`);
      ctx.addEdit(tokens[semi].end, 20, " }");
    } else {
      ctx.addEdit(tokens[semi].end, 10, ` ${snap}`);
    }
  }

  return semi + 1;
}

function walkBlockBody(
  ctx: InstrumentContext,
  startIdx: number,
  endIdx: number,
  insideSwitch: boolean
) {
  let i = startIdx;
  while (i < endIdx) {
    const next = walkStatement(ctx, i, endIdx, { insideSwitch });
    i = next > i ? next : i + 1;
  }
}

/* -------------------------------------------------------------------------- */
/*  8. Pass 2: Duyệt mức toàn cục (hàm, namespace, biến toàn cục)             */
/* -------------------------------------------------------------------------- */

function walkTopLevel(ctx: InstrumentContext, startIdx: number, endIdx: number) {
  const { tokens } = ctx;
  let i = startIdx;

  while (i < endIdx) {
    const tok = tokens[i];

    // Bỏ qua `using namespace ...;` / `typedef ...;`
    if (tok.kind === "ident" && (tok.text === "using" || tok.text === "typedef")) {
      const semi = findStatementEnd(tokens, i, endIdx);
      i = semi + 1;
      continue;
    }

    // namespace X { ... }
    if (tok.kind === "ident" && tok.text === "namespace") {
      let k = i + 1;
      while (k < endIdx && tokens[k].text !== "{" && tokens[k].text !== ";") k += 1;
      if (tokens[k]?.text === "{") {
        const closeIdx = findMatchingDelim(tokens, k, "{", "}");
        if (closeIdx !== -1 && closeIdx < endIdx) {
          walkTopLevel(ctx, k + 1, closeIdx);
          i = closeIdx + 1;
          continue;
        }
      }
      i = k + 1;
      continue;
    }

    // template <...> ... -> bỏ qua toàn bộ khai báo template để giữ an toàn tuyệt đối
    if (tok.kind === "ident" && tok.text === "template" && tokens[i + 1]?.text === "<") {
      const closeAngle = findMatchingAngle(tokens, i + 1);
      if (closeAngle !== -1 && closeAngle < endIdx) {
        let k = closeAngle + 1;
        while (k < endIdx && tokens[k].text !== "{" && tokens[k].text !== ";") k += 1;
        if (tokens[k]?.text === "{") {
          const closeBrace = findMatchingDelim(tokens, k, "{", "}");
          i = closeBrace !== -1 ? closeBrace + 1 : endIdx;
          continue;
        }
        i = k + 1;
        continue;
      }
    }

    // struct / class / enum / union -> bỏ qua thân định nghĩa kiểu
    if (
      tok.kind === "ident" &&
      (tok.text === "struct" || tok.text === "class" || tok.text === "enum" || tok.text === "union")
    ) {
      // Phân biệt `struct Node { ... };` với `struct Node* foo(...) { ... }`
      let k = i + 1;
      let sawBraceBeforeParen = false;
      while (k < endIdx && tokens[k].text !== ";" && tokens[k].text !== "(") {
        if (tokens[k].text === "{") {
          sawBraceBeforeParen = true;
          break;
        }
        k += 1;
      }
      if (sawBraceBeforeParen && tokens[k]?.text === "{") {
        const closeBrace = findMatchingDelim(tokens, k, "{", "}");
        if (closeBrace !== -1 && closeBrace < endIdx) {
          const semi = findStatementEnd(tokens, closeBrace + 1, endIdx);
          i = semi + 1;
          continue;
        }
      }
    }

    // Tìm xem câu lệnh hiện tại ở mức toàn cục có phải định nghĩa hàm `retType fn(params) { ... }` không
    let k = i;
    let isConstexpr = false;
    let openParen = -1;
    let funcNameIdx = -1;

    while (k < endIdx && tokens[k].text !== ";" && tokens[k].text !== "{") {
      if (tokens[k].text === "constexpr") isConstexpr = true;
      if (tokens[k].text === "(") {
        openParen = k;
        if (k > i && tokens[k - 1].kind === "ident") {
          funcNameIdx = k - 1;
        }
        break;
      }
      k += 1;
    }

    if (openParen !== -1 && funcNameIdx !== -1) {
      const closeParen = findMatchingDelim(tokens, openParen, "(", ")");
      if (closeParen !== -1 && closeParen < endIdx) {
        // Kiểm tra sau `)` có `{` không (bỏ qua `const`, `noexcept`)
        let braceIdx = closeParen + 1;
        while (
          braceIdx < endIdx &&
          (tokens[braceIdx].text === "const" || tokens[braceIdx].text === "noexcept")
        ) {
          braceIdx += 1;
        }

        const isMethodOutOfLine = funcNameIdx > i && tokens[funcNameIdx - 1].text === "::";
        const funcName = tokens[funcNameIdx].text;

        if (
          tokens[braceIdx]?.text === "{" &&
          !isConstexpr &&
          !isMethodOutOfLine &&
          !CONTROL_KEYWORDS.has(funcName)
        ) {
          const closeBrace = findMatchingDelim(tokens, braceIdx, "{", "}");
          if (closeBrace !== -1 && closeBrace < endIdx) {
            ctx.detectedFunctions.push(funcName);
            const params = parseFunctionParams(tokens, openParen, closeParen, ctx.reg);
            ctx.pushScope(params);

            const funcLine = tokens[funcNameIdx].line;
            if (funcName === "main") {
              ctx.addEdit(tokens[braceIdx].end, 5, ` VIZ_SCOPE_ENTER("main", ""); `);
            } else {
              // Chỉ truyền tham số vô hướng / con trỏ vào chuỗi args của Call Stack
              const argTokens: string[] = [];
              for (const p of params) {
                if (
                  p.role === "scalar" ||
                  p.role === "list_ptr" ||
                  p.role === "tree_ptr"
                ) {
                  argTokens.push(`"${escapeCppString(p.name)}", ${p.name}`);
                }
              }
              const argsExpr =
                argTokens.length > 0
                  ? `::et2100_viz::argsStr(${argTokens.join(", ")})`
                  : `""`;
              const enterSnap = ctx.buildTraceSnippet(
                funcLine,
                funcName,
                `Gọi hàm ${funcName}`
              );
              ctx.addEdit(
                tokens[braceIdx].end,
                5,
                ` VIZ_SCOPE_ENTER("${escapeCppString(funcName)}", ${argsExpr}); ${enterSnap} `
              );
            }

            walkBlockBody(ctx, braceIdx + 1, closeBrace, false);
            ctx.popScope();
            i = closeBrace + 1;
            continue;
          }
        }
      }
    }

    // Nếu không phải định nghĩa hàm -> kiểm tra khai báo biến toàn cục
    const semi = findStatementEnd(tokens, i, endIdx);
    if (semi < endIdx && tokens[semi].text === ";") {
      const globalDecl = parseDeclarationStatement(tokens, i, semi, ctx.reg);
      if (globalDecl) {
        for (const v of globalDecl.vars) {
          // Biến toàn cục trong C++ luôn được zero-initialized
          v.initialized = true;
          ctx.declareVar(v);
        }
      }
      i = semi + 1;
      continue;
    }

    i += 1;
  }
}

/* -------------------------------------------------------------------------- */
/*  9. Hàm Public: instrumentCpp(sourceCode, options?)                        */
/* -------------------------------------------------------------------------- */

const MANUAL_MACRO_REGEX =
  /\bVIZ_(?:LINE|VAR|SCOPE_ENTER|SCOPE_ENTER_LINE|ARR|ARR_SWAP|LIST|TREE|STACK_QUEUE|GRAPH|FLUSH_STEP)\s*\(/;

function applyEdits(source: string, edits: TextEdit[]): string {
  if (edits.length === 0) return source;
  const sorted = [...edits].sort((a, b) =>
    a.pos !== b.pos ? a.pos - b.pos : a.order - b.order
  );

  const chunks: string[] = [];
  let cursor = 0;
  for (const edit of sorted) {
    if (edit.pos > cursor) {
      chunks.push(source.slice(cursor, edit.pos));
    }
    chunks.push(edit.text);
    cursor = Math.max(cursor, edit.pos);
  }
  if (cursor < source.length) {
    chunks.push(source.slice(cursor));
  }
  return chunks.join("");
}

export function instrumentCpp(
  sourceCode: string,
  options: InstrumentOptions = {}
): InstrumentedResult {
  const preserveManualMacros = options.preserveManualMacros ?? true;
  const autoInstrument = options.autoInstrument ?? true;

  const normalizedSource = sourceCode.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const hasHeaderAlready = normalizedSource.includes("ET2100_VIZ_H_INCLUDED");
  const prefixHeader = hasHeaderAlready ? "" : `${ET2100_VIZ_HEADER}\n`;
  const headerLineCount = hasHeaderAlready ? 0 : ET2100_VIZ_HEADER_LINE_COUNT;

  const allTokens = tokenizeCpp(normalizedSource);
  const codeTokens = allTokens.filter(
    (t) => t.kind !== "whitespace" && t.kind !== "comment" && t.kind !== "preproc"
  );

  // Kiểm tra macro thủ công CHỈ trên codeTokens (bỏ qua comment/string)
  const codeOnlyText = codeTokens.map((t) => t.text).join(" ");
  if (preserveManualMacros && MANUAL_MACRO_REGEX.test(codeOnlyText)) {
    return {
      code: `${prefixHeader}${normalizedSource}`,
      instrumented: true,
      headerLineCount,
      detectedStructures: [],
      detectedFunctions: [],
      warnings: [],
    };
  }

  if (!autoInstrument) {
    return {
      code: `${prefixHeader}${normalizedSource}`,
      instrumented: false,
      headerLineCount,
      detectedStructures: [],
      detectedFunctions: [],
      warnings: [],
    };
  }

  const reg = collectTypeRegistry(codeTokens);
  const ctx = new InstrumentContext(codeTokens, reg);
  ctx.pushScope(); // global scope
  walkTopLevel(ctx, 0, codeTokens.length);
  ctx.popScope();

  const transformedBody = applyEdits(normalizedSource, ctx.edits);
  const detectedStructures: DetectedStructureInfo[] = Array.from(
    ctx.detectedStructuresMap.entries()
  ).map(([name, kind]) => ({ name, kind }));

  return {
    code: `${prefixHeader}${transformedBody}`,
    instrumented: ctx.edits.length > 0,
    headerLineCount,
    detectedStructures,
    detectedFunctions: ctx.detectedFunctions,
    warnings: ctx.warnings,
  };
}
