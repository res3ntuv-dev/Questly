"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Loader2, Users, Mail, ArrowLeft, Crown, Trash2, Download } from "lucide-react";

type WaitlistEntry = {
  id: string;
  email: string;
  createdAt: string;
};

type WaitlistData = {
  entries: WaitlistEntry[];
  total: number;
  page: number;
  totalPages: number;
};

export default function AdminProWaitlistPage() {
  const { status } = useSession();
  const router = useRouter();
  const [data, setData] = useState<WaitlistData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login?callbackUrl=/admin/pro-waitlist");
      return;
    }
    if (status === "loading") return;

    loadData();
  }, [status, router, page]);

  async function loadData() {
    setLoading(true);
    try {
      const res = await fetch(`/api/pro-waitlist?page=${page}&limit=50`);
      if (!res.ok) {
        if (res.status === 403) {
          setError("Brak uprawnień administratora.");
        } else {
          setError("Błąd ładowania danych.");
        }
        setLoading(false);
        return;
      }
      setData(await res.json());
    } catch {
      setError("Błąd połączenia.");
    } finally {
      setLoading(false);
    }
  }

  async function deleteEntry(id: string) {
    if (!confirm("Na pewno usunąć ten wpis?")) return;
    setDeleting(id);
    try {
      const res = await fetch(`/api/admin/pro-waitlist/${id}`, { method: "DELETE" });
      if (res.ok) {
        setData(prev => prev ? {
          ...prev,
          entries: prev.entries.filter(e => e.id !== id),
          total: prev.total - 1
        } : null);
      }
    } catch {
      alert("Błąd usuwania");
    } finally {
      setDeleting(null);
    }
  }

  function exportCSV() {
    if (!data?.entries) return;
    const csv = [
      ["Email", "Data zapisu"],
      ...data.entries.map(e => [e.email, new Date(e.createdAt).toLocaleString("pl-PL")])
    ].map(row => row.join(",")).join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pro-waitlist-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 size={40} className="animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="nb-card p-8 text-center">
          <div className="text-4xl mb-3">🚫</div>
          <h1 className="text-2xl font-black mb-2">Brak dostępu</h1>
          <p className="font-medium" style={{ color: "#555" }}>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Stats Card */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="nb-card p-6 text-center" style={{ backgroundColor: "#FFE500" }}>
            <Crown size={24} className="mx-auto mb-2" />
            <p className="text-3xl font-black">{data?.total ?? 0}</p>
            <p className="text-xs font-bold">Zapisanych na PRO</p>
          </div>
          <div className="nb-card p-6 text-center" style={{ backgroundColor: "#B8FF57" }}>
            <Mail size={24} className="mx-auto mb-2" />
            <p className="text-3xl font-black">{data?.entries.filter(e => {
              const days = (Date.now() - new Date(e.createdAt).getTime()) / (1000 * 60 * 60 * 24);
              return days <= 7;
            }).length ?? 0}</p>
            <p className="text-xs font-bold">Nowi w tym tygodniu</p>
          </div>
          <div className="nb-card p-6 text-center" style={{ backgroundColor: "#00D4FF" }}>
            <Users size={24} className="mx-auto mb-2" />
            <p className="text-3xl font-black">{data?.entries.filter(e => {
              const days = (Date.now() - new Date(e.createdAt).getTime()) / (1000 * 60 * 60 * 24);
              return days <= 30;
            }).length ?? 0}</p>
            <p className="text-xs font-bold">Nowi w tym miesiącu</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-black">Lista zapisanych ({data?.total ?? 0})</h2>
          <button
            onClick={exportCSV}
            className="nb-btn nb-btn-primary"
            style={{ padding: "8px 16px" }}
          >
            <Download size={16} className="mr-2" />
            Eksport CSV
          </button>
        </div>

        {/* Table */}
        <div className="nb-card p-4" style={{ backgroundColor: "#fff" }}>
          {data?.entries.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-5xl mb-4">📭</div>
              <p className="font-black text-lg">Brak zapisów</p>
              <p className="font-medium text-sm" style={{ color: "#555" }}>Nikogo jeszcze nie ma na liście.</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr style={{ borderBottom: "2px solid #000" }}>
                      <th className="text-left py-2 pr-4 font-black text-xs" style={{ color: "#555" }}>Email</th>
                      <th className="text-left py-2 pr-4 font-black text-xs" style={{ color: "#555" }}>Data zapisu</th>
                      <th className="text-right py-2 font-black text-xs" style={{ color: "#555" }}>Akcje</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data?.entries.map((entry) => (
                      <tr key={entry.id} style={{ borderBottom: "1px solid #f0f0f0" }} className="hover:bg-yellow-50">
                        <td className="py-3 pr-4 font-bold">{entry.email}</td>
                        <td className="py-3 pr-4 font-medium text-xs" style={{ color: "#888" }}>
                          {new Date(entry.createdAt).toLocaleString("pl-PL")}
                        </td>
                        <td className="py-3 text-right">
                          <button
                            onClick={() => deleteEntry(entry.id)}
                            disabled={deleting === entry.id}
                            className="nb-btn nb-btn-ghost"
                            style={{ padding: "6px", color: "#FF6B6B" }}
                          >
                            {deleting === entry.id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {data && data.totalPages > 1 && (
                <div className="flex justify-center gap-2 mt-6">
                  <button
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="nb-btn nb-btn-ghost"
                    style={{ padding: "6px 12px" }}
                  >
                    <ArrowLeft size={14} /> Poprzednia
                  </button>
                  <span className="px-4 py-2 font-bold text-sm">
                    Strona {page} z {data.totalPages}
                  </span>
                  <button
                    onClick={() => setPage(p => Math.min(data.totalPages, p + 1))}
                    disabled={page === data.totalPages}
                    className="nb-btn nb-btn-ghost"
                    style={{ padding: "6px 12px" }}
                  >
                    Następna <ArrowLeft size={14} className="rotate-180" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </>
  );
}
