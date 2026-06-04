import { useState } from "react";
import api from "../api/axios";
import toast from "react-hot-toast";

export default function Report() {
  const [report, setReport] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/reports/reservation-rental?search=${search}`);
      setReport(res.data);
    } catch {
      toast.error("Failed to fetch report");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Reservation-Rental Report</h1>
        <button onClick={fetchReport} disabled={loading} className="bg-blue-600 text-white px-6 py-2.5 rounded-lg hover:bg-blue-700 transition disabled:opacity-50 font-medium">
          {loading ? "Loading..." : "Generate Report"}
        </button>
      </div>

      <input
        type="text"
        placeholder="Search by status..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full px-4 py-2.5 border border-slate-300 rounded-lg mb-4 focus:ring-2 focus:ring-blue-500 outline-none"
      />

      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full text-xs">
          <thead className="bg-slate-100">
            <tr>
              <th className="text-left p-2 whitespace-nowrap">Customer Name</th>
              <th className="text-left p-2 whitespace-nowrap">National ID</th>
              <th className="text-left p-2 whitespace-nowrap">Phone</th>
              <th className="text-left p-2 whitespace-nowrap">Plate No.</th>
              <th className="text-left p-2 whitespace-nowrap">Brand</th>
              <th className="text-left p-2 whitespace-nowrap">Model</th>
              <th className="text-left p-2 whitespace-nowrap">Year</th>
              <th className="text-left p-2 whitespace-nowrap">Type</th>
              <th className="text-left p-2 whitespace-nowrap">Res. Date</th>
              <th className="text-left p-2 whitespace-nowrap">Rental Start</th>
              <th className="text-left p-2 whitespace-nowrap">Rental End</th>
              <th className="text-left p-2 whitespace-nowrap">Res. Status</th>
              <th className="text-left p-2 whitespace-nowrap">Rental Date</th>
              <th className="text-left p-2 whitespace-nowrap">Return Date</th>
              <th className="text-left p-2 whitespace-nowrap">Fee (RWF)</th>
              <th className="text-left p-2 whitespace-nowrap">Rental Status</th>
            </tr>
          </thead>
          <tbody>
            {report.map((r, i) => (
              <tr key={i} className="border-t hover:bg-slate-50">
                <td className="p-2 whitespace-nowrap">{r.customerFullName}</td>
                <td className="p-2 whitespace-nowrap">{r.customerNationalID}</td>
                <td className="p-2 whitespace-nowrap">{r.customerPhone}</td>
                <td className="p-2 whitespace-nowrap font-mono">{r.vehiclePlateNumber}</td>
                <td className="p-2 whitespace-nowrap">{r.vehicleBrand}</td>
                <td className="p-2 whitespace-nowrap">{r.vehicleModel}</td>
                <td className="p-2 whitespace-nowrap">{r.vehicleYear}</td>
                <td className="p-2 whitespace-nowrap">{r.vehicleType}</td>
                <td className="p-2 whitespace-nowrap">{r.reservationDate !== "N/A" ? new Date(r.reservationDate).toLocaleDateString() : "N/A"}</td>
                <td className="p-2 whitespace-nowrap">{r.rentalStart !== "N/A" ? new Date(r.rentalStart).toLocaleDateString() : "N/A"}</td>
                <td className="p-2 whitespace-nowrap">{r.rentalEnd !== "N/A" ? new Date(r.rentalEnd).toLocaleDateString() : "N/A"}</td>
                <td className="p-2 whitespace-nowrap">
                  <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${
                    r.reservationStatus === "confirmed" ? "bg-green-100 text-green-700" :
                    r.reservationStatus === "pending" ? "bg-yellow-100 text-yellow-700" :
                    r.reservationStatus === "cancelled" ? "bg-red-100 text-red-700" :
                    "bg-blue-100 text-blue-700"
                  }`}>{r.reservationStatus}</span>
                </td>
                <td className="p-2 whitespace-nowrap">{new Date(r.rentalDate).toLocaleDateString()}</td>
                <td className="p-2 whitespace-nowrap">{r.returnDate !== "Not returned" ? new Date(r.returnDate).toLocaleDateString() : "Not returned"}</td>
                <td className="p-2 whitespace-nowrap">{r.rentalFee?.toLocaleString()}</td>
                <td className="p-2 whitespace-nowrap">
                  <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${
                    r.rentalStatus === "active" ? "bg-green-100 text-green-700" :
                    r.rentalStatus === "returned" ? "bg-blue-100 text-blue-700" :
                    "bg-red-100 text-red-700"
                  }`}>{r.rentalStatus}</span>
                </td>
              </tr>
            ))}
            {report.length === 0 && (
              <tr><td colSpan={16} className="p-6 text-center text-slate-500">Click "Generate Report" to view data</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
