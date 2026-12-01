import { useState } from "react";


function buildInitialValues(fields, initialValues) {
  const values = {};
  fields.forEach((field) => {
    values[field.name] = initialValues[field.name] ?? "";
  });
  return values;
}

export default function FormBuilder({
  fields,
  initialValues = {},
  onSubmit,
  submitLabel = "Valider",
}) {
  const [values, setValues] = useState(() => buildInitialValues(fields, initialValues));
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setValues({ ...values, [name]: value });
    setFieldErrors({ ...fieldErrors, [name]: null });
  }

  function validate() {
    const errors = {};
    fields.forEach((field) => {
      const value = String(values[field.name]).trim();

      if (field.required && value === "") {
        errors[field.name] = `${field.label} est obligatoire`;
      } else if (field.type === "email" && value !== "" && !value.includes("@")) {
        errors[field.name] = "Email invalide";
      }
    });
    return errors;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);

    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSending(true);
    try {
      await onSubmit(values);
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  function renderInput(field) {
    const common = {
      id: field.name,
      name: field.name,
      value: values[field.name],
      onChange: handleChange,
    };

    if (field.type === "textarea") {
      return <textarea {...common} />;
    }

    if (field.type === "select") {
      return (
        <select {...common}>
          <option value="">-- Choisir --</option>
          {(field.options || []).map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      );
    }

    return <input {...common} type={field.type || "text"} />;
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {fields.map((field) => (
        <div key={field.name}>
          <label htmlFor={field.name}>
            {field.label}
            {field.required && " *"}
          </label>
          {renderInput(field)}
          {fieldErrors[field.name] && (
            <p style={{ color: "red" }}>{fieldErrors[field.name]}</p>
          )}
        </div>
      ))}

      {error && (
        <p style={{ color: "red" }}>
          <strong>{error}</strong>
        </p>
      )}

      <button type="submit" disabled={sending}>
        {sending ? "Envoi..." : submitLabel}
      </button>
    </form>
  );
}