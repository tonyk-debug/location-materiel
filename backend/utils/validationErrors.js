export default function formatValidationErrors(error) {
  const errors = {};
  error.errors.forEach((e) => {
    if (!errors[e.path]) errors[e.path] = [];
    errors[e.path].push(e.message);
  });
  return errors;
}