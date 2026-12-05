import { useEffect } from "react";
import { X, Mail, Copy } from "lucide-react";
import toast from "react-hot-toast";

import StatusBadge from "./StatusBadge";

export default function EmailPreviewModal({
  email,
  onClose
}) {

  useEffect(() => {

    const handleEscape = (e) => {

      if (e.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {

      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };

  }, [onClose]);

  const copyEmail = async () => {

    try {

      await navigator.clipboard.writeText(
        `Subject: ${email.subject}\n\n${email.emailBody}`
      );

      toast.success("Email copied");

    } catch {

      toast.error("Unable to copy email");
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
    >

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="preview-title"
        onClick={e => e.stopPropagation()}
        className="bg-white w-full max-w-2xl rounded-2xl p-6 max-h-[90vh] overflow-y-auto"
      >

        <div className="flex items-center justify-between mb-6">

          <div className="flex items-center gap-3">

            <Mail
              size={25}
              className="text-indigo-600"
            />

            <h2 id="preview-title" className="text-xl font-bold">
              Email Preview
            </h2>

          </div>

          <button
            onClick={onClose}
            aria-label="Close email preview"
            className="p-2 hover:bg-slate-100 rounded-lg"
          >
            <X size={22} />
          </button>

        </div>

        <div className="space-y-4">

          <div>

            <p className="text-sm text-slate-500">
              Intended founder
            </p>

            <p className="font-semibold">
              {email.founderName} — {email.companyName}
            </p>

          </div>

          <StatusBadge status={email.status} />

          {email.testRecipient && (

            <div className="bg-amber-50 text-amber-800 p-3 rounded-lg text-sm">

              Actual test recipient: {email.testRecipient}

            </div>

          )}

          <div>

            <p className="text-sm text-slate-500">
              Subject
            </p>

            <h3 className="font-semibold mt-1">
              {email.subject}
            </h3>

          </div>

          <div className="border border-slate-200 bg-slate-50 p-5 rounded-xl">

            <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">

              {email.emailBody}

            </p>

          </div>

          {email.sentAt && (

            <p className="text-sm text-slate-500">

              Test sent at:{" "}

              {new Date(email.sentAt).toLocaleString("en-IN")}

            </p>

          )}

          <button
            onClick={copyEmail}
            className="flex items-center gap-2 border border-slate-300 px-4 py-2.5 rounded-xl hover:bg-slate-100"
          >

            <Copy size={18} />

            Copy Email

          </button>

        </div>

      </div>

    </div>
  );
}