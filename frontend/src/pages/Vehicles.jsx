import { useState, useEffect } from "react";
import api from "../api/axios";
import toast from "react-hot-toast";

const types = ["Sedan", "SUV", "Truck", "Van", "Sports", "Luxury"];
const statuses = ["available", "rented", "sold", "maintenance"];

export default function Vehicles() {
  const [vehicles, setVehicles] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [edit, setEdit] = useState(null);
  const [form, setForm] = useState({ plateNumber: "", brand: "", model: "", year: "", type: "Sedan", price: "", status: "available" });

  const fetchData = async () => {
    try {
      const res = await api.get(`/vehicles?search=${search}`);
      setVehicles(res.data);
    } catch {}
  };

  useEffect(() => { fetchData(); }, [search]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (edit) {
        await api.put(`/vehicles/${edit._id}`, form);
        toast.success("Vehicle updated");
      } else {
        await api.post("/vehicles", form);
        toast.success("Vehicle created");
      }
      setShowForm(false); setEdit(null);
      setForm({ plateNumber: "", brand: "", model: "", year: "", type: "Sedan", price: "", status: "available" });
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Error");
    }
  };

  const handleEdit = (v) => {
    setForm({ plateNumber: v.plateNumber, brand: v.brand, model: v.model, year: v.year, type: v.type, price: v.price, status: v.status });
    setEdit(v); setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this vehicle?")) return;
    try {
      await api.delete(`/vehicles/${id}`);
      toast.success("Vehicle deleted"); fetchData();
    } catch { toast.error("Error deleting vehicle"); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Vehicles</h1>
        <button onClick={() => { setShowForm(true); setEdit(null); setForm({ plateNumber: "", brand: "", model: "", year: "", type: "Sedan", price: "", status: "available" }); }} className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">
          + Add Vehicle
        </button>
      </div>

      <input type="text" placeholder="Search by plate, brand, model, type..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full px-4 py-2.5 border border-slate-300 rounded-lg mb-4 focus:ring-2 focus:ring-green-500 outline-none" />

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">{edit ? "Edit Vehicle" : "Add Vehicle"}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input placeholder="Plate Number" value={form.plateNumber} onChange={(e) => setForm({ ...form, plateNumber: e.target.value })} className="w-full px-4 py-2 border rounded-lg" required />
              <input placeholder="Brand" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} className="w-full px-4 py-2 border rounded-lg" required />
              <input placeholder="Model" value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} className="w-full px-4 py-2 border rounded-lg" required />
              <input type="number" placeholder="Year" value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} className="w-full px-4 py-2 border rounded-lg" required />
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="w-full px-4 py-2 border rounded-lg">
                {types.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              <input type="number" placeholder="Price (RWF)" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="w-full px-4 py-2 border rounded-lg" required />
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full px-4 py-2 border rounded-lg">
                {statuses.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              <div className="flex gap-3">
                <button type="submit" className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700">{edit ? "Update" : "Save"}</button>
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
              <th className="text-left p-3">Plate</th><th className="text-left p-3">Brand</th><th className="text-left p-3">Model</th>
              <th className="text-left p-3">Year</th><th className="text-left p-3">Type</th><th className="text-left p-3">Price</th>
              <th className="text-left p-3">Status</th><th className="text-left p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {vehicles.map((v) => (
              <tr key={v._id} className="border-t hover:bg-slate-50">
                <td className="p-3 font-mono">{v.plateNumber}</td>
                <td className="p-3">{v.brand}</td><td className="p-3">{v.model}</td>
                <td className="p-3">{v.year}</td><td className="p-3">{v.type}</td>
                <td className="p-3">{v.price?.toLocaleString()} RWF</td>
                <td className="p-3"><span className={`px-2 py-1 rounded-full text-xs font-medium ${v.status === "available" ? "bg-green-100 text-green-700" : v.status === "rented" ? "bg-blue-100 text-blue-700" : v.status === "sold" ? "bg-red-100 text-red-700" : "bg-yellow-100 text-yellow-700"}`}>{v.status}</span></td>
                <td className="p-3 space-x-2">
                  <button onClick={() => handleEdit(v)} className="text-blue-600 hover:underline">Edit</button>
                  <button onClick={() => handleDelete(v._id)} className="text-red-600 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
            {vehicles.length === 0 && <tr><td colSpan={8} className="p-6 text-center text-slate-500">No vehicles found</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
