export function localIdentity(): { id: string; name: string } {
  let id = localStorage.getItem('asr-uid');
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem('asr-uid', id);
  }
  const name = localStorage.getItem('asr-name') || '';
  return { id, name };
}

export function saveName(name: string) {
  localStorage.setItem('asr-name', name);
}
