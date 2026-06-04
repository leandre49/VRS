import { useState, useEffect } from "react";
import api from "../api/axios";
import toast from "react-hot-toast";

const rentalStatuses = ["active", "returned", "overdue"];

export default function Rentals() {
  const [rentals, setRentals] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [edit, setEdit] = useState(null);
  const [form, setForm] = useState({ reservation: "", customer: "", vehicle: "", rentalDate: "", returnDate: "", rentalFee: "", status: "active" });

  const fetchData = async () => {
    try {
      const res = await api.get(`/rentals?search=${search}`);
      setRentals(res.data);
    } catch {}
  };

  const fetchOptions = async () => {
    try {
      const [cRes, vRes, rRes] = await Promise.all([api.get("/customers"), api.get("/vehicles"), api.get("/reservations")]);
      setCustomers(cRes.data);
      setVehicles(vRes.data);
      setReservations(rRes.data);
    } catch {}
  };

  useEffect(() => { fetchData(); }, [search]);

  const openForm = async () => {
    await fetchOptions();
    setEdit(null);
    setForm({ reservation: "", customer: "", vehicle: "", rentalDate: new Date().toISOString().split("T")[0], returnDate: "", rentalFee: "", status: "active" });
    setShowForm(true);
  };

  const handleEdit = async (r) => {
    await fetchOptions();
    setForm({
      reservation: r.reservation?._id || "",
      customer: r.customer?._id || "",
      vehicle: r.vehicle?._id || "",
      rentalDate: r.rentalDate?.split("T")[0] || "",
      returnDate: r.returnDate?.split("T")[0] || "",
      rentalFee: r.rentalFee || "",
      status: r.status
    });
    setEdit(r);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (edit) {
        await api.put(`/rentals/${edit._id}`, form);
        toast.success("Rental updated");
      } else {
        await api.post("/rentals", form);
        toast.success("Rental created");
      }
      setShowForm(false); setEdit(null);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Error");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this rental?")) return;
    try {
      await api.delete(`/rentals/${id}`);
      toast.success("Rental deleted"); fetchData();
    } catch { toast.error("Error deleting rental"); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Rentals</h1>
        <button onClick={openForm} className="bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700">+ Add Rental</button>
      </div>

      <input type="text" placeholder="Search by status..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full px-4 py-2.5 border border-slate-300 rounded-lg mb-4 focus:ring-2 focus:ring-orange-500 outline-none" />

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">{edit ? "Edit Rental" : "Add Rental"}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <select value={form.reservation} onChange={(e) => setForm({ ...form, reservation: e.target.value })} className="w-full px-4 py-2 border rounded-lg">
                <option value="">Select Reservation (optional)</option>
                {reservations.map(r => <option key={r._id} value={r._id}>{r.customer?.fullName} - {r.vehicle?.plateNumber}</option>)}
              </select>
              <select value={form.customer} onChange={(e) => setForm({ ...form, customer: e.target.value })} className="w-full px-4 py-2 border rounded-lg" required>
                <option value="">Select Customer</option>
                {customers.map(c => <option key={c._id} value={c._id}>{c.fullName}</option>)}
              </select>
              <select value={form.vehicle} onChange={(e) => setForm({ ...form, vehicle: e.target.value })} className="w-full px-4 py-2 border rounded-lg" required>
                <option value="">Select Vehicle</option>
                {vehicles.map(v => <option key={v._id} value={v._id}>{v.plateNumber} - {v.brand} {v.model}</option>)}
              </select>
              <input type="date" value={form.rentalDate} onChange={(e) => setForm({ ...form, rentalDate: e.target.value })} className="w-full px-4 py-2 border rounded-lg" required />
              <input type="date" value={form.returnDate} onChange={(e) => setForm({ ...form, returnDate: e.target.value })} className="w-full px-4 py-2 border rounded-lg" />
              <input type="number" placeholder="Rental Fee (RWF)" value={form.rentalFee} onChange={(e) => setForm({ ...form, rentalFee: e.target.value })} className="w-full px-4 py-2 border rounded-lg" required />
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full px-4 py-2 border rounded-lg">
                {rentalStatuses.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              <div className="flex gap-3">
                <button type="submit" className="bg-orange-600 text-white px-6 py-2 rounded-lg hover:bg-orange-700">{edit ? "Update" : "Save"}</button>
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
              <th className="text-left p-3">Rental Date</th><th className="text-left p-3">Return Date</th>
              <th className="text-left p-3">Fee</th><th className="text-left p-3">Status</th><th className="text-left p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rentals.map((r) => (
              <tr key={r._id} className="border-t hover:bg-slate-50">
                <td className="p-3">{r.customer?.fullName || "N/A"}</td>
                <td className="p-3">{r.vehicle?.plateNumber || "N/A"}</td>
                <td className="p-3">{r.rentalDate?.split("T")[0]}</td>
                <td className="p-3">{r.returnDate?.split("T")[0] || "-"}</td>
                <td className="p-3">{r.rentalFee?.toLocaleString()} RWF</td>
                <td className="p-3"><span className={`px-2 py-1 rounded-full text-xs font-medium ${r.status === "active" ? "bg-green-100 text-green-700" : r.status === "returned" ? "bg-blue-100 text-blue-700" : "bg-red-100 text-red-700"}`}>{r.status}</span></td>
                <td className="p-3 space-x-2">
                  <button onClick={() => handleEdit(r)} className="text-blue-600 hover:underline">Edit</button>
                  <button onClick={() => handleDelete(r._id)} className="text-red-600 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
            {rentals.length === 0 && <tr><td colSpan={7} className="p-6 text-center text-slate-500">No rentals found</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
