import { useState } from "react";

export default function FormBuilder({ fields, onSubmit, submitLabel = "Valider" }) {
  const [values, setValues] = useState(() => {
    const initial = {};
    fields.forEach((field) => {
      initial[field.name] = field.defaultValue ?? "";
    });
    return initial;
  });
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setValues({ ...values, [name]: value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSending(true);
    try {
      await onSubmit(values);
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      {fields.map((field) => (
        <div key={field.name}>
          <label htmlFor={field.name}>{field.label}</label>
          <input
            id={field.name}
            name={field.name}
            type={field.type || "text"}
            value={values[field.name]}
            onChange={handleChange}
            required={field.required}
          />
        </div>
      ))}

      {error && <p style={{ color: "red" }}>{error}</p>}

      <button type="submit" disabled={sending}>
        {sending ? "Envoi..." : submitLabel}
      </button>
    </form>
  );
}