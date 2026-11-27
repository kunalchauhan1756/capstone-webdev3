export default function Alert({ msg }) {
  if (!msg || !msg.text) return null;
  return <div className={`alert ${msg.type}`}>{msg.text}</div>;
}
