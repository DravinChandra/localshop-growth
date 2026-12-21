export default function Notice({ notice }) {
  if (!notice?.text) return null;
  return <div className={`notice ${notice.type || 'info'}`} role="status">{notice.text}</div>;
}
