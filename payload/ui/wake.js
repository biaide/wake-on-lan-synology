'use strict';

const TASK_NAME = 'wol';
const ENTRY = '/webapi/entry.cgi';

async function getToken() {
  const response = await fetch(
    `${ENTRY}?api=SYNO.API.Auth&version=6&method=token`,
    { credentials: 'same-origin', cache: 'no-store' }
  );
  const result = await response.json();
  if (!response.ok || result.success !== true || !result.data?.synotoken) throw new Error();
  return result.data.synotoken;
}

async function taskApi(token, version, method, args = {}) {
  const body = new URLSearchParams({
    api: 'SYNO.Core.TaskScheduler',
    version: String(version),
    method,
    SynoToken: token,
    ...args
  });
  const response = await fetch(ENTRY, {
    method: 'POST',
    credentials: 'same-origin',
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
      'X-Requested-With': 'XMLHttpRequest',
      'X-SYNO-TOKEN': token
    },
    body
  });
  const result = await response.json();
  if (!response.ok || result.success !== true) throw new Error();
  return result;
}

function findTaskIds(value, ids = new Set()) {
  if (Array.isArray(value)) {
    value.forEach((item) => findTaskIds(item, ids));
  } else if (value && typeof value === 'object') {
    if (value.name === TASK_NAME && value.id !== undefined) ids.add(String(value.id));
    Object.values(value).forEach((item) => findTaskIds(item, ids));
  }
  return ids;
}

async function wake() {
  const token = await getToken();
  const listed = await taskApi(token, 3, 'list', { offset: '0', limit: '1000' });
  const ids = [...findTaskIds(listed)];
  if (ids.length !== 1 || !/^\d+$/.test(ids[0])) throw new Error();
  await taskApi(token, 2, 'run', { tasks: JSON.stringify([{ id: Number(ids[0]) }]) });
}

wake().catch(() => {}).finally(() => setTimeout(() => window.close(), 100));
