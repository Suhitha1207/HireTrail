// The form for adding a new job or editing an existing one.
import { useState } from "react";
import { STATUSES } from "./statuses.js";

// Today's date as "2026-12-02" (the en-CA format happens to be YYYY-MM-DD).
const today = new Date().toLocaleDateString("en-CA");

const emptyForm = {
  company: "",
  role: "",
  status: "Applied",
  applied_on: today,
  link: "",
  notes: "",
};

export default function JobForm({ job, onSave, onCancel }) {
  // If we're editing, start with that job's values. Otherwise start empty.
  const [form, setForm] = useState(
    job ? { ...job, link: job.link || "", notes: job.notes || "" } : emptyForm
  );

  // One change handler for every input: it uses the input's "name"
  // to know which field to update.
  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault(); // stop the browser from reloading the page
    const saved = await onSave(form);
    if (saved && !job) setForm(emptyForm); // clear the form after adding
  }

  return (
    <form className="job-form" onSubmit={handleSubmit}>
      <h2>{job ? "Edit job" : "Add a job"}</h2>
      <div className="row">
        <input name="company" placeholder="Company *" value={form.company} onChange={handleChange} required />
        <input name="role" placeholder="Role *" value={form.role} onChange={handleChange} required />
      </div>
      <div className="row">
        <select name="status" value={form.status} onChange={handleChange}>
          {STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <input type="date" name="applied_on" value={form.applied_on} onChange={handleChange} />
        <input type="url" name="link" placeholder="Job link (optional)" value={form.link} onChange={handleChange} />
      </div>
      <textarea name="notes" placeholder="Notes (optional)" rows="2" value={form.notes} onChange={handleChange} />
      <div className="row">
        <button type="submit">{job ? "Save changes" : "Add job"}</button>
        {job && (
          <button type="button" className="secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
