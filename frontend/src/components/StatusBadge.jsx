export default function StatusBadge({ status }) {

  const styles = {
    draft: "bg-amber-100 text-amber-700",
    sending: "bg-blue-100 text-blue-700",
    sent: "bg-green-100 text-green-700",
    failed: "bg-red-100 text-red-700"
  };

  const labels = {
    draft: "Draft",
    sending: "Sending",
    sent: "Test Sent",
    failed: "Failed"
  };

  return (
    <span
      className={`
        inline-flex items-center rounded-full
        px-3 py-1 text-xs font-semibold
        ${styles[status] || "bg-slate-100 text-slate-600"}
      `}
    >

      {labels[status] || status}

    </span>
  );
}