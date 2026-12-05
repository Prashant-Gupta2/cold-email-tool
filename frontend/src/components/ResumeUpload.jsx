import { useRef, useState } from "react";

import {
  CloudUpload,
  FileText,
  LoaderCircle,
  Sparkles
} from "lucide-react";

import toast from "react-hot-toast";

import api from "../services/api";

export default function ResumeUpload({ onExtract }) {

  const inputRef = useRef(null);

  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [fileName, setFileName] = useState("");

  const uploadResume = async (file) => {

    if (!file || uploading) return;

    if (file.type !== "application/pdf") {
      return toast.error("Only PDF files are allowed");
    }

    if (file.size > 5 * 1024 * 1024) {
      return toast.error("Maximum file size is 5 MB");
    }

    setUploading(true);

    try {

      const formData = new FormData();

      formData.append("resume", file);

      const { data } = await api.post(
        "/profile/resume",
        formData
      );

      setFileName(file.name);

      onExtract(data.extractedData);

      toast.success(
        "Resume parsed successfully. Review your details."
      );

    } catch (error) {

      toast.error(
        error.response?.data?.message ||
        "Resume upload failed"
      );

    } finally {

      setUploading(false);

      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  };

  const handleDrop = (e) => {

    e.preventDefault();

    setDragging(false);

    uploadResume(e.dataTransfer.files[0]);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6">

      <div className="flex items-center gap-3 mb-4">

        <div className="bg-indigo-100 text-indigo-600 p-3 rounded-xl">
          <Sparkles size={24} />
        </div>

        <div>

          <h2 className="font-bold text-lg">
            Upload your resume
          </h2>

          <p className="text-sm text-slate-500">
            Automatically extract your skills and education.
          </p>

        </div>

      </div>

      <div
        onDragOver={e => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`
          border-2 border-dashed rounded-2xl
          p-8 text-center transition
          ${dragging
            ? "border-indigo-600 bg-indigo-100"
            : "border-indigo-200 bg-indigo-50/50"
          }
        `}
      >

        {uploading ? (

          <LoaderCircle
            size={48}
            className="mx-auto text-indigo-600 animate-spin"
          />

        ) : (

          <CloudUpload
            size={48}
            className="mx-auto text-indigo-600"
          />

        )}

        <h3 className="font-semibold mt-4">

          {uploading
            ? "Extracting resume information..."
            : "Drag and drop your resume here"
          }

        </h3>

        <p className="text-sm text-slate-500 mt-2">
          PDF only · Maximum 5 MB
        </p>

        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={e =>
            uploadResume(e.target.files[0])
          }
        />

        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="mt-5 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl"
        >
          {uploading ? "Processing..." : "Choose Resume"}
        </button>

      </div>

      {fileName && (

        <div className="mt-4 flex items-center gap-3 p-3 bg-green-50 text-green-700 rounded-xl">

          <FileText size={22} />

          <div>

            <p className="font-medium text-sm">
              {fileName}
            </p>

            <p className="text-xs">
              Information extracted successfully
            </p>

          </div>

        </div>

      )}

    </div>
  );
}