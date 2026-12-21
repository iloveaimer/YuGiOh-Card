// 目录与快照分开，检索标题不必读取所有原图。写入、版本淘汰与目录更新在同一事务中完成。
const DB_NAME = 'yugioh-card-studio';
const MAX_AUTOSAVES = 6;
const MAX_VERSIONS = 6;
let connection;

export const newWorkId = () => crypto.randomUUID?.() || Date.now() + '-' + Math.random().toString(36).slice(2);

export function openWorks() {
  if (!connection) {
    connection = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => {
        request.result.createObjectStore('catalog', { keyPath: 'id' });
        request.result.createObjectStore('versions');
      };
      request.onerror = () => reject(request.error);
      request.onblocked = () => reject(new Error('Database blocked'));
      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => {
          db.close();
          connection = null;
        };
        resolve(db);
      };
    }).catch(error => {
      connection = null;
      throw error;
    });
  }
  return connection;
}

async function transaction(writable, callback) {
  const db = await openWorks();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(['catalog', 'versions'], writable ? 'readwrite' : 'readonly');
    let result;
    tx.oncomplete = () => resolve(result);
    tx.onabort = () => reject(tx.error || new Error('Could not save'));
    callback(tx.objectStore('catalog'), tx.objectStore('versions'), value => { result = value; });
  });
}

export function listWorks() {
  return transaction(false, (catalog, _, done) => {
    const req = catalog.getAll();
    req.onsuccess = () => done(req.result.sort((a, b) => b.updated - a.updated));
  });
}

export function readVersion(key) {
  return transaction(false, (_, versions, done) => {
    const req = versions.get(key);
    req.onsuccess = () => done(req.result);
  });
}

function erase(record, catalog, versions) {
  record.versions.forEach(version => versions.delete(version.key));
  catalog.delete(record.id);
}

export function saveWork(meta, content) {
  const updated = Date.now();
  const key = newWorkId();
  const auto = meta.kind === 'auto';
  return transaction(true, (catalog, versions, done) => {
    versions.add(content, key);
    const req = catalog.getAll();
    req.onsuccess = () => {
      const existing = req.result.find(item => item.id === meta.id);
      const history = [{ updated, key }, ...(existing?.versions || [])];
      history.splice(auto ? 1 : MAX_VERSIONS).forEach(item => versions.delete(item.key));
      const record = { ...existing, ...meta, updated, versions: history };
      catalog.put(record);
      if (auto) {
        req.result.filter(item => item.kind === 'auto' && item.id !== meta.id)
          .sort((a, b) => b.updated - a.updated).slice(MAX_AUTOSAVES - 1)
          .forEach(item => erase(item, catalog, versions));
      }
      done(record);
    };
  });
}

export function updateWork(id, patch) {
  return transaction(true, (catalog, versions) => {
    const req = catalog.get(id);
    req.onsuccess = () => {
      if (!req.result) return;
      if (patch) catalog.put({ ...req.result, ...patch });
      else erase(req.result, catalog, versions);
    };
  });
}
