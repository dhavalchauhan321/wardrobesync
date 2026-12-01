import "./Loading.css";

export default function Loading({ label = "Loading..." }) {
  return (
    <div className="ws-loading">
      <div className="ws-spinner" />
      <p>{label}</p>
    </div>
  );
}
