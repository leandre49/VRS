import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

const cards = [
  { label: "Customers", count: "customers", link: "/customers", color: "bg-blue-500" },
  { label: "Vehicles", count: "vehicles", link: "/vehicles", color: "bg-green-500" },
  { label: "Reservations", count: "reservations", link: "/reservations", color: "bg-purple-500" },
  { label: "Rentals", count: "rentals", link: "/rentals", color: "bg-orange-500" },
];

export default function Dashboard() {
  const [counts, setCounts] = useState({});

  useEffect(() => {
    const fetchCounts = async () => {
      try {
        const [cust, veh, resv, rent] = await Promise.all([
          api.get("/customers"),
          api.get("/vehicles"),
          api.get("/reservations"),
          api.get("/rentals"),
        ]);
        setCounts({
          customers: cust.data.length,
          vehicles: veh.data.length,
          reservations: resv.data.length,
          rentals: rent.data.length,
        });
      } catch {}
    };
    fetchCounts();
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {cards.map((card) => (
          <Link key={card.label} to={card.link}>
            <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition">
              <div className={`w-12 h-12 ${card.color} rounded-lg flex items-center justify-center text-white text-xl mb-4`}>
                {card.label[0]}
              </div>
              <h3 className="text-lg font-semibold text-slate-800">{card.label}</h3>
              <p className="text-3xl font-bold text-slate-900 mt-1">{counts[card.count] ?? "..."}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
