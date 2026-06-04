import { useState, useEffect } from "react";
import api from "../api/axios";
import toast from "react-hot-toast";

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [edit, setEdit] = useState(null);
  const [form, setForm] = useState({ fullName: "", nationalID: "", phoneNumber: "", email: "", address: "" });

  const fetchData = async () => {
    try {
      const res = await api.get(`/customers?search=${search}`);
      setCustomers(res.data);
    } catch {}
  };

  useEffect(() => { fetchData(); }, [search]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (edit) {
        await api.put(`/customers/${edit._id}`, form);
        toast.success("Customer updated");
      } else {
        await api.post("/customers", form);
        toast.success("Customer created");
      }
      setShowForm(false);
      setEdit(null);
      setForm({ fullName: "", nationalID: "", phoneNumber: "", email: "", address: "" });
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Error");
    }
  };

  const handleEdit = (c) => {
    setForm({ fullName: c.fullName, nationalID: c.nationalID, phoneNumber: c.phoneNumber, email: c.email || "", address: c.address || "" });
    setEdit(c);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this customer?")) return;
    try {
      await api.delete(`/customers/${id}`);
      toast.success("Customer deleted");
      fetchData();
    } catch {
      toast.error("Error deleting customer");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Customers</h1>
        <button onClick={() => { setShowForm(true); setEdit(null); setForm({ fullName: "", nationalID: "", phoneNumber: "", email: "", address: "" }); }} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
          + Add Customer
        </button>
      </div>

      <input
        type="text"
        placeholder="Search by name, national ID, or phone..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full px-4 py-2.5 border border-slate-300 rounded-lg mb-4 focus:ring-2 focus:ring-blue-500 outline-none"
      />

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">{edit ? "Edit Customer" : "Add Customer"}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input placeholder="Full Name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="w-full px-4 py-2 border rounded-lg" required />
              <input placeholder="National ID" value={form.nationalID} onChange={(e) => setForm({ ...form, nationalID: e.target.value })} className="w-full px-4 py-2 border rounded-lg" required />
              <input placeholder="Phone Number" value={form.phoneNumber} onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })} className="w-full px-4 py-2 border rounded-lg" required />
              <input placeholder="Email (optional)" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-4 py-2 border rounded-lg" />
              <input placeholder="Address (optional)" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full px-4 py-2 border rounded-lg" />
              <div className="flex gap-3">
                <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">{edit ? "Update" : "Save"}</button>
                <button type="button" onClick={() => { setShowForm(false); setEdit(null); }} className="bg-gray-300 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-400">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th className="text-left p-3">Full Name</th>
              <th className="text-left p-3">National ID</th>
              <th className="text-left p-3">Phone</th>
              <th className="text-left p-3">Email</th>
              <th className="text-left p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((c) => (
              <tr key={c._id} className="border-t hover:bg-slate-50">
                <td className="p-3">{c.fullName}</td>
                <td className="p-3">{c.nationalID}</td>
                <td className="p-3">{c.phoneNumber}</td>
                <td className="p-3">{c.email || "-"}</td>
                <td className="p-3 space-x-2">
                  <button onClick={() => handleEdit(c)} className="text-blue-600 hover:underline">Edit</button>
                  <button onClick={() => handleDelete(c._id)} className="text-red-600 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
            {customers.length === 0 && (
              <tr><td colSpan={5} className="p-6 text-center text-slate-500">No customers found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
