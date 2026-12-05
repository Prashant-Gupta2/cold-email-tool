import { LoaderCircle } from "lucide-react";

export default function Loader() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="flex flex-col items-center gap-3">

        <LoaderCircle
          size={40}
          className="animate-spin text-indigo-600"
        />

        <p className="text-sm text-slate-500">
          Loading...
        </p>

      </div>
    </div>
  );
}