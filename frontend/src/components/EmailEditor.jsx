import { useEffect, useState } from "react";

import {
  Mail,
  Save,
  Send,
  Info,
  LoaderCircle,
  CheckCircle
} from "lucide-react";

import toast from "react-hot-toast";
import api from "../services/api";

export default function EmailEditor({
  draft,
  onUpdate,
  busy,
  onBusyChange
}) {

  const [subject, setSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");

  const [action, setAction] = useState("");

  useEffect(() => {

    setSubject(draft?.subject || "");
    setEmailBody(draft?.emailBody || "");

  }, [draft]);

  const editable =
    draft?.status === "draft" ||
    draft?.status === "failed";

  const validate = () => {

    if (!subject.trim() || !emailBody.trim()) {

      toast.error("Subject and email message are required");

      return false;
    }

    return true;
  };

  // Save the edited draft

  const saveDraft = async () => {

    if (!validate() || busy) return;

    setAction("save");
    onBusyChange(true);

    try {

      const { data } = await api.patch(
        `/emails/${draft._id}`,
        { subject, emailBody }
      );

      onUpdate(data.outreach);

      toast.success("Draft saved successfully");

    } catch (error) {

      toast.error(
        error.response?.data?.message ||
        "Unable to save draft"
      );

    } finally {

      setAction("");
      onBusyChange(false);
    }
  };

  // Save latest changes, then send test email

  const sendEmail = async () => {

    if (!validate() || busy) return;

    const confirmed = window.confirm(
      "Send this email to your configured test address?"
    );

    if (!confirmed) return;

    setAction("send");
    onBusyChange(true);

    try {

      // First save the latest changes

      const saved = await api.patch(
        `/emails/${draft._id}`,
        { subject, emailBody }
      );

      onUpdate(saved.data.outreach);

      // Then send the saved draft

      const { data } = await api.post(
        `/emails/${draft._id}/send`
      );

      onUpdate(data.outreach);

      toast.success("Test email sent successfully");

    } catch (error) {

      toast.error(
        error.response?.data?.message ||
        "Unable to send test email"
      );

      // Fetch actual status after a failed request

      try {

        const { data } = await api.get(
          `/emails/${draft._id}`
        );

        onUpdate(data.outreach);

      } catch {
        // Keep the current draft if refresh fails
      }

    } finally {

      setAction("");
      onBusyChange(false);
    }
  };

  if (!draft) {

    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">

        <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mx-auto">

          <Mail size={36} className="text-indigo-600" />

        </div>

        <h2 className="font-bold text-xl mt-5">
          Your Cold Email Draft
        </h2>

        <p className="text-sm text-slate-500 mt-3">
          Select a founder and click Generate Email
          to create a personalized cold email.
        </p>

      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-5">

      <div className="flex items-start gap-3">

        <Mail size={28} className="text-indigo-600" />

        <div>

          <h2 className="text-xl font-bold">
            Cold Email Draft
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            Personalized email for {draft.founderName}
            {" "}({draft.companyName})
          </p>

        </div>

      </div>

      {/* Test mode information */}

      <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl">

        <div className="flex items-center gap-2 text-amber-800 font-semibold text-sm">

          <Info size={19} />

          Test Mode

        </div>

        <p className="text-xs text-amber-700 mt-2">
          Emails are sent only to the configured test
          address. No real founders will be contacted.
        </p>

      </div>

      {draft.status === "sent" && (

        <div className="flex items-center gap-2 bg-green-50 text-green-700 p-3 rounded-xl">

          <CheckCircle size={20} />

          Test email sent successfully

        </div>

      )}

      {draft.status === "failed" && (

        <div className="bg-red-50 text-red-700 p-3 rounded-xl text-sm">
          Previous send failed. Review the draft
          before retrying.
        </div>

      )}

      {draft.status === "sending" && (

        <div className="bg-amber-50 text-amber-700 p-3 rounded-xl text-sm">
          Sending is in progress or awaiting confirmation.
        </div>

      )}

      {/* Subject */}

      <div>

        <label
          htmlFor="emailSubject"
          className="block text-sm font-semibold mb-2"
        >
          Subject
        </label>

        <input
          id="emailSubject"
          value={subject}
          onChange={e => setSubject(e.target.value)}
          disabled={!editable || busy}
          maxLength={200}
          className="w-full border border-slate-300 rounded-xl px-3 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
        />

      </div>

      {/* Email body */}

      <div>

        <label
          htmlFor="emailMessage"
          className="block text-sm font-semibold mb-2"
        >
          Email Message
        </label>

        <textarea
          id="emailMessage"
          value={emailBody}
          onChange={e => setEmailBody(e.target.value)}
          disabled={!editable || busy}
          maxLength={10000}
          rows={17}
          className="w-full border border-slate-300 rounded-xl p-4 text-sm leading-relaxed resize-y outline-none focus:ring-2 focus:ring-indigo-500"
        />

        <p className="text-right text-xs text-slate-400 mt-1">
          {emailBody.length} characters
        </p>

      </div>

      {/* Action buttons */}

      <div className="flex flex-wrap gap-3">

        <button
          disabled={!editable || busy}
          onClick={saveDraft}
          className="flex-1 flex justify-center items-center gap-2 border border-slate-300 px-4 py-3 rounded-xl text-sm font-semibold hover:bg-slate-50"
        >

          {action === "save"
            ? <LoaderCircle size={18} className="animate-spin" />
            : <Save size={18} />
          }

          Save Draft

        </button>

        <button
          disabled={!editable || busy}
          onClick={sendEmail}
          className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-3 rounded-xl text-sm font-semibold"
        >

          {action === "send"
            ? <LoaderCircle size={18} className="animate-spin" />
            : <Send size={18} />
          }

          Send Test Email

        </button>

      </div>

    </div>
  );
}