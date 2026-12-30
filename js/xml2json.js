/* Wake Tools · XML 转 JSON
 * 移植自 XML_Tools（Java）的 XML -> JSON 转换规则（elementToMap）：
 * - 属性平铺、混合文本写入 "#text"（只取当前节点直接文本，不含子元素文本）
 * - 空标签返回 null 并在父级丢弃；同名子节点先按首次出现顺序分桶，再按 OBJECT / ARRAY / AUTO 输出
 * - chineseName -> englishName 本地映射（不调用任何在线翻译接口）
 * 纯本地运行：DOMParser 解析 + TextDecoder(GBK/UTF-16) 解码 + 原生 Streams 读写 ZIP，零外部依赖。
 */
(function () {
  "use strict";

  const NS = (window.WT = window.WT || {});
  const { copyText, copyTextWithBtn, toast, escapeHtml } = NS.utils;

  const RULES_STORAGE_KEY = "wt-xml2json-rules";
  const XMLNS_NS = "http://www.w3.org/2000/xmlns/";
  // 与 XML_Tools 的 SKIP_DIRS 对齐，外加 zip 常见的 __MACOSX
  const SKIP_DIR_SET = new Set([
    "node_modules", "target", "build", "bin", "obj", "__pycache__",
    ".idea", ".vscode", ".eclipse", "__macosx"
  ]);

  const DEFAULT_XML = [
    "<?xml version=\"1.0\" encoding=\"UTF-8\"?>",
    "<root>",
    "  <item>第一项</item>",
    "  <item>第二项</item>",
    "  <配置>",
    "    <名称>示例任务</名称>",
    "    <参数 名称=\"timeout\">30</参数>",
    "  </配置>",
    "</root>"
  ].join("\n");

  const SAMPLE_RULES = [
    { chineseName: "配置", englishName: "config", conversionType: "OBJECT" },
    { chineseName: "名称", englishName: "name", conversionType: "OBJECT" },
    { chineseName: "参数", englishName: "param", conversionType: "ARRAY" },
    { chineseName: "item", englishName: "item", conversionType: "ARRAY" }
  ];

  // 跨工具路由切换的会话内缓存（文件内容不写入 localStorage / sessionStorage，避免配额超限）
  const sessionCache = {
    batchFiles: [], // [{ path, text }]
    batchSkipped: 0,
    zipName: "",
    zipFiles: [], // [{ path, text, loadError }]
    zipSkipped: 0
  };

  /* ============================================================
     纯函数：文件名 / 路径处理
     ============================================================ */

  // 与 Java removeBracketContentFromFileName 一致
  const removeBracketContent = (name) =>
    String(name || "")
      .replace(/\([^)]*\)/g, "")
      .replace(/\[[^\]]*\]/g, "")
      .replace(/\{[^}]*\}/g, "")
      .replace(/<[^>]*>/g, "")
      .replace(/\s+/g, " ")
      .trim();

  const normalizeSlashes = (p) => String(p || "").replace(/\\/g, "/");

  // 清理相对路径，杜绝 ../ 或盘符拼进输出 ZIP（防 Zip Slip）
  const safeRelPath = (rawPath) => {
    const parts = normalizeSlashes(rawPath).split("/");
    const out = [];
    for (let part of parts) {
      part = part.trim();
      if (!part || part === ".") continue;
      if (part === "..") {
        out.pop();
        continue;
      }
      if (out.length === 0) part = part.replace(/^[A-Za-z]:$/, "");
      if (part) out.push(part);
    }
    return out.join("/");
  };

  // 对齐 Java shouldSkipDirectory：目录名以 . 开头或在 SKIP_DIRS 中则跳过（文件本身只看 .xml 后缀）
  const shouldSkipRelPath = (relPath) => {
    const parts = normalizeSlashes(relPath).split("/").filter(Boolean);
    for (let i = 0; i < parts.length - 1; i++) {
      const d = parts[i];
      if (d.startsWith(".") || SKIP_DIR_SET.has(d.toLowerCase())) return true;
    }
    return false;
  };

  const isXmlFileName = (name) => /\.xml$/i.test(String(name || ""));

  // 把目录下的 xx.xml 映射为 xx.json；返回 { dir, fileName, relPath }，重名由调用方去重
  // 对齐 dom4j getTextTrim()：先合并直接文本，再将 XML 合法空白（空格/制表/CR/LF）连续段折叠为单个空格并去首尾空格，
  // 保留全角空格 U+3000 与不换行空格 U+00A0
  const dom4jTextTrim = (s) => String(s).replace(/[ \t\r\n]+/g, " ").replace(/^ +| +$/g, "");

  const mapXmlToJsonPath = (relPath, removeBrackets) => {
    const clean = safeRelPath(relPath);
    const slash = clean.lastIndexOf("/");
    const dir = slash >= 0 ? clean.slice(0, slash + 1) : "";
    const baseName = slash >= 0 ? clean.slice(slash + 1) : clean;
    const dot = baseName.lastIndexOf(".");
    const base = dot > 0 ? baseName.slice(0, dot) : baseName;
    const cleaned = removeBrackets ? removeBracketContent(base) : base;
    const finalBase = cleaned || base || "output";
    const fileName = finalBase + ".json";
    return { dir, fileName, relPath: dir + fileName };
  };

  // 同一目录下去括号后可能重名（如 a(1).xml / a(2).xml -> a.json），自动追加 -1/-2 避免覆盖
  const dedupeRelPaths = (paths) => {
    const used = new Map();
    return paths.map((p) => {
      const lower = p.toLowerCase();
      if (!used.has(lower)) {
        used.set(lower, 0);
        return p;
      }
      const slash = p.lastIndexOf("/");
      const dir = slash >= 0 ? p.slice(0, slash + 1) : "";
      const file = slash >= 0 ? p.slice(slash + 1) : p;
      const dot = file.lastIndexOf(".");
      const stem = dot >= 0 ? file.slice(0, dot) : file;
      const ext = dot >= 0 ? file.slice(dot) : "";
      let n = used.get(lower) + 1;
      let candidate = "";
      while (used.has((dir + stem + "-" + n + ext).toLowerCase())) n++;
      candidate = dir + stem + "-" + n + ext;
      used.set(lower, n);
      used.set(candidate.toLowerCase(), 0);
      return candidate;
    });
  };

  /* ============================================================
     纯函数：规则配置解析与校验（兼容统一数组 / 旧对象 / KV 映射）
     ============================================================ */

  const VALID_TYPES = new Set(["OBJECT", "ARRAY", "AUTO"]);

  const normalizeType = (t, fallback) => {
    const up = String(t == null ? "" : t).toUpperCase().trim();
    return VALID_TYPES.has(up) ? up : (fallback || "AUTO");
  };

  const normalizeRulesObject = (parsed) => {
    let rawRules = null;
    let defaultType = "AUTO";

    if (Array.isArray(parsed)) {
      rawRules = parsed;
    } else if (parsed && typeof parsed === "object") {
      if (Array.isArray(parsed.rules)) {
        rawRules = parsed.rules;
        defaultType = normalizeType(parsed.defaultType, "AUTO");
      } else if ("chineseName" in parsed || "englishName" in parsed) {
        rawRules = [parsed];
      } else {
        // 纯 key-value 映射表：{ "中文": "english", ... }（也支持对象值为 {englishName, conversionType}）
        defaultType = normalizeType(parsed.defaultType, "AUTO");
        rawRules = [];
        Object.keys(parsed).forEach((k) => {
          if (k === "defaultType") return;
          const v = parsed[k];
          if (typeof v === "string") {
            rawRules.push({ chineseName: k, englishName: v, conversionType: "AUTO" });
          } else if (v && typeof v === "object" && !Array.isArray(v)) {
            rawRules.push(Object.assign({ chineseName: k }, v));
          }
        });
      }
    } else {
      throw new Error("规则格式不支持：应为数组 [{chineseName, englishName, conversionType}]");
    }

    const rules = rawRules.map((item, i) => {
      if (!item || typeof item !== "object" || Array.isArray(item)) {
        throw new Error("第 " + (i + 1) + " 条规则不是有效对象");
      }
      const cn = typeof item.chineseName === "string" && item.chineseName !== "" ? item.chineseName : null;
      const en = typeof item.englishName === "string" && item.englishName !== "" ? item.englishName : null;
      if (!cn && !en) {
        throw new Error("第 " + (i + 1) + " 条规则缺少 chineseName 或 englishName");
      }
      const out = { chineseName: cn, englishName: en, conversionType: normalizeType(item.conversionType, "AUTO") };
      // 保留 description / validations 等原有字段，导出时不丢配置
      Object.keys(item).forEach((k) => {
        if (!(k in out)) out[k] = item[k];
      });
      return out;
    });

    return { rules, defaultType };
  };

  const parseRulesText = (text) => {
    const s = String(text == null ? "" : text).trim();
    if (!s) return { rules: [], defaultType: "AUTO" };
    let parsed;
    try {
      parsed = JSON.parse(s);
    } catch (e) {
      throw new Error("规则 JSON 语法错误：" + e.message);
    }
    return normalizeRulesObject(parsed);
  };

  // 与 ChineseEnglishMappingUtil 一致：chineseName -> englishName，后出现的同名键覆盖先出现的
  const buildNameMap = (rules) => {
    const map = Object.create(null);
    (rules || []).forEach((r) => {
      if (r.chineseName && r.englishName) map[r.chineseName] = r.englishName;
    });
    return map;
  };

  const ruleMatchesName = (rule, name) =>
    (rule.chineseName !== null && rule.chineseName === name) ||
    (rule.englishName !== null && rule.englishName === name);

  // origName 优先：桶内只有单一原始标签时按原名匹配，避免不同中文标签共享 englishName 时串规则；
  // 桶由多个原标签合并而成时调用方传 childName 作 origName，按合并后的键名匹配（与 Java 一致且不丢值）
  const getConversionType = (origName, curName, rules, useRules, defaultType) => {
    if (!useRules) return "AUTO";
    for (let i = 0; i < rules.length; i++) {
      if (ruleMatchesName(rules[i], origName)) return rules[i].conversionType;
    }
    if (curName !== origName) {
      for (let i = 0; i < rules.length; i++) {
        if (ruleMatchesName(rules[i], curName)) return rules[i].conversionType;
      }
    }
    return defaultType || "AUTO";
  };

  /* ============================================================
     核心转换：树结构 -> JSON（纯函数，无 DOM 依赖，可与 Java 对拍）
     tree 结构：{ name, attrs: [{name, value}], children: [...], text }
     ============================================================ */

  const hasChinese = (s) => /[\u4e00-\u9fa5]/.test(s);

  // Object.defineProperty 防止 XML 中出现 <__proto__> 时触发原型 setter 污染
  const setKey = (obj, k, v) => {
    Object.defineProperty(obj, k, { value: v, writable: true, enumerable: true, configurable: true });
  };

  const mapName = (name, translate, state) => {
    if (!translate) return name;
    if (Object.prototype.hasOwnProperty.call(state.nameMap, name)) return state.nameMap[name];
    if (hasChinese(name)) state.unmapped.add(name);
    return name;
  };

  const elementToValue = (el, opts, state) => {
    const mapObj = {};

    // 1. 属性平铺（无前缀），名称可翻译
    for (let i = 0; i < el.attrs.length; i++) {
      const attr = el.attrs[i];
      setKey(mapObj, mapName(attr.name, opts.translate, state), attr.value);
    }

    // 2. 无子元素分支（严格对齐 Java elementToMap）
    if (el.children.length === 0) {
      const hasKeys = Object.keys(mapObj).length > 0;
      if (el.text === "" && !hasKeys) return null;
      if (el.text === "") return mapObj;
      if (!hasKeys) return el.text;
      setKey(mapObj, "#text", el.text);
      return mapObj;
    }

    // 3. 有子元素：先按（翻译后）名称分桶，只收集非 null 值
    const buckets = new Map();
    for (let i = 0; i < el.children.length; i++) {
      const child = el.children[i];
      const origName = child.name;
      const childName = mapName(origName, opts.translate, state);
      const childValue = elementToValue(child, opts, state);
      if (!buckets.has(childName)) buckets.set(childName, { orig: origName, mixed: false, list: [] });
      const b = buckets.get(childName);
      if (b.orig !== origName) b.mixed = true;
      if (childValue !== null) b.list.push(childValue);
    }

    for (const [childName, bucket] of buckets) {
      const values = bucket.list;
      const ruleKey = bucket.mixed ? childName : bucket.orig;
      const ct = getConversionType(ruleKey, childName, state.rules, opts.useRules, state.defaultType);
      if (ct === "OBJECT") {
        setKey(mapObj, childName, values.length ? values[0] : "");
      } else if (ct === "ARRAY") {
        setKey(mapObj, childName, values);
      } else {
        setKey(mapObj, childName, values.length === 1 ? values[0] : values.length > 1 ? values : "");
      }
    }

    if (el.text !== "") setKey(mapObj, "#text", el.text);
    return mapObj;
  };

  const convertXmlTree = (tree, options) => {
    const opts = Object.assign({
      translate: false,
      useRules: false,
      wrapRoot: true,
      pretty: true,
      rules: [],
      defaultType: "AUTO"
    }, options || {});

    const state = {
      nameMap: buildNameMap(opts.rules),
      rules: opts.rules || [],
      defaultType: opts.defaultType || "AUTO",
      unmapped: new Set()
    };

    const inner = elementToValue(tree, opts, state);
    let result;
    if (opts.wrapRoot) {
      const rootObj = {};
      setKey(rootObj, mapName(tree.name, opts.translate, state), inner);
      result = rootObj;
    } else {
      result = inner;
    }

    return {
      value: result,
      json: opts.pretty ? JSON.stringify(result, null, 2) : JSON.stringify(result),
      unmapped: Array.from(state.unmapped)
    };
  };

  /* ============================================================
     DOM 解析（浏览器 DOMParser）
     ============================================================ */

  const parseXmlToTree = (xmlText) => {
    if (!xmlText || !String(xmlText).trim()) throw new Error("XML 内容为空");
    const doc = new DOMParser().parseFromString(String(xmlText), "application/xml");

    const allParserErr = Array.from(doc.getElementsByTagName("parsererror"));
    const pe = allParserErr.find((el) => el.namespaceURI) ||
      (doc.documentElement && doc.documentElement.localName === "parsererror" && doc.documentElement.namespaceURI
        ? doc.documentElement : null);

    if (pe) {
      const raw = (pe.textContent || "")
        .replace(/This page contains the following errors:/gi, "")
        .replace(/Below is a rendering of the page up to the first error\.?/gi, "")
        .replace(/[\u0000-\u001F\u007F-\u009F]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
      // Chrome 的 libxml2 报错对非 ASCII 标签名转码有误会产生乱码方块，截取列号后的纯 ASCII 错误描述
      const m = raw.match(/line\s+(\d+)\s+at\s+column\s+(\d+)\s*:\s*(.*)$/i);
      let detail = "";
      if (m) {
        let kept = "";
        for (const ch of m[3]) {
          const code = ch.charCodeAt(0);
          if (code < 32 || code >= 127) break;
          kept += ch;
        }
        kept = (kept || m[3]).replace(/[:\s]+$/, "");
        detail = "第 " + m[1] + " 行第 " + m[2] + " 列" + (kept ? "：" + kept : "");
      } else {
        detail = raw.replace(/[^\x20-\x7E]/g, "").trim();
      }
      throw new Error("XML 语法错误" + (detail ? "：" + detail.slice(0, 120) : "：文档无法解析"));
    }
    if (!doc.documentElement) throw new Error("未找到 XML 根节点");
    return domElementToTree(doc.documentElement);
  };

  const domElementToTree = (el) => {
    const attrs = [];
    const attrList = Array.prototype.slice.call(el.attributes || []);
    for (let i = 0; i < attrList.length; i++) {
      const a = attrList[i];
      // DOM4J 的 element.attributes() 不包含 xmlns 命名空间声明，这里同步过滤
      if (a.namespaceURI === XMLNS_NS || a.name === "xmlns" || a.name.indexOf("xmlns:") === 0) continue;
      attrs.push({ name: a.localName || a.name, value: a.value });
    }

    const children = [];
    let textBuf = "";
    const nodes = el.childNodes || [];
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (n.nodeType === 1) children.push(domElementToTree(n));
      else if (n.nodeType === 3 || n.nodeType === 4) textBuf += n.nodeValue || "";
    }

    return {
      name: el.localName || el.tagName || el.nodeName,
      attrs,
      children,
      text: dom4jTextTrim(textBuf)
    };
  };

  const convertXml = (xmlText, options) => convertXmlTree(parseXmlToTree(xmlText), options);

  /* ============================================================
     文件解码：支持 UTF-8 BOM / UTF-16LE/BE BOM / XML 声明 encoding（GBK 等）
     ============================================================ */

  const decodeXmlBuffer = (buf) => {
    const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
    let encoding = "utf-8";

    if (bytes.length >= 3 && bytes[0] === 0xEF && bytes[1] === 0xBB && bytes[2] === 0xBF) {
      encoding = "utf-8";
    } else if (bytes.length >= 2 && bytes[0] === 0xFF && bytes[1] === 0xFE) {
      encoding = "utf-16le";
    } else if (bytes.length >= 2 && bytes[0] === 0xFE && bytes[1] === 0xFF) {
      encoding = "utf-16be";
    } else {
      let head = "";
      const limit = Math.min(bytes.length, 512);
      for (let i = 0; i < limit; i++) head += bytes[i] < 128 ? String.fromCharCode(bytes[i]) : ".";
      const m = head.match(/encoding\s*=\s*["']\s*([A-Za-z0-9._:-]+)\s*["']/i);
      if (m) encoding = m[1].toLowerCase();
    }

    if (encoding === "gb2312" || encoding === "gbk") encoding = "gb18030";
    if (encoding === "utf-16") encoding = "utf-16le";
    if (encoding === "utf8") encoding = "utf-8";

    let text;
    if (encoding === "utf-8") {
      try {
        text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
      } catch (e) {
        // 未声明编码且非合法 UTF-8（常见于未写 XML 声明的 GBK 文件）时回退 GB18030 避免乱码
        text = new TextDecoder("gb18030").decode(bytes);
      }
    } else {
      try {
        text = new TextDecoder(encoding).decode(bytes);
      } catch (e) {
        text = new TextDecoder("utf-8").decode(bytes);
      }
    }
    return text.replace(/^\uFEFF/, "");
  };

  /* ============================================================
     ZIP 读写（零依赖：原生 CompressionStream / DecompressionStream）
     ============================================================ */

  const CRC_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      t[n] = c >>> 0;
    }
    return t;
  })();

  const crc32 = (bytes) => {
    let c = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  };

  const inflateRaw = async (data) => {
    if (typeof DecompressionStream === "undefined") {
      throw new Error("当前浏览器不支持 deflate 解压（DecompressionStream）");
    }
    const ds = new DecompressionStream("deflate-raw");
    const stream = new Blob([data]).stream().pipeThrough(ds);
    return new Uint8Array(await new Response(stream).arrayBuffer());
  };

  const deflateRaw = async (data) => {
    const cs = new CompressionStream("deflate-raw");
    const stream = new Blob([data]).stream().pipeThrough(cs);
    return new Uint8Array(await new Response(stream).arrayBuffer());
  };

  // 文件名解码：优先 UTF-8（bit11 标记或严格 UTF-8 可解码），失败回退 GB18030（兼容国产 Windows 打包工具）
  const decodeZipName = (bytes, flags) => {
    if (flags & 0x0800) return new TextDecoder("utf-8").decode(bytes);
    try {
      return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    } catch (e) {
      return new TextDecoder("gb18030").decode(bytes);
    }
  };

  // 解析中央目录，返回条目描述列表（惰性 extract，避免把压缩包里的大媒体文件全部解压进内存）
  const readZipEntries = (buf) => {
    const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
    const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const len = bytes.length;
    if (len < 22) throw new Error("文件太小，不是有效的 ZIP 文件");

    let eocd = -1;
    const minScan = Math.max(0, len - 22 - 65535);
    for (let i = len - 22; i >= minScan; i--) {
      if (dv.getUint32(i, true) === 0x06054b50 && i + 22 + dv.getUint16(i + 20, true) === len) {
        eocd = i;
        break;
      }
    }
    if (eocd < 0) {
      for (let i = len - 22; i >= minScan; i--) {
        if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
      }
    }
    if (eocd < 0) throw new Error("未找到 ZIP 结束目录（EOCD），文件可能已损坏或是 ZIP64");

    const count = dv.getUint16(eocd + 10, true);
    const cdSize = dv.getUint32(eocd + 12, true);
    const cdOffset = dv.getUint32(eocd + 16, true);
    if (count === 0xFFFF || cdOffset === 0xFFFFFFFF || cdSize === 0xFFFFFFFF) {
      throw new Error("暂不支持 ZIP64 超大压缩包（条目数 > 65535 或体积 > 4GB）");
    }
    if (cdOffset + cdSize > len) throw new Error("ZIP 中央目录越界，文件可能不完整");

    const entries = [];
    let pos = cdOffset;
    for (let i = 0; i < count; i++) {
      if (pos + 46 > len || dv.getUint32(pos, true) !== 0x02014b50) {
        throw new Error("ZIP 中央目录条目损坏");
      }
      const flags = dv.getUint16(pos + 8, true);
      const method = dv.getUint16(pos + 10, true);
      const crc = dv.getUint32(pos + 16, true);
      const compSize = dv.getUint32(pos + 20, true);
      const uncompSize = dv.getUint32(pos + 24, true);
      const nameLen = dv.getUint16(pos + 28, true);
      const extraLen = dv.getUint16(pos + 30, true);
      const commentLen = dv.getUint16(pos + 32, true);
      const localOff = dv.getUint32(pos + 42, true);
      if (pos + 46 + nameLen + extraLen + commentLen > len) throw new Error("ZIP 目录项长度越界");

      const rawName = bytes.subarray(pos + 46, pos + 46 + nameLen);
      const name = normalizeSlashes(decodeZipName(rawName, flags));
      pos += 46 + nameLen + extraLen + commentLen;

      const isDir = name.endsWith("/");
      entries.push({
        name,
        isDir,
        extract: async () => {
          if (flags & 0x1) throw new Error("加密条目，暂不支持解压");
          if (localOff + 30 > len || dv.getUint32(localOff, true) !== 0x04034b50) {
            throw new Error("本地文件头损坏");
          }
          const lNameLen = dv.getUint16(localOff + 26, true);
          const lExtraLen = dv.getUint16(localOff + 28, true);
          const start = localOff + 30 + lNameLen + lExtraLen;
          const end = start + compSize;
          if (end > len) throw new Error("条目数据不完整");
          const payload = bytes.subarray(start, end);
          let data;
          if (method === 0) data = new Uint8Array(payload);
          else if (method === 8) data = await inflateRaw(payload);
          else throw new Error("不支持的压缩方式 method=" + method);
          if (crc32(data) !== crc) throw new Error("CRC32 校验失败，条目已损坏");
          return data;
        }
      });
    }
    return entries;
  };

  // 写出 ZIP（flags 置 0x0800 UTF-8 标记，Windows/macOS/Linux 中文文件名均可正确解压）
  const writeZip = async (files) => {
    const encoder = new TextEncoder();
    const now = new Date();
    const dosTime = ((now.getHours() & 31) << 11) | ((now.getMinutes() & 63) << 5) | ((now.getSeconds() >> 1) & 31);
    const year = Math.max(1980, now.getFullYear());
    const dosDate = (((year - 1980) & 127) << 9) | (((now.getMonth() + 1) & 15) << 5) | (now.getDate() & 31);

    if (files.length > 65535) throw new Error("输出文件数超过 ZIP 上限（65535）");

    const prepared = [];
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      const raw = f.data instanceof Uint8Array ? f.data : new TextEncoder().encode(String(f.data));
      const crc = crc32(raw);
      let method = 0;
      let comp = raw;
      if (typeof CompressionStream !== "undefined" && raw.length > 0) {
        const deflated = await deflateRaw(raw);
        // 极小文件 deflate 可能反而变大，取更小的那个
        if (deflated.length < raw.length) {
          method = 8;
          comp = deflated;
        }
      }
      prepared.push({ nameBytes: encoder.encode(f.name), crc, method, comp, rawSize: raw.length });
    }

    let offset = 0;
    const localParts = [];
    const centralParts = [];
    let centralSize = 0;

    for (let i = 0; i < prepared.length; i++) {
      const p = prepared[i];
      const localOffset = offset;

      const lh = new ArrayBuffer(30);
      const ld = new DataView(lh);
      ld.setUint32(0, 0x04034b50, true);
      ld.setUint16(4, 20, true);
      ld.setUint16(6, 0x0800, true);
      ld.setUint16(8, p.method, true);
      ld.setUint16(10, dosTime, true);
      ld.setUint16(12, dosDate, true);
      ld.setUint32(14, p.crc, true);
      ld.setUint32(18, p.comp.length, true);
      ld.setUint32(22, p.rawSize, true);
      ld.setUint16(26, p.nameBytes.length, true);
      ld.setUint16(28, 0, true);
      localParts.push(new Uint8Array(lh), p.nameBytes, p.comp);
      offset += 30 + p.nameBytes.length + p.comp.length;

      const ch = new ArrayBuffer(46);
      const cd = new DataView(ch);
      cd.setUint32(0, 0x02014b50, true);
      cd.setUint16(4, 20, true);
      cd.setUint16(6, 20, true);
      cd.setUint16(8, 0x0800, true);
      cd.setUint16(10, p.method, true);
      cd.setUint16(12, dosTime, true);
      cd.setUint16(14, dosDate, true);
      cd.setUint32(16, p.crc, true);
      cd.setUint32(20, p.comp.length, true);
      cd.setUint32(24, p.rawSize, true);
      cd.setUint16(28, p.nameBytes.length, true);
      cd.setUint16(30, 0, true);
      cd.setUint16(32, 0, true);
      cd.setUint16(34, 0, true);
      cd.setUint16(36, 0, true);
      cd.setUint32(38, 0, true);
      cd.setUint32(42, localOffset, true);
      centralParts.push(new Uint8Array(ch), p.nameBytes);
      centralSize += 46 + p.nameBytes.length;
    }

    const eo = new ArrayBuffer(22);
    const ed = new DataView(eo);
    ed.setUint32(0, 0x06054b50, true);
    ed.setUint16(4, 0, true);
    ed.setUint16(6, 0, true);
    ed.setUint16(8, prepared.length, true);
    ed.setUint16(10, prepared.length, true);
    ed.setUint32(12, centralSize, true);
    ed.setUint32(16, offset, true);
    ed.setUint16(20, 0, true);
    centralParts.push(new Uint8Array(eo));

    const all = localParts.concat(centralParts);
    const total = all.reduce((s, a) => s + a.length, 0);
    const out = new Uint8Array(total);
    let pos = 0;
    for (let i = 0; i < all.length; i++) {
      out.set(all[i], pos);
      pos += all[i].length;
    }
    return out;
  };

  /* ============================================================
     批量 / ZIP 结果模型
     ============================================================ */

  const getConvertOptions = (root) => {
    const rawRules = root.querySelector("#x2jRules").value;
    const parsedRules = parseRulesText(rawRules);
    return {
      translate: root.querySelector("#x2jTranslate").checked,
      useRules: root.querySelector("#x2jUseRules").checked,
      wrapRoot: root.querySelector("#x2jWrapRoot").checked,
      pretty: root.querySelector("#x2jPretty").checked,
      removeBrackets: root.querySelector("#x2jRemoveBrackets").checked,
      rules: parsedRules.rules,
      defaultType: parsedRules.defaultType
    };
  };

  const convertFileList = (files, opts) => {
    const targets = files.map((f) => mapXmlToJsonPath(f.path, opts.removeBrackets));
    const dedupedPaths = dedupeRelPaths(targets.map((t) => t.relPath));
    const unmapped = new Set();
    const results = files.map((f, i) => {
      const outPath = dedupedPaths[i];
      const outName = outPath.slice(outPath.lastIndexOf("/") + 1);
      if (f.loadError) {
        return { srcPath: f.path, outPath, outName, ok: false, json: "", error: f.loadError };
      }
      try {
        const r = convertXml(f.text, opts);
        r.unmapped.forEach((n) => unmapped.add(n));
        return { srcPath: f.path, outPath, outName, ok: true, json: r.json, error: "" };
      } catch (e) {
        return { srcPath: f.path, outPath, outName, ok: false, json: "", error: e.message || String(e) };
      }
    });
    return { results, unmapped: Array.from(unmapped) };
  };

  /* ============================================================
     工具注册
     ============================================================ */

  // 供 Node 差分测试与调试使用（纯函数无 DOM 依赖的部分）
  NS.xml2json = {
    removeBracketContent,
    safeRelPath,
    shouldSkipRelPath,
    isXmlFileName,
    mapXmlToJsonPath,
    dedupeRelPaths,
    parseRulesText,
    buildNameMap,
    convertXmlTree,
    parseXmlToTree,
    convertXml,
    decodeXmlBuffer,
    crc32,
    readZipEntries,
    writeZip
  };

  NS.Tools.xml2json = function () {
    // 模块级缓存挂在本次 factory 闭包外，跨页面路由保留已加载文件列表
    const shared = sessionCache;
    let batchResults = [];
    let batchUnmapped = [];
    let zipResults = [];
    let zipUnmapped = [];
    let textUnmapped = [];

    const downloadBlob = (blob, fileName) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    };

    const downloadJson = (text, fileName) => {
      // 与 Java saveJsonToFile 一致：UTF-8 不带 BOM
      downloadBlob(new Blob([text], { type: "application/json;charset=utf-8" }), fileName);
    };

    const renderUnmappedHtml = (unmapped) => {
      if (!unmapped.length) return "";
      const shown = unmapped.slice(0, 30);
      const chips = shown.map((n) => '<span class="tag">' + escapeHtml(n) + "</span>").join(" ");
      const more = unmapped.length > shown.length ? ' <span style="color:var(--text-muted); font-size:12px;">…等 ' + unmapped.length + " 个</span>" : "";
      return '<div style="margin-top:12px;">' +
        '<div style="font-size:12px; color:var(--text-secondary); margin-bottom:8px;">' +
        "以下 " + unmapped.length + " 个中文名称未在规则中找到英文映射，已保留原名：" +
        '<button class="btn btn-sm" style="margin-left:8px;" data-act="copy-unmapped">复制名称</button>' +
        "</div>" +
        '<div style="display:flex; flex-wrap:wrap; gap:6px;">' + chips + "</div>" + more +
        "</div>";
    };

    const renderBatchListHtml = (results) => {
      if (!results.length) {
        return '<div style="padding:24px; text-align:center; color:var(--text-muted); font-size:12.5px;">尚未加载 XML 文件，可点击上方按钮或拖入文件 / 文件夹</div>';
      }
      return results.map((r, i) => {
        const tag = r.ok ? '<span class="tag success">成功</span>' : '<span class="tag danger">失败</span>';
        const defaultOut = r.srcPath.toLowerCase().replace(/\.xml$/, ".json");
        const pathText = r.outPath.toLowerCase() === defaultOut || !r.ok
          ? escapeHtml(r.srcPath)
          : escapeHtml(r.srcPath) + ' <span style="color:var(--text-muted);">→</span> ' + escapeHtml(r.outPath);
        const right = r.ok
          ? '<button class="btn btn-sm" data-dl-kind="batch" data-idx="' + i + '">下载 .json</button>'
          : '<span style="color:var(--danger); font-size:12px; word-break:break-all;">' + escapeHtml(r.error) + "</span>";
        return '<div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px 12px; padding:9px 12px; border-bottom:1px solid var(--border);">' +
          tag +
          '<span class="mono" style="flex:1; min-width:160px; font-size:12px; word-break:break-all; color:var(--text);" title="' + escapeHtml(r.srcPath) + '">' + pathText + "</span>" +
          right +
          "</div>";
      }).join("");
    };

    return {
      view: () => `
        <div class="tool-header">
          <h1 class="tool-title">XML 转 JSON</h1>
          <p class="tool-desc">XML 转 JSON，支持中文节点/属性名映射、OBJECT/ARRAY 规则、批量文件/文件夹与 ZIP 压缩包转换。全部在本地浏览器完成，不向外发送任何数据。</p>
        </div>

        <div class="panel">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px 20px;">
            <div class="jseg" role="group" aria-label="输入模式">
              <button type="button" data-mode="text" class="active" aria-pressed="true">文本 / 单文件</button>
              <button type="button" data-mode="batch" aria-pressed="false">批量 / 文件夹</button>
              <button type="button" data-mode="zip" aria-pressed="false">ZIP 压缩包</button>
            </div>
            <input type="hidden" id="x2jMode" value="text" />
            <div style="display:flex; flex-wrap:wrap; gap:12px 18px;">
              <label class="switch"><input type="checkbox" id="x2jTranslate" /><span class="switch-track"></span><span class="switch-label">中文名映射为英文</span></label>
              <label class="switch"><input type="checkbox" id="x2jUseRules" /><span class="switch-track"></span><span class="switch-label">启用 OBJECT/ARRAY 规则</span></label>
              <label class="switch"><input type="checkbox" id="x2jWrapRoot" checked /><span class="switch-track"></span><span class="switch-label">保留根节点外层</span></label>
              <label class="switch"><input type="checkbox" id="x2jPretty" checked /><span class="switch-track"></span><span class="switch-label">格式化输出</span></label>
              <label class="switch"><input type="checkbox" id="x2jRemoveBrackets" /><span class="switch-track"></span><span class="switch-label">文件名去括号</span></label>
            </div>
          </div>
        </div>

        <div class="panel">
          <div class="panel-title" style="margin-bottom:0;">
            <span>规则与中英映射配置</span>
            <span class="tag" id="x2jRulesTag" style="text-transform:none;">0 条规则</span>
            <span style="flex:1;"></span>
            <button type="button" class="btn btn-sm" data-act="toggle-rules" id="x2jRulesToggle" aria-expanded="true" aria-controls="x2jRulesBody">收起</button>
          </div>
          <input type="hidden" id="x2jRulesOpen" value="1" />
          <div id="x2jRulesBody" style="margin-top:14px;">
            <div class="btn-row" style="margin-top:0; margin-bottom:10px;">
              <button type="button" class="btn btn-sm" data-act="import-rules">导入规则 JSON</button>
              <button type="button" class="btn btn-sm" data-act="export-rules">导出规则 JSON</button>
              <button type="button" class="btn btn-sm" data-act="sample-rules">载入示例规则</button>
              <button type="button" class="btn btn-sm" data-act="clear-rules">清空规则</button>
              <input type="file" id="x2jRulesFile" accept=".json,application/json" style="display:none;" />
            </div>
            <textarea class="textarea mono" id="x2jRules" style="min-height:140px;" spellcheck="false" placeholder='[{"chineseName":"物类型","englishName":"obj_type","conversionType":"ARRAY"}]'></textarea>
            <div style="font-size:12px; color:var(--text-secondary); margin-top:6px; line-height:1.6;">
              可直接导入 XML_Tools 的 <code>xml_config.json</code> 或项目的 <code>template_transfer_config.json</code>（也兼容 <code>{rules:[...]}</code> 和 <code>{"中文":"english"}</code> 格式）。规则只保存在本机浏览器 localStorage，不上传、不随网站分发。
            </div>
          </div>
        </div>

        <div class="panel" data-panel="text">
          <div class="x2j-text-grid">
            <div style="display:flex; flex-direction:column; min-width:0;">
              <div class="panel-title">XML 输入</div>
              <div class="btn-row panel-toolbar">
                <button type="button" class="btn btn-primary" data-act="convert-text">转换为 JSON</button>
                <button type="button" class="btn" data-act="pick-single">选择 .xml 文件</button>
                <button type="button" class="btn" data-act="load-sample">加载示例</button>
                <button type="button" class="btn" data-act="clear-text">清空</button>
                <input type="file" id="x2jSingleFile" accept=".xml,text/xml,application/xml" style="display:none;" />
              </div>
              <textarea class="textarea mono" id="x2jTextIn" style="min-height:300px; flex:1;" spellcheck="false" placeholder="粘贴 XML，或拖入 .xml 文件…">${escapeHtml(DEFAULT_XML)}</textarea>
              <div id="x2jTextStatus" style="margin-top:8px; font-size:12px; color:var(--text-secondary); line-height:1.5;">支持 UTF-8 / GBK(GB2312) / GB18030 / UTF-16 编码的本地文件</div>
            </div>
            <div style="display:flex; flex-direction:column; min-width:0;">
              <div class="panel-title">JSON 结果</div>
              <div class="btn-row panel-toolbar">
                <button type="button" class="btn" data-act="copy" data-copy-target="x2jTextOut">复制 JSON</button>
                <button type="button" class="btn" data-act="download-text">下载 .json</button>
              </div>
              <textarea class="textarea mono" id="x2jTextOut" style="min-height:300px; flex:1;" readonly spellcheck="false" placeholder="转换结果…"></textarea>
            </div>
          </div>
          <div id="x2jTextUnmapped"></div>
        </div>

        <div class="panel" data-panel="batch" style="display:none;">
          <div class="panel-title">批量文件 / 文件夹</div>
          <div class="x2j-drop" id="x2jBatchDrop" role="button" tabindex="0" aria-label="选择或拖入 XML 文件或文件夹">
            <div style="font-weight:600; color:var(--text); margin-bottom:6px;">拖入 XML 文件或整个文件夹，或点击选择</div>
            <div style="font-size:12px; color:var(--text-secondary); margin-bottom:12px;">保留相对目录结构；自动跳过隐藏目录与 target / node_modules / build 等目录；同名相对路径会更新覆盖</div>
            <div class="btn-row" style="justify-content:center; margin-top:0;">
              <button type="button" class="btn" data-act="pick-batch-files">选择 XML 文件</button>
              <button type="button" class="btn" data-act="pick-batch-dir">选择文件夹</button>
            </div>
          </div>
          <input type="file" id="x2jBatchFileInput" multiple accept=".xml,text/xml,application/xml" style="display:none;" />
          <input type="file" id="x2jBatchDirInput" webkitdirectory multiple style="display:none;" />

          <div class="btn-row" style="align-items:center;">
            <button type="button" class="btn btn-primary" data-act="download-batch-zip">打包下载 ZIP</button>
            <button type="button" class="btn" data-act="rerun-batch">重新转换</button>
            <button type="button" class="btn" data-act="clear-batch">清空列表</button>
            <span id="x2jBatchStats" style="display:inline-flex; flex-wrap:wrap; gap:6px; margin-left:auto;"></span>
          </div>

          <div id="x2jBatchList" style="margin-top:12px; border:1px solid var(--border); border-radius:var(--radius); max-height:360px; overflow:auto;"></div>
          <div id="x2jBatchUnmapped"></div>
        </div>

        <div class="panel" data-panel="zip" style="display:none;">
          <div class="panel-title">ZIP 压缩包</div>
          <div class="x2j-drop" id="x2jZipDrop" role="button" tabindex="0" aria-label="选择或拖入 ZIP 压缩包">
            <div style="font-weight:600; color:var(--text); margin-bottom:6px;">拖入 .zip 文件，或点击选择</div>
            <div style="font-size:12px; color:var(--text-secondary); margin-bottom:12px;">本地解压并转换包内所有 .xml，保持目录结构输出到新的 .zip（非 .xml 文件不写入结果，与 XML_Tools 一致）</div>
            <div class="btn-row" style="justify-content:center; margin-top:0;">
              <button type="button" class="btn" data-act="pick-zip">选择 .zip 文件</button>
            </div>
          </div>
          <input type="file" id="x2jZipFileInput" accept=".zip,application/zip,application/x-zip-compressed" style="display:none;" />

          <div id="x2jZipInfo" style="margin-top:10px; font-size:12px; color:var(--text-secondary);"></div>
          <div class="btn-row" style="align-items:center;">
            <button type="button" class="btn btn-primary" data-act="download-zip-result">下载转换后的 ZIP</button>
            <button type="button" class="btn" data-act="rerun-zip">重新转换</button>
            <button type="button" class="btn" data-act="clear-zip">清空</button>
            <span id="x2jZipStats" style="display:inline-flex; flex-wrap:wrap; gap:6px; margin-left:auto;"></span>
          </div>

          <div id="x2jZipList" style="margin-top:12px; border:1px solid var(--border); border-radius:var(--radius); max-height:360px; overflow:auto;"></div>
          <div id="x2jZipUnmapped"></div>
        </div>
      `,

      bind(root) {
        const $ = (sel) => root.querySelector(sel);
        const $mode = $("#x2jMode");
        const $rulesOpen = $("#x2jRulesOpen");
        const $rules = $("#x2jRules");
        const $rulesTag = $("#x2jRulesTag");
        const $textIn = $("#x2jTextIn");
        const $textOut = $("#x2jTextOut");
        const $textStatus = $("#x2jTextStatus");
        const $textUnmapped = $("#x2jTextUnmapped");
        const $batchList = $("#x2jBatchList");
        const $batchStats = $("#x2jBatchStats");
        const $batchUnmapped = $("#x2jBatchUnmapped");
        const $zipList = $("#x2jZipList");
        const $zipStats = $("#x2jZipStats");
        const $zipInfo = $("#x2jZipInfo");
        const $zipUnmapped = $("#x2jZipUnmapped");

        /* ---------- 规则配置：localStorage 持久化 + input 同步 ---------- */
        const getSavedRulesText = () => {
          try {
            const saved = localStorage.getItem(RULES_STORAGE_KEY);
            if (saved !== null) return saved;
          } catch (e) { /* 隐私模式不可用时仅用内存 */ }
          return "[]";
        };

        const persistRules = (text) => {
          try { localStorage.setItem(RULES_STORAGE_KEY, text); } catch (e) { /* 配额超限忽略 */ }
        };

        const refreshRulesState = (persist) => {
          try {
            const parsed = parseRulesText($rules.value);
            $rulesTag.textContent = parsed.rules.length + " 条规则" + (parsed.defaultType !== "AUTO" ? " · 默认 " + parsed.defaultType : "");
            $rulesTag.className = "tag success";
            if (persist) persistRules($rules.value);
            return true;
          } catch (e) {
            $rulesTag.textContent = e.message;
            $rulesTag.className = "tag danger";
            return false;
          }
        };

        $rules.value = getSavedRulesText();
        refreshRulesState(false);

        /* ---------- 渲染函数 ---------- */
        const setStatus = (el, msg, kind) => {
          el.textContent = msg;
          el.style.color = kind === "error" ? "var(--danger)" : kind === "ok" ? "var(--success)" : "var(--text-muted)";
        };

        const runTextConvert = (notify) => {
          try {
            const opts = getConvertOptions(root);
            const r = convertXml($textIn.value, opts);
            $textOut.value = r.json;
            textUnmapped = r.unmapped;
            $textUnmapped.innerHTML = renderUnmappedHtml(textUnmapped);
            const keysNote = opts.wrapRoot ? "含根节点外层" : "不含根节点外层";
            setStatus($textStatus, "✓ 转换成功（" + keysNote + (opts.translate ? "，中文映射开" : "") + "）· 支持 UTF-8 / GBK / UTF-16 文件", "ok");
            if (notify) toast("已转换");
          } catch (e) {
            setStatus($textStatus, "✗ " + e.message, "error");
            if (notify) toast("转换失败：" + e.message);
          }
        };

        const runBatchConvert = () => {
          let opts;
          try {
            opts = getConvertOptions(root);
          } catch (e) {
            $batchStats.innerHTML = '<span class="tag danger">规则配置有误</span>';
            return false;
          }
          const out = convertFileList(shared.batchFiles, opts);
          batchResults = out.results;
          batchUnmapped = out.unmapped;
          renderBatchSummary(shared.batchSkipped);
          return true;
        };

        const renderBatchSummary = (skipped) => {
          const okCount = batchResults.filter((r) => r.ok).length;
          const failCount = batchResults.length - okCount;
          $batchStats.innerHTML =
            '<span class="tag">共 ' + batchResults.length + ' 个 XML</span>' +
            '<span class="tag success">成功 ' + okCount + '</span>' +
            (failCount ? '<span class="tag danger">失败 ' + failCount + '</span>' : '') +
            (skipped ? '<span class="tag">跳过 ' + skipped + ' 项</span>' : '');
          $batchList.innerHTML = renderBatchListHtml(batchResults);
          $batchUnmapped.innerHTML = renderUnmappedHtml(batchUnmapped);
        };

        const runZipConvert = () => {
          // ZIP 的 text 解码与提取在 loadZipFile 时完成；这里做 JSON 转换（loadError 记录解压阶段失败）
          let opts;
          try {
            opts = getConvertOptions(root);
          } catch (e) {
            $zipStats.innerHTML = '<span class="tag danger">规则配置有误</span>';
            return false;
          }
          const targets = shared.zipFiles.map((f) => mapXmlToJsonPath(f.path, opts.removeBrackets));
          const deduped = dedupeRelPaths(targets.map((t) => t.relPath));
          const unmapped = new Set();

          zipResults = shared.zipFiles.map((f, i) => {
            const outPath = deduped[i];
            const outName = outPath.slice(outPath.lastIndexOf("/") + 1);
            if (f.loadError) {
              return { srcPath: f.path, outPath, outName, ok: false, json: "", error: f.loadError };
            }
            try {
              const r = convertXml(f.text, opts);
              r.unmapped.forEach((n) => unmapped.add(n));
              return { srcPath: f.path, outPath, outName, ok: true, json: r.json, error: "" };
            } catch (e) {
              return { srcPath: f.path, outPath, outName, ok: false, json: "", error: e.message || String(e) };
            }
          });
          zipUnmapped = Array.from(unmapped);

          const okCount = zipResults.filter((r) => r.ok).length;
          const failCount = zipResults.length - okCount;
          $zipStats.innerHTML =
            '<span class="tag">共 ' + zipResults.length + ' 个 XML</span>' +
            '<span class="tag success">成功 ' + okCount + '</span>' +
            (failCount ? '<span class="tag danger">失败 ' + failCount + '</span>' : '');
          $zipInfo.textContent = shared.zipName
            ? "当前压缩包：" + shared.zipName + (shared.zipSkipped ? "（跳过 " + shared.zipSkipped + " 个非 XML 或忽略目录条目）" : "")
            : "";
          $zipList.innerHTML = zipResults.length
            ? renderBatchListHtml(zipResults).replace(/data-dl-kind="batch"/g, "data-dl-kind=\"zip\"")
            : '<div style="padding:24px; text-align:center; color:var(--text-muted); font-size:12.5px;">尚未加载 ZIP 压缩包</div>';
          $zipUnmapped.innerHTML = renderUnmappedHtml(zipUnmapped);
          return true;
        };

        const rerunAll = () => {
          runTextConvert(false);
          runBatchConvert();
          runZipConvert();
        };

        let textTimer = null;
        let rulesTimer = null;
        const scheduleTextConvert = () => {
          clearTimeout(textTimer);
          textTimer = setTimeout(() => runTextConvert(false), 250);
        };

        /* ---------- 模式与规则折叠 ---------- */
        const applyMode = (mode) => {
          const m = mode === "batch" || mode === "zip" ? mode : "text";
          if ($mode.value !== m) $mode.value = m;
          root.querySelectorAll(".jseg button[data-mode]").forEach((b) => {
            const on = b.getAttribute("data-mode") === m;
            b.classList.toggle("active", on);
            b.setAttribute("aria-pressed", on ? "true" : "false");
          });
          root.querySelectorAll("[data-panel]").forEach((p) => {
            p.style.display = p.getAttribute("data-panel") === m ? "" : "none";
          });
          if (m === "batch") runBatchConvert();
          if (m === "zip") runZipConvert();
        };

        const applyRulesOpen = (openVal) => {
          const open = openVal !== "0";
          $("#x2jRulesBody").style.display = open ? "" : "none";
          $("#x2jRulesToggle").setAttribute("aria-expanded", open ? "true" : "false");
          $("#x2jRulesToggle").textContent = open ? "收起" : "展开";
        };

        applyMode($mode.value);
        applyRulesOpen($rulesOpen.value);

        $mode.addEventListener("input", () => applyMode($mode.value));
        $rulesOpen.addEventListener("input", () => applyRulesOpen($rulesOpen.value));

        /* ---------- 文件读取与加载 ---------- */
        // 读完立即清空 input.value，避免 app.js sessionStorage 快照保存 fakepath 后恢复时抛 DOMException
        const resetFileInput = (el) => { el.value = ""; };

        // 从 input.files 提取相对路径：目录选择的 webkitRelativePath 去掉最外层所选文件夹名（对齐 Java 目录根）
        const relPathFromFile = (f) => {
          if (f.webkitRelativePath) {
            const p = normalizeSlashes(f.webkitRelativePath);
            const idx = p.indexOf("/");
            return idx >= 0 ? p.slice(idx + 1) : p;
          }
          return normalizeSlashes(f.name);
        };

        const loadBatchFromFiles = async (fileEntries) => {
          const fresh = [];
          let skipped = 0;
          for (const item of fileEntries) {
            const f = item.file;
            const rawPath = item.rawPath || relPathFromFile(f);
            const safe = safeRelPath(rawPath);
            if (!isXmlFileName(f.name) || !safe || shouldSkipRelPath(safe)) {
              skipped++;
              continue;
            }
            try {
              const text = decodeXmlBuffer(await f.arrayBuffer());
              fresh.push({ path: safe, text });
            } catch (e) {
              fresh.push({ path: safe, text: "", loadError: "文件读取失败：" + (e.message || e) });
            }
          }
          // 合并到现有批次：相同相对路径替换，新路径追加
          const byPath = new Map(shared.batchFiles.map((x) => [x.path.toLowerCase(), x]));
          fresh.forEach((x) => byPath.set(x.path.toLowerCase(), x));
          shared.batchFiles = Array.from(byPath.values());
          shared.batchSkipped += skipped;
          runBatchConvert();
          toast("已加载 " + fresh.length + " 个 XML 文件" + (skipped ? "，跳过 " + skipped + " 个非 XML/忽略项" : ""));
        };

        // 支持拖入文件夹（webkitGetAsEntry 递归；readEntries 必须循环读空为止，否则 Chrome 单次最多返回 100 条）
        const readEntryFile = (entry) => new Promise((resolve, reject) => entry.file(resolve, reject));
        const readDirBatch = (reader) => new Promise((resolve, reject) => reader.readEntries(resolve, reject));
        const readAllDirEntries = async (reader) => {
          const all = [];
          while (true) {
            const batch = await readDirBatch(reader);
            if (!batch.length) break;
            all.push(...batch);
          }
          return all;
        };

        const collectEntryFiles = async (entry, stripTopDir, out) => {
          if (entry.isFile) {
            const f = await readEntryFile(entry);
            let full = normalizeSlashes(entry.fullPath || entry.name).replace(/^\/+/, "");
            if (stripTopDir) {
              const idx = full.indexOf("/");
              if (idx >= 0) full = full.slice(idx + 1);
            }
            out.push({ file: f, rawPath: full || f.name });
          } else if (entry.isDirectory) {
            const children = await readAllDirEntries(entry.createReader());
            for (const c of children) await collectEntryFiles(c, stripTopDir, out);
          }
        };

        const filesFromDropEvent = async (dt) => {
          const out = [];
          const items = dt.items ? Array.from(dt.items) : [];
          const entries = items
            .filter((it) => !it.kind || it.kind === "file")
            .map((it) => (it.webkitGetAsEntry ? it.webkitGetAsEntry() : null))
            .filter(Boolean);

          if (entries.length) {
            for (const entry of entries) {
              await collectEntryFiles(entry, entry.isDirectory, out);
            }
            return out;
          }
          return Array.from(dt.files || []).map((f) => ({ file: f, rawPath: relPathFromFile(f) }));
        };

        let zipLoadSeq = 0;
        const loadZipFile = async (file) => {
          const seq = ++zipLoadSeq;
          $zipInfo.textContent = "正在读取 " + file.name + " …";
          try {
            const buf = await file.arrayBuffer();
            const entries = readZipEntries(buf);
            const targets = entries.filter((e) => !e.isDir && isXmlFileName(e.name));
            const kept = [];
            let skipped = 0;
            for (const e of entries) {
              if (e.isDir) continue;
              const safe = safeRelPath(e.name);
              if (!isXmlFileName(e.name) || !safe || shouldSkipRelPath(safe)) skipped++;
            }
            for (const e of targets) {
              const safe = safeRelPath(e.name);
              if (!safe || shouldSkipRelPath(safe)) continue;
              try {
                const bytes = await e.extract();
                kept.push({ path: safe, text: decodeXmlBuffer(bytes), loadError: "" });
              } catch (err) {
                kept.push({ path: safe, text: "", loadError: err.message || String(err) });
              }
            }
            if (seq !== zipLoadSeq) return; // 已被更新的选择取代
            shared.zipName = file.name;
            shared.zipFiles = kept;
            shared.zipSkipped = skipped;
            runZipConvert();
            if (!kept.length) toast("压缩包内未找到 .xml 文件");
            else toast("已读取 " + kept.length + " 个 XML");
          } catch (e) {
            if (seq !== zipLoadSeq) return;
            shared.zipName = "";
            shared.zipFiles = [];
            shared.zipSkipped = 0;
            zipResults = [];
            zipUnmapped = [];
            $zipUnmapped.innerHTML = "";
            $zipStats.innerHTML = '<span class="tag danger">读取失败</span>';
            $zipList.innerHTML = '<div style="padding:24px; text-align:center; color:var(--danger); font-size:12.5px;">' + escapeHtml(e.message || String(e)) + '</div>';
            toast("ZIP 读取失败：" + (e.message || e));
          }
        };

        const attachDropZone = (zone, onDropFiles) => {
          zone.addEventListener("dragover", (e) => {
            e.preventDefault();
            if (e.dataTransfer) e.dataTransfer.dropEffect = "copy";
            zone.classList.add("dragover");
          });
          zone.addEventListener("dragleave", (e) => {
            if (!e.relatedTarget || !zone.contains(e.relatedTarget)) zone.classList.remove("dragover");
          });
          zone.addEventListener("drop", async (e) => {
            e.preventDefault();
            e.stopPropagation();
            zone.classList.remove("dragover");
            if (!e.dataTransfer) return;
            const list = await filesFromDropEvent(e.dataTransfer);
            onDropFiles(list);
          });
        };

        // 点击拖放区空白处触发主选择按钮；点到内部按钮时让按钮自己处理
        const makeDropZoneClickable = (zone, primaryBtnSelector) => {
          zone.addEventListener("click", (e) => {
            if (e.target.closest("button")) return;
            const btn = root.querySelector(primaryBtnSelector);
            if (btn) btn.click();
          });
          zone.addEventListener("keydown", (e) => {
            if (e.target !== zone) return;
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              const btn = root.querySelector(primaryBtnSelector);
              if (btn) btn.click();
            }
          });
        };

        /* ---------- 事件绑定 ---------- */
        $textIn.addEventListener("input", () => {
          scheduleTextConvert();
        });
        $textIn.addEventListener("dragover", (e) => {
          e.preventDefault();
          $textIn.classList.add("dragover");
        });
        $textIn.addEventListener("dragleave", (e) => {
          if (!e.relatedTarget || e.relatedTarget !== $textIn) $textIn.classList.remove("dragover");
        });
        $textIn.addEventListener("drop", async (e) => {
          e.preventDefault();
          $textIn.classList.remove("dragover");
          const files = e.dataTransfer ? Array.from(e.dataTransfer.files || []) : [];
          if (!files.length) return;
          try {
            const text = decodeXmlBuffer(await files[0].arrayBuffer());
            $textIn.value = text;
            runTextConvert(false);
            toast("已载入 " + files[0].name);
          } catch (err) {
            toast("文件读取失败");
          }
        });

        $("#x2jSingleFile").addEventListener("change", async (e) => {
          const input = e.target;
          const f = input.files && input.files[0];
          resetFileInput(input);
          if (!f) return;
          try {
            $textIn.value = decodeXmlBuffer(await f.arrayBuffer());
            runTextConvert(false);
            toast("已载入 " + f.name);
          } catch (err) {
            toast("文件读取失败");
          }
        });

        $("#x2jRulesFile").addEventListener("change", async (e) => {
          const input = e.target;
          const f = input.files && input.files[0];
          resetFileInput(input);
          if (!f) return;
          try {
            const text = decodeXmlBuffer(await f.arrayBuffer());
            const normalized = normalizeRulesObject(JSON.parse(text));
            // 统一回写为标准数组格式（与 xml_config.json 一致），保留额外字段
            $rules.value = JSON.stringify(normalized.rules, null, 2);
            refreshRulesState(true);
            rerunAll();
            toast("已导入 " + normalized.rules.length + " 条规则");
          } catch (err) {
            toast("规则文件导入失败：" + (err.message || err));
          }
        });

        $rules.addEventListener("input", () => {
          clearTimeout(rulesTimer); // 先清掉待执行定时器，避免改为非法 JSON 后仍延迟触发重算
          const ok = refreshRulesState(true);
          if (!ok) return;
          rulesTimer = setTimeout(rerunAll, 300);
        });

        // 开关变化：文本实时重算，批量/ZIP 若已有数据也同步重算
        root.querySelectorAll(".switch input[type=checkbox]").forEach((cb) => {
          cb.addEventListener("change", rerunAll); // restoreToolState 对 checkbox 补发的也是 change
        });

        $("#x2jBatchFileInput").addEventListener("change", (e) => {
          const input = e.target;
          const files = Array.from(input.files || []).map((f) => ({ file: f, rawPath: relPathFromFile(f) }));
          resetFileInput(input);
          if (files.length) loadBatchFromFiles(files);
        });
        $("#x2jBatchDirInput").addEventListener("change", (e) => {
          const input = e.target;
          const files = Array.from(input.files || []).map((f) => ({ file: f, rawPath: relPathFromFile(f) }));
          resetFileInput(input);
          if (files.length) loadBatchFromFiles(files);
        });
        $("#x2jZipFileInput").addEventListener("change", (e) => {
          const input = e.target;
          const f = input.files && input.files[0];
          resetFileInput(input);
          if (f) loadZipFile(f);
        });

        attachDropZone($("#x2jBatchDrop"), (list) => { if (list.length) loadBatchFromFiles(list); else toast("未检测到文件"); });
        attachDropZone($("#x2jZipDrop"), (list) => {
          const zipItem = list.find((x) => /\.zip$/i.test(x.file.name)) || list[0];
          if (zipItem) loadZipFile(zipItem.file);
          else toast("请拖入 .zip 压缩包");
        });
        makeDropZoneClickable($("#x2jBatchDrop"), '[data-act="pick-batch-files"]');
        makeDropZoneClickable($("#x2jZipDrop"), '[data-act="pick-zip"]');

        root.addEventListener("click", (e) => {
          const modeBtn = e.target.closest(".jseg button[data-mode]");
          if (modeBtn) {
            const m = modeBtn.getAttribute("data-mode");
            $mode.value = m;
            applyMode(m);
            return;
          }

          const dlBtn = e.target.closest("[data-dl-kind]");
          if (dlBtn) {
            const kind = dlBtn.getAttribute("data-dl-kind");
            const idx = Number(dlBtn.getAttribute("data-idx"));
            const list = kind === "zip" ? zipResults : batchResults;
            const item = list[idx];
            if (item && item.ok) downloadJson(item.json, item.outName.split("/").pop());
            return;
          }

          const btn = e.target.closest("button[data-act]");
          if (!btn) return;
          const a = btn.getAttribute("data-act");

          if (a === "toggle-rules") {
            const next = $("#x2jRulesBody").style.display === "none" ? "1" : "0";
            $rulesOpen.value = next;
            applyRulesOpen(next);
          } else if (a === "import-rules") {
            $("#x2jRulesFile").click();
          } else if (a === "export-rules") {
            try {
              const parsed = parseRulesText($rules.value);
              downloadJson(JSON.stringify(parsed.rules, null, 2), "xml2json-rules.json");
              toast("已导出 " + parsed.rules.length + " 条规则");
            } catch (err) {
              toast(err.message);
            }
          } else if (a === "sample-rules") {
            $rules.value = JSON.stringify(SAMPLE_RULES, null, 2);
            refreshRulesState(true);
            rerunAll();
            toast("已载入示例规则");
          } else if (a === "clear-rules") {
            $rules.value = "[]";
            refreshRulesState(true);
            rerunAll();
          } else if (a === "convert-text") {
            runTextConvert(true);
          } else if (a === "pick-single") {
            $("#x2jSingleFile").click();
          } else if (a === "load-sample") {
            $textIn.value = DEFAULT_XML;
            runTextConvert(false);
          } else if (a === "clear-text") {
            $textIn.value = "";
            $textOut.value = "";
            $textUnmapped.innerHTML = "";
            textUnmapped = [];
            setStatus($textStatus, "已清空", "muted");
          } else if (a === "copy") {
            const targetId = btn.getAttribute("data-copy-target");
            const target = targetId ? $("#" + targetId) : $textOut;
            copyTextWithBtn(target ? target.value : "", btn);
          } else if (a === "download-text") {
            if (!$textOut.value) { toast("没有可下载的内容"); return; }
            downloadJson($textOut.value, "converted.json");
          } else if (a === "copy-unmapped") {
            const mode = $mode.value;
            const list = mode === "batch" ? batchUnmapped : mode === "zip" ? zipUnmapped : textUnmapped;
            copyText(list.join("\n"));
          } else if (a === "pick-batch-files") {
            $("#x2jBatchFileInput").click();
          } else if (a === "pick-batch-dir") {
            $("#x2jBatchDirInput").click();
          } else if (a === "rerun-batch") {
            if (runBatchConvert()) toast("已重新转换");
          } else if (a === "clear-batch") {
            shared.batchFiles = [];
            shared.batchSkipped = 0;
            batchResults = [];
            batchUnmapped = [];
            renderBatchSummary(0);
          } else if (a === "download-batch-zip") {
            const okItems = batchResults.filter((r) => r.ok);
            if (!okItems.length) { toast("没有可打包的成功结果"); return; }
            writeZip(okItems.map((r) => ({ name: r.outPath, data: new TextEncoder().encode(r.json) })))
              .then((bytes) => {
                downloadBlob(new Blob([bytes], { type: "application/zip" }), "xml2json-batch.zip");
                toast("已打包 " + okItems.length + " 个 JSON");
              })
              .catch((err) => toast("打包失败：" + (err.message || err)));
          } else if (a === "pick-zip") {
            $("#x2jZipFileInput").click();
          } else if (a === "rerun-zip") {
            if (runZipConvert()) toast("已重新转换");
          } else if (a === "clear-zip") {
            zipLoadSeq++;
            shared.zipName = "";
            shared.zipFiles = [];
            shared.zipSkipped = 0;
            zipResults = [];
            zipUnmapped = [];
            runZipConvert();
          } else if (a === "download-zip-result") {
            const okItems = zipResults.filter((r) => r.ok);
            if (!okItems.length) { toast("没有可打包的成功结果"); return; }
            const baseName = shared.zipName ? shared.zipName.replace(/\.zip$/i, "") : "output";
            writeZip(okItems.map((r) => ({ name: r.outPath, data: new TextEncoder().encode(r.json) })))
              .then((bytes) => {
                downloadBlob(new Blob([bytes], { type: "application/zip" }), baseName + "-json.zip");
                toast("已打包 " + okItems.length + " 个 JSON");
              })
              .catch((err) => toast("打包失败：" + (err.message || err)));
          }
        });

        // 初始化渲染（延到下一轮，等 app.js 的 restoreToolState 恢复字段后再算）
        setTimeout(() => {
          refreshRulesState(false);
          applyMode($mode.value);
          applyRulesOpen($rulesOpen.value);
          rerunAll();
        }, 0);
      }
    };
  };
})();
