export default function Flash({ erro, msg }: { erro?: string; msg?: string }) {
  if (!erro && !msg) return null;
  return <p role={erro ? 'alert' : 'status'} className={`mb-4 rounded-xl px-4 py-2 text-sm ${erro ? 'bg-red-100 text-red-900' : 'bg-cream text-brown'}`}>{erro || msg}</p>;
}
