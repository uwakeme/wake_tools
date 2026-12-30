/* Wake Tools · tool registry
 * WT.TOOLS  — list of tool metadata (id, name, group, icon, desc) shown in nav + home
 * WT.Tools  — factories: each id maps to () => ({ view: () => html, bind: (root) => ... })
 *
 * Tools use window.WT.utils for formatDate/copyText/toast/escapeHtml, and
 * window.WT.ICONS for inline icons via the IC factory.
 */
(function () {
  const NS = (window.WT = window.WT || {});

  // utils.js 是 IIFE,函数都挂在 NS.utils 上;下面 factory 里的 click handler
  // 直接调 bare 名(copyText/toast/...),不在 IIFE 顶部解构就会 ReferenceError。
  const { copyText, copyTextWithBtn, toast, escapeHtml, escapeAttr, formatDate, pad } = NS.utils;

  NS.TOOLS = [
  // 编码转换
  { id: 'base64', group: '编码转换', icon: 'base64', name: 'Base64 编解码',
    desc: '字符串与 Base64 互转，支持 UTF-8 中文。' },
  { id: 'url', group: '编码转换', icon: 'url', name: 'URL 编解码',
    desc: 'URL encode / decode，支持完整与组件两种模式。' },
  { id: 'hex', group: '编码转换', icon: 'hex', name: 'Hex 字符串编解码',
    desc: '文本与十六进制字符串互转。' },
  { id: 'unicode', group: '编码转换', icon: 'unicode', name: 'Unicode 编解码',
    desc: '中文字符与 \\uXXXX 转义互转。' },
  { id: 'html', group: '编码转换', icon: 'html', name: 'HTML 实体编解码',
    desc: 'HTML 实体（&lt; &gt; &amp; 等）转义/反转义。' },

  // 时间日期
  { id: 'timestamp', group: '时间日期', icon: 'timestamp', name: '时间戳转换',
    desc: 'Unix 时间戳与日期时间互转，支持秒/毫秒。' },
  { id: 'duration', group: '时间日期', icon: 'duration', name: '时间单位转换',
    desc: '秒 / 分 / 时 / 天 / 周换算，支持加减运算。' },

  // 格式化
  { id: 'json', group: '格式化', icon: 'json', name: 'JSON 格式化',
    desc: '格式化、压缩、去注释、转义、转GET、生成类型代码、树内编辑删除。' },
  { id: 'sql', group: '格式化', icon: 'sql', name: 'SQL 格式化',
    desc: 'SQL 语句关键字大写、缩进美化。' },
  { id: 'xml', group: '格式化', icon: 'xml', name: 'XML 格式化',
    desc: 'XML 美化、压缩。' },
  { id: 'xml2json', group: '格式化', icon: 'xml2json', name: 'XML 转 JSON',
    desc: 'XML 转 JSON，支持中英映射、OBJECT/ARRAY 规则、批量与 ZIP 转换。' },
  { id: 'markdown', group: '格式化', icon: 'markdown', name: 'Markdown 预览',
    desc: '左侧写 Markdown，右侧实时渲染预览。' },
  { id: 'yaml', group: '格式化', icon: 'yaml', name: 'YAML ↔ JSON',
    desc: 'YAML 与 JSON 互转，支持基础语法。' },
  { id: 'jsoncsv', group: '格式化', icon: 'csv', name: 'JSON ↔ CSV',
    desc: 'JSON 对象数组与 CSV 互转，支持引号转义与类型推断。' },

  // 文本处理
  { id: 'textutil', group: '文本处理', icon: 'textutil', name: '文本去重 / 排序',
    desc: '按行去重、排序，统计行数与字符数。' },
  { id: 'diff', group: '文本处理', icon: 'diff', name: '代码对比',
    desc: 'LCS 逐行比较两段文本。两种视图:并排(IDE 风格,行号+差异指示器)、流式(git 风格 +/-)。' },
  { id: 'regex', group: '文本处理', icon: 'regex', name: '正则测试',
    desc: '实时测试正则表达式，支持捕获组高亮。' },
  { id: 'string', group: '文本处理', icon: 'string', name: '字符串工具',
    desc: '长度统计、反转、重复、填充、替换、大小写等常用字符串操作。' },

  // 生成器
  { id: 'uuid', group: '生成器', icon: 'uuid', name: 'UUID 生成',
    desc: '批量生成 UUID v4。' },
  { id: 'password', group: '生成器', icon: 'password', name: '随机密码',
    desc: '生成高强度随机密码，可选字符集与长度。' },
  { id: 'secret', group: '生成器', icon: 'secret', name: '密钥 / Token 生成',
    desc: '生成 API Key、Secret、随机 Token，支持 Hex / Base64 / 字母数字，并标注熵强度。' },
  { id: 'lorem', group: '生成器', icon: 'lorem', name: 'Lorem Ipsum',
    desc: '生成占位文本。' },
  { id: 'hash', group: '生成器', icon: 'hash', name: 'Hash 生成',
    desc: '计算文本的 MD5 / SHA-1 / SHA-256 / SHA-512 哈希值。' },
  { id: 'fakedata', group: '生成器', icon: 'fakedata', name: '假数据生成',
    desc: '批量生成测试用姓名、邮箱、手机号、身份证、地址。' },

  // 颜色工具
  { id: 'color', group: '颜色工具', icon: 'color', name: '颜色值转换',
    desc: 'HEX / RGB / HSL 互转，附带色板预览。' },

  // 数字工具
  { id: 'radix', group: '数字工具', icon: 'radix', name: '进制转换',
    desc: '2~36 进制互转。' },
  { id: 'bytes', group: '数字工具', icon: 'bytes', name: '字节单位转换',
    desc: 'B / KB / MB / GB / TB，支持二进制（1024）和十进制（1000）。' },

  // 网络调试
  { id: 'jwt', group: '网络调试', icon: 'jwt', name: 'JWT 解码',
    desc: '解析 JWT 的 Header / Payload / Signature（不验签）。' },
  { id: 'urlparse', group: '网络调试', icon: 'urlparse', name: 'URL 解析',
    desc: '拆分 URL 的协议、域名、路径、参数等。' },
  { id: 'header', group: '网络调试', icon: 'header', name: 'HTTP Header 解析',
    desc: '解析 HTTP 头部为可读表格。' },

  // 其它
  { id: 'cron', group: '其它', icon: 'cron', name: 'Cron 表达式',
    desc: '解析 Cron 表达式，展示未来 5 次执行时间。' },
  { id: 'ascii', group: '其它', icon: 'ascii', name: 'ASCII 表',
    desc: '查询 ASCII / Unicode 字符。' },
];

/* ============================================================
   工具实现
   ============================================================ */;

  NS.Tools = {
  /* ---------- Base64 ---------- */
  base64() {
    return {
      view: () => `
        <div class="tool-header">
          <h1 class="tool-title">Base64 编解码</h1>
          <p class="tool-desc">字符串与 Base64 互转，自动处理 UTF-8 中文。</p>
        </div>
        <div class="row">
          <div class="panel">
            <div class="panel-title">原文（UTF-8）</div>
            <div class="btn-row panel-toolbar" style="flex-wrap:wrap; gap:6px;">
              <button class="btn btn-primary" data-act="enc">编码 →</button>
              <button class="btn" data-act="clear">清空</button>
            </div>
            <div class="input-area"><textarea class="textarea mono" id="b64in" placeholder="输入要编码的字符串…">Hello, 世界！</textarea></div>
          </div>
          <div class="panel">
            <div class="panel-title">Base64 结果</div>
            <div class="btn-row panel-toolbar" style="flex-wrap:wrap; gap:6px;">
              <button class="btn btn-primary" data-act="dec">← 解码</button>
              <button class="btn" data-act="copy">复制</button>
            </div>
            <div class="input-area"><textarea class="textarea mono" id="b64out" placeholder="Base64 输出…"></textarea></div>
          </div>
        </div>
      `,
      bind(root) {
        const $i = root.querySelector('#b64in');
        const $o = root.querySelector('#b64out');
        const enc = () => {
          try { $o.value = btoa(unescape(encodeURIComponent($i.value))); toast('已编码'); }
          catch (e) { toast('编码失败：' + e.message); }
        };
        const dec = () => {
          try { $i.value = decodeURIComponent(escape(atob($o.value.trim()))); toast('已解码'); }
          catch (e) { toast('解码失败：不是有效的 Base64'); }
        };
        root.addEventListener('click', e => {
          const a = e.target.dataset.act;
          if (a === 'enc') enc();
          else if (a === 'dec') dec();
          else if (a === 'clear') { $i.value = ''; $o.value = ''; }
          else if (a === 'copy') copyTextWithBtn($o.value, e.target);
        });
      }
    };
  },

  /* ---------- URL ---------- */
  url() {
    return {
      view: () => `
        <div class="tool-header">
          <h1 class="tool-title">URL 编解码</h1>
          <p class="tool-desc">支持 encodeURIComponent（推荐）和 encodeURI（整体 URL）两种模式。</p>
        </div>
        <div class="row">
          <div class="panel">
            <div class="panel-title">原文</div>
            <div class="btn-row panel-toolbar" style="flex-wrap:wrap; gap:6px; align-items:center;">
              <button class="btn btn-primary" data-act="enc">编码 →</button>
              <button class="btn" data-act="clear">清空</button>
              <label class="switch" style="margin-left:8px;">
                <input type="checkbox" id="urlmode" />
                <span class="switch-track"></span>
                <span class="switch-label">encodeURIComponent（更彻底）</span>
              </label>
            </div>
            <div class="input-area"><textarea class="textarea mono" id="urlin" placeholder="输入要编码的字符串…">https://example.com/search?q=你好&lang=中文</textarea></div>
          </div>
          <div class="panel">
            <div class="panel-title">编码后</div>
            <div class="btn-row panel-toolbar" style="flex-wrap:wrap; gap:6px;">
              <button class="btn btn-primary" data-act="dec">← 解码</button>
              <button class="btn" data-act="copy">复制</button>
            </div>
            <div class="input-area"><textarea class="textarea mono" id="urlout" placeholder="结果…"></textarea></div>
          </div>
        </div>
      `,
      bind(root) {
        const $i = root.querySelector('#urlin');
        const $o = root.querySelector('#urlout');
        const $m = root.querySelector('#urlmode');
        const enc = () => {
          $o.value = $m.checked ? encodeURIComponent($i.value) : encodeURI($i.value);
          toast('已编码');
        };
        const dec = () => {
          try { $i.value = $m.checked ? decodeURIComponent($o.value) : decodeURI($o.value); toast('已解码'); }
          catch (e) { toast('解码失败：' + e.message); }
        };
        root.addEventListener('click', e => {
          const a = e.target.dataset.act;
          if (a === 'enc') enc();
          else if (a === 'dec') dec();
          else if (a === 'clear') { $i.value = ''; $o.value = ''; }
          else if (a === 'copy') copyTextWithBtn($o.value, e.target);
        });
      }
    };
  },

  /* ---------- Hex ---------- */
  hex() {
    return {
      view: () => `
        <div class="tool-header">
          <h1 class="tool-title">Hex 字符串编解码</h1>
          <p class="tool-desc">文本与十六进制字符串互转（UTF-8 字节级）。</p>
        </div>
        <div class="row">
          <div class="panel">
            <div class="panel-title">文本</div>
            <div class="btn-row panel-toolbar" style="flex-wrap:wrap; gap:6px;">
              <button class="btn btn-primary" data-act="enc">转 Hex →</button>
              <button class="btn" data-act="clear">清空</button>
            </div>
            <div class="input-area"><textarea class="textarea mono" id="hexin" placeholder="输入文本…">Hi, 早上好</textarea></div>
          </div>
          <div class="panel">
            <div class="panel-title">Hex</div>
            <div class="btn-row panel-toolbar" style="flex-wrap:wrap; gap:6px;">
              <button class="btn btn-primary" data-act="dec">← 解码</button>
              <button class="btn" data-act="copy">复制</button>
            </div>
            <div class="input-area"><textarea class="textarea mono" id="hexout" placeholder="hex 输出…"></textarea></div>
          </div>
        </div>
      `,
      bind(root) {
        const $i = root.querySelector('#hexin');
        const $o = root.querySelector('#hexout');
        const enc = () => {
          const bytes = new TextEncoder().encode($i.value);
          $o.value = Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join(' ');
          toast('已转 Hex');
        };
        const dec = () => {
          try {
            const clean = $o.value.replace(/\s+/g, '');
            if (clean.length % 2) throw new Error('长度必须为偶数');
            if (!/^[0-9a-fA-F]+$/.test(clean)) throw new Error('不是有效的 hex');
            const bytes = new Uint8Array(clean.match(/.{1,2}/g).map(s => parseInt(s, 16)));
            $i.value = new TextDecoder().decode(bytes);
            toast('已解码');
          } catch (e) { toast('解码失败：' + e.message); }
        };
        root.addEventListener('click', e => {
          const a = e.target.dataset.act;
          if (a === 'enc') enc();
          else if (a === 'dec') dec();
          else if (a === 'clear') { $i.value = ''; $o.value = ''; }
          else if (a === 'copy') copyTextWithBtn($o.value, e.target);
        });
      }
    };
  },

  /* ---------- Unicode ---------- */
  unicode() {
    return {
      view: () => `
        <div class="tool-header">
          <h1 class="tool-title">Unicode 编解码</h1>
          <p class="tool-desc">中文与 <code>\\uXXXX</code> 转义互转。</p>
        </div>
        <div class="row">
          <div class="panel">
            <div class="panel-title">原文</div>
            <div class="btn-row panel-toolbar" style="flex-wrap:wrap; gap:6px;">
              <button class="btn btn-primary" data-act="enc">转 \\uXXXX →</button>
              <button class="btn" data-act="clear">清空</button>
            </div>
            <div class="input-area"><textarea class="textarea mono" id="uin" placeholder="输入中文…">你好,世界</textarea></div>
          </div>
          <div class="panel">
            <div class="panel-title">转义</div>
            <div class="btn-row panel-toolbar" style="flex-wrap:wrap; gap:6px;">
              <button class="btn btn-primary" data-act="dec">← 解码</button>
              <button class="btn" data-act="copy">复制</button>
            </div>
            <div class="input-area"><textarea class="textarea mono" id="uout" placeholder="…"></textarea></div>
          </div>
        </div>
      `,
      bind(root) {
        const $i = root.querySelector('#uin');
        const $o = root.querySelector('#uout');
        const enc = () => {
          $o.value = $i.value.split('').map(c => {
            const code = c.charCodeAt(0);
            return code > 127 ? '\\u' + code.toString(16).padStart(4, '0') : c;
          }).join('');
          toast('已转义');
        };
        const dec = () => {
          try {
            $i.value = $o.value.replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
            toast('已解码');
          } catch (e) { toast('解码失败：' + e.message); }
        };
        root.addEventListener('click', e => {
          const a = e.target.dataset.act;
          if (a === 'enc') enc();
          else if (a === 'dec') dec();
          else if (a === 'clear') { $i.value = ''; $o.value = ''; }
          else if (a === 'copy') copyTextWithBtn($o.value, e.target);
        });
      }
    };
  },

  /* ---------- Timestamp ---------- */
  timestamp() {
    const nowSec = () => Math.floor(Date.now() / 1000);
    return {
      view: () => {
        const sec = nowSec();
        const ms = Date.now();
        return `
          <div class="tool-header">
            <h1 class="tool-title">时间戳转换</h1>
            <p class="tool-desc">Unix 时间戳 ↔ 日期时间。支持秒（10 位）和毫秒（13 位）。</p>
          </div>

          <div class="panel">
            <div class="panel-title">当前时间</div>
            <div class="stats">
              <div class="stat">
                <div class="stat-label">秒（10 位）</div>
                <div class="stat-value">${sec}</div>
              </div>
              <div class="stat">
                <div class="stat-label">毫秒（13 位）</div>
                <div class="stat-value">${ms}</div>
              </div>
              <div class="stat">
                <div class="stat-label">本地时间</div>
                <div class="stat-value" style="font-size:13px;">${formatDate(new Date(), 'YYYY-MM-DD HH:mm:ss')}</div>
              </div>
            </div>
            <div class="btn-row">
              <button class="btn" data-act="now-sec">复制秒时间戳</button>
              <button class="btn" data-act="now-ms">复制毫秒时间戳</button>
            </div>
          </div>

          <div class="row">
            <div class="panel">
              <div class="panel-title">时间戳 → 日期</div>
              <div class="field">
                <label class="field-label">输入时间戳</label>
                <input class="input mono" id="tsin" value="${sec}" />
              </div>
              <div class="field">
                <label class="switch">
                  <input type="checkbox" id="tsms" />
                  <span class="switch-track"></span>
                  <span class="switch-label">毫秒</span>
                </label>
              </div>
              <div class="btn-row">
                <button class="btn btn-primary" data-act="ts-conv">转换</button>
                <button class="btn" data-act="ts-fill">填入当前</button>
              </div>
              <div class="field" style="margin-top:12px;">
                <label class="field-label">本地时间</label>
                <div class="output" id="ts-local">—</div>
              </div>
              <div class="field">
                <label class="field-label">UTC 时间</label>
                <div class="output" id="ts-utc">—</div>
              </div>
              <div class="field">
                <label class="field-label">ISO 8601</label>
                <div class="output" id="ts-iso">—</div>
              </div>
            </div>

            <div class="panel">
              <div class="panel-title">日期 → 时间戳</div>
              <div class="field">
                <label class="field-label">日期时间</label>
                <input class="input" id="dtin" value="${formatDate(new Date(), 'YYYY-MM-DDTHH:mm:ss')}" />
              </div>
              <div class="btn-row">
                <button class="btn btn-primary" data-act="dt-conv">转换</button>
                <button class="btn" data-act="dt-now">填入当前</button>
              </div>
              <div class="field" style="margin-top:12px;">
                <label class="field-label">秒时间戳</label>
                <div class="output" id="dt-sec">—</div>
              </div>
              <div class="field">
                <label class="field-label">毫秒时间戳</label>
                <div class="output" id="dt-ms">—</div>
              </div>
            </div>
          </div>
        `;
      },
      bind(root) {
        const ts2date = () => {
          const raw = root.querySelector('#tsin').value.trim();
          if (!raw) return;
          const ms = root.querySelector('#tsms').checked ? +raw : +raw * 1000;
          const d = new Date(ms);
          if (isNaN(d.getTime())) { toast('无效的时间戳'); return; }
          root.querySelector('#ts-local').textContent = formatDate(d, 'YYYY-MM-DD HH:mm:ss (Z dddd)');
          root.querySelector('#ts-utc').textContent = d.toUTCString();
          root.querySelector('#ts-iso').textContent = d.toISOString();
        };
        const date2ts = () => {
          const d = new Date(root.querySelector('#dtin').value);
          if (isNaN(d.getTime())) { toast('无效的日期'); return; }
          const ms = d.getTime();
          root.querySelector('#dt-sec').textContent = Math.floor(ms / 1000);
          root.querySelector('#dt-ms').textContent = ms;
        };
        root.addEventListener('click', e => {
          const a = e.target.dataset.act;
          if (a === 'ts-conv') ts2date();
          else if (a === 'ts-fill') { root.querySelector('#tsin').value = nowSec(); ts2date(); }
          else if (a === 'dt-conv') date2ts();
          else if (a === 'dt-now') { root.querySelector('#dtin').value = formatDate(new Date(), 'YYYY-MM-DDTHH:mm:ss'); date2ts(); }
          else if (a === 'now-sec') { copyText(String(nowSec())); }
          else if (a === 'now-ms') { copyText(String(Date.now())); }
        });
        ts2date(); date2ts();
      }
    };
  },

  /* ---------- JSON ---------- */
  json() {
    // 状态机去注释：识别字符串、// 行注释、/* */ 块注释
    // 字符串内的 // 不当注释；转义符 \\ 后的引号不结束字符串
    const stripComments = (input) => {
      let out = '';
      let i = 0;
      let inString = false;
      let escape = false;
      while (i < input.length) {
        const c = input[i];
        const n = input[i + 1];
        if (inString) {
          out += c;
          if (escape) {
            escape = false;
          } else if (c === '\\') {
            escape = true;
          } else if (c === '"') {
            inString = false;
          }
          i++;
          continue;
        }
        if (c === '"') {
          inString = true;
          out += c;
          i++;
          continue;
        }
        if (c === '/' && n === '/') {
          i += 2;
          while (i < input.length && input[i] !== '\n') i++;
          continue;
        }
        if (c === '/' && n === '*') {
          i += 2;
          while (i < input.length && !(input[i] === '*' && input[i + 1] === '/')) {
            if (input[i] === '\n') out += '\n';
            i++;
          }
          i += 2;
          continue;
        }
        out += c;
        i++;
      }
      return out;
    };
    // 清理去注释后残留的多余空白
    const tidy = (s) => s
      .replace(/[ \t]+\n/g, '\n')
      .replace(/,(\s*\n\s*)+/g, ',\n')
      .replace(/[ \t]{2,}/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .trim();

    // ---- DOM 构造小工具 ----
    const el = (tag, cls, text) => {
      const n = document.createElement(tag);
      if (cls) n.className = cls;
      if (text !== undefined) n.textContent = text;
      return n;
    };
    const fmtVal = (v) => {
      let cls, text;
      if (v === null) { cls = 'jtree-null'; text = 'null'; }
      else if (typeof v === 'string') { cls = 'jtree-string'; text = JSON.stringify(v); }
      else if (typeof v === 'number') { cls = 'jtree-number'; text = String(v); }
      else if (typeof v === 'boolean') { cls = 'jtree-boolean'; text = String(v); }
      else { cls = 'jtree-null'; text = String(v); }
      const s = el('span', cls + ' jtree-editable', text);
      s.dataset.edit = 'val';
      s.title = '点击编辑值';
      return s;
    };
    // 可编辑 key(数组元素没有 key,不生成)
    const makeKeySpan = (keyName) => {
      const s = el('span', 'jtree-key jtree-editable', JSON.stringify(keyName));
      s.dataset.edit = 'key';
      s.title = '点击编辑 key';
      return s;
    };
    // 行尾删除按钮(悬停显示;触屏设备常显)
    const makeDelBtn = () => {
      const b = document.createElement('button');
      b.className = 'jtree-del';
      b.type = 'button';
      b.title = '删除';
      b.setAttribute('aria-label', '删除');
      b.innerHTML = NS.ICONS.x;
      return b;
    };

    // ---- 错误位置解析 ----
    // Chrome/V8 老版: "...at position N" / "...in JSON at position N"
    // 新版 V8:     "...(line 1 column 9)" 或完全不带位置("Unexpected token ... is not valid JSON")
    // Firefox:     "...at line N column M of the JSON data"
    // 无位置消息 → 用下方 scanJsonError 兜底定位
    const parseErrorPos = (input, err) => {
      const m = String((err && err.message) || '');
      const mPos = m.match(/(?:at|in JSON at) position (\d+)/);
      if (mPos) {
        const pos = parseInt(mPos[1], 10);
        if (pos >= 0) {
          const before = input.slice(0, pos);
          const lines = before.split('\n');
          return { pos, line: lines.length, col: lines[lines.length - 1].length + 1, msg: m };
        }
      }
      const mLine = m.match(/line (\d+) column (\d+)/);
      if (mLine) {
        return { pos: -1, line: parseInt(mLine[1], 10), col: parseInt(mLine[2], 10), msg: m };
      }
      const scanned = scanJsonError(input);
      if (scanned) {
        return { pos: scanned.pos, line: scanned.line, col: scanned.col, msg: m || scanned.msg };
      }
      return { pos: -1, line: 0, col: 0, msg: m };
    };

    // 轻量 JSON 扫描器:只负责找出第一个语法错误的位置(行/列/偏移),
    // 不构建 AST。用于新版 V8 错误消息不带位置时的兜底定位。
    const scanJsonError = (s) => {
      let i = 0;
      const err = (msg) => {
        const before = s.slice(0, i);
        const lines = before.split('\n');
        return { pos: i, line: lines.length, col: lines[lines.length - 1].length + 1, msg };
      };
      const skipWs = () => { while (i < s.length && ' \t\n\r'.includes(s[i])) i++; };
      const parseString = () => {
        i++; // 开引号
        for (;;) {
          if (i >= s.length) return err('Unterminated string');
          const c = s[i];
          if (c === '\\') {
            const n = s[i + 1];
            if (n === undefined || !'"\\/bfnrtu'.includes(n)) return err('Bad escaped character');
            i += (n === 'u') ? 6 : 2;
            continue;
          }
          if (c === '"') { i++; return null; }
          if (c.charCodeAt(0) < 0x20) return err('Bad control character in string literal');
          i++;
        }
      };
      const parseNumber = () => {
        const start = i;
        if (s[i] === '-') i++;
        while (i < s.length && s[i] >= '0' && s[i] <= '9') i++;
        if (s[i] === '.') { i++; while (i < s.length && s[i] >= '0' && s[i] <= '9') i++; }
        if (s[i] === 'e' || s[i] === 'E') {
          i++;
          if (s[i] === '+' || s[i] === '-') i++;
          while (i < s.length && s[i] >= '0' && s[i] <= '9') i++;
        }
        const tok = s.slice(start, i);
        if (!/^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?$/.test(tok)) return err('Invalid number ' + tok);
        return null;
      };
      const parseValue = () => {
        skipWs();
        if (i >= s.length) return err('Unexpected end of JSON input');
        const c = s[i];
        if (c === '{') return parseObject();
        if (c === '[') return parseArray();
        if (c === '"') return parseString();
        if (c === '-' || (c >= '0' && c <= '9')) return parseNumber();
        for (const lit of ['true', 'false', 'null']) {
          if (s.startsWith(lit, i)) { i += lit.length; return null; }
        }
        return err("Unexpected token '" + c + "'");
      };
      const parseObject = () => {
        i++; // {
        skipWs();
        if (s[i] === '}') { i++; return null; }
        for (;;) {
          skipWs();
          if (s[i] !== '"') return err("Expected property name");
          let e = parseString(); if (e) return e;
          skipWs();
          if (s[i] !== ':') return err("Expected ':' after property name");
          i++;
          e = parseValue(); if (e) return e;
          skipWs();
          if (s[i] === ',') { i++; continue; }
          if (s[i] === '}') { i++; return null; }
          return err("Expected ',' or '}' after property value");
        }
      };
      const parseArray = () => {
        i++; // [
        skipWs();
        if (s[i] === ']') { i++; return null; }
        for (;;) {
          const e = parseValue(); if (e) return e;
          skipWs();
          if (s[i] === ',') { i++; continue; }
          if (s[i] === ']') { i++; return null; }
          return err("Expected ',' or ']' after array element");
        }
      };
      const e = parseValue();
      if (e) return e;
      skipWs();
      if (i < s.length) return err('Unexpected trailing characters');
      return null;
    };

    // ---- 统计 ----
    const formatSize = (n) => {
      if (n < 1024) return n + 'B';
      if (n < 1024 * 1024) return (n / 1024).toFixed(1) + 'KB';
      return (n / 1024 / 1024).toFixed(2) + 'MB';
    };
    const computeStats = (text, value) => {
      const chars = text.length;
      const lines = text === '' ? 0 : text.split('\n').length;
      const size = new Blob([text]).size;
      let depth = 0, keys = 0;
      if (value !== undefined && value !== null) {
        const walk = (v, d) => {
          if (d > depth) depth = d;
          if (Array.isArray(v)) v.forEach(x => walk(x, d + 1));
          else if (v && typeof v === 'object') {
            Object.keys(v).forEach(k => { keys++; walk(v[k], d + 1); });
          }
        };
        walk(value, 1);
      }
      return { chars, lines, depth, keys, size };
    };

    // ---- 树行号 ----
    const lineCounter = { n: 0 };
    const nextLine = () => { lineCounter.n += 1; return String(lineCounter.n).padStart(3, ' '); };

    // ---- 树默认展开层级 / 长列表截断 ----
    // 展开层级:根容器算第 0 层,深度 < expandDepth 的容器默认展开,
    // 更深的容器默认收起(行首留 {n keys} 徽标),点箭头即可展开。
    const DEPTH_ALL = 99;
    let expandDepth = 2;
    // 单个容器的子项超过这个数时只显示前 N 项,其余折叠成"显示全部"一行
    const TRUNCATE_LIMIT = 50;

    // 展开被截断的子项:去掉隐藏标记 + 移除"显示全部"行
    const revealMore = (more) => {
      if (!more) return;
      (more._rows || []).forEach(r => r.classList.remove('jtree-trunc'));
      more.remove();
    };

    // ---- 树节点构造(path:从根到当前节点的 key/下标路径,树内编辑用) ----
    const buildNode = (value, keyName, path = [], depth = 0) => {
      const isContainer = value !== null && typeof value === 'object';
      if (!isContainer) {
        const row = el('div', 'jtree-row jtree-leaf');
        row.dataset.path = JSON.stringify(path);
        row.appendChild(el('span', 'jtree-lineno', nextLine()));
        if (keyName !== undefined) {
          row.appendChild(makeKeySpan(keyName));
          row.appendChild(el('span', 'jtree-punct', ': '));
        }
        const valSpan = fmtVal(value);
        // 超长值参考 json.cn 分行展示:值另起一行独占整行宽度,
        // 避免挤在 key 后面的窄条里换行;删除按钮留在第一行行尾
        const longVal = valSpan.textContent.length > 48;
        if (longVal) {
          row.classList.add('jtree-valwrap');
          if (path.length) row.appendChild(makeDelBtn());
        }
        row.appendChild(valSpan);
        if (!longVal && path.length) row.appendChild(makeDelBtn());
        return row;
      }
      const isArray = Array.isArray(value);
      const entries = isArray
        ? value.map((v, i) => [i, v])
        : Object.entries(value);
      const count = entries.length;
      const wrap = el('div', 'jtree-node jtree-expanded');
      const head = el('div', 'jtree-row jtree-head');
      head.dataset.path = JSON.stringify(path);
      head.appendChild(el('span', 'jtree-lineno', nextLine()));
      const toggle = el('span', 'jtree-toggle', '▼');
      toggle.setAttribute('role', 'button');
      toggle.setAttribute('tabindex', '0');
      toggle.setAttribute('aria-label', '展开/折叠');
      head.appendChild(toggle);
      if (keyName !== undefined) {
        head.appendChild(makeKeySpan(keyName));
        head.appendChild(el('span', 'jtree-punct', ': '));
      }
      const openB = el('span', 'jtree-punct jtree-open', isArray ? '[' : '{');
      head.appendChild(openB);
      const label = isArray
        ? (count === 1 ? 'item' : 'items')
        : (count === 1 ? 'key' : 'keys');
      // 折叠态徽标:形如 { 3 keys } / [ 3 items ],与 json.cn 的 { 4 + } 同一思路
      const summary = el('span', 'jtree-summary', (isArray ? '[' : '{') + ' ' + count + ' ' + label + ' ' + (isArray ? ']' : '}'));
      summary.style.display = 'none';
      head.appendChild(summary);
      if (path.length) head.appendChild(makeDelBtn());
      wrap.appendChild(head);
      const childWrap = el('div', 'jtree-children');
      for (const [k, v] of entries) {
        childWrap.appendChild(buildNode(v, isArray ? undefined : k, path.concat(k), depth + 1));
      }
      // 子项太多:只显示前 TRUNCATE_LIMIT 项,其余留在 DOM 里但隐藏,
      // 底部补一行"显示全部"(保留 DOM 是为了让搜索还能命中被藏起来的项)
      if (count > TRUNCATE_LIMIT) {
        const hiddenRows = [];
        Array.from(childWrap.children).slice(TRUNCATE_LIMIT).forEach(c => {
          c.classList.add('jtree-trunc');
          hiddenRows.push(c);
        });
        const more = el('div', 'jtree-more', '⋯ 还有 ' + (count - TRUNCATE_LIMIT) + ' 项 · 显示全部');
        more.title = '显示全部 ' + count + ' 项';
        more._rows = hiddenRows;
        more.addEventListener('click', (ev) => {
          ev.stopPropagation();
          revealMore(more);
        });
        childWrap.appendChild(more);
      }
      wrap.appendChild(childWrap);
      if (count > 0) {
        const tail = el('div', 'jtree-row jtree-tail');
        tail.appendChild(el('span', 'jtree-lineno', nextLine()));
        tail.appendChild(el('span', 'jtree-punct', isArray ? ']' : '}'));
        wrap.appendChild(tail);
        wrap._tail = tail;
      } else {
        // 空容器:head 行直接显示 {} 或 [] —— 千万别藏 openB 又只追加 },
        // 不然视觉上就成了"只显示右括号"漏了左括号
        toggle.style.visibility = 'hidden';
        openB.textContent = isArray ? '[]' : '{}';
        openB.style.display = '';
      }
      wrap._childWrap = childWrap;
      wrap._openB = openB;
      wrap._summary = summary;
      wrap._toggle = toggle;
      wrap._setFolded = (folded) => {
        wrap._toggle.setAttribute('aria-expanded', folded ? 'false' : 'true');
        if (folded) {
          wrap.classList.add('jtree-collapsed');
          wrap.classList.remove('jtree-expanded');
          wrap._childWrap.style.display = 'none';
          if (wrap._tail) wrap._tail.style.display = 'none';
          wrap._openB.style.display = 'none';
          wrap._summary.style.display = 'inline';
          wrap._toggle.textContent = '▶';
        } else {
          wrap.classList.remove('jtree-collapsed');
          wrap.classList.add('jtree-expanded');
          wrap._childWrap.style.display = '';
          if (wrap._tail) wrap._tail.style.display = '';
          wrap._openB.style.display = '';
          wrap._summary.style.display = 'none';
          wrap._toggle.textContent = '▼';
        }
      };
      if (count > 0) {
        head.addEventListener('click', (ev) => {
          // 点删除按钮/key/value 时是编辑操作,不触发折叠;
          // 其余区域(含 ▼/▶ 箭头、括号、空白)都是折叠开关
          if (ev.target.closest && ev.target.closest('.jtree-del, .jtree-editable, .jtree-edit-input')) return;
          wrap._setFolded(wrap.classList.contains('jtree-expanded'));
        });
        // 键盘可达:Tab 聚焦箭头后 Enter/空格 折叠-展开
        toggle.addEventListener('keydown', (ev) => {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            ev.stopPropagation();
            wrap._setFolded(wrap.classList.contains('jtree-expanded'));
          }
        });
        // 默认按层级折叠:深度超过展开层数的容器默认收起
        wrap._setFolded(depth >= expandDepth);
      }
      return wrap;
    };

    // ---- 中文 ⇌ Unicode 转义 ----
    // 只转义非 ASCII 字符(\uXXXX),括号/引号等结构字符不动,结果仍是合法 JSON
    const escapeNonAscii = (s) => s.replace(/[^\x00-\x7F]/g, (ch) => {
      let out = '';
      for (const c of ch) out += '\\u' + c.codePointAt(0).toString(16).padStart(4, '0');
      return out;
    });

    // ---- key 拆词(供键风格转换与类型命名的 PascalCase 复用) ----
    const toWords = (s) => String(s)
      .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
      .replace(/[_\-\s]+/g, ' ')
      .trim().toLowerCase().split(/\s+/).filter(Boolean);
    const joinWords = (words, sep, capitalize) => words.map((w, i) => {
      const c = w[0].toUpperCase() + w.slice(1);
      return (capitalize || i > 0) ? c : w;
    });
    const pascalName = (s) => joinWords(toWords(s), '', true).join('') || 'Field';

    /* ============================================================
       JSON → 编程语言类型/代码生成
       思路:先把 JSON 归一化成"结构树"(struct + 字段描述),
       再由各语言渲染器遍历输出。同构对象数组合并为一个 struct。
       ============================================================ */
    // 基础类型:bigint = 超出 int32 的整数(Java Long / Go int64 / MySQL BIGINT)
    const kindOf = (v) =>
      v === null ? 'null'
      : Array.isArray(v) ? 'array'
      : typeof v === 'number'
        ? (Number.isInteger(v) ? (Math.abs(v) > 2147483647 ? 'bigint' : 'integer') : 'float')
      : typeof v;

    // 字段描述:{ key, kind: 'scalar'|'struct'|'array', optional, scalarKind,
    //            scalarUnion, itemScalar, itemUnion, itemStruct, itemNullable, maxLen }
    const describeField = (key, val, ownerName, optional) => {
      const f = { key, optional: !!optional };
      if (val === null) {
        f.kind = 'scalar'; f.scalarKind = 'unknown'; f.optional = true;
        return f;
      }
      if (Array.isArray(val)) {
        f.kind = 'array';
        const nonNull = val.filter((x) => x !== null);
        f.itemNullable = nonNull.length > 0 && val.length > nonNull.length;
        if (!nonNull.length) { f.itemScalar = 'unknown'; return f; }
        const kinds = [...new Set(nonNull.map(kindOf))];
        if (kinds.length === 1 && kinds[0] === 'object') {
          f.itemStruct = buildStruct(ownerName + pascalName(key), nonNull);
        } else if (kinds.length === 1) {
          f.itemScalar = kinds[0];
        } else {
          f.itemScalar = 'mixed';
          f.itemUnion = kinds;
        }
        return f;
      }
      if (typeof val === 'object') {
        f.kind = 'struct';
        f.struct = buildStruct(ownerName + pascalName(key), [val]);
        return f;
      }
      f.kind = 'scalar';
      f.scalarKind = kindOf(val);
      if (typeof val === 'string') f.maxLen = val.length;
      return f;
    };

    // objs:同构对象数组(或单元素数组);并集 key,缺省字段记 optional
    const buildStruct = (name, objs) => {
      const keyOrder = [];
      const values = new Map();
      objs.forEach((o) => {
        Object.entries(o).forEach(([k, v]) => {
          if (!values.has(k)) { values.set(k, []); keyOrder.push(k); }
          values.get(k).push(v);
        });
      });
      const s = { name, fields: [] };
      keyOrder.forEach((k) => {
        const vals = values.get(k);
        const optional = vals.length < objs.length;
        const nonNull = vals.filter((x) => x !== null);
        if (!nonNull.length) {
          s.fields.push({ key: k, kind: 'scalar', scalarKind: 'unknown', optional: true });
          return;
        }
        const kinds = [...new Set(nonNull.map(kindOf))];
        if (kinds.length > 1) {
          // 同名 key 在不同对象里类型不一致 → 退化为 mixed
          s.fields.push({ key: k, kind: 'scalar', scalarKind: 'mixed', scalarUnion: kinds, optional });
          return;
        }
        const f = describeField(k, nonNull[0], name, optional);
        // maxLen 取并集里所有字符串的最大长度(VARCHAR 用)
        f.maxLen = Math.max(0, ...vals.map((x) => (typeof x === 'string' ? x.length : 0)), f.maxLen || 0);
        s.fields.push(f);
      });
      return s;
    };

    // 根节点归一化:顶层必须是对象或对象数组
    const rootStructOf = (v) => {
      if (v === null || typeof v !== 'object') {
        throw new Error('顶层必须是对象或对象数组');
      }
      if (Array.isArray(v)) {
        const nonNull = v.filter((x) => x !== null);
        if (!nonNull.length) throw new Error('数组为空,无法推断结构');
        if (!nonNull.every((x) => x && typeof x === 'object' && !Array.isArray(x))) {
          throw new Error('数组元素必须是对象');
        }
        return { struct: buildStruct('RootItem', nonNull), isArray: true };
      }
      return { struct: buildStruct('Root', [v]), isArray: false };
    };

    // 平铺收集全部 struct(父在前、子在后)
    const collectStructs = (s, acc) => {
      acc.push(s);
      s.fields.forEach((f) => {
        if (f.struct) collectStructs(f.struct, acc);
        if (f.itemStruct) collectStructs(f.itemStruct, acc);
      });
      return acc;
    };
    const IDENT_RE = /^[\p{L}_$][\p{L}\p{N}_$]*$/u;

    // ---- TypeScript ----
    const tsScalar = (k) => ({ string: 'string', integer: 'number', bigint: 'number', float: 'number', boolean: 'boolean' }[k] || 'unknown');
    const genTs = (root) => {
      const all = collectStructs(root.struct, []);
      const typeOf = (f) => {
        if (f.kind === 'scalar') return f.scalarUnion ? f.scalarUnion.map(tsScalar).join(' | ') : tsScalar(f.scalarKind);
        if (f.kind === 'struct') return f.struct.name;
        let t = f.itemStruct ? f.itemStruct.name : (f.itemUnion ? f.itemUnion.map(tsScalar).join(' | ') : tsScalar(f.itemScalar));
        return t + '[]';
      };
      const out = all.map((s) =>
        'interface ' + s.name + ' {\n' +
        s.fields.map((f) => {
          let t = typeOf(f);
          if (f.kind === 'array' && f.itemNullable) t = '(' + t + ' | null)';
          return '  ' + (IDENT_RE.test(f.key) ? f.key : JSON.stringify(f.key)) + (f.optional ? '?' : '') + ': ' + t + ';';
        }).join('\n') +
        '\n}'
      );
      if (root.isArray) out.push('type Root = RootItem[]');
      return out.join('\n\n') + '\n';
    };

    // ---- Java ----
    const javaScalar = (k) => ({ string: 'String', integer: 'Integer', bigint: 'Long', float: 'Double', boolean: 'Boolean' }[k] || 'Object');
    const genJava = (root) => {
      const all = collectStructs(root.struct, []);
      let needJsonProp = false;
      const cls = (s) =>
        'public class ' + s.name + ' {\n' +
        s.fields.map((f) => {
          let t;
          if (f.kind === 'scalar') t = javaScalar(f.scalarKind);
          else if (f.kind === 'struct') t = f.struct.name;
          else t = 'List<' + (f.itemStruct ? f.itemStruct.name : javaScalar(f.itemScalar)) + '>';
          const raw = IDENT_RE.test(f.key);
          if (!raw) needJsonProp = true;
          return (raw ? '' : '    @JsonProperty(' + JSON.stringify(f.key) + ')\n')
            + '    private ' + t + ' ' + (raw ? f.key : pascalName(f.key)) + ';';
        }).join('\n') +
        '\n}';
      const out = all.map(cls);
      if (root.isArray) out.push('// 顶层是数组,对应类型:List<' + root.struct.name + '>');
      const imports = [];
      if (all.some((s) => s.fields.some((f) => f.kind === 'array'))) imports.push('import java.util.List;');
      if (needJsonProp) imports.push('import com.fasterxml.jackson.annotation.JsonProperty;');
      return (imports.length ? imports.join('\n') + '\n\n' : '') + out.join('\n\n') + '\n';
    };

    // ---- Python (dataclass) ----
    const pyScalar = (k) => ({ string: 'str', integer: 'int', bigint: 'int', float: 'float', boolean: 'bool' }[k] || 'Any');
    const pyIdent = (k) => IDENT_RE.test(k) ? k : '_' + pascalName(k).replace(/[^\p{L}\p{N}_]/gu, '_');
    const genPython = (root) => {
      const all = collectStructs(root.struct, []).reverse(); // 子类先定义
      const typeOf = (f) => {
        let t;
        if (f.kind === 'scalar') t = pyScalar(f.scalarKind);
        else if (f.kind === 'struct') t = f.struct.name;
        else t = 'List[' + (f.itemStruct ? f.itemStruct.name : pyScalar(f.itemScalar)) + ']';
        return f.optional ? 'Optional[' + t + ']' : t;
      };
      const out = all.map((s) =>
        '@dataclass\n' +
        'class ' + s.name + ':\n' +
        (s.fields.length
          ? s.fields.map((f) => {
              const name = pyIdent(f.key);
              return '    ' + name + ': ' + typeOf(f) + (f.optional ? ' = None' : '');
            }).join('\n')
          : '    pass')
      );
      if (root.isArray) out.push('Root = List[' + root.struct.name + ']');
      return 'from dataclasses import dataclass\nfrom typing import Any, List, Optional\n\n'
        + out.join('\n\n') + '\n';
    };

    // ---- Go ----
    const goScalar = (k) => ({ string: 'string', integer: 'int', bigint: 'int64', float: 'float64', boolean: 'bool' }[k] || 'interface{}');
    const genGo = (root) => {
      const all = collectStructs(root.struct, []);
      const typeOf = (f) => {
        let t;
        if (f.kind === 'scalar') t = goScalar(f.scalarKind);
        else if (f.kind === 'struct') t = f.struct.name;
        else t = '[]' + (f.itemStruct ? f.itemStruct.name : goScalar(f.itemScalar));
        return f.optional ? '*' + t : t;
      };
      const out = all.map((s) =>
        'type ' + s.name + ' struct {\n' +
        s.fields.map((f) => {
          const name = f.key === pascalName(f.key) || /^[\p{Lu}][\p{L}\p{N}]*$/u.test(f.key)
            ? f.key : pascalName(f.key);
          return '\t' + (/^[A-Z]/.test(name) ? name : 'X' + name) + ' ' + typeOf(f)
            + ' `json:"' + String(f.key).replace(/\\/g, '\\\\').replace(/"/g, '\\"')
            + (f.optional ? ',omitempty' : '') + '"`';
        }).join('\n') +
        '\n}'
      );
      if (root.isArray) out.push('// 顶层是数组,对应类型:[]' + root.struct.name);
      return 'package main\n\n' + out.join('\n\n') + '\n';
    };

    // ---- C# ----
    const csScalar = (k) => ({ string: 'string', integer: 'int', bigint: 'long', float: 'double', boolean: 'bool' }[k] || 'object');
    const genCsharp = (root) => {
      const all = collectStructs(root.struct, []);
      const typeOf = (f) => {
        let t;
        if (f.kind === 'scalar') t = csScalar(f.scalarKind);
        else if (f.kind === 'struct') t = f.struct.name;
        else t = 'List<' + (f.itemStruct ? f.itemStruct.name : csScalar(f.itemScalar)) + '>';
        return f.optional && t !== 'object' ? t + '?' : t;
      };
      const out = all.map((s) =>
        'public class ' + s.name + '\n{\n' +
        s.fields.map((f) => {
          const name = pascalName(f.key);
          return '    [JsonPropertyName(' + JSON.stringify(f.key) + ')]\n'
            + '    public ' + typeOf(f) + ' ' + (/^[A-Za-z_]/.test(name) ? name : '_' + name) + ' { get; set; }';
        }).join('\n') +
        '\n}'
      );
      if (root.isArray) out.push('// 顶层是数组,对应类型:List<' + root.struct.name + '>');
      return 'using System;\nusing System.Collections.Generic;\nusing System.Text.Json.Serialization;\n\n'
        + out.join('\n\n') + '\n';
    };

    // ---- Kotlin ----
    const ktScalar = (k) => ({ string: 'String', integer: 'Int', bigint: 'Long', float: 'Double', boolean: 'Boolean' }[k] || 'Any');
    const genKotlin = (root) => {
      const all = collectStructs(root.struct, []);
      let needSerial = false;
      const out = all.map((s) =>
        'data class ' + s.name + '(\n' +
        s.fields.map((f) => {
          let t;
          if (f.kind === 'scalar') t = ktScalar(f.scalarKind);
          else if (f.kind === 'struct') t = f.struct.name;
          else t = 'List<' + (f.itemStruct ? f.itemStruct.name : ktScalar(f.itemScalar)) + '>';
          const raw = IDENT_RE.test(f.key);
          if (!raw) needSerial = true;
          return (raw ? '' : '    @SerializedName(' + JSON.stringify(f.key) + ')\n')
            + '    val ' + (raw ? f.key : pascalName(f.key).replace(/^[0-9]/, '_$&')) + ': ' + t
            + (f.optional ? '? = null' : '');
        }).join(',\n').replace(/,(\n)?$/, '$1') +
        '\n)'
      );
      if (root.isArray) out.push('// 顶层是数组,对应类型:List<' + root.struct.name + '>');
      return (needSerial ? 'import com.google.gson.annotations.SerializedName\n\n' : '') + out.join('\n\n') + '\n';
    };

    // ---- MySQL CREATE TABLE(仅顶层对象) ----
    const genMysql = (root) => {
      if (root.isArray) throw new Error('MySQL 建表需要顶层为对象');
      const s = root.struct;
      const isId = (f) => f.key === 'id' && (f.scalarKind === 'integer' || f.scalarKind === 'bigint');
      const cols = s.fields.map((f) => {
        let t;
        if (f.kind === 'struct' || f.kind === 'array') t = 'JSON';
        else if (f.scalarKind === 'string') {
          const steps = [16, 32, 64, 128, 255];
          t = 'VARCHAR(' + (steps.find((x) => x >= (f.maxLen || 1)) || 255) + ')';
        } else {
          t = { integer: 'INT', bigint: 'BIGINT', float: 'DOUBLE', boolean: 'TINYINT(1)' }[f.scalarKind] || 'VARCHAR(255)';
        }
        const col = '`' + String(f.key).replace(/`/g, '') + '` ' + t;
        return '  ' + (isId(f) ? col + ' NOT NULL AUTO_INCREMENT' : col + (f.optional ? ' DEFAULT NULL' : ' NOT NULL'));
      });
      if (s.fields.some(isId)) cols.push('  PRIMARY KEY (`id`)');
      const table = toWords(s.name).join('_').toLowerCase() || 'root';
      return 'CREATE TABLE `' + table + '` (\n' + cols.join(',\n') + '\n) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;\n';
    };

    // ---- XML(不依赖结构树,直接递归) ----
    const genXml = (v, opts) => {
      const ind = (opts && opts.indent) || '  ';
      const escXml = (s) => String(s).replace(/[&<>"']/g, (c) =>
        ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));
      const tagOf = (k) => {
        let t = String(k).trim().replace(/\s+/g, '_');
        if (!/^[A-Za-z_]/.test(t)) t = '_' + t;
        return t.replace(/[^\w.\-]/g, '_') || '_';
      };
      const render = (val, tag, depth) => {
        const pad = ind.repeat(depth);
        if (val === null) return pad + '<' + tag + '/>';
        if (Array.isArray(val)) return val.map((x) => render(x, tag, depth)).join('\n');
        if (typeof val === 'object') {
          const inner = Object.entries(val)
            .map(([k, v]) => render(v, tagOf(k), depth + 1)).join('\n');
          return pad + '<' + tag + (inner ? '>\n' + inner + '\n' + pad + '</' + tag + '>' : '/>');
        }
        return pad + '<' + tag + '>' + escXml(val) + '</' + tag + '>';
      };
      const head = '<?xml version="1.0" encoding="UTF-8"?>\n';
      if (Array.isArray(v)) {
        const inner = v.map((x) => render(x, 'item', 1)).join('\n');
        return head + '<root>\n' + inner + '\n</root>\n';
      }
      if (v === null || typeof v !== 'object') throw new Error('顶层必须是对象或对象数组');
      return head + render(v, 'root', 0) + '\n';
    };

    const CONVERT_TARGETS = {
      ts:     { label: 'TypeScript', ext: 'ts',  fn: (v) => genTs(rootStructOf(v)) },
      java:   { label: 'Java',       ext: 'java', fn: (v) => genJava(rootStructOf(v)) },
      python: { label: 'Python',     ext: 'py',  fn: (v) => genPython(rootStructOf(v)) },
      go:     { label: 'Go',         ext: 'go',  fn: (v) => genGo(rootStructOf(v)) },
      csharp: { label: 'C#',         ext: 'cs',  fn: (v) => genCsharp(rootStructOf(v)) },
      kotlin: { label: 'Kotlin',     ext: 'kt',  fn: (v) => genKotlin(rootStructOf(v)) },
      mysql:  { label: 'MySQL',      ext: 'sql', fn: (v) => genMysql(rootStructOf(v)) },
      xml:    { label: 'XML',        ext: 'xml', fn: (v, o) => genXml(v, o) },
    };

    // ---- JSON → GET 查询参数(嵌套对象用点连接,数组用下标;key/value 都做 URL 编码) ----
    const toQueryString = (obj) => {
      const parts = [];
      const walk = (val, prefix) => {
        if (val === null || val === undefined) { parts.push(prefix + '='); return; }
        if (Array.isArray(val)) { val.forEach((x, i) => walk(x, prefix + '[' + i + ']')); return; }
        if (typeof val === 'object') {
          Object.keys(val).forEach((k) => {
            // 只编码 key 本身,点号/方括号连接符保持字面量(常见 API 约定)
            walk(val[k], prefix ? prefix + '.' + encodeURIComponent(k) : encodeURIComponent(k));
          });
          return;
        }
        parts.push(prefix + '=' + encodeURIComponent(String(val)));
      };
      walk(obj, '');
      return parts.join('&');
    };

    // ---- 示例 JSON(给"加载示例"用,只保留一个最具代表性的) ----
    const samples = {
      api: {
        code: 0,
        message: 'success',
        timestamp: 1717654321,
        data: {
          list: [
            { id: 1, title: 'First', tags: ['a', 'b'] },
            { id: 2, title: 'Second', tags: ['c'] },
            { id: 3, title: 'Third', tags: [] }
          ],
          pagination: { page: 1, size: 20, total: 3 }
        }
      }
    };

    return {
      view: () => `
        <div class="tool-header">
          <h1 class="tool-title">JSON 格式化</h1>
          <p class="tool-desc">格式化、压缩、去注释、转义、中文⇌Unicode、转 GET 参数、生成 TS/Java/Python/Go 等类型代码、键排序、错误定位、树内搜索。树视图默认只展开第一层对象，更深的层级收起并显示条目数，超长列表默认只显示前 50 项。树视图可直接点击 key/value 编辑，悬停行尾可删除节点。</p>
        </div>
        <div class="row">
          <div class="panel">
            <div class="panel-title">输入</div>
            <div class="btn-row panel-toolbar" style="flex-wrap:wrap; gap:6px;">
              <button class="btn btn-primary" data-act="fmt">格式化</button>
              <button class="btn" data-act="min">压缩</button>
              <button class="btn" data-act="stripfmt">去注释+格式化</button>
              <button class="btn" data-act="stripmin">去注释+压缩</button>
              <button class="btn" data-act="strip">仅去注释</button>
              <button class="btn" data-act="escape">转义</button>
              <button class="btn" data-act="unescape">去转义</button>
              <button class="btn" data-act="to-uni">中文→Unicode</button>
              <button class="btn" data-act="from-uni">Unicode→中文</button>
              <button class="btn" data-act="to-get">转GET参数</button>
              <button class="btn" data-act="sort">键排序</button>
              <span style="color: var(--text-muted); font-size: 11px; padding: 0 6px; user-select: none; font-family: var(--font-mono);">key 风格</span>
              <button class="btn" data-act="key-camel">camelCase</button>
              <button class="btn" data-act="key-snake">snake_case</button>
              <button class="btn" data-act="key-pascal">PascalCase</button>
              <button class="btn" data-act="key-kebab">kebab-case</button>
              <div class="jindent">
                <span>缩进</span>
                <select id="jindent">
                  <option value="1">1</option>
                  <option value="2" selected>2</option>
                  <option value="3">3</option>
                  <option value="4">4</option>
                  <option value="tab">Tab</option>
                </select>
                <span>空格</span>
              </div>
              <button class="btn" data-act="load-sample" style="margin-left:auto;">加载示例</button>
              <button class="btn" data-act="clear">清空</button>
            </div>
            <div class="input-area"><textarea class="textarea mono" id="jin" placeholder='{"name":"wake","tags":["tools","json"],"meta":{"v":1}}'>{"name":"wake","tags":["tools","json"],"meta":{"v":1}}</textarea></div>
          </div>
          <div class="panel">
            <div class="panel-title" style="display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap;">
              <span>结果</span>
              <div class="jseg" id="jseg" role="tablist">
                <button type="button" data-act="view-tree" class="active">树视图</button>
                <button type="button" data-act="view-text">文本视图</button>
              </div>
            </div>
            <div class="btn-row panel-toolbar" style="flex-wrap:wrap; gap:6px;">
              <button class="btn" data-act="expand">展开全部</button>
              <button class="btn" data-act="collapse">收起全部</button>
              <div class="jconv">
                <span>展开</span>
                <select id="jdepth" title="默认展开到第几层(根容器算第 0 层)">
                  <option value="1">第 1 层</option>
                  <option value="2" selected>第 2 层</option>
                  <option value="3">第 3 层</option>
                  <option value="all">全部</option>
                </select>
              </div>
              <div class="jconv">
                <span>转换为</span>
                <select id="jconv">
                  <option value="ts">TypeScript</option>
                  <option value="java">Java</option>
                  <option value="python">Python</option>
                  <option value="go">Go</option>
                  <option value="csharp">C#</option>
                  <option value="kotlin">Kotlin</option>
                  <option value="mysql">MySQL</option>
                  <option value="xml">XML</option>
                </select>
                <button class="btn btn-sm" data-act="convert">生成</button>
              </div>
              <span style="flex:1;"></span>
              <button class="btn btn-sm" data-act="fs-dec" title="减小字号">A-</button>
              <button class="btn btn-sm" data-act="fs-inc" title="增大字号">A+</button>
              <button class="btn" data-act="download">下载 .json</button>
              <button class="btn" data-act="copy">复制结果</button>
              <button class="btn" data-act="swap">↕ 替换输入</button>
            </div>
            <div class="jstats" id="jstats">
              <div class="jstat"><div class="jstat-label">字符</div><div class="jstat-value">—</div></div>
              <div class="jstat"><div class="jstat-label">行数</div><div class="jstat-value">—</div></div>
              <div class="jstat"><div class="jstat-label">深度</div><div class="jstat-value">—</div></div>
              <div class="jstat"><div class="jstat-label">键数</div><div class="jstat-value">—</div></div>
              <div class="jstat"><div class="jstat-label">大小</div><div class="jstat-value">—</div></div>
            </div>
            <div class="jtree-search" id="jsearch-wrap">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
              <input type="text" id="jsearch" placeholder="搜索 key 或 value,空格分隔多词(且关系),回车下一个" />
              <span class="jtree-search-match-count" id="jsearch-count"></span>
              <button class="jtree-search-nav" id="jsearch-prev" type="button" title="上一个(Shift+Enter)">↑</button>
              <button class="jtree-search-nav" id="jsearch-next" type="button" title="下一个(Enter)">↓</button>
              <button class="jtree-search-clear" id="jsearch-clear" type="button" title="清空(Esc)">×</button>
            </div>
            <div class="jtree-replace-row" id="jreplace-wrap">
              <input type="text" id="jreplace" placeholder="替换为…(作用于命中的 key 和字符串值,留空即删除)" />
              <button class="btn btn-sm" data-act="replace-one" title="只替换当前选中的匹配">替换当前</button>
              <button class="btn btn-sm" data-act="replace-all" title="替换所有命中">全部替换</button>
            </div>
            <div id="jtree" class="jtree"></div>
            <textarea id="jtext" class="jtext-view" style="display:none;" readonly placeholder="在左侧输入 JSON 后此处会显示格式化结果"></textarea>
            <div class="jerror" id="jerror" style="display:none;">
              <span class="jerror-pos" id="jerror-pos">第 1 行 第 1 列</span>
              <span class="jerror-msg" id="jerror-msg"></span>
              <button class="btn btn-sm" data-act="goto-error">跳到错误</button>
            </div>
            <div class="field" style="margin-top:8px;">
              <span id="jstatus" class="tag" style="display:none;"></span>
            </div>
          </div>
        </div>
      `,
      bind(root) {
        const $i = root.querySelector('#jin');
        const $t = root.querySelector('#jtree');
        const $s = root.querySelector('#jstatus');
        const $jstats = root.querySelector('#jstats');
        const $statCells = $jstats.querySelectorAll('.jstat-value');
        const $jsearch = root.querySelector('#jsearch');
        const $jsearchWrap = root.querySelector('#jsearch-wrap');
        const $jsearchClear = root.querySelector('#jsearch-clear');
        const $jsearchCount = root.querySelector('#jsearch-count');
        const $jsearchPrev = root.querySelector('#jsearch-prev');
        const $jsearchNext = root.querySelector('#jsearch-next');
        const $replaceWrap = root.querySelector('#jreplace-wrap');
        const $jreplace = root.querySelector('#jreplace');
        const $jindent = root.querySelector('#jindent');
        const $jdepth = root.querySelector('#jdepth');
        const $error = root.querySelector('#jerror');
        const $errorPos = root.querySelector('#jerror-pos');
        const $errorMsg = root.querySelector('#jerror-msg');
        const $jseg = root.querySelector('#jseg');
        const $textView = root.querySelector('#jtext');
        const $jconvSel = root.querySelector('#jconv');

        // ---- 状态 ----
        let currentValue = undefined;
        let view = 'tree';      // 'tree' | 'text'
        let indent = 2;         // 1|2|3|4
        let indentChar = ' ';   // ' ' or '\t'
        let filter = '';
        let lastFn = 'fmt';
        let lastError = null;
        let lastConvExt = null; // 生成代码后下载用的扩展名(null = .json)
        let lastTextLen = 0;    // 最近一次解析文本长度,树视图大文档保护用
        // resultText:最近一次操作的输出文本(格式化/压缩/转GET/生成代码等),
        // 覆盖"文本视图/复制/下载"的显示;null 时回落到 currentValue 的序列化。
        // 任何输入编辑都会清空它,回到实时 JSON 预览。
        let resultText = null;
        const TREE_CHAR_LIMIT = 300 * 1024;

        // 结果区字号(树 + 文本视图共用,localStorage 持久化)
        let fontSize = 13;
        try {
          const savedFs = parseInt(localStorage.getItem('wt-json-fs'), 10);
          if (savedFs >= 11 && savedFs <= 20) fontSize = savedFs;
        } catch (e) { /* localStorage 不可用时用默认值 */ }

        // 默认展开层级:第 2 层(根容器 + 第一层对象),localStorage 记住用户选择
        try {
          const savedDepth = localStorage.getItem('wt-json-depth');
          if (savedDepth === 'all') expandDepth = DEPTH_ALL;
          else if (savedDepth === '1' || savedDepth === '2' || savedDepth === '3') expandDepth = parseInt(savedDepth, 10);
        } catch (e) { /* localStorage 不可用时用默认值 */ }
        $jdepth.value = expandDepth === DEPTH_ALL ? 'all' : String(expandDepth);

        const show = (ok, msg) => {
          $s.style.display = 'inline-block';
          $s.textContent = msg;
          $s.className = `tag ${ok ? 'success' : 'danger'}`;
        };

        const renderStats = (text, value) => {
          lastTextLen = text.length;
          const s = computeStats(text, value);
          $statCells[0].textContent = s.chars.toLocaleString();
          $statCells[1].textContent = s.lines.toLocaleString();
          $statCells[2].textContent = value !== undefined ? String(s.depth) : '—';
          $statCells[3].textContent = value !== undefined ? s.keys.toLocaleString() : '—';
          $statCells[4].textContent = formatSize(s.size);
        };

        const renderError = (err) => {
          if (!err || !err.msg) {
            $error.style.display = 'none';
            lastError = null;
            return;
          }
          $error.style.display = 'flex';
          $errorPos.textContent = err.line > 0 ? `第 ${err.line} 行 第 ${err.col} 列` : '未知位置';
          $errorMsg.textContent = err.msg;
          lastError = err;
        };

        const renderTree = () => {
          $t.innerHTML = '';
          if (currentValue === undefined) {
            const hint = document.createElement('div');
            hint.className = 'jtree-empty-hint';
            hint.textContent = '在左侧输入 JSON 开始格式化';
            $t.appendChild(hint);
            return;
          }
          lineCounter.n = 0;
          if (lastTextLen > TREE_CHAR_LIMIT) {
            const warn = el('div', 'jtree-empty-hint');
            warn.textContent = '文档超过 ' + Math.round(TREE_CHAR_LIMIT / 1024) + 'KB,已暂停树形渲染,请使用文本视图';
            $t.appendChild(warn);
            return;
          }
          $t.appendChild(buildNode(currentValue, undefined, []));
          // 搜索词生效时不能截断,否则被藏起来的命中项用户根本看不到
          if (filter.trim()) revealAllTruncated();
          applyFilter();
        };

        const renderText = () => {
          if (resultText !== null) {
            $textView.value = resultText;
            return;
          }
          if (currentValue === undefined) {
            $textView.value = '';
            $textView.placeholder = '在左侧输入 JSON 开始格式化';
          } else {
            $textView.value = JSON.stringify(currentValue, null, indentChar.repeat(indent));
          }
        };

        const setView = (v) => {
          if (v === view) return;
          view = v;
          $jseg.querySelectorAll('button').forEach(b => b.classList.toggle('active', b.dataset.act === 'view-' + v));
          if (v === 'tree') {
            $t.style.display = '';
            $textView.style.display = 'none';
            $jsearchWrap.style.display = '';
            $replaceWrap.style.display = '';
            renderTree();
          } else {
            $t.style.display = 'none';
            $textView.style.display = '';
            $jsearchWrap.style.display = 'none';
            $replaceWrap.style.display = 'none';
            renderText();
          }
        };

        // 树内搜索/过滤:空格分隔多词(AND,子树级——所有词都出现在同一
        // 子树内即命中,整个子树算一个命中单元),命中单元收集到 matchList
        // 供 上一个/下一个 导航;行内任一词命中都会高亮
        let matchList = [];
        let matchIndex = -1;
        const searchTerms = () => filter.trim().toLowerCase().split(/\s+/).filter(Boolean);

        const updateMatchUI = () => {
          $jsearchCount.textContent = matchList.length
            ? (matchIndex + 1) + '/' + matchList.length
            : (filter.trim() ? '0' : '');
        };

        const gotoMatch = (i) => {
          if (!matchList.length) return;
          matchIndex = ((i % matchList.length) + matchList.length) % matchList.length;
          matchList.forEach(r => r.classList.remove('jtree-match-hl'));
          const row = matchList[matchIndex];
          row.classList.add('jtree-match-hl');
          row.scrollIntoView({ block: 'nearest' });
          updateMatchUI();
        };

        const applyFilter = () => {
          if (view !== 'tree') return;
          const terms = searchTerms();
          // 先清旧状态
          $t.querySelectorAll('.jtree-row.jtree-match, .jtree-row.jtree-match-hl, .jtree-node.jtree-hidden, .jtree-leaf.jtree-hidden')
            .forEach(el => el.classList.remove('jtree-match', 'jtree-match-hl', 'jtree-hidden'));
          matchList = [];
          matchIndex = -1;
          if (!terms.length) {
            $jsearchWrap.classList.remove('has-value');
            updateMatchUI();
            return;
          }
          $jsearchWrap.classList.add('has-value');
          const matchesAll = (text) => terms.every(t => text.includes(t));
          const anyTerm = (text) => terms.some(t => text.includes(t));
          // 返回 { hasAll, text }:子树合并文本是否包含全部词
          const walk = (node) => {
            // "显示全部"是操作行,不是数据行,不参与匹配
            if (node.classList && node.classList.contains('jtree-more')) return { hasAll: false, text: '' };
            const isWrap = node.classList && node.classList.contains('jtree-node');
            const headRow = isWrap ? node.querySelector(':scope > .jtree-row') : node;
            const selfText = headRow ? headRow.textContent.toLowerCase() : '';
            if (!isWrap) {
              const termMatch = anyTerm(selfText);
              if (termMatch) headRow.classList.add('jtree-match');
              const hasAll = matchesAll(selfText);
              if (hasAll) matchList.push(headRow); // 单行自己含全部词 → 自成单元
              return { hasAll, text: selfText };
            }
            const childContainer = node.querySelector(':scope > .jtree-children');
            let text = selfText;
            let childHasAll = 0;
            if (childContainer) {
              for (const c of childContainer.children) {
                const r = walk(c);
                text += '\n' + r.text;
                if (r.hasAll) childHasAll++;
              }
            }
            const hasAll = matchesAll(text);
            if (hasAll) {
              node.classList.remove('jtree-hidden');
              if (typeof node._setFolded === 'function') node._setFolded(false);
              if (childHasAll === 0) {
                // 词分散在不同子节点 → 整个对象是一个命中单元,
                // 行头可导航,子级全部可见(作为命中上下文)
                matchList.push(headRow);
                headRow.classList.add('jtree-match');
                if (childContainer) {
                  childContainer.querySelectorAll('.jtree-hidden').forEach(el => el.classList.remove('jtree-hidden'));
                }
              }
            } else {
              node.classList.add('jtree-hidden');
            }
            return { hasAll, text };
          };
          for (const c of $t.children) walk(c);
          if (matchList.length) gotoMatch(0);
          else updateMatchUI();
        };

        // 跳到错误:在 textarea 中定位光标并滚动
        const jumpToError = () => {
          if (!lastError) return;
          $i.focus();
          if (lastError.pos >= 0) {
            $i.setSelectionRange(lastError.pos, lastError.pos);
            const before = $i.value.slice(0, lastError.pos);
            const lines = before.split('\n').length;
            const lh = parseFloat(getComputedStyle($i).lineHeight) || 22;
            $i.scrollTop = Math.max(0, (lines - 3) * lh);
          }
        };

        // 下载结果(生成代码后按语言扩展名下载)
        const downloadResult = () => {
          if (currentValue === undefined && resultText === null) {
            toast('没有可下载的内容');
            return;
          }
          const text = outputText();
          const ext = lastConvExt || 'json';
          const blob = new Blob([text], { type: ext === 'json' ? 'application/json' : 'text/plain;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'result.' + ext;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(() => URL.revokeObjectURL(url), 1000);
        };

        // ---- 结果区字号(树 + 文本视图,持久化) ----
        const applyFontSize = () => {
          $t.style.fontSize = fontSize + 'px';
          $textView.style.fontSize = (fontSize - 0.5) + 'px';
        };
        const setFontSize = (n) => {
          const next = Math.min(20, Math.max(11, n));
          if (next === fontSize) return;
          fontSize = next;
          try { localStorage.setItem('wt-json-fs', String(fontSize)); } catch (e) { /* 隐私模式等 */ }
          applyFontSize();
          show(true, '字号 ' + fontSize + 'px');
        };

        // 把所有被截断的子项放出来(展开全部 / 搜索时用)
        const revealAllTruncated = () => {
          $t.querySelectorAll('.jtree-trunc').forEach(r => r.classList.remove('jtree-trunc'));
          $t.querySelectorAll('.jtree-more').forEach(m => m.remove());
        };
        // 展开/收起全部
        const setAllFolded = (folded) => {
          $t.querySelectorAll('.jtree-node').forEach(n => {
            if (typeof n._setFolded !== 'function') return;
            // 收起全部时保留根节点展开,否则整棵树只剩一行,看不到顶层结构
            if (folded && n.parentNode === $t) return;
            n._setFolded(folded);
          });
          if (!folded) revealAllTruncated();
        };

        /* ---- 树内编辑:点击 key/value 修改,悬停删除;改动写回输入框 ---- */
        const getAtPath = (path) => path.reduce((o, k) => (o == null ? o : o[k]), currentValue);

        // 树编辑后的统一同步:序列化回输入框 + 重渲树(保持滚动位置)+ 更新统计
        const syncAfterTreeEdit = (msg) => {
          const pretty = JSON.stringify(currentValue, null, indentChar.repeat(indent));
          $i.value = pretty;
          resultText = null;
          lastConvExt = null;
          lastFn = 'fmt';
          renderError(null);
          show(true, msg);
          const sc = $t.scrollTop;
          if (view === 'tree') renderTree(); else renderText();
          renderStats(pretty, currentValue);
          $t.scrollTop = sc;
        };

        // 把 span 原地替换为输入框:Enter/失焦提交,Esc 取消
        const startEdit = (span, initial, commit) => {
          const input = document.createElement('input');
          input.className = 'jtree-edit-input';
          input.type = 'text';
          input.value = initial;
          input.setAttribute('aria-label', '树内编辑');
          span.style.display = 'none';
          span.parentNode.insertBefore(input, span.nextSibling);
          input.focus();
          input.select();
          let done = false;
          const finish = (save) => {
            if (done) return;
            done = true;
            const val = input.value;
            input.remove();
            span.style.display = '';
            if (save) commit(val);
          };
          input.addEventListener('keydown', (ev) => {
            ev.stopPropagation();
            if (ev.key === 'Enter') { ev.preventDefault(); finish(true); }
            else if (ev.key === 'Escape') { ev.preventDefault(); finish(false); }
          });
          input.addEventListener('blur', () => finish(true));
          input.addEventListener('click', (ev) => ev.stopPropagation());
        };

        $t.addEventListener('click', (ev) => {
          // 输入框是非法 JSON 时禁止树内编辑,避免静默丢弃用户未完成的修改
          if (lastError) {
            if (ev.target.closest('.jtree-del, .jtree-editable')) toast('✗ 请先修正 JSON 错误再编辑');
            return;
          }
          const del = ev.target.closest('.jtree-del');
          if (del) {
            const path = JSON.parse(del.closest('.jtree-row').dataset.path || '[]');
            if (!path.length) return;
            const parent = getAtPath(path.slice(0, -1));
            const last = path[path.length - 1];
            if (Array.isArray(parent)) parent.splice(last, 1);
            else if (parent && typeof parent === 'object') delete parent[last];
            syncAfterTreeEdit('✓ 已删除 ' + (typeof last === 'number' ? '数组第 ' + (last + 1) + ' 项' : 'key "' + last + '"'));
            return;
          }
          const editSpan = ev.target.closest('.jtree-editable');
          if (!editSpan) return;
          const path = JSON.parse(editSpan.closest('.jtree-row').dataset.path || '[]');
          const oldKey = path[path.length - 1];

          if (editSpan.dataset.edit === 'key') {
            if (typeof oldKey === 'number') return; // 数组元素没有 key
            startEdit(editSpan, String(oldKey), (raw) => {
              const newKey = raw.trim();
              if (!newKey || newKey === String(oldKey)) return;
              const parent = getAtPath(path.slice(0, -1));
              if (parent == null || typeof parent !== 'object') return;
              if (Object.prototype.hasOwnProperty.call(parent, newKey)) {
                toast('✗ 已存在同名 key:' + newKey);
                return;
              }
              parent[newKey] = parent[oldKey];
              delete parent[oldKey];
              syncAfterTreeEdit('✓ key 已重命名:' + oldKey + ' → ' + newKey);
            });
          } else {
            // 值编辑:字符串显示原文,其他显示 JSON 字面量;提交先按 JSON 解析,失败则视为字符串
            const target = getAtPath(path);
            const initial = typeof target === 'string' ? target : JSON.stringify(target);
            startEdit(editSpan, initial, (raw) => {
              let v;
              try { v = JSON.parse(raw); } catch (e) { v = raw; }
              if (!path.length) {
                currentValue = v;
                syncAfterTreeEdit('✓ 根值已修改');
                return;
              }
              const parent = getAtPath(path.slice(0, -1));
              if (parent == null) return;
              parent[oldKey] = v;
              syncAfterTreeEdit('✓ 值已修改');
            });
          }
        });

        // ---- 转换函数 ----
        const tryRender = (text, ok, value, msgOk, msgErr) => {
          if (ok) {
            currentValue = value;
            lastTextLen = text.length;
            renderError(null);
            show(true, msgOk);
            // 大文档:树形 DOM 渲染会卡死浏览器,自动切到文本视图
            if (text.length > TREE_CHAR_LIMIT && view === 'tree') setView('text');
            if (view === 'tree') renderTree(); else renderText();
            renderStats(text, value);
          } else {
            const err = parseErrorPos(text, value);
            renderError(err);
            show(false, msgErr || ('✗ ' + (value && value.message || '')));
            renderStats(text, undefined);
            if (view === 'tree') renderTree(); else renderText();
          }
        };
        const indentLabel = () => (indentChar === '\t' ? 'Tab' : (indent + ' 空格'));

        // 输入为空时的统一重置
        const handleEmpty = () => {
          currentValue = undefined;
          resultText = null;
          renderError(null);
          $s.style.display = 'none';
          if (view === 'tree') renderTree(); else renderText();
          renderStats('', undefined);
        };
        // 输出文本统一入口:操作输出(resultText)优先,否则序列化 currentValue
        const outputText = () => (resultText !== null
          ? resultText
          : (currentValue === undefined ? '' : JSON.stringify(currentValue, null, indentChar.repeat(indent))));
        // 操作结果的统一渲染(currentValue + resultText 已就位)
        const renderResult = (msg, statsText, v) => {
          renderError(null);
          show(true, msg);
          if (view === 'tree') renderTree(); else renderText();
          renderStats(statsText, v);
        };

        /* ---- 操作函数:点击(preview=false)把输出写回左侧输入框,
           键入防抖(preview=true)只把输出预览到结果区,不动输入框 ---- */
        const fmt = (opts) => {
          const preview = !!(opts && opts.preview);
          try {
            const v = JSON.parse($i.value);
            const pretty = JSON.stringify(v, null, indentChar.repeat(indent));
            resultText = null;
            lastConvExt = null;
            if (!preview && $i.value !== pretty) $i.value = pretty;
            currentValue = v;
            tryRender(preview ? $i.value : pretty, true, v,
              preview ? `✓ 有效 JSON · ${indentLabel()}缩进` : `✓ 已格式化 · ${indentLabel()}缩进`);
          } catch (e) {
            tryRender($i.value, false, e, '', '✗ ' + e.message);
          }
        };
        const min = (opts) => {
          const preview = !!(opts && opts.preview);
          if (!$i.value.trim()) { handleEmpty(); return; }
          try {
            const v = JSON.parse($i.value);
            const minified = JSON.stringify(v);
            resultText = minified;
            lastConvExt = null;
            if (!preview) $i.value = minified;
            currentValue = v;
            renderResult(preview ? '✓ 有效 JSON · 压缩预览' : '✓ 已压缩', preview ? $i.value : minified, v);
          } catch (e) {
            tryRender($i.value, false, e, '', '✗ ' + e.message);
          }
        };
        const strip = (opts) => {
          const preview = !!(opts && opts.preview);
          if (!$i.value.trim()) { handleEmpty(); return; }
          const cleaned = tidy(stripComments($i.value));
          try {
            const v = JSON.parse(cleaned);
            resultText = cleaned;
            lastConvExt = null;
            if (!preview) $i.value = cleaned;
            currentValue = v;
            renderResult(preview ? '✓ 去注释预览' : '✓ 已去注释', cleaned, v);
          } catch (e) {
            tryRender(cleaned, false, e, '', '✗ ' + e.message);
          }
        };
        const stripFmt = (opts) => {
          const preview = !!(opts && opts.preview);
          if (!$i.value.trim()) { handleEmpty(); return; }
          const cleaned = stripComments($i.value);
          try {
            const v = JSON.parse(cleaned);
            const pretty = JSON.stringify(v, null, indentChar.repeat(indent));
            resultText = pretty;
            lastConvExt = null;
            if (!preview) $i.value = pretty;
            currentValue = v;
            renderResult(preview ? `✓ 去注释+格式化预览 · ${indentLabel()}缩进` : `✓ 已去注释并格式化 · ${indentLabel()}缩进`, pretty, v);
          } catch (e) {
            tryRender(cleaned, false, e, '', '✗ ' + e.message);
          }
        };
        const stripMin = (opts) => {
          const preview = !!(opts && opts.preview);
          if (!$i.value.trim()) { handleEmpty(); return; }
          const cleaned = stripComments($i.value);
          try {
            const v = JSON.parse(cleaned);
            const minified = JSON.stringify(v);
            resultText = minified;
            lastConvExt = null;
            if (!preview) $i.value = minified;
            currentValue = v;
            renderResult(preview ? '✓ 去注释+压缩预览' : '✓ 已去注释并压缩', minified, v);
          } catch (e) {
            tryRender(cleaned, false, e, '', '✗ ' + e.message);
          }
        };
        const esc = (opts) => {
          const preview = !!(opts && opts.preview);
          const escaped = JSON.stringify($i.value);
          resultText = escaped;
          if (!preview) $i.value = escaped;
          // 转义不产生新 JSON,树视图保持原值不动
          renderError(null);
          show(true, preview ? '✓ 转义预览(整个输入视为字符串)' : '✓ 已转义(整个输入视为字符串)');
          if (view === 'tree') renderTree(); else renderText();
        };
        const unesc = (opts) => {
          const preview = !!(opts && opts.preview);
          try {
            const v = JSON.parse($i.value);
            if (typeof v !== 'string') {
              show(false, '✗ 去转义只对 JSON 字符串有效,当前是 ' + (Array.isArray(v) ? '数组' : typeof v));
              return;
            }
            resultText = v;
            lastConvExt = null;
            if (!preview) $i.value = v;
            // 去转义结果常见是"转义过的 JSON 字符串",能解析就按对象渲染树
            let parsed;
            try { parsed = JSON.parse(v); } catch (e2) { parsed = undefined; }
            currentValue = parsed !== undefined ? parsed : v;
            renderResult('✓ 已去转义', v, currentValue);
          } catch (e) {
            const err = parseErrorPos($i.value, e);
            renderError(err);
            show(false, '✗ ' + e.message);
          }
        };
        const sort = (opts) => {
          const preview = !!(opts && opts.preview);
          const sortRec = v => {
            if (Array.isArray(v)) return v.map(sortRec);
            if (v && typeof v === 'object') {
              return Object.keys(v).sort().reduce((a, k) => { a[k] = sortRec(v[k]); return a; }, {});
            }
            return v;
          };
          try {
            const v = sortRec(JSON.parse($i.value));
            const sorted = JSON.stringify(v, null, indentChar.repeat(indent));
            resultText = sorted;
            lastConvExt = null;
            if (!preview) $i.value = sorted;
            currentValue = v;
            renderResult(preview ? '✓ 键排序预览' : '✓ 已按字母序排序', sorted, v);
          } catch (e) {
            tryRender($i.value, false, e, '', '✗ ' + e.message);
          }
        };

        // ---- 中文 ⇌ Unicode(字符串内容转 \uXXXX,结构仍是合法 JSON) ----
        const toUni = () => {
          try {
            const v = JSON.parse($i.value);
            const text = escapeNonAscii(JSON.stringify(v, null, indentChar.repeat(indent)));
            $i.value = text;
            resultText = null;
            lastConvExt = null;
            currentValue = v;
            tryRender(text, true, v, '✓ 非 ASCII 字符已转为 \\uXXXX');
            lastFn = 'fmt'; // 一次性操作,后续编辑回到格式化预览
          } catch (e) {
            tryRender($i.value, false, e, '', '✗ ' + e.message);
          }
        };
        const fromUni = () => {
          try {
            const v = JSON.parse($i.value); // JSON.parse 自动解码 \uXXXX
            const text = JSON.stringify(v, null, indentChar.repeat(indent));
            $i.value = text;
            resultText = null;
            lastConvExt = null;
            currentValue = v;
            tryRender(text, true, v, '✓ \\uXXXX 转义已解码为实际字符');
            lastFn = 'fmt';
          } catch (e) {
            tryRender($i.value, false, e, '', '✗ ' + e.message);
          }
        };

        // ---- JSON 对象 → GET 查询参数(嵌套用点连接,数组用下标) ----
        const toGet = () => {
          let v;
          try { v = JSON.parse($i.value); }
          catch (e) { tryRender($i.value, false, e, '', '✗ ' + e.message); return; }
          if (v === null || typeof v !== 'object' || Array.isArray(v)) {
            show(false, '✗ 转 GET 参数只对顶层对象有效');
            return;
          }
          const qs = toQueryString(v);
          resultText = qs;
          currentValue = v;
          renderError(null);
          show(true, '✓ 已转 GET 参数 · ' + qs.split('&').length + ' 项');
          if (view === 'text') renderText(); else setView('text');
          renderStats(qs, v);
          lastConvExt = 'txt';
        };

        // ---- 生成编程语言类型/代码,输出到文本视图 ----
        const convert = () => {
          let v;
          try { v = JSON.parse($i.value); }
          catch (e) { tryRender($i.value, false, e, '', '✗ ' + e.message); return; }
          const def = CONVERT_TARGETS[$jconvSel.value];
          let code;
          try { code = def.fn(v, { indent: indentChar.repeat(indent) }); }
          catch (e2) { show(false, '✗ ' + (e2.message || '生成失败')); return; }
          resultText = code;
          currentValue = v;
          renderError(null);
          show(true, '✓ 已生成 ' + def.label + ' · 可复制 / 下载 / 替换输入');
          if (view === 'text') renderText(); else setView('text');
          renderStats(code, v);
          lastConvExt = def.ext;
        };

        // ---- key 命名风格转换 (camelCase / snake_case / PascalCase / kebab-case) ----
        // toWords/joinWords 定义在工厂层,与类型生成的 pascalName 共用
        const keyCaseMap = {
          camel:  w => joinWords(w, '', false).join(''),
          pascal: w => joinWords(w, '', true).join(''),
          snake:  w => w.join('_'),
          kebab:  w => w.join('-'),
        };
        const labelMap = { camel: 'camelCase', pascal: 'PascalCase', snake: 'snake_case', kebab: 'kebab-case' };
        const convertKey = (s, type) => (keyCaseMap[type] || (() => s))(toWords(s));
        const convertKeys = (type, opts) => {
          const preview = !!(opts && opts.preview);
          let v;
          try {
            v = JSON.parse($i.value);
          } catch (e) {
            tryRender($i.value, false, e, '', '✗ ' + e.message);
            return;
          }
          if (v === null || typeof v !== 'object') {
            tryRender($i.value, false, new Error('只对 object / array 有效'), '', '✗ 只对 object / array 有效');
            return;
          }
          const walk = (val) => {
            if (Array.isArray(val)) return val.map(walk);
            if (val && typeof val === 'object') {
              const out = {};
              for (const k of Object.keys(val)) out[convertKey(k, type)] = walk(val[k]);
              return out;
            }
            return val;
          };
          const result = walk(v);
          const text = JSON.stringify(result, null, indentChar.repeat(indent));
          resultText = text;
          lastConvExt = null;
          if (!preview) $i.value = text;
          currentValue = result;
          renderResult('✓ key 已转换为 ' + labelMap[type], text, result);
          lastFn = 'fmt'; // 一次性操作:转换完后重置,后续编辑走格式化预览
        };

        const runLastFn = (preview) => {
          const o = preview ? { preview: true } : undefined;
          switch (lastFn) {
            case 'min': min(o); break;
            case 'strip': strip(o); break;
            case 'stripfmt': stripFmt(o); break;
            case 'stripmin': stripMin(o); break;
            case 'escape': esc(o); break;
            case 'unescape': unesc(o); break;
            case 'sort': sort(o); break;
            case 'key-camel': convertKeys('camel', o); break;
            case 'key-snake': convertKeys('snake', o); break;
            case 'key-pascal': convertKeys('pascal', o); break;
            case 'key-kebab': convertKeys('kebab', o); break;
            case 'fmt':
            case 'fmt4':
            default: fmt(o); break;
          }
        };

        // ---- 事件 ----
        // 实时预览:键入只预览到结果区,绝不改写输入框(避免光标跳动/编辑被吞)
        let liveTimer = null;
        $i.addEventListener('input', () => {
          clearTimeout(liveTimer);
          resultText = null;
          if (!$i.value.trim()) {
            handleEmpty();
            return;
          }
          liveTimer = setTimeout(() => runLastFn(true), 200);
        });

        // 展开层级变化(状态恢复时派发的是 input 而不是 change,两个都监听)
        const onDepthChange = () => {
          const v = $jdepth.value;
          expandDepth = v === 'all' ? DEPTH_ALL : (parseInt(v, 10) || 2);
          try { localStorage.setItem('wt-json-depth', v); } catch (e) { /* 隐私模式等 */ }
          if (view === 'tree') renderTree(); else renderText();
          // 选"全部"时顺手解除长列表截断,和"展开全部"按钮保持一致
          if (v === 'all') revealAllTruncated();
          show(true, '展开层级:' + (v === 'all' ? '全部' : '第 ' + v + ' 层'));
        };
        $jdepth.addEventListener('change', onDepthChange);
        $jdepth.addEventListener('input', onDepthChange);

        // 缩进变化
        $jindent.addEventListener('change', () => {
          const v = $jindent.value;
          if (v === 'tab') { indent = 1; indentChar = '\t'; }
          else { indent = parseInt(v, 10) || 2; indentChar = ' '; }
          if ((lastFn === 'fmt' || lastFn === 'fmt4') && $i.value.trim()) {
            runLastFn();
          } else if (currentValue !== undefined) {
            if (view === 'tree') renderTree(); else renderText();
          }
        });

        // 示例加载(目前只有一个示例,直接固定加载;若以后多示例再改回下拉/菜单)
        const $loadSample = root.querySelector('[data-act="load-sample"]');
        $loadSample.addEventListener('click', () => {
          $i.value = JSON.stringify(samples.api, null, indentChar.repeat(indent));
          lastFn = 'fmt';
          fmt();
        });

        // 树内搜索
        // 过滤词变化统一收口:有词时先解除截断(保证命中项可见),
        // 清空词时重渲树,恢复"前 50 项 + 显示全部"的截断
        const setFilter = (val) => {
          const prev = filter.trim();
          filter = val;
          const now = filter.trim();
          if (now) {
            if (!prev) revealAllTruncated();
            applyFilter();
          } else if (prev) {
            if (view === 'tree') renderTree(); else renderText();
          } else {
            applyFilter();
          }
        };
        $jsearch.addEventListener('input', () => setFilter($jsearch.value));
        $jsearch.addEventListener('keydown', (ev) => {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            gotoMatch(matchIndex + (ev.shiftKey ? -1 : 1));
          } else if (ev.key === 'Escape') {
            ev.stopPropagation();
            $jsearch.value = '';
            setFilter('');
            $jsearch.blur();
          }
        });
        $jsearchPrev.addEventListener('click', () => gotoMatch(matchIndex - 1));
        $jsearchNext.addEventListener('click', () => gotoMatch(matchIndex + 1));
        $jsearchClear.addEventListener('click', () => {
          $jsearch.value = '';
          setFilter('');
          $jsearch.focus();
        });

        // ---- 搜索替换(作用于命中的 key 和字符串值;不改动数字/布尔等字面量) ----
        const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const replaceRegex = () => {
          const terms = filter.trim().split(/\s+/).filter(Boolean);
          if (!terms.length) return null;
          return new RegExp(terms.map(escapeRe).join('|'), 'gi');
        };
        // 深度遍历:替换所有对象的 key 和字符串值,返回 { next, replaced, skipped }
        const replaceDeep = (v, re, to) => {
          let replaced = 0, skipped = 0;
          const countHits = (s) => { re.lastIndex = 0; const n = (s.match(re) || []).length; re.lastIndex = 0; return n; };
          const walk = (val) => {
            if (Array.isArray(val)) return val.map(walk);
            if (val && typeof val === 'object') {
              const out = {};
              for (const k of Object.keys(val)) {
                let nk = k;
                if (typeof k === 'string' && re.test(k)) {
                  const hits = countHits(k);
                  const cand = k.replace(re, to);
                  if (cand !== k && Object.prototype.hasOwnProperty.call(val, cand)) {
                    skipped += hits; // 与兄弟 key 重名,保留原 key,子值照常递归
                  } else {
                    replaced += hits;
                    nk = cand;
                  }
                }
                re.lastIndex = 0;
                out[nk] = walk(val[k]);
              }
              return out;
            }
            if (typeof val === 'string' && re.test(val)) {
              const hits = countHits(val);
              re.lastIndex = 0;
              replaced += hits;
              return val.replace(re, to);
            }
            re.lastIndex = 0;
            return val;
          };
          return { next: walk(v), replaced, skipped };
        };
        // 只替换当前选中单元:叶子行改它的 key/字符串值;
        // 对象单元(多词分散命中的整体)则对整个子树做替换
        const replaceCurrent = () => {
          if (!filter.trim()) { toast('请先在上方输入搜索词'); return; }
          if (lastError) { toast('✗ 请先修正 JSON 错误再替换'); return; }
          if (!matchList.length) { toast('没有命中的搜索结果'); return; }
          const re = replaceRegex();
          const to = $jreplace.value;
          const row = matchList[Math.max(0, matchIndex)];
          const path = JSON.parse(row.dataset.path || '[]');
          const parent = path.length ? getAtPath(path.slice(0, -1)) : null;
          const keyNow = path.length ? path[path.length - 1] : undefined;
          if (path.length && (parent == null || typeof parent !== 'object' || !Object.prototype.hasOwnProperty.call(parent, keyNow))) {
            toast('✗ 该节点已不存在,请重新搜索');
            return;
          }
          let changed = 0;
          if (!path.length) {
            // 根行:整棵树替换
            const r = replaceDeep(currentValue, re, to);
            currentValue = r.next;
            changed = r.replaced;
          } else if (typeof parent[keyNow] === 'object' && parent[keyNow] !== null) {
            // 对象/数组单元:子树整体替换
            const r = replaceDeep(parent[keyNow], re, to);
            parent[keyNow] = r.next;
            changed = r.replaced;
          } else {
            // 叶子行:key 重命名 + 字符串值替换
            let k = keyNow;
            if (!Array.isArray(parent) && typeof k === 'string' && re.test(k)) {
              re.lastIndex = 0;
              const nk = k.replace(re, to);
              if (nk !== k) {
                if (Object.prototype.hasOwnProperty.call(parent, nk)) {
                  toast('✗ 目标 key 已存在:' + nk);
                  return;
                }
                parent[nk] = parent[k];
                delete parent[k];
                k = nk;
                changed++;
              }
            }
            if (typeof parent[k] === 'string') {
              re.lastIndex = 0;
              const nv = parent[k].replace(re, to);
              if (nv !== parent[k]) { parent[k] = nv; changed++; }
            }
          }
          if (!changed) { toast('当前命中没有可替换的 key/字符串值'); return; }
          syncAfterTreeEdit('✓ 已替换 ' + changed + ' 处');
        };
        const replaceAllMatches = () => {
          if (!filter.trim()) { toast('请先在上方输入搜索词'); return; }
          if (lastError) { toast('✗ 请先修正 JSON 错误再替换'); return; }
          if (currentValue === undefined) { toast('没有可替换的内容'); return; }
          const re = replaceRegex();
          const to = $jreplace.value;
          const { next, replaced, skipped } = replaceDeep(currentValue, re, to);
          if (!replaced) { toast('没有命中的内容可替换'); return; }
          currentValue = next;
          syncAfterTreeEdit('✓ 已替换 ' + replaced + ' 处' + (skipped ? '(跳过 ' + skipped + ' 处重名 key)' : ''));
        };

        // 初始:应用字号,有内容先格式化,空内容显示占位
        applyFontSize();
        if ($i.value.trim()) runLastFn();
        else {
          if (view === 'tree') renderTree();
          renderStats('', undefined);
        }

        // 按钮委托
        root.addEventListener('click', e => {
          const a = e.target.dataset.act;
          if (!a) return;
          if (a === 'clear') {
            $i.value = ''; currentValue = undefined; resultText = null;
            renderError(null);
            $s.style.display = 'none';
            lastFn = 'fmt';
            lastConvExt = null;
            if (view === 'tree') renderTree(); else renderText();
            renderStats('', undefined);
          } else if (a === 'copy') {
            copyTextWithBtn(outputText(), e.target);
          } else if (a === 'swap') {
            const txt = outputText();
            if (txt) {
              $i.value = txt;
              $i.dispatchEvent(new Event('input'));
            }
          } else if (a === 'expand') {
            setAllFolded(false);
          } else if (a === 'collapse') {
            setAllFolded(true);
          } else if (a === 'view-tree') {
            setView('tree');
          } else if (a === 'view-text') {
            setView('text');
          } else if (a === 'goto-error') {
            jumpToError();
          } else if (a === 'download') {
            downloadResult();
          } else if (a === 'to-uni') {
            toUni();
          } else if (a === 'from-uni') {
            fromUni();
          } else if (a === 'to-get') {
            toGet();
          } else if (a === 'convert') {
            convert();
          } else if (a === 'replace-one') {
            replaceCurrent();
          } else if (a === 'replace-all') {
            replaceAllMatches();
          } else if (a === 'fs-inc') {
            setFontSize(fontSize + 1);
          } else if (a === 'fs-dec') {
            setFontSize(fontSize - 1);
          } else {
            lastFn = a;
            runLastFn();
          }
        });
      }
    };
  },

  /* ---------- SQL ---------- */
  sql() {
    return {
      view: () => `
        <div class="tool-header">
          <h1 class="tool-title">SQL 格式化</h1>
          <p class="tool-desc">把 SQL 关键字大写、按主语句换行美化。</p>
        </div>
        <div class="row">
          <div class="panel">
            <div class="panel-title">SQL</div>
            <div class="btn-row panel-toolbar" style="flex-wrap:wrap; gap:6px;">
              <button class="btn btn-primary" data-act="fmt">格式化</button>
              <button class="btn" data-act="min">压缩</button>
              <button class="btn" data-act="clear">清空</button>
              <button class="btn" data-act="copy">复制</button>
            </div>
            <div class="input-area"><textarea class="textarea mono" id="sqlin">select id, name, email from users where status='active' and created_at > '2024-01-01' order by id desc limit 10</textarea></div>
          </div>
          <div class="panel">
            <div class="panel-title">结果</div>
            <div class="input-area"><textarea class="textarea mono" id="sqlout"></textarea></div>
          </div>
        </div>
      `,
      bind(root) {
        const KW = ['select','from','where','and','or','not','in','as','on','join','left','right','inner','outer','full','group','by','order','having','limit','offset','union','insert','into','values','update','set','delete','create','table','alter','drop','index','view','case','when','then','else','end','is','null','like','between','exists','distinct','count','sum','avg','min','max','with','returning','primary','key','foreign','references','default','check','unique','if','begin','commit','rollback','truncate','declare','cursor','fetch','open','close','true','false'];
        const fmt = (s) => {
          const upper = s.replace(/\b([a-zA-Z_]+)\b/g, m => KW.includes(m.toLowerCase()) ? m.toUpperCase() : m);
          const breaks = ['SELECT','FROM','WHERE','GROUP BY','ORDER BY','HAVING','LIMIT','OFFSET','UNION','INSERT INTO','VALUES','UPDATE','SET','DELETE FROM','JOIN','LEFT JOIN','RIGHT JOIN','INNER JOIN','OUTER JOIN','FULL JOIN','ON','WITH','RETURNING'];
          breaks.sort((a,b) => b.length - a.length);
          let out = ' ' + upper + ' ';
          breaks.forEach(kw => {
            out = out.replace(new RegExp('\\s' + kw + '\\s', 'g'), '\n' + kw);
          });
          out = out.replace(/,\s*/g, ',\n  ').replace(/\n\s*\n/g, '\n').trim();
          return out;
        };
        const min = (s) => s.replace(/\s+/g, ' ').replace(/\s*([(),;])\s*/g, '$1').trim();
        const $i = root.querySelector('#sqlin');
        const $o = root.querySelector('#sqlout');
        root.addEventListener('click', e => {
          const a = e.target.dataset.act;
          if (a === 'fmt') $o.value = fmt($i.value);
          else if (a === 'min') $o.value = min($i.value);
          else if (a === 'clear') { $i.value = ''; $o.value = ''; }
          else if (a === 'copy') copyTextWithBtn($o.value, e.target);
        });
      }
    };
  },

  /* ---------- XML ---------- */
  xml() {
    return {
      view: () => `
        <div class="tool-header">
          <h1 class="tool-title">XML 格式化</h1>
          <p class="tool-desc">XML 美化、压缩。轻量级实现（不支持注释嵌套修复等复杂场景）。</p>
        </div>
        <div class="row">
          <div class="panel">
            <div class="panel-title">XML</div>
            <div class="btn-row panel-toolbar" style="flex-wrap:wrap; gap:6px;">
              <button class="btn btn-primary" data-act="fmt">格式化</button>
              <button class="btn" data-act="min">压缩</button>
              <button class="btn" data-act="clear">清空</button>
              <button class="btn" data-act="copy">复制</button>
            </div>
            <div class="input-area"><textarea class="textarea mono" id="xmlin"><root><user name="wake" age="18"><tags><tag>tools</tag><tag>web</tag></tags></user><user name="tools" age="1"/></root></textarea></div>
          </div>
          <div class="panel">
            <div class="panel-title">结果</div>
            <div class="input-area"><textarea class="textarea mono" id="xmlout"></textarea></div>
          </div>
        </div>
      `,
      bind(root) {
        const $i = root.querySelector('#xmlin');
        const $o = root.querySelector('#xmlout');
        const fmt = (s) => {
          s = s.replace(/>\s*</g, '><').trim();
          let indent = 0;
          let first = true;
          return s.replace(/<(\/?)([^>]+?)(\/?)>/g, (_, close, body, self) => {
            // 第一个标签不要前导换行,避免首行空行
            const nl = first ? '' : '\n';
            first = false;
            if (self) {
              // 自闭合: <body/> 不改 indent
              return nl + '  '.repeat(indent) + '<' + body + '/>';
            }
            if (close) {
              indent = Math.max(0, indent - 1);
              return nl + '  '.repeat(indent) + '</' + body + '>';
            }
            // 开始标签
            const r = nl + '  '.repeat(indent) + '<' + body + '>';
            indent++;
            return r;
          });
        };
        const min = (s) => s.replace(/>\s+</g, '><').replace(/\s+/g, ' ').trim();
        root.addEventListener('click', e => {
          const a = e.target.dataset.act;
          if (a === 'fmt') $o.value = fmt($i.value);
          else if (a === 'min') $o.value = min($i.value);
          else if (a === 'clear') { $i.value = ''; $o.value = ''; }
          else if (a === 'copy') copyTextWithBtn($o.value, e.target);
        });
      }
    };
  },

  /* ---------- 文本去重 / 排序 ---------- */
  textutil() {
    return {
      view: () => `
        <div class="tool-header">
          <h1 class="tool-title">文本去重 / 排序</h1>
          <p class="tool-desc">按行处理。支持去重、排序、统计行数与字符数。</p>
        </div>
        <div class="row">
          <div class="panel">
            <div class="panel-title">输入</div>
            <div class="btn-row panel-toolbar" style="flex-wrap:wrap; gap:6px;">
              <button class="btn btn-primary" data-act="dedup">去重</button>
              <button class="btn" data-act="sort-az">A→Z 排序</button>
              <button class="btn" data-act="sort-za">Z→A 排序</button>
              <button class="btn" data-act="shuffle">随机</button>
              <button class="btn" data-act="rev">反序</button>
              <button class="btn" data-act="clear">清空</button>
            </div>
            <div class="input-area"><textarea class="textarea mono" id="tuin">banana
apple
banana
cherry
apple
date</textarea></div>
          </div>
          <div class="panel">
            <div class="panel-title">结果</div>
            <div class="input-area"><textarea class="textarea mono" id="tuout"></textarea></div>
            <div class="stats" id="tustats"></div>
            <div class="btn-row" style="margin-top:8px;">
              <button class="btn" data-act="copy">复制</button>
            </div>
          </div>
        </div>
      `,
      bind(root) {
        const $i = root.querySelector('#tuin');
        const $o = root.querySelector('#tuout');
        const $s = root.querySelector('#tustats');
        const render = (lines) => {
          $o.value = lines.join('\n');
          const dedup = new Set(lines).size;
          $s.innerHTML = `
            <div class="stat"><div class="stat-label">总行数</div><div class="stat-value">${lines.length}</div></div>
            <div class="stat"><div class="stat-label">去重行数</div><div class="stat-value">${dedup}</div></div>
            <div class="stat"><div class="stat-label">字符数</div><div class="stat-value">${$o.value.length}</div></div>
          `;
        };
        const lines = () => $i.value.split('\n');
        root.addEventListener('click', e => {
          const a = e.target.dataset.act;
          const ls = lines();
          if (a === 'dedup') render([...new Set(ls)]);
          else if (a === 'sort-az') render([...ls].sort());
          else if (a === 'sort-za') render([...ls].sort().reverse());
          else if (a === 'shuffle') {
            const arr = [...ls];
            for (let i = arr.length - 1; i > 0; i--) {
              const j = Math.floor(Math.random() * (i + 1));
              [arr[i], arr[j]] = [arr[j], arr[i]];
            }
            render(arr);
          } else if (a === 'rev') render(ls.reverse());
          else if (a === 'clear') { $i.value = ''; $o.value = ''; $s.innerHTML = ''; }
          else if (a === 'copy') copyTextWithBtn($o.value, e.target);
        });
      }
    };
  },

  /* ---------- Diff ---------- */
  diff() {
    // 共享 LCS
    const lcsDiff = (a, b) => {
      const al = a.split('\n'), bl = b.split('\n');
      const m = al.length, n = bl.length;
      const dp = Array.from({ length: m + 1 }, () => new Uint32Array(n + 1));
      for (let i = 1; i <= m; i++)
        for (let j = 1; j <= n; j++)
          dp[i][j] = al[i-1] === bl[j-1] ? dp[i-1][j-1] + 1 : Math.max(dp[i-1][j], dp[i][j-1]);
      const out = [];
      let i = m, j = n;
      while (i > 0 || j > 0) {
        if (i > 0 && j > 0 && al[i-1] === bl[j-1]) { out.unshift({ t: 'same', v: al[i-1] }); i--; j--; }
        else if (j > 0 && (i === 0 || dp[i][j-1] >= dp[i-1][j])) { out.unshift({ t: 'add', v: bl[j-1] }); j--; }
        else { out.unshift({ t: 'del', v: al[i-1] }); i--; }
      }
      return out;
    };

    // 共享:把 ops 序列拆成 side-by-side rows
    const toSideBySide = (ops) => {
      const rows = [];
      let leftLn = 0, rightLn = 0;
      let i = 0;
      while (i < ops.length) {
        const op = ops[i];
        if (op.t === 'same') {
          leftLn++; rightLn++;
          rows.push({
            left:  { ln: leftLn,  t: 'same', text: op.v },
            right: { ln: rightLn, t: 'same', text: op.v },
            gutter: '',
          });
          i++;
          continue;
        }
        const dels = [], adds = [];
        while (i < ops.length && ops[i].t !== 'same') {
          if (ops[i].t === 'del') dels.push(ops[i].v);
          else adds.push(ops[i].v);
          i++;
        }
        const max = Math.max(dels.length, adds.length);
        for (let k = 0; k < max; k++) {
          const l = dels[k], r = adds[k];
          if (l != null) leftLn++;
          if (r != null) rightLn++;
          rows.push({
            left:  l != null ? { ln: leftLn,  t: 'del', text: l } : { ln: null, t: 'empty' },
            right: r != null ? { ln: rightLn, t: 'add', text: r } : { ln: null, t: 'empty' },
            gutter: '>>',
          });
        }
      }
      return rows;
    };

    const SAMPLE_A = `function fetchData(url) {
  return fetch(url)
    .then(res => res.json())
    .then(data => data.results)
}

fetchData('/api/users')
  .then(render)`;
    const SAMPLE_B = `async function fetchData(url, options = {}) {
  try {
    const res = await fetch(url, options);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return await res.json();
  } catch (err) {
    console.error('fetch failed:', err);
    throw err;
  }
}

try {
  const data = await fetchData('/api/users');
  render(data);
} catch (e) {
  showError(e);
}`;

    return {
      view: () => `
        <div class="tool-header">
          <h1 class="tool-title">代码对比</h1>
          <p class="tool-desc">LCS 逐行比较两段文本。两种视图:并排(IDE 风格,行号+差异指示器)、流式(git 风格 +/-)。</p>
        </div>
        <div class="diff-toolbar">
          <div class="diff-toolbar-actions">
            <button class="btn btn-sm" data-act="swap" title="交换两侧内容">↔ 交换</button>
            <button class="btn btn-sm" data-act="clear" title="清空两侧">清空</button>
            <button class="btn btn-sm" data-act="copy" title="复制 diff 到剪贴板">复制 diff</button>
            <label class="diff-ignore"><input type="checkbox" id="diffIgnoreWs" /> 忽略空白</label>
          </div>
          <div class="diff-view-toggle" role="tablist">
            <button class="diff-view-btn" data-view="side" title="IDE 风格并排对比">并排</button>
            <button class="diff-view-btn" data-view="unified" title="git 风格流式对比">流式</button>
          </div>
          <div class="diff-summary" id="diffSummary"></div>
        </div>

        <div class="diff-panel" id="diffPanelSide">
          <div class="diff-input-row">
            <div class="diff-ln-spacer"></div>
            <textarea class="diff-input-merged mono" id="diffA" spellcheck="false" placeholder="左侧原文…"></textarea>
            <div class="diff-gutter"></div>
            <div class="diff-ln-spacer"></div>
            <textarea class="diff-input-merged mono" id="diffB" spellcheck="false" placeholder="右侧修改后…"></textarea>
          </div>
          <div class="diff-rows" id="diffRowsSide"></div>
        </div>

        <div class="diff-panel" id="diffPanelUnified" hidden>
          <div class="diff-input-grid">
            <textarea class="diff-input mono" id="diffAU" spellcheck="false" placeholder="原文…"></textarea>
            <textarea class="diff-input mono" id="diffBU" spellcheck="false" placeholder="修改后…"></textarea>
          </div>
          <div class="diff-pane" id="diffPane"></div>
        </div>
      `,
      bind(root) {
        const VIEW_KEY = 'wt-diff-view';
        const $A = root.querySelector('#diffA');
        const $B = root.querySelector('#diffB');
        const $AU = root.querySelector('#diffAU');
        const $BU = root.querySelector('#diffBU');
        const $rowsSide = root.querySelector('#diffRowsSide');
        const $pane = root.querySelector('#diffPane');
        const $summary = root.querySelector('#diffSummary');
        const $ignore = root.querySelector('#diffIgnoreWs');
        const $panelSide = root.querySelector('#diffPanelSide');
        const $panelUnified = root.querySelector('#diffPanelUnified');

        $A.value = $AU.value = SAMPLE_A;
        $B.value = $BU.value = SAMPLE_B;

        let view = localStorage.getItem(VIEW_KEY) || 'side';

        const syncInputs = () => {
          const a = $A.value, b = $B.value;
          if ($AU.value !== a) $AU.value = a;
          if ($BU.value !== b) $BU.value = b;
        };

        const setView = (v) => {
          view = v;
          localStorage.setItem(VIEW_KEY, v);
          $panelSide.hidden = (v !== 'side');
          $panelUnified.hidden = (v !== 'unified');
          root.querySelectorAll('[data-view]').forEach(b => {
            b.classList.toggle('active', b.dataset.view === v);
          });
          syncInputs();
          render();
        };

        let timer = null;
        const schedule = () => {
          clearTimeout(timer);
          timer = setTimeout(render, 80);
        };

        const normalize = (s) => $ignore.checked ? s.replace(/\s+/g, ' ').trim() : s;

        const renderUnified = (ops) => {
          const html = ops.map(o => {
            const cls = o.t === 'add' ? 'add' : o.t === 'del' ? 'del' : 'same';
            const prefix = o.t === 'add' ? '+ ' : o.t === 'del' ? '- ' : '  ';
            return `<div class="diff-line ${cls}">${prefix}${escapeHtml(o.v) || ' '}</div>`;
          }).join('');
          $pane.innerHTML = html || '<div class="diff-line same">没有差异</div>';
        };

        const renderSide = (rows) => {
          if (rows.length === 0) {
            $rowsSide.innerHTML = `<div class="diff-empty">在两侧输入内容,即可看到并排对比</div>`;
            return;
          }
          $rowsSide.innerHTML = rows.map(r => {
            const lnA = r.left.ln ?? '';
            const lnB = r.right.ln ?? '';
            const clsA = `diff-content diff-${r.left.t}`;
            const clsB = `diff-content diff-${r.right.t}`;
            const lnClsA = r.left.t === 'del' ? 'diff-ln diff-ln-del' : 'diff-ln';
            const lnClsB = r.right.t === 'add' ? 'diff-ln diff-ln-add' : 'diff-ln';
            const tA = r.left.t === 'empty' ? '' : (escapeHtml(r.left.text) || '\u00A0');
            const tB = r.right.t === 'empty' ? '' : (escapeHtml(r.right.text) || '\u00A0');
            const g = r.gutter || '\u00A0';
            const rowCls = r.gutter ? 'diff-row diff-row-diff' : 'diff-row';
            return `<div class="${rowCls}">` +
                     `<div class="${lnClsA}">${lnA}</div>` +
                     `<div class="${clsA}">${tA}</div>` +
                     `<div class="diff-gutter">${g}</div>` +
                     `<div class="${lnClsB}">${lnB}</div>` +
                     `<div class="${clsB}">${tB}</div>` +
                   `</div>`;
          }).join('');
        };

        const render = () => {
          syncInputs();
          const ops = lcsDiff(normalize($A.value), normalize($B.value));
          if (view === 'side') renderSide(toSideBySide(ops));
          else renderUnified(ops);
          const addCnt = ops.filter(o => o.t === 'add').length;
          const delCnt = ops.filter(o => o.t === 'del').length;
          $summary.innerHTML =
            `<span class="diff-stat"><b>${ops.length}</b> 行</span>` +
            `<span class="diff-stat diff-stat-add">+ <b>${addCnt}</b> 新增</span>` +
            `<span class="diff-stat diff-stat-del">− <b>${delCnt}</b> 删除</span>`;
        };

        [$A, $B, $AU, $BU].forEach(el => el.addEventListener('input', schedule));
        $ignore.addEventListener('change', render);

        root.addEventListener('click', e => {
          const viewBtn = e.target.closest('[data-view]');
          if (viewBtn) { setView(viewBtn.dataset.view); return; }
          const btn = e.target.closest('[data-act]');
          if (!btn) return;
          const a = btn.dataset.act;
          if (a === 'swap') {
            [$A.value, $B.value] = [$B.value, $A.value];
            [$AU.value, $BU.value] = [$BU.value, $AU.value];
            render();
          } else if (a === 'clear') {
            $A.value = $B.value = $AU.value = $BU.value = '';
            render();
          } else if (a === 'copy') {
            const ops = lcsDiff(normalize($A.value), normalize($B.value));
            let lines;
            if (view === 'side') {
              lines = [];
              toSideBySide(ops).forEach(r => {
                if (r.left.t === 'same')  lines.push('  ' + r.left.text);
                else if (r.left.t === 'del')   lines.push('- ' + r.left.text);
                if (r.right.t === 'add')  lines.push('+ ' + r.right.text);
              });
            } else {
              lines = ops.map(o => {
                const prefix = o.t === 'add' ? '+ ' : o.t === 'del' ? '- ' : '  ';
                return prefix + (o.v || '');
              });
            }
            copyTextWithBtn(lines.join('\n'), btn);
          }
        });

        setView(view);
      }
    };
  },

  /* ---------- 正则测试 ---------- */
  regex() {
    return {
      view: () => `
        <div class="tool-header">
          <h1 class="tool-title">正则测试</h1>
          <p class="tool-desc">实时高亮匹配项，支持捕获组。包含中文需要加 <code>/u</code> 标志。</p>
        </div>
        <div class="panel">
          <div class="field">
            <label class="field-label">正则表达式</label>
            <input class="input mono" id="rpat" value="(\\d{4})-(\\d{2})-(\\d{2})" />
          </div>
          <div class="row-3">
            <div class="field">
              <label class="field-label">标志</label>
              <input class="input mono" id="rflag" value="g" />
            </div>
            <div class="field">
              <label class="field-label">匹配数</label>
              <div class="output" id="rcount">0</div>
            </div>
            <div class="field" style="display:flex;align-items:flex-end;">
              <label class="switch">
                <input type="checkbox" id="rinsensitive" />
                <span class="switch-track"></span>
                <span class="switch-label">不区分大小写</span>
              </label>
            </div>
          </div>
        </div>
        <div class="panel">
          <div class="panel-title">测试文本</div>
          <div class="btn-row panel-toolbar" style="flex-wrap:wrap; gap:6px;">
            <button class="btn" data-act="clear">清空</button>
          </div>
          <div class="input-area"><textarea class="textarea mono" id="rtxt">记录：
2024-01-15 项目启动
2024-03-20 完成 MVP
2025-12-31 上线计划
时间：2026-06-05</textarea></div>
        </div>
        <div class="panel">
          <div class="panel-title">高亮结果</div>
          <div class="output" id="rhil" style="min-height:80px;white-space:pre-wrap;"></div>
          <div class="panel-title" style="margin-top:16px;">捕获组</div>
          <div class="output" id="rgroups" style="min-height:60px;"></div>
        </div>
      `,
      bind(root) {
        const update = () => {
          const pat = root.querySelector('#rpat').value;
          const flag = root.querySelector('#rflag').value + (root.querySelector('#rinsensitive').checked ? 'i' : '');
          const txt = root.querySelector('#rtxt').value;
          try {
            const re = new RegExp(pat, flag);
            const matches = [...txt.matchAll(re)];
            root.querySelector('#rcount').textContent = matches.length;
            const hil = txt.replace(re, m => `[[${m}]]`);
            root.querySelector('#rhil').innerHTML = escapeHtml(hil).replace(/\[\[(.+?)\]\]/g, '<mark style="background:#ffe58f;color:#000;padding:0 2px;border-radius:2px;">$1</mark>');
            const groups = matches.map((m, idx) =>
              `#${idx+1}: ${escapeHtml(m[0])}\n` +
              m.slice(1).map((g, i) => `   group[${i+1}]: ${escapeHtml(g || '(空)')}`).join('\n')
            ).join('\n');
            root.querySelector('#rgroups').textContent = groups || '— 无匹配 —';
          } catch (e) {
            root.querySelector('#rcount').textContent = '×';
            root.querySelector('#rhil').innerHTML = `<span style="color:var(--danger)">正则错误：${escapeHtml(e.message)}</span>`;
            root.querySelector('#rgroups').textContent = '—';
          }
        };
        ['rpat','rflag','rtxt','rinsensitive'].forEach(id => {
          root.querySelector('#' + id).addEventListener('input', update);
        });
        root.addEventListener('click', e => {
          if (e.target.dataset.act === 'clear') { root.querySelector('#rtxt').value = ''; update(); }
        });
        update();
      }
    };
  },

  /* ---------- String (字符串工具合集) ---------- */
  string() {
    return {
      view: () => `
        <div class="tool-header">
          <h1 class="tool-title">字符串工具</h1>
          <p class="tool-desc">常用字符串操作集合：长度统计、反转、重复、填充、替换、大小写。所有结果实时计算。</p>
        </div>

        <div class="panel">
          <div class="panel-title">输入</div>
          <div class="input-area"><textarea class="textarea mono" id="stin">Hello, 世界！👋🌏</textarea></div>
        </div>

        <div class="panel">
          <div class="panel-title">长度统计</div>
          <div class="stats" id="st-stats"></div>
        </div>

        <div class="panel">
          <div class="panel-title">反转</div>
          <div class="field">
            <label class="switch">
              <input type="checkbox" id="st-rev-bytes" />
              <span class="switch-track"></span>
              <span class="switch-label">按字节反转（UTF-8，可能乱码）</span>
            </label>
          </div>
          <div class="output mono" id="st-rev">—</div>
          <div class="btn-row">
            <button class="btn" data-act="copy-rev">复制</button>
          </div>
        </div>

        <div class="panel">
          <div class="panel-title">重复</div>
          <div class="row-3">
            <div class="field">
              <label class="field-label">次数 N</label>
              <input class="input" type="number" id="st-rep-n" value="3" min="0" max="1000" />
            </div>
            <div class="field" style="display:flex;align-items:flex-end;">
              <label class="switch">
                <input type="checkbox" id="st-rep-sep" />
                <span class="switch-track"></span>
                <span class="switch-label">换行分隔</span>
              </label>
            </div>
          </div>
          <div class="output mono" id="st-rep" style="min-height:60px;">—</div>
          <div class="btn-row">
            <button class="btn" data-act="copy-rep">复制</button>
          </div>
        </div>

        <div class="panel">
          <div class="panel-title">填充（padStart / padEnd）</div>
          <div class="row-3">
            <div class="field">
              <label class="field-label">目标长度</label>
              <input class="input" type="number" id="st-pad-len" value="20" min="0" max="100000" />
            </div>
            <div class="field">
              <label class="field-label">填充字符</label>
              <input class="input mono" id="st-pad-ch" value=" " maxlength="10" />
            </div>
            <div class="field">
              <label class="field-label">方向</label>
              <select class="select" id="st-pad-dir">
                <option value="end" selected>右填充 padEnd</option>
                <option value="start">左填充 padStart</option>
              </select>
            </div>
          </div>
          <div class="output mono" id="st-pad">—</div>
          <div class="btn-row">
            <button class="btn" data-act="copy-pad">复制</button>
          </div>
        </div>

        <div class="panel">
          <div class="panel-title">替换（replaceAll）</div>
          <div class="row-3">
            <div class="field">
              <label class="field-label">查找</label>
              <input class="input mono" id="st-rep-find" value="world" placeholder="要查找的子串..." />
            </div>
            <div class="field">
              <label class="field-label">替换为</label>
              <input class="input mono" id="st-rep-with" value="Wake" placeholder="替换成..." />
            </div>
            <div class="field" style="display:flex;align-items:flex-end;gap:18px;flex-wrap:wrap;">
              <label class="switch">
                <input type="checkbox" id="st-rep-regex" />
                <span class="switch-track"></span>
                <span class="switch-label">正则模式（含捕获组 <code>$1 $2</code>）</span>
              </label>
              <label class="switch">
                <input type="checkbox" id="st-rep-icase" />
                <span class="switch-track"></span>
                <span class="switch-label">忽略大小写</span>
              </label>
            </div>
          </div>
          <div class="output mono" id="st-replace">—</div>
          <div class="btn-row">
            <button class="btn" data-act="copy-replace">复制</button>
          </div>
        </div>

        <div class="panel">
          <div class="panel-title">大小写转换</div>
          <div class="row-3">
            <div class="field" style="grid-column:1 / -1;">
              <label class="field-label">UPPER · 全部大写</label>
              <input class="input mono" id="st-case-upper" readonly />
            </div>
            <div class="field" style="grid-column:1 / -1;">
              <label class="field-label">lower · 全部小写</label>
              <input class="input mono" id="st-case-lower" readonly />
            </div>
            <div class="field">
              <label class="field-label">Sentence · 句首大写</label>
              <input class="input mono" id="st-case-sent" readonly />
            </div>
            <div class="field">
              <label class="field-label">Capitalize · 首字母大写</label>
              <input class="input mono" id="st-case-cap" readonly />
            </div>
            <div class="field" style="grid-column:1 / -1;">
              <label class="field-label">Title Case · 每个单词首字母大写</label>
              <input class="input mono" id="st-case-title" readonly />
            </div>
          </div>
          <div class="btn-row">
            <button class="btn" data-act="copy-upper">复制 UPPER</button>
            <button class="btn" data-act="copy-lower">复制 lower</button>
            <button class="btn" data-act="copy-sent">复制 Sentence</button>
            <button class="btn" data-act="copy-cap">复制 Capitalize</button>
            <button class="btn" data-act="copy-title">复制 Title</button>
          </div>
        </div>
      `,
      bind(root) {
        const $i = root.querySelector('#stin');

        // 长度统计
        const $stats = root.querySelector('#st-stats');
        const updateStats = () => {
          const s = $i.value;
          const bytes = new TextEncoder().encode(s).length;
          const codePoints = [...s].length;
          const lines = s === '' ? 0 : s.split('\n').length;
          const words = (s.trim().match(/\S+/g) || []).length;
          const whites = (s.match(/\s/g) || []).length;
          $stats.innerHTML = `
            <div class="stat"><div class="stat-label">字符数（length）</div><div class="stat-value">${s.length}</div></div>
            <div class="stat"><div class="stat-label">码点数（Unicode）</div><div class="stat-value">${codePoints}</div></div>
            <div class="stat"><div class="stat-label">字节数（UTF-8）</div><div class="stat-value">${bytes}</div></div>
            <div class="stat"><div class="stat-label">行数</div><div class="stat-value">${lines}</div></div>
            <div class="stat"><div class="stat-label">单词数</div><div class="stat-value">${words}</div></div>
            <div class="stat"><div class="stat-label">空白字符</div><div class="stat-value">${whites}</div></div>
          `;
        };

        // 反转
        const $revBytes = root.querySelector('#st-rev-bytes');
        const $rev = root.querySelector('#st-rev');
        const updateRev = () => {
          const s = $i.value;
          if (s === '') { $rev.textContent = '—'; return; }
          if ($revBytes.checked) {
            // 按字节反转：拿到 UTF-8 字节数组，反转，再用 fatal:false 解码
            const bytes = new TextEncoder().encode(s);
            $rev.textContent = new TextDecoder('utf-8', { fatal: false }).decode(bytes.reverse());
          } else {
            // 按 Unicode 码点反转，正确处理 emoji / surrogate pair
            $rev.textContent = [...s].reverse().join('');
          }
        };

        // 重复
        const $repN = root.querySelector('#st-rep-n');
        const $repSep = root.querySelector('#st-rep-sep');
        const $rep = root.querySelector('#st-rep');
        const updateRep = () => {
          const n = Math.min(1000, Math.max(0, parseInt($repN.value, 10) || 0));
          const s = $i.value;
          if (s === '' || n === 0) { $rep.textContent = '—'; return; }
          $rep.textContent = $repSep.checked ? Array(n).fill(s).join('\n') : s.repeat(n);
        };

        // 填充
        const $padLen = root.querySelector('#st-pad-len');
        const $padCh = root.querySelector('#st-pad-ch');
        const $padDir = root.querySelector('#st-pad-dir');
        const $pad = root.querySelector('#st-pad');
        const updatePad = () => {
          const s = $i.value;
          const len = Math.min(100000, Math.max(0, parseInt($padLen.value, 10) || 0));
          const ch = $padCh.value || ' ';
          const dir = $padDir.value;
          $pad.textContent = s === '' ? '—' : (dir === 'start' ? s.padStart(len, ch) : s.padEnd(len, ch));
        };

        // 替换
        const $repFind = root.querySelector('#st-rep-find');
        const $repWith = root.querySelector('#st-rep-with');
        const $repRegex = root.querySelector('#st-rep-regex');
        const $repIcase = root.querySelector('#st-rep-icase');
        const $replace = root.querySelector('#st-replace');
        const updateReplace = () => {
          const s = $i.value;
          const find = $repFind.value;
          if (s === '') { $replace.textContent = '—'; return; }
          if (find === '') { $replace.textContent = s; return; }
          try {
            if ($repRegex.checked) {
              const flags = 'g' + ($repIcase.checked ? 'i' : '');
              const re = new RegExp(find, flags);
              $replace.textContent = s.replace(re, $repWith.value);
            } else if ($repIcase.checked) {
              // 大小写不敏感的非正则替换：手动实现
              const out = [];
              const lowerSrc = s.toLowerCase();
              const lowerFind = find.toLowerCase();
              let i = 0;
              while (i < s.length) {
                const idx = lowerSrc.indexOf(lowerFind, i);
                if (idx === -1) { out.push(s.slice(i)); break; }
                out.push(s.slice(i, idx));
                out.push($repWith.value);
                i = idx + find.length;
              }
              $replace.textContent = out.join('');
            } else {
              $replace.textContent = s.split(find).join($repWith.value);
            }
          } catch (e) {
            $replace.textContent = '正则错误：' + e.message;
          }
        };

        // 大小写
        const $upper = root.querySelector('#st-case-upper');
        const $lower = root.querySelector('#st-case-lower');
        const $sent = root.querySelector('#st-case-sent');
        const $cap = root.querySelector('#st-case-cap');
        const $title = root.querySelector('#st-case-title');
        const updateCase = () => {
          const s = $i.value;
          $upper.value = s.toUpperCase();
          $lower.value = s.toLowerCase();
          // 句首大写：首个字母字符大写，其余不变
          $sent.value = s.replace(/^(\s*)(\p{L})/u, (_, ws, ch) => ws + ch.toUpperCase());
          // 首字母大写：只第一个字符大写（不跳过空白）
          $cap.value = s.length ? s[0].toUpperCase() + s.slice(1) : '';
          // Title Case：每个单词的首字母大写（处理 Unicode 字母）
          $title.value = s.toLowerCase().replace(/(^|[\s\p{P}]+)(\p{L})/gu, (_, sep, ch) => sep + ch.toUpperCase());
        };

        // 统一调度：input 变化触发所有实时 panel 重算
        let timer;
        const onInput = () => {
          clearTimeout(timer);
          timer = setTimeout(() => {
            updateStats();
            updateRev();
            updateRep();
            updatePad();
            updateReplace();
            updateCase();
          }, 80);
        };
        $i.addEventListener('input', onInput);

        // 反向触发：填充/替换控件变化时只重算对应 panel
        $revBytes.addEventListener('change', updateRev);
        $repN.addEventListener('input', updateRep);
        $repSep.addEventListener('change', updateRep);
        $padLen.addEventListener('input', updatePad);
        $padCh.addEventListener('input', updatePad);
        $padDir.addEventListener('change', updatePad);
        $repFind.addEventListener('input', updateReplace);
        $repWith.addEventListener('input', updateReplace);
        $repRegex.addEventListener('change', updateReplace);
        $repIcase.addEventListener('change', updateReplace);

        // 复制按钮
        root.addEventListener('click', e => {
          const a = e.target.dataset.act;
          const map = {
            'copy-rev': $rev,
            'copy-rep': $rep,
            'copy-pad': $pad,
            'copy-replace': $replace,
            'copy-upper': $upper,
            'copy-lower': $lower,
            'copy-sent': $sent,
            'copy-cap': $cap,
            'copy-title': $title,
          };
          const target = map[a];
          if (target) copyTextWithBtn(target.value !== undefined ? target.value : target.textContent, e.target);
        });

        // 初始计算
        updateStats();
        updateRev();
        updateRep();
        updatePad();
        updateReplace();
        updateCase();
      }
    };
  },

  /* ---------- UUID ---------- */
  uuid() {
    const gen = () => {
      if (crypto.randomUUID) return crypto.randomUUID();
      const b = crypto.getRandomValues(new Uint8Array(16));
      b[6] = (b[6] & 0x0f) | 0x40;
      b[8] = (b[8] & 0x3f) | 0x80;
      const h = [...b].map(x => x.toString(16).padStart(2, '0'));
      return `${h.slice(0,4).join('')}-${h.slice(4,6).join('')}-${h.slice(6,8).join('')}-${h.slice(8,10).join('')}-${h.slice(10,16).join('')}`;
    };
    return {
      view: () => `
        <div class="tool-header">
          <h1 class="tool-title">UUID 生成</h1>
          <p class="tool-desc">基于 <code>crypto.randomUUID</code>，符合 RFC 4122 v4。</p>
        </div>
        <div class="panel">
          <div class="row-3">
            <div class="field">
              <label class="field-label">数量</label>
              <input class="input" type="number" id="unum" value="5" min="1" max="500" />
            </div>
            <div class="field">
              <label class="field-label">格式</label>
              <select class="select" id="uformat">
                <option value="std">标准 (含连字符)</option>
                <option value="plain">无连字符</option>
                <option value="upper">大写</option>
                <option value="brace">花括号包裹</option>
              </select>
            </div>
            <div class="field" style="display:flex;align-items:flex-end;">
              <button class="btn btn-primary" data-act="gen" style="width:100%;">生成</button>
            </div>
          </div>
        </div>
        <div class="panel">
          <div class="panel-title">结果</div>
          <textarea class="textarea mono" id="uout" style="min-height:280px;"></textarea>
          <div class="btn-row">
            <button class="btn" data-act="copy">复制全部</button>
            <button class="btn" data-act="clear">清空</button>
          </div>
        </div>
      `,
      bind(root) {
        const $o = root.querySelector('#uout');
        const render = () => {
          const n = Math.min(500, Math.max(1, +root.querySelector('#unum').value || 1));
          const fmt = root.querySelector('#uformat').value;
          const list = Array.from({ length: n }, () => {
            let u = gen();
            if (fmt === 'plain') u = u.replace(/-/g, '');
            else if (fmt === 'upper') u = u.toUpperCase();
            else if (fmt === 'brace') u = '{' + u + '}';
            return u;
          });
          $o.value = list.join('\n');
        };
        root.addEventListener('click', e => {
          const a = e.target.dataset.act;
          if (a === 'gen') render();
          else if (a === 'copy') copyTextWithBtn($o.value, e.target);
          else if (a === 'clear') $o.value = '';
        });
        render();
      }
    };
  },

  /* ---------- Password ---------- */
  password() {
    const SETS = {
      lower: { ch: 'abcdefghijklmnopqrstuvwxyz', label: '小写字母 a-z' },
      upper: { ch: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', label: '大写字母 A-Z' },
      digit: { ch: '0123456789', label: '数字 0-9' },
      sym:   { ch: '!@#$%^&*()-_=+[]{};:,.<>?/', label: '特殊符号' },
      noAmbiguous: { ch: 'Il1O0', label: '排除易混字符' },
    };
    return {
      view: () => `
        <div class="tool-header">
          <h1 class="tool-title">随机密码生成</h1>
          <p class="tool-desc">使用密码学安全随机数（crypto.getRandomValues）。</p>
        </div>
        <div class="row">
          <div class="panel">
            <div class="field">
              <label class="field-label">长度：<span id="pwl">16</span></label>
              <input class="input" type="range" id="pwlen" min="4" max="128" value="16" />
            </div>
            <div class="field">
              <label class="field-label">字符集</label>
              <div class="checkbox-list" id="pwcset">
                ${['lower','upper','digit','sym','noAmbiguous'].map(k => `
                  <label class="chip active" data-k="${k}">
                    <input type="checkbox" ${k === 'noAmbiguous' ? '' : 'checked'} />
                    ${SETS[k].label}
                  </label>
                `).join('')}
              </div>
            </div>
            <div class="field">
              <label class="switch">
                <input type="checkbox" id="pwrequire" checked />
                <span class="switch-track"></span>
                <span class="switch-label">每类至少 1 个</span>
              </label>
            </div>
            <div class="field">
              <label class="field-label">生成数量</label>
              <input class="input" type="number" id="pwnum" value="1" min="1" max="20" />
            </div>
            <div class="btn-row">
              <button class="btn btn-primary" data-act="gen">生成</button>
            </div>
          </div>
          <div class="panel">
            <div class="panel-title">结果</div>
            <div class="input-area"><textarea class="textarea mono" id="pwout"></textarea></div>
            <div class="field" style="margin-top:8px;">
              <span class="tag" id="pwstrength"></span>
            </div>
            <div class="btn-row" style="margin-top:8px;">
              <button class="btn" data-act="copy">复制</button>
              <button class="btn" data-act="clear">清空</button>
            </div>
          </div>
        </div>
      `,
      bind(root) {
        const $l = root.querySelector('#pwl');
        const $len = root.querySelector('#pwlen');
        $len.addEventListener('input', () => $l.textContent = $len.value);
        const $o = root.querySelector('#pwout');
        const $strength = root.querySelector('#pwstrength');
        const getSets = () => {
          const chips = [...root.querySelectorAll('#pwcset .chip')];
          return chips.filter(c => {
            const checked = c.querySelector('input').checked;
            c.classList.toggle('active', checked);
            return checked;
          }).map(c => c.dataset.k);
        };
        const strength = (p) => {
          let s = 0;
          if (p.length >= 8) s++;
          if (p.length >= 12) s++;
          if (p.length >= 16) s++;
          if (/[a-z]/.test(p) && /[A-Z]/.test(p)) s++;
          if (/\d/.test(p)) s++;
          if (/[^a-zA-Z0-9]/.test(p)) s++;
          if (s <= 2) return ['弱', 'var(--danger)'];
          if (s <= 4) return ['中', 'var(--warning)'];
          return ['强', 'var(--success)'];
        };
        const genOne = (len, sets) => {
          const ambiguous = new Set(SETS.noAmbiguous.ch);
          const pools = sets.filter(s => s !== 'noAmbiguous').map(s => SETS[s].ch);
          const exclude = sets.includes('noAmbiguous');
          const all = pools.join('');
          const out = new Uint8Array(len);
          crypto.getRandomValues(out);
          let pw = '';
          for (let i = 0; i < len; i++) {
            let c;
            do { c = all[out[i] % all.length]; } while (exclude && ambiguous.has(c));
            pw += c;
          }
          // 保证每类至少一个
          if (root.querySelector('#pwrequire').checked) {
            const positions = new Uint8Array(pools.length);
            crypto.getRandomValues(positions);
            pools.forEach((pool, i) => {
              let c;
              do { c = pool[positions[i] % pool.length]; } while (exclude && ambiguous.has(c));
              const pos = positions[i] % len;
              pw = pw.slice(0, pos) + c + pw.slice(pos + 1);
            });
          }
          return pw;
        };
        const render = () => {
          const sets = getSets();
          if (sets.filter(s => s !== 'noAmbiguous').length === 0) { toast('至少选一个字符集'); return; }
          const n = Math.min(20, Math.max(1, +root.querySelector('#pwnum').value || 1));
          const len = +$len.value;
          const list = Array.from({ length: n }, () => genOne(len, sets));
          $o.value = list.join('\n');
          const [label, color] = strength(list[0] || '');
          $strength.textContent = '强度：' + label;
          $strength.style.background = color + '22';
          $strength.style.color = color;
        };
        root.addEventListener('click', e => {
          const a = e.target.dataset.act;
          if (a === 'gen') render();
          else if (a === 'copy') copyTextWithBtn($o.value, e.target);
          else if (a === 'clear') $o.value = '';
        });
        render();
      }
    };
  },

  /* ---------- Lorem ---------- */
  lorem() {
    const WORDS = 'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat duis aute irure reprehenderit voluptate velit esse cillum dolore fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum'.split(' ');
    return {
      view: () => `
        <div class="tool-header">
          <h1 class="tool-title">Lorem Ipsum 生成</h1>
          <p class="tool-desc">生成占位文本，可指定段落数和每段句数。</p>
        </div>
        <div class="panel">
          <div class="row-3">
            <div class="field">
              <label class="field-label">段落数</label>
              <input class="input" type="number" id="lpar" value="3" min="1" max="20" />
            </div>
            <div class="field">
              <label class="field-label">每段句数</label>
              <input class="input" type="number" id="lsen" value="5" min="1" max="20" />
            </div>
            <div class="field" style="display:flex;align-items:flex-end;">
              <button class="btn btn-primary" data-act="gen" style="width:100%;">生成</button>
            </div>
          </div>
        </div>
        <div class="panel">
          <div class="panel-title">结果</div>
          <div class="input-area"><textarea class="textarea mono" id="lout"></textarea></div>
          <div class="btn-row" style="margin-top:8px;">
            <button class="btn" data-act="copy">复制</button>
          </div>
        </div>
      `,
      bind(root) {
        const $o = root.querySelector('#lout');
        const sent = () => {
          const n = 6 + Math.floor(Math.random() * 10);
          const words = [];
          for (let i = 0; i < n; i++) words.push(WORDS[Math.floor(Math.random() * WORDS.length)]);
          words[0] = words[0][0].toUpperCase() + words[0].slice(1);
          return words.join(' ') + '.';
        };
        const render = () => {
          const p = +root.querySelector('#lpar').value;
          const s = +root.querySelector('#lsen').value;
          const out = [];
          for (let i = 0; i < p; i++) {
            const para = [];
            for (let j = 0; j < s; j++) para.push(sent());
            out.push(para.join(' '));
          }
          $o.value = out.join('\n\n');
        };
        root.addEventListener('click', e => {
          const a = e.target.dataset.act;
          if (a === 'gen') render();
          else if (a === 'copy') copyTextWithBtn($o.value, e.target);
        });
        render();
      }
    };
  },

  /* ---------- Color ---------- */
  color() {
    const hex2rgb = (h) => {
      h = h.replace('#', '');
      if (h.length === 3) h = h.split('').map(c => c + c).join('');
      if (!/^[0-9a-fA-F]{6}$/.test(h)) return null;
      return [parseInt(h.slice(0,2),16), parseInt(h.slice(2,4),16), parseInt(h.slice(4,6),16)];
    };
    const rgb2hex = ([r,g,b]) => '#' + [r,g,b].map(v => Math.round(v).toString(16).padStart(2,'0')).join('');
    const rgb2hsl = ([r,g,b]) => {
      r/=255; g/=255; b/=255;
      const max = Math.max(r,g,b), min = Math.min(r,g,b);
      let h, s, l = (max+min)/2;
      if (max === min) { h = s = 0; }
      else {
        const d = max - min;
        s = l > 0.5 ? d/(2-max-min) : d/(max+min);
        switch(max) {
          case r: h = (g-b)/d + (g<b?6:0); break;
          case g: h = (b-r)/d + 2; break;
          case b: h = (r-g)/d + 4; break;
        }
        h *= 60;
      }
      return [Math.round(h), Math.round(s*100), Math.round(l*100)];
    };
    const hsl2rgb = ([h,s,l]) => {
      s/=100; l/=100;
      const c = (1 - Math.abs(2*l - 1)) * s;
      const x = c * (1 - Math.abs((h/60) % 2 - 1));
      const m = l - c/2;
      let r=0,g=0,b=0;
      if (h < 60) [r,g,b] = [c,x,0];
      else if (h < 120) [r,g,b] = [x,c,0];
      else if (h < 180) [r,g,b] = [0,c,x];
      else if (h < 240) [r,g,b] = [0,x,c];
      else if (h < 300) [r,g,b] = [x,0,c];
      else [r,g,b] = [c,0,x];
      return [Math.round((r+m)*255), Math.round((g+m)*255), Math.round((b+m)*255)];
    };
    return {
      view: () => `
        <div class="tool-header">
          <h1 class="tool-title">颜色值转换</h1>
          <p class="tool-desc">HEX / RGB / HSL 互转，附带色板预览。</p>
        </div>
        <div class="panel">
          <div class="row-3">
            <div class="field">
              <label class="field-label">HEX</label>
              <div style="display:flex;gap:8px;">
                <input class="input mono" id="chex" value="#1677ff" style="flex:1;" />
                <div class="color-swatch" id="cswatch"></div>
              </div>
            </div>
            <div class="field">
              <label class="field-label">RGB</label>
              <input class="input mono" id="crgb" value="rgb(22, 119, 255)" />
            </div>
            <div class="field">
              <label class="field-label">HSL</label>
              <input class="input mono" id="chsl" value="hsl(217, 100%, 54%)" />
            </div>
          </div>
          <div class="btn-row">
            <button class="btn" data-act="random">随机颜色</button>
            <button class="btn" data-act="copy-hex">复制 HEX</button>
            <button class="btn" data-act="copy-rgb">复制 RGB</button>
            <button class="btn" data-act="copy-hsl">复制 HSL</button>
          </div>
        </div>
        <div class="panel">
          <div class="panel-title">色板</div>
          <div id="cpal" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(80px,1fr));gap:6px;"></div>
        </div>
      `,
      bind(root) {
        const $hex = root.querySelector('#chex');
        const $rgb = root.querySelector('#crgb');
        const $hsl = root.querySelector('#chsl');
        const $sw = root.querySelector('#cswatch');
        const PALETTE = [
          '#1677ff','#722ed1','#eb2f96','#f5222d','#fa8c16',
          '#faad14','#a0d911','#52c41a','#13c2c2','#1890ff',
          '#000000','#ffffff','#8c8c8c','#595959','#262626',
          '#ffc1cc','#b5ead7','#c7ceea','#ffdac1','#ff9aa2'
        ];
        const $pal = root.querySelector('#cpal');
        $pal.innerHTML = PALETTE.map(c => `<div class="ascii-cell" data-c="${c}" style="background:${c};color:${parseInt(c.slice(1),16) > 0xaaaaaa ? '#000' : '#fff'};">
          <div class="char" style="color:inherit;">${c.toUpperCase()}</div>
        </div>`).join('');
        const update = (rgb) => {
          if (!rgb || rgb.some(v => isNaN(v))) return;
          const hex = rgb2hex(rgb);
          const [h,s,l] = rgb2hsl(rgb);
          $hex.value = hex;
          $rgb.value = `rgb(${rgb.join(', ')})`;
          $hsl.value = `hsl(${h}, ${s}%, ${l}%)`;
          $sw.style.background = hex;
        };
        const fromHex = () => {
          const rgb = hex2rgb($hex.value);
          if (rgb) update(rgb); else toast('无效的 HEX');
        };
        const fromRgb = () => {
          const m = $rgb.value.match(/(\d+)\D+(\d+)\D+(\d+)/);
          if (m) update([+m[1], +m[2], +m[3]]); else toast('无效的 RGB');
        };
        const fromHsl = () => {
          const m = $hsl.value.match(/(\d+)\D+(\d+)%?\D+(\d+)%?/);
          if (m) update(hsl2rgb([+m[1], +m[2], +m[3]])); else toast('无效的 HSL');
        };
        $hex.addEventListener('change', fromHex);
        $rgb.addEventListener('change', fromRgb);
        $hsl.addEventListener('change', fromHsl);
        $pal.addEventListener('click', e => {
          const c = e.target.closest('[data-c]');
          if (c) { $hex.value = c.dataset.c; fromHex(); }
        });
        root.addEventListener('click', e => {
          const a = e.target.dataset.act;
          if (a === 'random') { $hex.value = '#' + Math.floor(Math.random() * 0xffffff).toString(16).padStart(6,'0'); fromHex(); }
          else if (a === 'copy-hex') copyTextWithBtn($hex.value, e.target);
          else if (a === 'copy-rgb') copyTextWithBtn($rgb.value, e.target);
          else if (a === 'copy-hsl') copyTextWithBtn($hsl.value, e.target);
        });
      }
    };
  },

  /* ---------- Radix ---------- */
  radix() {
    return {
      view: () => `
        <div class="tool-header">
          <h1 class="tool-title">进制转换</h1>
          <p class="tool-desc">2 ~ 36 进制互转，支持小数。</p>
        </div>
        <div class="panel">
          <div class="row-3">
            <div class="field" style="grid-column:1 / -1;">
              <label class="field-label">输入数字</label>
              <input class="input mono" id="rval" value="255" />
            </div>
            <div class="field">
              <label class="field-label">输入进制</label>
              <input class="input" type="number" id="rfrom" value="10" min="2" max="36" />
            </div>
            <div class="field">
              <label class="field-label">目标进制</label>
              <input class="input" type="number" id="rto" value="16" min="2" max="36" />
            </div>
            <div class="field" style="display:flex;align-items:flex-end;">
              <button class="btn btn-primary" data-act="conv" style="width:100%;">转换</button>
            </div>
          </div>
        </div>
        <div class="panel">
          <div class="panel-title">结果（自动展示 2/8/10/16）</div>
          <div class="output" id="rout"></div>
          <div class="btn-row">
            <button class="btn" data-act="copy">复制当前</button>
          </div>
        </div>
      `,
      bind(root) {
        const $v = root.querySelector('#rval');
        const $from = root.querySelector('#rfrom');
        const $to = root.querySelector('#rto');
        const $o = root.querySelector('#rout');
        const render = () => {
          const val = $v.value.trim();
          const f = +$from.value, t = +$to.value;
          if (!val) { $o.textContent = ''; return; }
          try {
            // 小数处理
            const [int, frac] = val.split('.');
            const decInt = parseInt(int || '0', f);
            if (isNaN(decInt)) throw new Error('无效输入');
            let decFrac = 0;
            if (frac) {
              decFrac = frac.split('').reduce((acc, c) => {
                const d = parseInt(c, f);
                if (isNaN(d)) throw new Error('无效字符');
                return acc * f + d;
              }, 0) / Math.pow(f, frac.length);
            }
            const dec = decInt + decFrac;
            const toBase = (n, b) => {
              if (n === 0) return '0';
              const digits = '0123456789abcdefghijklmnopqrstuvwxyz';
              let out = '';
              let v = Math.floor(n);
              while (v > 0) { out = digits[v % b] + out; v = Math.floor(v / b); }
              if (n !== Math.floor(n)) {
                let f = n - Math.floor(n);
                out += '.';
                for (let i = 0; i < 10 && f > 0; i++) {
                  f *= b;
                  out += digits[Math.floor(f)];
                  f -= Math.floor(f);
                }
              }
              return out;
            };
            const lines = [
              `BIN (2):  ${toBase(dec, 2)}`,
              `OCT (8):  ${toBase(dec, 8)}`,
              `DEC (10): ${toBase(dec, 10)}`,
              `HEX (16): ${toBase(dec, 16)}`,
              '',
              `目标 (${t}): ${toBase(dec, t)}`,
            ];
            $o.textContent = lines.join('\n');
          } catch (e) { $o.textContent = '错误：' + e.message; }
        };
        $v.addEventListener('input', render);
        $from.addEventListener('input', render);
        $to.addEventListener('input', render);
        root.addEventListener('click', e => {
          if (e.target.dataset.act === 'copy') copyTextWithBtn($o.textContent, e.target);
        });
        render();
      }
    };
  },

  /* ---------- Cron ---------- */
  cron() {
    // 计算下次执行
    const next = (expr, count = 5) => {
      const parts = expr.trim().split(/\s+/);
      if (parts.length !== 5 && parts.length !== 6) throw new Error('需要 5 或 6 段（分 时 日 月 周 [年]）');
      const [m, h, d, mo, w, y] = parts;
      const results = [];
      let t = new Date();
      t.setSeconds(0, 0);
      t.setMinutes(t.getMinutes() + 1);
      let safety = 0;
      const LIMIT = 366 * 24 * 60; // 最多向前扫一年，防止永不匹配的表达式长时间卡死页面
      while (results.length < count && safety < LIMIT) {
        safety++;
        const mm = t.getMinutes(), hh = t.getHours(), dd = t.getDate(), mmm = t.getMonth() + 1, ww = t.getDay();
        if (match(m, mm) && match(h, hh) && match(d, dd) && match(mo, mmm) && match(w, ww) && (y === undefined || match(y, t.getFullYear()))) {
          results.push(new Date(t));
        }
        t.setMinutes(t.getMinutes() + 1);
      }
      if (results.length === 0) throw new Error('未来一年内没有匹配的执行时间：表达式可能永不匹配（如 2 月 30 日），或执行时间在一年之外（如指定了较远年份）');
      return results;
    };
    const match = (field, v) => {
      if (field === '*') return true;
      for (const seg of field.split(',')) {
        const [_, step = 1] = seg.split('/');
        if (seg === '*') return true;
        if (seg.includes('-')) {
          const [a, b] = seg.split('-');
          if (v >= +a && v <= +b) return true;
        } else if (seg.includes('/')) {
          const base = seg.split('/')[0];
          if (base === '*') return v % step === 0;
          if (v >= +base && (v - +base) % step === 0) return true;
        } else if (+seg === v) return true;
      }
      return false;
    };
    return {
      view: () => `
        <div class="tool-header">
          <h1 class="tool-title">Cron 表达式解析</h1>
          <p class="tool-desc">展示未来 5 次执行时间。支持 5 段（标准）和 6 段（含年）。</p>
        </div>
        <div class="panel">
          <div class="field">
            <label class="field-label">Cron 表达式</label>
            <input class="input mono" id="cexp" value="*/5 * * * *" />
          </div>
          <div class="field">
            <label class="field-label">说明</label>
            <div id="cexpdesc" class="output">—</div>
          </div>
          <div class="btn-row">
            <button class="btn" data-act="preset1">每分钟</button>
            <button class="btn" data-act="preset2">每 5 分钟</button>
            <button class="btn" data-act="preset3">每小时</button>
            <button class="btn" data-act="preset4">每天 0 点</button>
            <button class="btn" data-act="preset5">每周一 9 点</button>
            <button class="btn" data-act="preset6">每月 1 号</button>
          </div>
        </div>
        <div class="panel">
          <div class="panel-title">未来 5 次执行</div>
          <div id="cnext" class="output" style="min-height:160px;">—</div>
        </div>
      `,
      bind(root) {
        const $e = root.querySelector('#cexp');
        const $d = root.querySelector('#cexpdesc');
        const $n = root.querySelector('#cnext');
        const DESCS = [
          { p: ['*/5 * * * *', '每 5 分钟'] },
        ];
        const descFor = (e) => {
          const presets = {
            '* * * * *': '每分钟',
            '*/5 * * * *': '每 5 分钟',
            '0 * * * *': '每小时',
            '0 0 * * *': '每天 0 点',
            '0 9 * * 1': '每周一 9 点',
            '0 0 1 * *': '每月 1 号 0 点',
          };
          return presets[e] || '自定义表达式';
        };
        const render = () => {
          $d.textContent = descFor($e.value.trim());
          try {
            const list = next($e.value, 5);
            $n.textContent = list.length
              ? list.map((d, i) => `#${i+1}  ${formatDate(d, 'YYYY-MM-DD HH:mm')}  (${['日','一','二','三','四','五','六'][d.getDay()]})`).join('\n')
              : '— 未匹配到执行时间 —';
          } catch (e) { $n.textContent = '错误：' + e.message; }
        };
        $e.addEventListener('input', render);
        root.addEventListener('click', e => {
          const a = e.target.dataset.act;
          const presets = {
            preset1: '* * * * *',
            preset2: '*/5 * * * *',
            preset3: '0 * * * *',
            preset4: '0 0 * * *',
            preset5: '0 9 * * 1',
            preset6: '0 0 1 * *',
          };
          if (presets[a]) { $e.value = presets[a]; render(); }
        });
        render();
      }
    };
  },

  /* ---------- ASCII ---------- */
  ascii() {
    return {
      view: () => `
        <div class="tool-header">
          <h1 class="tool-title">ASCII / Unicode 表</h1>
          <p class="tool-desc">点击单元格复制字符。</p>
        </div>
        <div class="panel">
          <div class="field">
            <label class="field-label">字符 → 编码</label>
            <input class="input" id="achar" placeholder="输入字符…" maxlength="10" />
          </div>
          <div class="output" id="ainfo">—</div>
        </div>
        <div class="panel">
          <div class="panel-title">ASCII (32–126)</div>
          <div class="ascii-grid" id="aascii"></div>
        </div>
        <div class="panel">
          <div class="panel-title">中文 Unicode 常用区 (0x4E00–0x4EFF)</div>
          <div class="ascii-grid" id="acjk" style="max-height:300px;"></div>
        </div>
      `,
      bind(root) {
        const render = () => {
          const ch = root.querySelector('#achar').value;
          if (!ch) { root.querySelector('#ainfo').textContent = '—'; return; }
          const list = [...ch].map(c => {
            const code = c.codePointAt(0);
            return `${escapeHtml(c)}  →  U+${code.toString(16).toUpperCase().padStart(4,'0')}  (${code})  UTF-8: ${[...new TextEncoder().encode(c)].map(b => b.toString(16).padStart(2,'0')).join(' ')}`;
          });
          root.querySelector('#ainfo').textContent = list.join('\n');
        };
        root.querySelector('#achar').addEventListener('input', render);
        const cell = (ch, code) => `<div class="ascii-cell" data-ch="${escapeAttr(ch)}">
          <div class="char">${escapeHtml(ch)}</div>
          <div class="code">${code > 0xFF ? 'U+' + code.toString(16).toUpperCase().padStart(4,'0') : code}</div>
        </div>`;
        const a = root.querySelector('#aascii');
        for (let i = 32; i <= 126; i++) a.insertAdjacentHTML('beforeend', cell(String.fromCharCode(i), i));
        const c = root.querySelector('#acjk');
        for (let i = 0x4E00; i <= 0x4EFF; i++) c.insertAdjacentHTML('beforeend', cell(String.fromCodePoint(i), i));
        root.addEventListener('click', e => {
          const t = e.target.closest('.ascii-cell');
          if (t) { copyText(t.dataset.ch); toast('已复制：' + t.dataset.ch); }
        });
        render();
      }
    };
  },

  /* ---------- JWT 解码 ---------- */
  jwt() {
    const b64urlDecode = (s) => {
      s = s.replace(/-/g, '+').replace(/_/g, '/');
      while (s.length % 4) s += '=';
      return decodeURIComponent(escape(atob(s)));
    };
    return {
      view: () => `
        <div class="tool-header">
          <h1 class="tool-title">JWT 解码</h1>
          <p class="tool-desc">解析 JWT 的 Header / Payload / Signature。本工具<strong>不验签</strong>，仅做结构展示。</p>
        </div>
        <div class="panel">
          <div class="panel-title">JWT Token</div>
          <div class="btn-row panel-toolbar" style="flex-wrap:wrap; gap:6px;">
            <button class="btn btn-primary" data-act="dec">解码</button>
            <button class="btn" data-act="sample">示例</button>
            <button class="btn" data-act="clear">清空</button>
          </div>
          <div class="input-area"><textarea class="textarea mono" id="jwin">eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkrDgWlod-S4reaWh-aVsCIsImlhdCI6MTUxNjIzOTAyMn0.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c</textarea></div>
        </div>
        <div class="row-3">
          <div class="panel">
            <div class="panel-title">Header</div>
            <div class="output" id="jwh">—</div>
          </div>
          <div class="panel">
            <div class="panel-title">Payload</div>
            <div class="output" id="jwp">—</div>
          </div>
          <div class="panel">
            <div class="panel-title">Signature</div>
            <div class="output" id="jws">—</div>
          </div>
        </div>
      `,
      bind(root) {
        const $i = root.querySelector('#jwin');
        const dec = () => {
          const parts = $i.value.trim().split('.');
          if (parts.length !== 3) { toast('JWT 格式错误（需要 header.payload.signature 三段）'); return; }
          try {
            const h = JSON.parse(b64urlDecode(parts[0]));
            const p = JSON.parse(b64urlDecode(parts[1]));
            root.querySelector('#jwh').textContent = JSON.stringify(h, null, 2);
            root.querySelector('#jwp').textContent = JSON.stringify(p, null, 2);
            root.querySelector('#jws').textContent = parts[2];
            toast('已解码');
          } catch (e) { toast('解码失败：' + e.message); }
        };
        root.addEventListener('click', e => {
          const a = e.target.dataset.act;
          if (a === 'dec') dec();
          else if (a === 'clear') {
            $i.value = ''; root.querySelector('#jwh').textContent = '—';
            root.querySelector('#jwp').textContent = '—'; root.querySelector('#jws').textContent = '—';
          }
        });
        dec();
      }
    };
  },

  /* ---------- Hash 生成 ---------- */
  hash() {
    // MD5 (Joseph Myers, MIT) - 简化内嵌版
    const MD5 = (str) => {
      const enc = new TextEncoder();
      const bytes = enc.encode(str);
      const n = bytes.length;
      const x = new Uint32Array((((n + 8) >>> 6) + 1) << 4);
      for (let i = 0; i < n; i++) x[i >> 2] |= bytes[i] << ((i % 4) << 3);
      x[n >> 2] |= 0x80 << ((n % 4) << 3);
      x[x.length - 2] = n * 8;
      const addUnsigned = (x, y) => {
        const lsw = (x & 0xFFFF) + (y & 0xFFFF);
        const msw = (x >> 16) + (y >> 16) + (lsw >> 16);
        return (msw << 16) | (lsw & 0xFFFF);
      };
      const F = (x, y, z) => (x & y) | (~x & z);
      const G = (x, y, z) => (x & z) | (y & ~z);
      const H = (x, y, z) => x ^ y ^ z;
      const I = (x, y, z) => y ^ (x | ~z);
      const FF = (a, b, c, d, x, s, t) => addUnsigned((a = addUnsigned(addUnsigned(a, F(b, c, d)), addUnsigned(x, t))) << s | a >>> (32 - s), b);
      const GG = (a, b, c, d, x, s, t) => addUnsigned((a = addUnsigned(addUnsigned(a, G(b, c, d)), addUnsigned(x, t))) << s | a >>> (32 - s), b);
      const HH = (a, b, c, d, x, s, t) => addUnsigned((a = addUnsigned(addUnsigned(a, H(b, c, d)), addUnsigned(x, t))) << s | a >>> (32 - s), b);
      const II = (a, b, c, d, x, s, t) => addUnsigned((a = addUnsigned(addUnsigned(a, I(b, c, d)), addUnsigned(x, t))) << s | a >>> (32 - s), b);
      let a = 0x67452301, b = 0xEFCDAB89, c = 0x98BADCFE, d = 0x10325476;
      for (let i = 0; i < x.length; i += 16) {
        const oa = a, ob = b, oc = c, od = d;
        a = FF(a, b, c, d, x[i], 7, -680876936);
        d = FF(d, a, b, c, x[i + 1], 12, -389564586);
        c = FF(c, d, a, b, x[i + 2], 17, 606105819);
        b = FF(b, c, d, a, x[i + 3], 22, -1044525330);
        a = FF(a, b, c, d, x[i + 4], 7, -176418897);
        d = FF(d, a, b, c, x[i + 5], 12, 1200080426);
        c = FF(c, d, a, b, x[i + 6], 17, -1473231341);
        b = FF(b, c, d, a, x[i + 7], 22, -45705983);
        a = FF(a, b, c, d, x[i + 8], 7, 1770035416);
        d = FF(d, a, b, c, x[i + 9], 12, -1958414417);
        c = FF(c, d, a, b, x[i + 10], 17, -42063);
        b = FF(b, c, d, a, x[i + 11], 22, -1990404162);
        a = FF(a, b, c, d, x[i + 12], 7, 1804603682);
        d = FF(d, a, b, c, x[i + 13], 12, -40341101);
        c = FF(c, d, a, b, x[i + 14], 17, -1502002290);
        b = FF(b, c, d, a, x[i + 15], 22, 1236535329);
        a = GG(a, b, c, d, x[i + 1], 5, -165796510);
        d = GG(d, a, b, c, x[i + 6], 9, -1069501632);
        c = GG(c, d, a, b, x[i + 11], 14, 643717713);
        b = GG(b, c, d, a, x[i], 20, -373897302);
        a = GG(a, b, c, d, x[i + 5], 5, -701558691);
        d = GG(d, a, b, c, x[i + 10], 9, 38016083);
        c = GG(c, d, a, b, x[i + 15], 14, -660478335);
        b = GG(b, c, d, a, x[i + 4], 20, -405537848);
        a = GG(a, b, c, d, x[i + 9], 5, 568446438);
        d = GG(d, a, b, c, x[i + 14], 9, -1019803690);
        c = GG(c, d, a, b, x[i + 3], 14, -187363961);
        b = GG(b, c, d, a, x[i + 8], 20, 1163531501);
        a = GG(a, b, c, d, x[i + 13], 5, -1444681467);
        d = GG(d, a, b, c, x[i + 2], 9, -51403784);
        c = GG(c, d, a, b, x[i + 7], 14, 1735328473);
        b = GG(b, c, d, a, x[i + 12], 20, -1926607734);
        a = HH(a, b, c, d, x[i + 5], 4, -378558);
        d = HH(d, a, b, c, x[i + 8], 11, -2022574463);
        c = HH(c, d, a, b, x[i + 11], 16, 1839030562);
        b = HH(b, c, d, a, x[i + 14], 23, -35309556);
        a = HH(a, b, c, d, x[i + 1], 4, -1530992060);
        d = HH(d, a, b, c, x[i + 4], 11, 1272893353);
        c = HH(c, d, a, b, x[i + 7], 16, -155497632);
        b = HH(b, c, d, a, x[i + 10], 23, -1094730640);
        a = HH(a, b, c, d, x[i + 13], 4, 681279174);
        d = HH(d, a, b, c, x[i], 11, -358537222);
        c = HH(c, d, a, b, x[i + 3], 16, -722521979);
        b = HH(b, c, d, a, x[i + 6], 23, 76029189);
        a = HH(a, b, c, d, x[i + 9], 4, -640364487);
        d = HH(d, a, b, c, x[i + 12], 11, -421815835);
        c = HH(c, d, a, b, x[i + 15], 16, 530742520);
        b = HH(b, c, d, a, x[i + 2], 23, -995338651);
        a = II(a, b, c, d, x[i], 6, -198630844);
        d = II(d, a, b, c, x[i + 7], 10, 1126891415);
        c = II(c, d, a, b, x[i + 14], 15, -1416354905);
        b = II(b, c, d, a, x[i + 5], 21, -57434055);
        a = II(a, b, c, d, x[i + 12], 6, 1700485571);
        d = II(d, a, b, c, x[i + 3], 10, -1894986606);
        c = II(c, d, a, b, x[i + 10], 15, -1051523);
        b = II(b, c, d, a, x[i + 1], 21, -2054922799);
        a = II(a, b, c, d, x[i + 8], 6, 1873313359);
        d = II(d, a, b, c, x[i + 15], 10, -30611744);
        c = II(c, d, a, b, x[i + 6], 15, -1560198380);
        b = II(b, c, d, a, x[i + 13], 21, 1309151649);
        a = II(a, b, c, d, x[i + 4], 6, -145523070);
        d = II(d, a, b, c, x[i + 11], 10, -1120210379);
        c = II(c, d, a, b, x[i + 2], 15, 718787259);
        b = II(b, c, d, a, x[i + 9], 21, -343485551);
        a = addUnsigned(a, oa); b = addUnsigned(b, ob); c = addUnsigned(c, oc); d = addUnsigned(d, od);
      }
      return [a, b, c, d].map(v => {
        const s = ('00000000' + (v >>> 0).toString(16)).slice(-8);
        return s.match(/../g).reverse().join('');
      }).join('');
    };
    return {
      view: () => `
        <div class="tool-header">
          <h1 class="tool-title">Hash 生成</h1>
          <p class="tool-desc">计算文本的 MD5 / SHA-1 / SHA-256 / SHA-512 哈希值（实时计算）。</p>
        </div>
        <div class="panel">
          <div class="panel-title">输入文本</div>
          <div class="btn-row panel-toolbar" style="flex-wrap:wrap; gap:6px;">
            <button class="btn" data-act="clear">清空</button>
          </div>
          <div class="input-area"><textarea class="textarea mono" id="hin">Hello, 世界</textarea></div>
        </div>
        <div class="panel">
          <div class="panel-title">MD5 <span style="color:var(--text-muted);font-weight:400;text-transform:none;letter-spacing:normal;">（128 bit）</span></div>
          <div class="output" id="h-md5">—</div>
        </div>
        <div class="row">
          <div class="panel">
            <div class="panel-title">SHA-1 <span style="color:var(--text-muted);font-weight:400;text-transform:none;letter-spacing:normal;">（160 bit）</span></div>
            <div class="output" id="h-sha1">—</div>
          </div>
          <div class="panel">
            <div class="panel-title">SHA-256 <span style="color:var(--text-muted);font-weight:400;text-transform:none;letter-spacing:normal;">（256 bit）</span></div>
            <div class="output" id="h-sha256">—</div>
          </div>
        </div>
        <div class="panel">
          <div class="panel-title">SHA-512 <span style="color:var(--text-muted);font-weight:400;text-transform:none;letter-spacing:normal;">（512 bit）</span></div>
          <div class="output" id="h-sha512">—</div>
        </div>
      `,
      bind(root) {
        const $i = root.querySelector('#hin');
        const compute = () => {
          const text = $i.value;
          try {
            root.querySelector('#h-md5').textContent = MD5(text);
            const enc = new TextEncoder();
            crypto.subtle.digest('SHA-1', enc.encode(text)).then(b => {
              root.querySelector('#h-sha1').textContent = [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
            });
            crypto.subtle.digest('SHA-256', enc.encode(text)).then(b => {
              root.querySelector('#h-sha256').textContent = [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
            });
            crypto.subtle.digest('SHA-512', enc.encode(text)).then(b => {
              root.querySelector('#h-sha512').textContent = [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
            });
          } catch (e) { toast('计算失败：' + e.message); }
        };
        let t;
        $i.addEventListener('input', () => { clearTimeout(t); t = setTimeout(compute, 100); });
        root.addEventListener('click', e => { if (e.target.dataset.act === 'clear') { $i.value = ''; compute(); } });
        compute();
      }
    };
  },

  /* ---------- HTML 实体编解码 ---------- */
  html() {
    const ENTITIES = {
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
      ' ': '&nbsp;', '©': '&copy;', '®': '&reg;', '™': '&trade;',
      '€': '&euro;', '£': '&pound;', '¥': '&yen;', '¢': '&cent;',
      '§': '&sect;', '¶': '&para;', '×': '&times;', '÷': '&divide;',
      '±': '&plusmn;', 'µ': '&micro;', '·': '&middot;', '°': '&deg;',
      '¼': '&frac14;', '½': '&frac12;', '¾': '&frac34;',
      '«': '&laquo;', '»': '&raquo;', '←': '&larr;', '→': '&rarr;',
      '↑': '&uarr;', '↓': '&darr;', '↔': '&harr;',
    };
    const REV = Object.fromEntries(Object.entries(ENTITIES).map(([k, v]) => [v, k]));
    return {
      view: () => `
        <div class="tool-header">
          <h1 class="tool-title">HTML 实体编解码</h1>
          <p class="tool-desc">转义/反转义常见 HTML 实体（&amp;lt; &amp;gt; &amp;amp; &amp;quot; 等）。</p>
        </div>
        <div class="row">
          <div class="panel">
            <div class="panel-title">原文</div>
            <div class="btn-row panel-toolbar" style="flex-wrap:wrap; gap:6px;">
              <button class="btn btn-primary" data-act="enc">转义 →</button>
              <button class="btn" data-act="clear">清空</button>
            </div>
            <div class="input-area"><textarea class="textarea mono" id="hein">&lt;div class="test"&gt;你好 "世界"&amp;你好&lt;/div&gt;</textarea></div>
          </div>
          <div class="panel">
            <div class="panel-title">实体</div>
            <div class="btn-row panel-toolbar" style="flex-wrap:wrap; gap:6px;">
              <button class="btn btn-primary" data-act="dec">← 解码</button>
              <button class="btn" data-act="copy">复制</button>
            </div>
            <div class="input-area"><textarea class="textarea mono" id="heout"></textarea></div>
          </div>
        </div>
      `,
      bind(root) {
        const $i = root.querySelector('#hein');
        const $o = root.querySelector('#heout');
        const enc = () => {
          $o.value = $i.value.replace(/[&<>"']|[\u00A0-\u00FF]/g, c => ENTITIES[c] || '&#' + c.codePointAt(0) + ';');
          toast('已转义');
        };
        const dec = () => {
          try {
            $o.value = $i.value
              .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
              .replace(/&#x([0-9a-fA-F]+);/g, (_, n) => String.fromCodePoint(parseInt(n, 16)))
              .replace(/&(amp|lt|gt|quot|nbsp|copy|reg|trade|euro|pound|yen|cent|sect|para|times|divide|plusmn|micro|middot|deg|frac14|frac12|frac34|laquo|raquo|larr|rarr|uarr|darr|harr);/g, (_, name) => ({ amp:'&',lt:'<',gt:'>',quot:'"',nbsp:'\u00A0',copy:'©',reg:'®',trade:'™',euro:'€',pound:'£',yen:'¥',cent:'¢',sect:'§',para:'¶',times:'×',divide:'÷',plusmn:'±',micro:'µ',middot:'·',deg:'°',frac14:'¼',frac12:'½',frac34:'¾',laquo:'«',raquo:'»',larr:'←',rarr:'→',uarr:'↑',darr:'↓',harr:'↔' })[name] || '&' + name + ';');
            toast('已解码');
          } catch (e) { toast('解码失败：' + e.message); }
        };
        root.addEventListener('click', e => {
          const a = e.target.dataset.act;
          if (a === 'enc') enc();
          else if (a === 'dec') dec();
          else if (a === 'clear') { $i.value = ''; $o.value = ''; }
          else if (a === 'copy') copyTextWithBtn($o.value, e.target);
        });
      }
    };
  },

  /* ---------- URL 解析 ---------- */
  urlparse() {
    return {
      view: () => `
        <div class="tool-header">
          <h1 class="tool-title">URL 解析</h1>
          <p class="tool-desc">拆分 URL 的协议、域名、端口、路径、查询参数、片段等。</p>
        </div>
        <div class="panel">
          <div class="panel-title">URL</div>
          <input class="input mono" id="upin" value="https://www.example.com:8080/path/to/page?id=42&name=wake&lang=zh-CN#section-2" />
          <div class="btn-row">
            <button class="btn btn-primary" data-act="parse">解析</button>
            <button class="btn" data-act="clear">清空</button>
          </div>
        </div>
        <div class="panel">
          <div class="panel-title">结构</div>
          <div class="output" id="upstruct">—</div>
        </div>
        <div class="panel">
          <div class="panel-title">查询参数</div>
          <div class="output" id="upquery">—</div>
        </div>
      `,
      bind(root) {
        const $i = root.querySelector('#upin');
        const parse = () => {
          try {
            const u = new URL($i.value.trim());
            const struct = [
              `协议 (protocol):  ${u.protocol}`,
              `用户名 (username): ${u.username || '—'}`,
              `密码 (password):   ${u.password || '—'}`,
              `主机 (host):       ${u.host}`,
              `域名 (hostname):   ${u.hostname}`,
              `端口 (port):       ${u.port || '(默认)'}`,
              `源 (origin):       ${u.origin}`,
              `路径 (pathname):   ${u.pathname}`,
              `查询 (search):     ${u.search || '—'}`,
              `片段 (hash):       ${u.hash || '—'}`,
            ].join('\n');
            root.querySelector('#upstruct').textContent = struct;
            const params = [...u.searchParams.entries()];
            root.querySelector('#upquery').textContent = params.length
              ? params.map(([k, v]) => `${k}  =  ${v}`).join('\n')
              : '— 无查询参数 —';
            toast('已解析');
          } catch (e) { toast('URL 解析失败：' + e.message); }
        };
        root.addEventListener('click', e => {
          const a = e.target.dataset.act;
          if (a === 'parse') parse();
          else if (a === 'clear') { $i.value = ''; root.querySelector('#upstruct').textContent = '—'; root.querySelector('#upquery').textContent = '—'; }
        });
        $i.addEventListener('change', parse);
        parse();
      }
    };
  },

  /* ---------- HTTP Header 解析 ---------- */
  header() {
    return {
      view: () => `
        <div class="tool-header">
          <h1 class="tool-title">HTTP Header 解析</h1>
          <p class="tool-desc">把 HTTP 头部文本（<code>Name: Value</code> 形式）解析为可读表格。</p>
        </div>
        <div class="panel">
          <div class="panel-title">HTTP Headers</div>
          <div class="btn-row panel-toolbar" style="flex-wrap:wrap; gap:6px;">
            <button class="btn btn-primary" data-act="parse">解析</button>
            <button class="btn" data-act="clear">清空</button>
          </div>
          <div class="input-area"><textarea class="textarea mono" id="hdin">Content-Type: application/json; charset=utf-8
Content-Length: 1234
Cache-Control: no-cache, no-store, must-revalidate
Date: Mon, 08 Jun 2026 05:00:00 GMT
Server: nginx/1.24.0
Set-Cookie: session=abc123; Path=/; HttpOnly; Secure
Access-Control-Allow-Origin: *
X-Request-ID: 550e8400-e29b-41d4-a716-446655440000</textarea></div>
        </div>
        <div class="panel">
          <div class="panel-title">解析结果（<span id="hdcount">0</span> 项）</div>
          <div class="output" id="hdout">—</div>
        </div>
      `,
      bind(root) {
        const $i = root.querySelector('#hdin');
        const parse = () => {
          const lines = $i.value.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
          const rows = [];
          for (const l of lines) {
            const idx = l.indexOf(':');
            if (idx === -1) continue;
            const k = l.slice(0, idx).trim();
            const v = l.slice(idx + 1).trim();
            if (k) rows.push([k, v]);
          }
          root.querySelector('#hdcount').textContent = rows.length;
          root.querySelector('#hdout').textContent = rows.length
            ? rows.map(([k, v]) => `${k.padEnd(28, ' ')}  ${v}`).join('\n')
            : '— 未解析到有效 header —';
          toast('已解析');
        };
        root.addEventListener('click', e => {
          const a = e.target.dataset.act;
          if (a === 'parse') parse();
          else if (a === 'clear') { $i.value = ''; root.querySelector('#hdout').textContent = '—'; root.querySelector('#hdcount').textContent = '0'; }
        });
        parse();
      }
    };
  },

  /* ---------- 时间单位转换 ---------- */
  duration() {
    const UNITS = { 毫秒: 1, ms: 1, 秒: 1000, s: 1000, 分: 60000, min: 60000, 时: 3600000, h: 3600000, 天: 86400000, d: 86400000, 周: 604800000, w: 604800000 };
    return {
      view: () => `
        <div class="tool-header">
          <h1 class="tool-title">时间单位转换</h1>
          <p class="tool-desc">秒 / 分 / 时 / 天 / 周之间的换算。</p>
        </div>
        <div class="panel">
          <div class="field">
            <label class="field-label">输入数值</label>
            <input class="input mono" id="duin" value="3600" />
          </div>
          <div class="row">
            <div class="field">
              <label class="field-label">从</label>
              <select class="select" id="dufrom">
                <option value="ms">毫秒 (ms)</option>
                <option value="s" selected>秒 (s)</option>
                <option value="min">分 (min)</option>
                <option value="h">时 (h)</option>
                <option value="d">天 (d)</option>
                <option value="w">周 (w)</option>
              </select>
            </div>
            <div class="field">
              <label class="field-label">到（输出所有单位）</label>
            </div>
          </div>
          <div class="btn-row">
            <button class="btn btn-primary" data-act="conv">转换</button>
          </div>
        </div>
        <div class="panel">
          <div class="panel-title">结果</div>
          <div class="output" id="duout">—</div>
        </div>
      `,
      bind(root) {
        const $i = root.querySelector('#duin');
        const $f = root.querySelector('#dufrom');
        const $o = root.querySelector('#duout');
        const conv = () => {
          const v = parseFloat($i.value);
          if (isNaN(v)) { toast('请输入有效数值'); return; }
          const ms = v * UNITS[$f.value];
          $o.textContent = [
            `${ms} 毫秒`,
            `${(ms / 1000).toFixed(6)} 秒`,
            `${(ms / 60000).toFixed(6)} 分`,
            `${(ms / 3600000).toFixed(6)} 时`,
            `${(ms / 86400000).toFixed(6)} 天`,
            `${(ms / 604800000).toFixed(6)} 周`,
          ].join('\n');
        };
        $i.addEventListener('input', conv);
        $f.addEventListener('change', conv);
        root.addEventListener('click', e => { if (e.target.dataset.act === 'conv') conv(); });
        conv();
      }
    };
  },

  /* ---------- 字节单位转换 ---------- */
  bytes() {
    const DEC = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];
    const BIN = ['B', 'KiB', 'MiB', 'GiB', 'TiB', 'PiB'];
    return {
      view: () => `
        <div class="tool-header">
          <h1 class="tool-title">字节单位转换</h1>
          <p class="tool-desc">B / KB / MB / GB / TB，支持十进制（KB=1000）和二进制（KiB=1024）。</p>
        </div>
        <div class="panel">
          <div class="field">
            <label class="field-label">输入数值</label>
            <input class="input mono" id="bin" value="1024" />
          </div>
          <div class="row">
            <div class="field">
              <label class="field-label">从</label>
              <select class="select" id="bfrom">
                <option value="0" selected>B</option>
                <option value="1">KB</option>
                <option value="2">MB</option>
                <option value="3">GB</option>
                <option value="4">TB</option>
              </select>
            </div>
            <div class="field">
              <label class="field-label">进制</label>
              <select class="select" id="bsys">
                <option value="1024">二进制 (1024)</option>
                <option value="1000">十进制 (1000)</option>
              </select>
            </div>
          </div>
          <div class="btn-row">
            <button class="btn btn-primary" data-act="conv">转换</button>
          </div>
        </div>
        <div class="panel">
          <div class="panel-title">结果</div>
          <div class="output" id="bout">—</div>
        </div>
      `,
      bind(root) {
        const $i = root.querySelector('#bin');
        const $f = root.querySelector('#bfrom');
        const $s = root.querySelector('#bsys');
        const $o = root.querySelector('#bout');
        const conv = () => {
          const v = parseFloat($i.value);
          if (isNaN(v)) { toast('请输入有效数值'); return; }
          const base = parseFloat($s.value);
          const units = base === 1024 ? BIN : DEC;
          const bytes = v * Math.pow(base, parseInt($f.value));
          const lines = [];
          for (let i = 0; i < units.length; i++) {
            lines.push(`${(bytes / Math.pow(base, i)).toFixed(6).replace(/\.?0+$/, '')}  ${units[i]}`);
          }
          $o.textContent = lines.join('\n') + `\n\n原始字节: ${bytes.toLocaleString()} B`;
        };
        $i.addEventListener('input', conv);
        $f.addEventListener('change', conv);
        $s.addEventListener('change', conv);
        root.addEventListener('click', e => { if (e.target.dataset.act === 'conv') conv(); });
        conv();
      }
    };
  },

  /* ---------- Markdown 预览 ---------- */
  markdown() {
    // 极简 Markdown 渲染（仅支持常用语法）
    const escapeHtml = s => s.replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
    const render = (md) => {
      // 提取代码块
      const codeBlocks = [];
      md = md.replace(/```(\w*)\n([\s\S]*?)```/g, (_, lang, code) => {
        codeBlocks.push({ lang, code });
        return `\u0001CODE${codeBlocks.length - 1}\u0001`;
      });
      // 转义
      md = escapeHtml(md);
      // 标题
      md = md.replace(/^###### (.*$)/gm, '<h6>$1</h6>')
             .replace(/^##### (.*$)/gm, '<h5>$1</h5>')
             .replace(/^#### (.*$)/gm, '<h4>$1</h4>')
             .replace(/^### (.*$)/gm, '<h3>$1</h3>')
             .replace(/^## (.*$)/gm, '<h2>$1</h2>')
             .replace(/^# (.*$)/gm, '<h1>$1</h1>');
      // 粗体 + 斜体
      md = md.replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>')
             .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
             .replace(/\*(.+?)\*/g, '<em>$1</em>')
             .replace(/__(.+?)__/g, '<strong>$1</strong>')
             .replace(/_(.+?)_/g, '<em>$1</em>');
      // 行内代码
      md = md.replace(/`([^`]+)`/g, '<code>$1</code>');
      // 链接：只放行 http(s)/mailto/tel 与无协议的相对地址，拦截 javascript:/data: 等危险 scheme
      md = md.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, text, href) => {
        const s = href.trim();
        const scheme = s.match(/^[a-z][a-z0-9+.\-]*:/i);
        if (scheme && !/^(https?|mailto|tel):/i.test(scheme[0])) return text;
        return `<a href="${s}" target="_blank" rel="noopener">${text}</a>`;
      });
      // 列表
      md = md.replace(/^[\-\*] (.+)$/gm, '<li>$1</li>');
      md = md.replace(/(<li>.*<\/li>\n?)+/g, m => '<ul>' + m + '</ul>');
      md = md.replace(/^\d+\. (.+)$/gm, '<li>$1</li>');
      // 引用
      md = md.replace(/^&gt; (.+)$/gm, '<blockquote>$1</blockquote>');
      // 水平线
      md = md.replace(/^---+$/gm, '<hr>');
      // 段落
      md = md.split(/\n\n+/).map(p => {
        if (/^<(h\d|ul|ol|blockquote|hr|pre)/.test(p.trim())) return p;
        return '<p>' + p.replace(/\n/g, '<br>') + '</p>';
      }).join('\n');
      // 恢复代码块
      md = md.replace(/\u0001CODE(\d+)\u0001/g, (_, i) => {
        const cb = codeBlocks[+i];
        return `<pre><code class="lang-${cb.lang}">${escapeHtml(cb.code)}</code></pre>`;
      });
      return md;
    };
    return {
      view: () => `
        <div class="tool-header">
          <h1 class="tool-title">Markdown 预览</h1>
          <p class="tool-desc">左侧写 Markdown，右侧实时渲染预览。支持标题、粗体、斜体、代码、链接、列表、引用等。</p>
        </div>
        <div class="row">
          <div class="panel">
            <div class="panel-title">Markdown</div>
            <div class="input-area"><textarea class="textarea mono" id="mdin"># Hello Markdown

这是一段 **加粗** 和 *斜体* 文字，还有 \`inline code\`。

## 功能列表

- 支持 H1-H6 标题
- **粗体** 和 *斜体*
- \`行内代码\` 和代码块
- [链接](https://github.com)
- 引用和分割线

### 代码块

\`\`\`javascript
function hello(name) {
  return \`Hello, \${name}!\`;
}
\`\`\`

> 引用块：这是一段引用的内容。

---</textarea></div>
          </div>
          <div class="panel">
            <div class="panel-title">预览</div>
            <div class="md-preview mono" id="mdout" style="min-height:400px;"></div>
          </div>
        </div>
      `,
      bind(root) {
        const $i = root.querySelector('#mdin');
        const $o = root.querySelector('#mdout');
        const upd = () => { $o.innerHTML = render($i.value); };
        $i.addEventListener('input', upd);
        upd();
      }
    };
  },

  /* ---------- YAML ↔ JSON ---------- */
  yaml() {
    // 极简 YAML 解析（仅支持基本语法：对象、数组、字符串、数字、布尔、null）
    const parseYaml = (text) => {
      const lines = text.split(/\r?\n/).filter(l => !/^\s*#/.test(l) && l.trim());
      const root = {};
      const stack = [{ indent: -1, container: root, type: 'obj' }];
      for (const raw of lines) {
        const indent = raw.match(/^ */)[0].length;
        const line = raw.trim();
        // 弹栈
        while (stack.length > 1 && indent <= stack[stack.length - 1].indent) stack.pop();
        const top = stack[stack.length - 1];
        if (line.startsWith('- ')) {
          if (!Array.isArray(top.container)) {
            // 当前容器是对象(由空值 k: 产生),要转成数组
            // 必须新建数组并同步父栈的引用,否则只是给对象加了 key 属性、调用 push 会报错
            const k = top.lastKey;
            const newArr = [];
            if (stack.length >= 2) {
              stack[stack.length - 2].container[k] = newArr;
            }
            top.container = newArr;
            top.type = 'arr';
            top.arrKey = k;
          }
          top.container.push(parseValue(line.slice(2)));
        } else {
          const idx = line.indexOf(':');
          if (idx === -1) continue;
          const k = line.slice(0, idx).trim();
          const v = line.slice(idx + 1).trim();
          if (v === '' || v === undefined) {
            // 子结构;新栈继承当前 key,这样下一行 '- item' 能找到正确的 lastKey
            top.lastKey = k;
            top.container[k] = {};
            stack.push({ indent, container: top.container[k], type: 'obj', lastKey: k });
          } else {
            top.container[k] = parseValue(v);
            top.type = 'obj';
            top.lastKey = k;
          }
        }
      }
      return root;
    };
    const parseValue = (v) => {
      if (v === 'null' || v === '~' || v === '') return null;
      if (v === 'true') return true;
      if (v === 'false') return false;
      if (/^-?\d+$/.test(v)) return parseInt(v, 10);
      if (/^-?\d+\.\d+$/.test(v)) return parseFloat(v);
      if (v.startsWith('"') && v.endsWith('"')) return v.slice(1, -1).replace(/\\"/g, '"');
      if (v.startsWith("'") && v.endsWith("'")) return v.slice(1, -1);
      return v;
    };
    // 极简 YAML 序列化
    const stringifyYaml = (obj, indent = 0) => {
      const pad = ' '.repeat(indent);
      if (obj === null) return 'null';
      if (typeof obj !== 'object') return JSON.stringify(obj);
      if (Array.isArray(obj)) {
        return obj.map(v => `${pad}- ${typeof v === 'object' ? '\n' + stringifyYaml(v, indent + 2) : stringifyYaml(v)}`).join('\n');
      }
      return Object.entries(obj).map(([k, v]) => {
        if (v === null || typeof v !== 'object') return `${pad}${k}: ${stringifyYaml(v)}`;
        const sub = stringifyYaml(v, indent + 2);
        return `${pad}${k}:\n${sub}`;
      }).join('\n');
    };
    return {
      view: () => `
        <div class="tool-header">
          <h1 class="tool-title">YAML ↔ JSON</h1>
          <p class="tool-desc">YAML 与 JSON 互转，支持基础语法（对象、数组、字符串、数字、布尔、null）。</p>
        </div>
        <div class="row">
          <div class="panel">
            <div class="panel-title">YAML</div>
            <div class="btn-row panel-toolbar" style="flex-wrap:wrap; gap:6px;">
              <button class="btn btn-primary" data-act="to-json">转 JSON →</button>
              <button class="btn" data-act="clear">清空</button>
            </div>
            <div class="input-area"><textarea class="textarea mono" id="ymin">name: wake
age: 18
active: true
tags:
  - tools
  - web
profile:
  email: wake@example.com
  address:
city: Beijing
country: CN</textarea></div>
          </div>
          <div class="panel">
            <div class="panel-title">JSON</div>
            <div class="btn-row panel-toolbar" style="flex-wrap:wrap; gap:6px;">
              <button class="btn btn-primary" data-act="to-yaml">← 转 YAML</button>
              <button class="btn" data-act="copy">复制</button>
            </div>
            <div class="input-area"><textarea class="textarea mono" id="ymout"></textarea></div>
          </div>
        </div>
      `,
      bind(root) {
        const $i = root.querySelector('#ymin');
        const $o = root.querySelector('#ymout');
        const toJson = () => {
          try { $o.value = JSON.stringify(parseYaml($i.value), null, 2); toast('已转 JSON'); }
          catch (e) { toast('解析失败：' + e.message); }
        };
        const toYaml = () => {
          try { $o.value = stringifyYaml(JSON.parse($o.value)); toast('已转 YAML'); }
          catch (e) { toast('解析失败：' + e.message); }
        };
        root.addEventListener('click', e => {
          const a = e.target.dataset.act;
          if (a === 'to-json') toJson();
          else if (a === 'to-yaml') toYaml();
          else if (a === 'clear') { $i.value = ''; $o.value = ''; }
          else if (a === 'copy') copyTextWithBtn($o.value, e.target);
        });
      }
    };
  },

  /* ---------- 假数据生成 ---------- */
  fakedata() {
    const SURNAMES = ['张', '王', '李', '赵', '刘', '陈', '杨', '黄', '周', '吴', '徐', '孙', '马', '朱', '胡', '林', '郭', '何', '高', '罗', '郑', '梁', '谢', '宋', '唐', '许', '韩', '冯', '邓', '曹'];
    const GIVEN = ['伟', '芳', '娜', '秀英', '敏', '静', '丽', '强', '磊', '军', '洋', '勇', '艳', '杰', '娟', '涛', '明', '超', '秀兰', '霞', '平', '刚', '桂英', '文', '华', '建国', '建华', '志强', '小红', '丽娟'];
    const DOMAINS = ['gmail.com', 'outlook.com', '163.com', 'qq.com', 'hotmail.com', 'yahoo.com', 'example.com'];
    const CITIES = ['北京', '上海', '广州', '深圳', '杭州', '成都', '武汉', '南京', '西安', '重庆', '苏州', '天津', '长沙', '青岛', '厦门'];
    const STREETS = ['人民路', '中山路', '解放路', '建设路', '和平路', '胜利路', '文化路', '新华路', '光明路', '民主路'];
    const pick = arr => arr[Math.floor(Math.random() * arr.length)];
    const rnd = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
    const pad = (n, w) => String(n).padStart(w, '0');
    const genName = () => pick(SURNAMES) + pick(GIVEN) + (Math.random() > 0.6 ? pick(GIVEN) : '');
    const genEmail = (name) => {
      const pinyin = { 张:'zhang',王:'wang',李:'li',赵:'zhao',刘:'liu',陈:'chen',杨:'yang',黄:'huang',周:'zhou',吴:'wu',徐:'xu',孙:'sun',马:'ma',朱:'zhu',胡:'hu',林:'lin',郭:'guo',何:'he',高:'gao',罗:'luo',郑:'zheng',梁:'liang',谢:'xie',宋:'song',唐:'tang',许:'xu',韩:'han',冯:'feng',邓:'deng',曹:'cao' };
      const first = pinyin[name[0]] || 'user';
      return `${first}${rnd(100, 9999)}@${pick(DOMAINS)}`;
    };
    const genPhone = () => `1${pick(['3','4','5','6','7','8','9'])}${rnd(1000000, 9999999)}`;
    const genIdCard = () => {
      const area = pad(rnd(100000, 659999), 6);
      const yyyy = rnd(1950, 2005);
      const mm = pad(rnd(1, 12), 2);
      const dd = pad(rnd(1, 28), 2);
      const seq = pad(rnd(1, 999), 3);
      const base = area + yyyy + mm + dd + seq;
      // 简单校验位
      const w = [7,9,10,5,8,4,2,1,6,3,7,9,10,5,8,4,2];
      let s = 0;
      for (let i = 0; i < 17; i++) s += +base[i] * w[i];
      const m = ['1','0','X','9','8','7','6','5','4','3','2'][s % 11];
      return base + m;
    };
    const genAddress = () => `${pick(CITIES)}市${pick(['市辖区','高新区','经开区'])}${pick(STREETS)}${rnd(1, 999)}号`;
    const TYPES = {
      姓名: genName,
      邮箱: () => genEmail(genName()),
      手机号: genPhone,
      身份证: genIdCard,
      地址: genAddress,
    };
    return {
      view: () => `
        <div class="tool-header">
          <h1 class="tool-title">假数据生成</h1>
          <p class="tool-desc">批量生成测试用姓名、邮箱、手机号、身份证号、地址。数据完全随机，无业务意义。</p>
        </div>
        <div class="panel">
          <div class="row-3">
            <div class="field">
              <label class="field-label">类型</label>
              <select class="select" id="fdtype">
                <option value="姓名">姓名</option>
                <option value="邮箱">邮箱</option>
                <option value="手机号">手机号</option>
                <option value="身份证">身份证</option>
                <option value="地址">地址</option>
              </select>
            </div>
            <div class="field">
              <label class="field-label">数量</label>
              <input class="input" type="number" id="fdn" value="10" min="1" max="200" />
            </div>
            <div class="field" style="display:flex;align-items:flex-end;">
              <button class="btn btn-primary" data-act="gen" style="width:100%;">生成</button>
            </div>
          </div>
        </div>
        <div class="panel">
          <div class="panel-title">结果</div>
          <div class="input-area"><textarea class="textarea mono" id="fdout"></textarea></div>
          <div class="btn-row" style="margin-top:8px;">
            <button class="btn" data-act="copy">复制</button>
            <button class="btn" data-act="clear">清空</button>
          </div>
        </div>
      `,
      bind(root) {
        const $t = root.querySelector('#fdtype');
        const $n = root.querySelector('#fdn');
        const $o = root.querySelector('#fdout');
        const gen = () => {
          const fn = TYPES[$t.value];
          const n = Math.min(200, Math.max(1, +$n.value || 1));
          $o.value = Array.from({ length: n }, fn).join('\n');
        };
        root.addEventListener('click', e => {
          const a = e.target.dataset.act;
          if (a === 'gen') gen();
          else if (a === 'copy') copyTextWithBtn($o.value, e.target);
          else if (a === 'clear') $o.value = '';
        });
        gen();
      }
    };
  },

  /* ---------- JSON ↔ CSV ---------- */
  jsoncsv() {
    // CSV 单元格转义:含逗号/引号/换行时用双引号包裹,内部引号双写
    const csvCell = (v) => {
      const s = v === null || v === undefined
        ? ''
        : (typeof v === 'object' ? JSON.stringify(v) : String(v));
      return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    };
    const jsonToCsv = (v) => {
      if (v === null || typeof v !== 'object') {
        throw new Error('只支持对象或对象数组');
      }
      const rows = Array.isArray(v) ? v : [v];
      if (!rows.length) return '';
      if (rows.some((r) => r === null || typeof r !== 'object' || Array.isArray(r))) {
        throw new Error('数组元素必须是对象');
      }
      // 列 = 所有行 key 的并集,保持首次出现顺序
      const cols = [];
      const seen = new Set();
      rows.forEach((r) => Object.keys(r).forEach((k) => {
        if (!seen.has(k)) { seen.add(k); cols.push(k); }
      }));
      return [cols.map(csvCell).join(',')]
        .concat(rows.map((r) => cols.map((c) => csvCell(r[c])).join(',')))
        .join('\r\n');
    };
    // CSV 解析:状态机,支持引号包裹、双写引号、字段内换行
    const parseCsv = (text) => {
      const rows = [];
      let row = [], cell = '', inQ = false;
      const endRow = () => { row.push(cell); cell = ''; rows.push(row); row = []; };
      for (let i = 0; i < text.length; i++) {
        const c = text[i];
        if (inQ) {
          if (c === '"') {
            if (text[i + 1] === '"') { cell += '"'; i++; } else inQ = false;
          } else cell += c;
        } else if (c === '"') {
          inQ = true;
        } else if (c === ',') {
          row.push(cell); cell = '';
        } else if (c === '\r' || c === '\n') {
          if (c === '\r' && text[i + 1] === '\n') i++;
          endRow();
        } else cell += c;
      }
      if (cell !== '' || row.length) endRow();
      while (rows.length && rows[rows.length - 1].every((x) => x === '')) rows.pop();
      return rows;
    };
    const inferCell = (s) => {
      if (s === 'true') return true;
      if (s === 'false') return false;
      if (s === 'null') return null;
      // 前导零(007)视为编号/邮编,保留字符串
      if (/^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?$/.test(s) && isFinite(Number(s))) return Number(s);
      return s;
    };
    const SAMPLE = [
      { name: '张三', age: 28, email: 'zhangsan@example.com', vip: true },
      { name: '李四', age: 35, email: 'lisi@example.com', vip: false },
      { name: 'Tom "T"', age: 41, email: 'tom@example.com', vip: true }
    ];

    return {
      view: () => `
        <div class="tool-header">
          <h1 class="tool-title">JSON ↔ CSV</h1>
          <p class="tool-desc">JSON 对象数组与 CSV 互转。支持引号/逗号/换行转义，转 JSON 可自动推断类型，可下载 .csv（含 BOM，Excel 直接打开中文不乱码）。</p>
        </div>
        <div class="row">
          <div class="panel">
            <div class="panel-title">JSON（对象或对象数组）</div>
            <div class="btn-row panel-toolbar" style="flex-wrap:wrap; gap:6px;">
              <button class="btn btn-primary" data-act="to-csv">转 CSV →</button>
              <button class="btn" data-act="load-sample">加载示例</button>
              <button class="btn" data-act="clear">清空</button>
            </div>
            <div class="input-area"><textarea class="textarea mono" id="jcin" placeholder='[{"name":"张三","age":28,"vip":true}]'></textarea></div>
          </div>
          <div class="panel">
            <div class="panel-title">CSV（首行为表头）</div>
            <div class="btn-row panel-toolbar" style="flex-wrap:wrap; gap:6px;">
              <button class="btn btn-primary" data-act="to-json">← 转 JSON</button>
              <label class="switch" style="gap:6px; user-select:none;">
                <input type="checkbox" id="jc-infer" checked />
                <span class="switch-track"></span>
                <span style="font-size:12px; color:var(--text-muted);">类型推断</span>
              </label>
              <span style="flex:1;"></span>
              <button class="btn" data-act="copy">复制</button>
              <button class="btn" data-act="download">下载 .csv</button>
            </div>
            <div class="input-area"><textarea class="textarea mono" id="jcout" placeholder="name,age,vip&#10;张三,28,true"></textarea></div>
          </div>
        </div>
      `,
      bind(root) {
        const $i = root.querySelector('#jcin');
        const $o = root.querySelector('#jcout');
        const $infer = root.querySelector('#jc-infer');

        root.addEventListener('click', e => {
          const a = e.target.dataset.act;
          if (!a) return;
          if (a === 'to-csv') {
            try {
              $o.value = jsonToCsv(JSON.parse($i.value));
              toast('已转 CSV');
            } catch (err) {
              toast('✗ 转换失败:' + err.message);
            }
          } else if (a === 'to-json') {
            const rows = parseCsv($o.value);
            if (!rows.length) { toast('CSV 为空'); return; }
            const header = rows[0];
            const infer = $infer.checked;
            const data = rows.slice(1).map((r) => {
              const obj = {};
              header.forEach((h, idx) => {
                const cell = r[idx] === undefined ? '' : r[idx];
                obj[h] = infer ? inferCell(cell) : cell;
              });
              return obj;
            });
            $i.value = JSON.stringify(data, null, 2);
            toast('已转 JSON · ' + data.length + ' 行');
          } else if (a === 'copy') {
            copyTextWithBtn($o.value, e.target);
          } else if (a === 'download') {
            if (!$o.value) { toast('没有可下载的内容'); return; }
            // BOM 让 Excel 正确识别 UTF-8
            const blob = new Blob(['\uFEFF' + $o.value], { type: 'text/csv;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const aEl = document.createElement('a');
            aEl.href = url;
            aEl.download = 'data.csv';
            document.body.appendChild(aEl);
            aEl.click();
            document.body.removeChild(aEl);
            setTimeout(() => URL.revokeObjectURL(url), 1000);
          } else if (a === 'load-sample') {
            $i.value = JSON.stringify(SAMPLE, null, 2);
          } else if (a === 'clear') {
            $i.value = '';
          }
        });
      }
    };
  },

  /* ---------- 密钥 / Token 生成 ---------- */
  secret() {
    const ALNUM = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    const AMBIGUOUS = 'Il1O0';

    const randBytes = (n) => crypto.getRandomValues(new Uint8Array(n));

    const toHex = (bytes) => {
      let s = '';
      for (let i = 0; i < bytes.length; i++) s += bytes[i].toString(16).padStart(2, '0');
      return s;
    };

    const toBase64 = (bytes, urlSafe) => {
      let bin = '';
      for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      const s = btoa(bin);
      // URL 安全变体:+ / 换成 - _,去掉尾部填充 =
      return urlSafe ? s.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') : s;
    };

    // 拒绝采样:丢弃 >= limit 的字节,避免 % 取模带来的分布偏置
    const randomChars = (charset, n) => {
      const limit = Math.floor(256 / charset.length) * charset.length;
      const out = [];
      while (out.length < n) {
        const buf = randBytes(Math.max(16, (n - out.length) * 2));
        for (let i = 0; i < buf.length && out.length < n; i++) {
          if (buf[i] < limit) out.push(charset[buf[i] % charset.length]);
        }
      }
      return out.join('');
    };

    return {
      view: () => `
        <div class="tool-header">
          <h1 class="tool-title">密钥 / Token 生成</h1>
          <p class="tool-desc">生成 API Key、Secret、随机 Token。支持 Hex / Base64 / Base64 URL 安全 / 字母数字，实时标注熵强度。全部在本地浏览器生成，不发送任何请求。</p>
        </div>
        <div class="panel">
          <div class="row-3">
            <div class="field">
              <label class="field-label">格式</label>
              <select class="select" id="skfmt">
                <option value="hex">Hex 十六进制（如 openssl rand -hex）</option>
                <option value="base64">Base64 标准</option>
                <option value="base64url">Base64 URL 安全（- _）</option>
                <option value="alnum">字母数字 Token</option>
              </select>
            </div>
            <div class="field">
              <label class="field-label" id="sklenLabel">随机字节数</label>
              <input class="input" type="number" id="sklen" value="32" min="8" max="64" />
              <div style="font-size:12px; color:var(--text-muted); margin-top:6px;" id="sklenHint"></div>
            </div>
            <div class="field">
              <label class="field-label">生成数量</label>
              <input class="input" type="number" id="skcount" value="1" min="1" max="20" />
            </div>
          </div>
          <div style="display:flex; gap:16px; align-items:flex-end; flex-wrap:wrap; margin-top:16px;">
            <div class="field" style="flex:1; min-width:180px; margin-bottom:0;">
              <label class="field-label">前缀（可选）</label>
              <input class="input" type="text" id="skprefix" placeholder="如 sk_ / app_" />
            </div>
            <div class="field" id="skambigField" style="margin-bottom:0;">
              <label class="field-label">字符集</label>
              <label class="switch">
                <input type="checkbox" id="skambig" />
                <span class="switch-track"></span>
                <span class="switch-label">排除易混字符 I l 1 O 0</span>
              </label>
            </div>
            <div class="field" style="margin-bottom:0;">
              <button class="btn btn-primary" data-act="gen">生成</button>
            </div>
          </div>
        </div>
        <div class="panel">
          <div class="panel-title">结果</div>
          <div class="input-area"><textarea class="textarea mono" id="skout" style="min-height:200px;" spellcheck="false"></textarea></div>
          <div class="field" style="margin-top:8px;">
            <span class="tag" id="skentropy"></span>
          </div>
          <div class="btn-row" style="margin-top:8px;">
            <button class="btn" data-act="copy">复制全部</button>
            <button class="btn" data-act="clear">清空</button>
          </div>
        </div>
      `,
      bind(root) {
        const $fmt = root.querySelector('#skfmt');
        const $len = root.querySelector('#sklen');
        const $lenLabel = root.querySelector('#sklenLabel');
        const $lenHint = root.querySelector('#sklenHint');
        const $prefix = root.querySelector('#skprefix');
        const $count = root.querySelector('#skcount');
        const $ambig = root.querySelector('#skambig');
        const $ambigField = root.querySelector('#skambigField');
        const $out = root.querySelector('#skout');
        const $tag = root.querySelector('#skentropy');

        // 长度字段的含义随格式变:字节数(熵的直接来源) vs 字符数
        const syncLabels = () => {
          const alnum = $fmt.value === 'alnum';
          $lenLabel.textContent = alnum ? '字符长度' : '随机字节数';
          $len.max = alnum ? 128 : 64;
          $ambigField.style.display = alnum ? '' : 'none';
        };

        const render = () => {
          syncLabels();  // 标签跟着格式走:sessionStorage 恢复参数时也不会残留旧文案
          const alnum = $fmt.value === 'alnum';
          const count = Math.min(20, Math.max(1, +$count.value || 1));
          const prefix = $prefix.value.trim();
          const lines = [];
          let bits = 0;
          let len = 0;
          if (alnum) {
            const set = $ambig.checked
              ? ALNUM.split('').filter((c) => !AMBIGUOUS.includes(c)).join('')
              : ALNUM;
            len = Math.min(128, Math.max(8, +$len.value || 32));
            bits = Math.floor(len * Math.log2(set.length));
            for (let i = 0; i < count; i++) lines.push(randomChars(set, len));
          } else {
            const bytes = Math.min(64, Math.max(8, +$len.value || 32));
            bits = bytes * 8;
            for (let i = 0; i < count; i++) {
              const b = randBytes(bytes);
              if ($fmt.value === 'hex') lines.push(toHex(b));
              else lines.push(toBase64(b, $fmt.value === 'base64url'));
            }
            len = $fmt.value === 'hex' ? bytes * 2
              : $fmt.value === 'base64url' ? Math.ceil((bytes * 4) / 3)
              : Math.ceil(bytes / 3) * 4;
          }
          $out.value = lines.map((l) => prefix + l).join('\n');
          const [label, cls] = bits >= 128 ? ['强', 'success'] : bits >= 64 ? ['中', 'warning'] : ['弱', 'danger'];
          $tag.className = 'tag ' + cls;
          $tag.textContent = bits + ' bit · 强度' + label + (count > 1 ? ' · ' + count + ' 个' : '');
          $lenHint.textContent = '输出 ' + len + ' 个字符';
        };

        $fmt.addEventListener('change', render);
        $fmt.addEventListener('input', render);  // 状态恢复时派发的是 input,不是 change
        $len.addEventListener('input', render);
        $count.addEventListener('input', render);
        $prefix.addEventListener('input', render);
        $ambig.addEventListener('change', render);

        root.addEventListener('click', (e) => {
          const a = e.target.dataset.act;
          if (a === 'gen') render();
          else if (a === 'copy') copyTextWithBtn($out.value, e.target);
          else if (a === 'clear') $out.value = '';
        });

        syncLabels();
        // 延到下一轮再生成:等 app.js 的 sessionStorage 状态恢复跑完,保证结果与恢复后的参数一致
        setTimeout(render, 0);
      }
    };
  },

};

/* ============================================================
   通用辅助
   ============================================================ */;

})();
