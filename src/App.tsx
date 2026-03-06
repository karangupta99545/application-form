import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { supabase } from "./supabaseClient";
import { ApplicationSchema, type ApplicationFormValues } from "./validation";

type ApplicationRow = ApplicationFormValues & {
  id: number;
  dob: string | null;
};

function App() {
  const [rows, setRows] = useState<ApplicationRow[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ApplicationFormValues>({
    resolver: zodResolver(ApplicationSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      father_name: "",
      mother_name: "",
      dob: "",
      gender: "Male",
      address: "",
      course: "",
      city: "",
      state: "",
    },
  });

  async function loadRows() {
    const { data, error } = await supabase
      .from("applications")
      .select(
        "id,name,email,phone,father_name,mother_name,dob,gender,address,course,city,state",
      )
      .order("id", { ascending: false });

    if (error) {
      console.error("Error loading rows:", error);
      return;
    }

    setRows((data ?? []) as ApplicationRow[]);
  }

  useEffect(() => {
    loadRows();
  }, []);

  const onSubmit = async (values: ApplicationFormValues) => {
    try {
      if (editingId === null) {
        const { error } = await supabase.from("applications").insert(values);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("applications")
          .update(values)
          .eq("id", editingId);
        if (error) throw error;
      }

      await loadRows();
      setEditingId(null);
      reset();
    } catch (err) {
      console.error("Error saving data:", err);
      alert("Error saving data. Check console for details.");
    }
  };

  const onEdit = (row: ApplicationRow) => {
    setEditingId(row.id);
    reset({
      name: row.name,
      email: row.email,
      phone: row.phone,
      father_name: row.father_name,
      mother_name: row.mother_name,
      dob: row.dob ?? "",
      gender: row.gender,
      address: row.address,
      course: row.course,
      city: row.city,
      state: row.state,
    });
  };

  const onCancelEdit = () => {
    setEditingId(null);
    reset();
  };

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: 24 }}>
      <h2>{editingId === null ? "Application Form" : `Edit Application #${editingId}`}</h2>

      <form
        onSubmit={handleSubmit(onSubmit)}
        style={{ display: "grid", gap: 12, marginBottom: 32 }}
      >
        <input placeholder="Full Name" {...register("name")} />
        {errors.name && <p style={{ color: "red" }}>{errors.name.message}</p>}

        <input placeholder="Email Address" {...register("email")} />
        {errors.email && <p style={{ color: "red" }}>{errors.email.message}</p>}

        <input placeholder="Phone Number" {...register("phone")} />
        {errors.phone && <p style={{ color: "red" }}>{errors.phone.message}</p>}

        <input placeholder="Father's Name" {...register("father_name")} />
        {errors.father_name && (
          <p style={{ color: "red" }}>{errors.father_name.message}</p>
        )}

        <input placeholder="Mother's Name" {...register("mother_name")} />
        {errors.mother_name && (
          <p style={{ color: "red" }}>{errors.mother_name.message}</p>
        )}

        <input type="date" {...register("dob")} />
        {errors.dob && <p style={{ color: "red" }}>{errors.dob.message}</p>}

        <select {...register("gender")}>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
          <option value="Other">Other</option>
        </select>
        {errors.gender && <p style={{ color: "red" }}>{errors.gender.message}</p>}

        <textarea placeholder="Address" {...register("address")} />
        {errors.address && (
          <p style={{ color: "red" }}>{errors.address.message}</p>
        )}

        <input placeholder="Course / Department" {...register("course")} />
        {errors.course && (
          <p style={{ color: "red" }}>{errors.course.message}</p>
        )}

        <input placeholder="City" {...register("city")} />
        {errors.city && <p style={{ color: "red" }}>{errors.city.message}</p>}

        <input placeholder="State" {...register("state")} />
        {errors.state && <p style={{ color: "red" }}>{errors.state.message}</p>}

        <div style={{ display: "flex", gap: 8 }}>
          <button disabled={isSubmitting} type="submit">
            {editingId === null ? "Submit" : "Update"}
          </button>
          {editingId !== null && (
            <button type="button" onClick={onCancelEdit}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <h3>Saved Applications</h3>
      <table width="100%" cellPadding={8} style={{ borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th align="left">Name</th>
            <th align="left">Email</th>
            <th align="left">Phone</th>
            <th align="left">Course</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} style={{ borderTop: "1px solid #ddd" }}>
              <td>{r.name}</td>
              <td>{r.email}</td>
              <td>{r.phone}</td>
              <td>{r.course}</td>
              <td>
                <button type="button" onClick={() => onEdit(r)}>
                  Edit
                </button>
              </td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={5}>No applications yet.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default App;