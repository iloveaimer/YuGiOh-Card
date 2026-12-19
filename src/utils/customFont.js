// 自定义字体工具：支持用户导入字体文件，注册到浏览器并持久化到 IndexedDB。
//
// 设计要点：
// 1. 三个槽位（卡名 name / 正文 body / 数值 number）各自注册为固定的 FontFace 家族名，
//    不解析字体内部 name 表，避免本地化/编码问题。
// 2. 字体原始字节存入 IndexedDB，应用重启后恢复，实现跨会话持久化。
// 3. 直接从字节加载 FontFace，新字体加载、保存均成功后才替换旧字体。

// 三槽位固定 FontFace 家族名（渲染层 package 里同样引用这些名字）
export const CUSTOM_FONT_FAMILY = {
  name: 'user-font-name',
  body: 'user-font-body',
  number: 'user-font-number',
};

export const CUSTOM_FONT_SLOTS = Object.keys(CUSTOM_FONT_FAMILY);

export const CUSTOM_FONT_ACCEPT = '.ttf,.otf,.woff,.woff2';

const DB_NAME = 'yugioh-card-custom-font';
const STORE_NAME = 'fonts';

// 运行时注册表：{ [slot]: FontFace }
const registry = {};

function openDB() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not available'));
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE_NAME)) {
        req.result.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

// 等事务提交后再更新界面。写入失败或事务被中止时仍保留原来的字体。
async function transact(mode, operation) {
  const db = await openDB();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, mode);
      const request = operation(tx.objectStore(STORE_NAME));
      tx.oncomplete = () => resolve(request.result);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

async function registerSlot(slot, record, persist = false) {
  const family = CUSTOM_FONT_FAMILY[slot];
  const font = new FontFace(family, record.buffer, { display: 'swap' });
  await font.load();
  if (persist) await transact('readwrite', store => store.put(record, slot));
  document.fonts.add(font);
  if (registry[slot]) document.fonts.delete(registry[slot]);
  registry[slot] = font;
  return { family, fileName: record.fileName || '' };
}

// 读取文件字节（兼容不支持 file.arrayBuffer 的环境）
function readFileBuffer(file) {
  if (typeof file.arrayBuffer === 'function') {
    return file.arrayBuffer();
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsArrayBuffer(file);
  });
}

// 导入用户字体文件
export async function importCustomFont(slot, file) {
  const buffer = await readFileBuffer(file);
  return registerSlot(slot, { fileName: file.name, buffer }, true);
}

// 从 IndexedDB 恢复字体（应用启动时调用），无记录返回 null
export async function restoreCustomFont(slot) {
  try {
    const record = await transact('readonly', store => store.get(slot));
    if (!record || !record.buffer) return null;
    return await registerSlot(slot, record);
  } catch (e) {
    console.error(`[customFont] 恢复槽位 ${slot} 失败:`, e);
    return null;
  }
}

// 移除自定义字体
export async function removeCustomFont(slot) {
  await transact('readwrite', store => store.delete(slot));
  if (registry[slot]) document.fonts.delete(registry[slot]);
  delete registry[slot];
}
