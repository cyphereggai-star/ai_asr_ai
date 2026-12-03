export type Profile = { id: string; name: string; email: string; goal: string };

export function localIdentity(): Profile {
  let id = localStorage.getItem('asr-uid');
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem('asr-uid', id);
  }
  return {
    id,
    name: localStorage.getItem('asr-name') || '',
    email: localStorage.getItem('asr-email') || '',
    goal: localStorage.getItem('asr-goal') || '',
  };
}

export function saveProfile(p: { name?: string; email?: string; goal?: string }) {
  if (p.name !== undefined) localStorage.setItem('asr-name', p.name);
  if (p.email !== undefined) localStorage.setItem('asr-email', p.email);
  if (p.goal !== undefined) localStorage.setItem('asr-goal', p.goal);
}
