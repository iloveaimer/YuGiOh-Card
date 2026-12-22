import { fetchJsonWithTimeout } from './fetch-json.js';
import { fromYgocdb, fromYgoprodeck, getCardName } from './ocgData.js';

export const isPassword = value => /^\d{6,8}$/.test(value);
const MAX_NAME_MATCHES = 40;

// 只保留当前卡的原始记录，切换语言和译名时可直接复用。
export function createCardSearch(fallbackUrl) {
  let lastRecord;
  let lastEnglish;
  let ids;
  let images;
  let retryAfter = 0;

  async function getRecord(password, signal) {
    if (lastRecord?.password === password) return lastRecord.value;
    const url = `https://ygocdb.com/api/v0/card/${password}?show=all`;
    const value = await fetchJsonWithTimeout(url, { signal });
    if (value?.data) lastRecord = { password, value };
    return value;
  }

  async function getEnglish(password, signal) {
    if (lastEnglish?.password === password) return lastEnglish.value;
    const url = `https://db.ygoprodeck.com/api/v7/cardinfo.php?id=${password}`;
    const result = await fetchJsonWithTimeout(url, { signal });
    const value = result?.data?.[0];
    if (value) lastEnglish = { password, value };
    return value;
  }

  async function fallbackCid(password, signal) {
    if (Date.now() < retryAfter) return null;
    if (!images) {
      try {
        const records = await fetchJsonWithTimeout(fallbackUrl, { signal }, 20000);
        images = new Map(records.map(card => [Number(card.id), card.cid]));
      } catch {
        signal.throwIfAborted();
        retryAfter = Date.now() + 30000;
        return null;
      }
    }
    return images.get(Number(password));
  }

  return async ({ source, query, language, nameSource }, signal) => {
    let password = query;
    if (source === 'name') {
      if (!query) return { warning: 'pleaseInputName' };
      const choices = new Map();
      // 百鸽按 weight 排序分页，next 为 0 表示没有下一页。
      // 同名卡可能跨页，最多翻三页；命中完全匹配（weight 100）即停，避免多余请求。
      let start = 0;
      for (let page = 0; page < 3; page += 1) {
        const suffix = start ? `&start=${start}` : '';
        let result;
        try {
          result = await fetchJsonWithTimeout(
            `https://ygocdb.com/api/v0/?search=${encodeURIComponent(query)}${suffix}`,
            { signal },
          );
        } catch (error) {
          signal.throwIfAborted();
          // 后续页失败时可让用户从已有结果中选择，不能把不完整的单条结果自动填入卡面。
          if (choices.size < 2) throw error;
          break;
        }
        signal.throwIfAborted();
        const hits = Array.isArray(result?.result) ? result.result : [];
        let exact = false;
        for (const hit of hits) {
          if (hit?.weight === 100) exact = true;
          if (!/^\d{1,8}$/.test(hit?.id) || !Number(hit.id)) continue;
          const id = String(hit.id).padStart(8, '0');
          const name = getCardName(hit, language, nameSource) || hit.cn_name || hit.jp_name || hit.en_name;
          if (!choices.has(id)) choices.set(id, { password: id, name });
          if (choices.size === MAX_NAME_MATCHES) return { matches: [...choices.values()] };
        }
        start = Number(result?.next) || 0;
        if (exact || !start) break;
      }
      if (!choices.size) return { warning: 'nameNotFound' };
      if (choices.size > 1) return { matches: [...choices.values()] };
      password = choices.keys().next().value;
    } else if (source === 'random') {
      if (!ids) {
        const list = await fetchJsonWithTimeout('./card-ids.json', { signal });
        if (!Array.isArray(list)) return { warning: 'randomFail' };
        const valid = list.filter(id => Number(id) > 0 && /^\d{1,8}$/.test(id));
        if (!valid.length) return { warning: 'randomFail' };
        ids = valid;
      }
      password = String(ids[Math.floor(Math.random() * ids.length)]).padStart(8, '0');
    }
    if (!password) return { warning: 'pleaseInputPassword' };
    if (!isPassword(password)) return { warning: 'passwordInvalid' };

    // 英文内容和卡图编号来自不同接口，二者可并行。卡图接口出错时仍保留英文内容。
    const english = language === 'en';
    let record, data;
    try {
      if (english) {
        const [en, cn] = await Promise.all([
          getEnglish(password, signal),
          getRecord(password, signal).catch(() => null),
        ]);
        if (!en) return { warning: 'passwordNotFound' };
        record = cn;
        data = fromYgoprodeck(en);
      } else {
        record = await getRecord(password, signal);
        if (!record?.data) return { warning: 'passwordNotFound' };
        data = fromYgocdb(record, language, nameSource);
      }
    } catch (error) {
      if (error.status === 404 || (english && error.status === 400)) return { warning: 'passwordNotFound' };
      throw error;
    }
    signal.throwIfAborted();
    const cid = record?.cid || (record && await fallbackCid(password, signal));
    return { data: { ...data, password }, cid };
  };
}
