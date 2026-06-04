import { useState, useEffect } from "react";
import api from "../api/axios";
import toast from "react-hot-toast";

const statuses = ["pending", "confirmed", "cancelled", "completed"];

export default function Reservations() {
  const [reservations, setReservations] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [edit, setEdit] = useState(null);
  const [form, setForm] = useState({ customer: "", vehicle: "", reservationDate: "", rentalStart: "", rentalEnd: "", status: "pending" });

  const fetchData = async () => {
    try {
      const res = await api.get(`/reservations?search=${search}`);
      setReservations(res.data);
    } catch {}
  };

  const fetchOptions = async () => {
    try {
      const [cRes, vRes] = await Promise.all([api.get("/customers"), api.get("/vehicles")]);
      setCustomers(cRes.data);
      setVehicles(vRes.data.filter(v => v.status === "available"));
    } catch {}
  };

  useEffect(() => { fetchData(); }, [search]);

  const openForm = async () => {
    await fetchOptions();
    setEdit(null);
    setForm({ customer: "", vehicle: "", reservationDate: new Date().toISOString().split("T")[0], rentalStart: "", rentalEnd: "", status: "pending" });
    setShowForm(true);
  };

  const handleEdit = async (r) => {
    await fetchOptions();
    setForm({ customer: r.customer?._id || "", vehicle: r.vehicle?._id || "", reservationDate: r.reservationDate?.split("T")[0] || "", rentalStart: r.rentalStart?.split("T")[0] || "", rentalEnd: r.rentalEnd?.split("T")[0] || "", status: r.status });
    setEdit(r);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (edit) {
        await api.put(`/reservations/${edit._id}`, form);
        toast.success("Reservation updated");
      } else {
        await api.post("/reservations", form);
        toast.success("Reservation created");
      }
      setShowForm(false); setEdit(null);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Error");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this reservation?")) return;
    try {
      await api.delete(`/reservations/${id}`);
      toast.success("Reservation deleted"); fetchData();
    } catch { toast.error("Error deleting reservation"); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Reservations</h1>
        <button onClick={openForm} className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700">+ Add Reservation</button>
      </div>

      <input type="text" placeholder="Search by status..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full px-4 py-2.5 border border-slate-300 rounded-lg mb-4 focus:ring-2 focus:ring-purple-500 outline-none" />

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">{edit ? "Edit Reservation" : "Add Reservation"}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <select value={form.customer} onChange={(e) => setForm({ ...form, customer: e.target.value })} className="w-full px-4 py-2 border rounded-lg" required>
                <option value="">Select Customer</option>
                {customers.map(c => <option key={c._id} value={c._id}>{c.fullName} - {c.nationalID}</option>)}
              </select>
              <select value={form.vehicle} onChange={(e) => setForm({ ...form, vehicle: e.target.value })} className="w-full px-4 py-2 border rounded-lg" required>
                <option value="">Select Vehicle</option>
                {vehicles.map(v => <option key={v._id} value={v._id}>{v.plateNumber} - {v.brand} {v.model}</option>)}
              </select>
              <input type="date" placeholder="Reservation Date" value={form.reservationDate} onChange={(e) => setForm({ ...form, reservationDate: e.target.value })} className="w-full px-4 py-2 border rounded-lg" required />
              <input type="date" placeholder="Rental Start" value={form.rentalStart} onChange={(e) => setForm({ ...form, rentalStart: e.target.value })} className="w-full px-4 py-2 border rounded-lg" required />
              <input type="date" placeholder="Rental End" value={form.rentalEnd} onChange={(e) => setForm({ ...form, rentalEnd: e.target.value })} className="w-full px-4 py-2 border rounded-lg" required />
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full px-4 py-2 border rounded-lg">
                {statuses.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              <div className="flex gap-3">
                <button type="submit" className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700">{edit ? "Update" : "Save"}</button>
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
              <th className="text-left p-3">Customer</th><th className="text-left p-3">Vehicle</th>
              <th className="text-left p-3">Res. Date</th><th className="text-left p-3">Start</th>
              <th className="text-left p-3">End</th><th className="text-left p-3">Status</th><th className="text-left p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {reservations.map((r) => (
              <tr key={r._id} className="border-t hover:bg-slate-50">
                <td className="p-3">{r.customer?.fullName || "N/A"}</td>
                <td className="p-3">{r.vehicle?.plateNumber || "N/A"}</td>
                <td className="p-3">{r.reservationDate?.split("T")[0]}</td>
                <td className="p-3">{r.rentalStart?.split("T")[0]}</td>
                <td className="p-3">{r.rentalEnd?.split("T")[0]}</td>
                <td className="p-3"><span className={`px-2 py-1 rounded-full text-xs font-medium ${r.status === "confirmed" ? "bg-green-100 text-green-700" : r.status === "pending" ? "bg-yellow-100 text-yellow-700" : r.status === "cancelled" ? "bg-red-100 text-red-700" : "bg-blue-100 text-blue-700"}`}>{r.status}</span></td>
                <td className="p-3 space-x-2">
                  <button onClick={() => handleEdit(r)} className="text-blue-600 hover:underline">Edit</button>
                  <button onClick={() => handleDelete(r._id)} className="text-red-600 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
            {reservations.length === 0 && <tr><td colSpan={7} className="p-6 text-center text-slate-500">No reservations found</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
