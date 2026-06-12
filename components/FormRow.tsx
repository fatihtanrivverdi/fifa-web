import type { Result } from "@/lib/types";

export default function FormRow({ form }: { form: Result[] }) {
  return (
    <span className="form-row" aria-label={`Recent form: ${form.join(" ")}`}>
      {form.map((r, i) => (
        <span key={i} className={`form-pill form-${r}`}>
          {r}
        </span>
      ))}
    </span>
  );
}
