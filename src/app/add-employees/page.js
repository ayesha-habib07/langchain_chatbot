// "use client";
// import { useState } from "react";

// export default function AddEmployeeForm() {
//   const [form, setForm] = useState({
//     name: "",
//     role: "",
//     skills: "",
//     company: "",
//     department: "",
//     summary: "",
//   });

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     const payload = {
//       ...form,
//       skills: form.skills.split(",").map((s) => s.trim()),
//     };

//     const res = await fetch("/api/add-employees", {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify(payload),
//     });

//     const data = await res.json();
//     alert(data.message || "Added!");
//   };

//   return (
//     <form onSubmit={handleSubmit} className="p-6 space-y-3 max-w-md mx-auto">
//       <input
//         placeholder="Name"
//         value={form.name}
//         onChange={(e) => setForm({ ...form, name: e.target.value })}
//         className="border p-2 w-full"
//       />
//       <input
//         placeholder="Role"
//         value={form.role}
//         onChange={(e) => setForm({ ...form, role: e.target.value })}
//         className="border p-2 w-full"
//       />
//       <input
//         placeholder="Skills (comma separated)"
//         value={form.skills}
//         onChange={(e) => setForm({ ...form, skills: e.target.value })}
//         className="border p-2 w-full"
//       />
//       <input
//         placeholder="Company"
//         value={form.company}
//         onChange={(e) => setForm({ ...form, company: e.target.value })}
//         className="border p-2 w-full"
//       />
//       <input
//         placeholder="Department"
//         value={form.department}
//         onChange={(e) => setForm({ ...form, department: e.target.value })}
//         className="border p-2 w-full"
//       />
//       <textarea
//         placeholder="Summary"
//         value={form.summary}
//         onChange={(e) => setForm({ ...form, summary: e.target.value })}
//         className="border p-2 w-full"
//       />
//       <button
//         type="submit"
//         className="bg-blue-600 text-white px-4 py-2 rounded"
//       >
//         Add Employee
//       </button>
//     </form>
//   );
// }





"use client";
import { useState } from "react";

export default function AddEmployeeForm() {
  const [form, setForm] = useState({
    name: "",
    role: "",
    skills: "",
    company: "",
    department: "",
    summary: "",
    experience: "",
    expertiseLevel: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      skills: form.skills.split(",").map((s) => s.trim()),
    };

    const res = await fetch("/api/add-employees", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    alert(data.message || "Added!");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="p-6 space-y-3 max-w-md mx-auto text-gray-700   bg-white rounded-lg shadow"
    >
      <input
        placeholder="Name"
        value={form.name}
        onChange={(e) => setForm({ ...form, name: e.target.value })}
        className="text-gray-700 border p-2 w-full rounded"
      />

      <input
        placeholder="Role"
        value={form.role}
        onChange={(e) => setForm({ ...form, role: e.target.value })}
        className="text-gray-700  border p-2 w-full rounded"
      />

      <input
        placeholder="Skills (comma separated)"
        value={form.skills}
        onChange={(e) => setForm({ ...form, skills: e.target.value })}
        className=" text-gray-700  border p-2 w-full rounded"
      />

      <input
        placeholder="Company"
        value={form.company}
        onChange={(e) => setForm({ ...form, company: e.target.value })}
        className=" text-gray-700  border p-2 w-full rounded"
      />

      <input
        placeholder="Department"
        value={form.department}
        onChange={(e) => setForm({ ...form, department: e.target.value })}
        className="text-gray-700  border p-2 w-full rounded"
      />

      <input
        type="number"
        placeholder="Years of Experience"
        value={form.experience}
        onChange={(e) => setForm({ ...form, experience: e.target.value })}
        className=" text-gray-700  border p-2 w-full rounded"
      />

      <select
        value={form.expertiseLevel}
        onChange={(e) => setForm({ ...form, expertiseLevel: e.target.value })}
        className="text-gray-700  border p-2 w-full rounded"
      >
        <option value="">Select Expertise Level</option>
        <option value="Beginner">Beginner</option>
        <option value="Intermediate">Intermediate</option>
        <option value="Advanced">Advanced</option>
        <option value="Expert">Expert</option>
      </select>

      <textarea
        placeholder="Summary"
        value={form.summary}
        onChange={(e) => setForm({ ...form, summary: e.target.value })}
        className=" text-gray-700  border p-2 w-full rounded"
      />

      <button
        type="submit"
        className="bg-blue-600 text-white px-4 py-2 rounded w-full hover:bg-blue-700"
      >
        Add Employee
      </button>
    </form>
  );
}
