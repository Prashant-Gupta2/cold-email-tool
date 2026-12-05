import { useState } from "react";
import { Plus, X } from "lucide-react";

export default function TagInput({
  label,
  values = [],
  onChange,
  placeholder
}) {

  const [input, setInput] = useState("");

  const addTag = () => {

    const value = input.trim();

    if (!value) return;

    const exists = values.some(
      item => item.toLowerCase() === value.toLowerCase()
    );

    if (!exists) {
      onChange([...values, value]);
    }

    setInput("");
  };

  const removeTag = (index) => {

    onChange(
      values.filter((_, i) => i !== index)
    );
  };

  const handleKeyDown = (e) => {

    if (e.key === "Enter" || e.key === ",") {

      e.preventDefault();

      addTag();
    }
  };

  return (
    <div>

      <label className="block text-sm font-medium mb-2">
        {label}
      </label>

      <div className="flex flex-wrap gap-2 mb-3">

        {values.map((value, index) => (

          <span
            key={`${value}-${index}`}
            className="inline-flex items-center gap-2 px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-lg text-sm"
          >

            {value}

            <button
              type="button"
              aria-label={`Remove ${value}`}
              onClick={() => removeTag(index)}
              className="hover:text-red-600"
            >
              <X size={15} />
            </button>

          </span>

        ))}

      </div>

      <div className="flex gap-2">

        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full border border-slate-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500"
        />

        <button
          type="button"
          onClick={addTag}
          aria-label={`Add ${label}`}
          className="bg-indigo-600 text-white px-4 rounded-xl hover:bg-indigo-700"
        >
          <Plus size={20} />
        </button>

      </div>

      <p className="text-xs text-slate-400 mt-2">
        Press Enter or click + to add.
      </p>

    </div>
  );
}