import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, AlertCircle, PlusCircle, Edit2, Trash2 } from "lucide-react";

const API_BASE = import.meta.env.VITE_API_BASE?.replace(/\/$/, "") || "http://localhost:8080";
const prettyDateTime = (d) => (d ? new Date(d).toLocaleString() : "—");
const EMPTY_FORM = {
    reference: "",
    fullName: "",
    email: "",
    phone: "",
    gender: "",
    profilePictureUrl: "",
    totalPrice: "",
    advance: ""
};

export default function App() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [modalOpen, setModalOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(EMPTY_FORM);
    const [deleting, setDeleting] = useState(null);
    const [searchType, setSearchType] = useState("all");
    const [query, setQuery] = useState("");
    const [searching, setSearching] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);

    const resetForm = () => {
        setEditingId(null);
        setForm(EMPTY_FORM);
    };

    useEffect(() => {
        fetchAll();
    }, []);

    useEffect(() => {
        function handleClickOutside(e) {
            // Si on clique en dehors du dropdown → fermer
            if (!e.target.closest(".filter-dropdown")) {
                setDropdownOpen(false);
            }
        }

        document.addEventListener("click", handleClickOutside);
        return () => document.removeEventListener("click", handleClickOutside);
    }, []);


    async function fetchAll() {
        setLoading(true);
        setError("");
        try {
            const res = await fetch(`${API_BASE}/users`);
            const data = await res.json();
            setUsers(data);
        } catch {
            setError("⚠️ Impossible de charger les clients. Vérifiez le backend.");
        } finally {
            setLoading(false);
        }
    }

    function openCreate() {
        resetForm();
        setModalOpen(true);
    }

    async function openEdit(id) {
        try {
            const res = await fetch(`${API_BASE}/users/${id}`);
            const dto = await res.json();
            setEditingId(id);
            setForm(dto);
            setModalOpen(true);
        } catch {
            setError("⚠️ Impossible de charger ce client.");
        }
    }

    async function saveForm(e) {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!form.reference || !form.fullName || !form.email || !form.phone) {
            setError("Tous les champs obligatoires doivent être remplis.");
            return;
        }

        try {
            const method = editingId ? "PUT" : "POST";
            const url = editingId ? `${API_BASE}/users/${editingId}` : `${API_BASE}/users/add`;

            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form)
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.message || "Erreur lors de la sauvegarde.");
            }

            await fetchAll();
            setModalOpen(false);
            setSuccess(editingId ? "Client modifié avec succès !" : "Client ajouté avec succès !");
            setTimeout(() => setSuccess(""), 2500);
            resetForm();
        } catch (err) {
            console.error(err);
            setError(err.message || "❌ Une erreur est survenue.");
        }
    }

    async function doDelete() {
        try {
            await fetch(`${API_BASE}/users/${deleting}`, { method: "DELETE" });
            await fetchAll();
            setDeleting(null);
            setSuccess("Client supprimé avec succès !");
            setTimeout(() => setSuccess(""), 2500);
        } catch {
            setError("Erreur lors de la suppression.");
        }
    }

    async function runSearch(e) {
        e?.preventDefault?.();
        setSearching(true);
        try {
            if (searchType === "all" || !query.trim()) {
                await fetchAll();
                return;
            }

            let url = `${API_BASE}/users`;
            if (searchType === "fullname") url += `/fullname/${encodeURIComponent(query)}`;
            if (searchType === "email") url += `/email/${encodeURIComponent(query)}`;
            if (searchType === "phone") url += `/phone/${encodeURIComponent(query)}`;

            const res = await fetch(url);
            if (!res.ok) throw new Error("Erreur API");
            const data = await res.json();
            setUsers(Array.isArray(data) ? data : [data]);
        } catch (err) {
            console.error(err);
            setUsers([]);
            setError("Aucun résultat trouvé.");
        } finally {
            setSearching(false);
        }
    }

    // Debounce propre avec useRef
    const searchTimeoutRef = useRef(null);
    function handleSearchChange(value) {
        setQuery(value);
        if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);

        if (value.trim() === "") {
            fetchAll();
        } else {
            searchTimeoutRef.current = setTimeout(() => {
                runSearch();
            }, 300);
        }
    }

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 2;
    const totalPages = Math.ceil(users.length / itemsPerPage);
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentUsers = users.slice(indexOfFirstItem, indexOfLastItem);

    // =========================
    // Imprimer le reçu (A4)
    // =========================
    function printReceipt(data) {
        const today = new Date().toLocaleDateString();
        const fmt = (n) => Number(n || 0).toFixed(2);
        const rest = (Number(data.totalPrice || 0) - Number(data.advance || 0)).toFixed(2);

        const w = window.open("", "_blank", "width=900,height=1100");

        w.document.write(`
  <html>
    <head>
      <meta charset="utf-8"/>
      <title>Reçu - Studio3 Photo</title>
      <style>
        * { box-sizing: border-box; }
        @page { size: A4; margin: 12mm; }
        html, body { margin:0; padding:0; background:#fff; color:#111827; }
        body { font-family: Arial, sans-serif; }
        .wrapper-a4 { width: 180mm; margin: 0 auto; padding: 0; }
        .card {
          background:#fff; border:1px solid #e5e7eb; border-radius:14px;
          overflow:hidden; box-shadow:0 6px 16px rgba(0,0,0,.06); margin-top: 8mm;
        }
        .header { background:#0b0b0c; color:#fff; padding:18px 22px; display:flex; justify-content:space-between; align-items:center; }
        .brand { font-size:18px; font-weight:700; }
        .ref { background:#f7f7f7; color:#0ea5a0; padding:6px 14px; border-radius:999px; font-size:12px; font-weight:700; }
        .body { padding:22px; }
        .hello { margin:0 0 10px 0; font-size:14px; }
        .sub { margin:0 0 16px 0; font-size:13px; color:#6b7280; }
        .info { border:1px solid #e5e7eb; border-radius:10px; overflow:hidden; }
        .row {
          display:grid; grid-template-columns: 180px 1fr; column-gap:12px; padding:10px 14px;
          align-items:center; font-size:13px;
        }
        .row:nth-child(odd) { background:#f9fafb; }
        .label { font-weight:700; color:#111827; }
        .value { color:#374151; }
        table { width:100%; border-collapse:collapse; margin-top:22px; font-size:13px; }
        thead th { text-align:left; background:#10b981; color:#fff; padding:10px 12px; }
        tbody td { padding:10px 12px; border-top:1px solid #e5e7eb; background:#fff; }
        tbody tr:nth-child(odd) td { background:#f9fafb; }
        .num { text-align:right; font-variant-numeric: tabular-nums; }
        .blue { color:#2563eb; font-weight:600; }
        .red { color:#dc2626; font-weight:700; }
        .footer { text-align:center; color:#6b7280; font-size:12px; margin:26px 8px 10px; }
        @media print { .card { box-shadow:none; border:none; } }
      </style>
    </head>
    <body>
      <div class="wrapper-a4">
        <div class="card">
          <div class="header">
            <div class="brand">Studio3 Photo — Reçu de paiement</div>
            <div class="ref">Réf. ${data.reference || "—"}</div>
          </div>
          <div class="body">
            <p class="hello">Bonjour <strong>${data.fullName || "—"}</strong>,</p>
            <p class="sub">Voici le récapitulatif de votre paiement :</p>
            <div class="info">
              <div class="row"><div class="label">Client</div><div class="value">${data.fullName || "—"}</div></div>
              <div class="row"><div class="label">Téléphone</div><div class="value">${data.phone || "—"}</div></div>
              <div class="row"><div class="label">Date</div><div class="value">${today}</div></div>
            </div>
            <table>
              <thead>
                <tr><th>Désignation</th><th class="num">Montant (DH)</th></tr>
              </thead>
              <tbody>
                <tr><td>Montant total</td><td class="num">${fmt(data.totalPrice)}</td></tr>
                <tr><td>Avance</td><td class="num blue">${fmt(data.advance)}</td></tr>
                <tr><td><strong>Reste à payer</strong></td><td class="num red"><strong>${rest}</strong></td></tr>
              </tbody>
            </table>
            <div class="footer">
              Cette facture est générée électroniquement. Aucune signature manuscrite n’est requise.<br/>
              Merci pour votre confiance envers <strong>Studio3 Photo</strong> — © 2025 Studio3 Photo
            </div>
          </div>
        </div>
      </div>
      <script>window.print();</script>
    </body>
  </html>
  `);
        w.document.close();
    }

    async function downloadReceiptPDF(data) {
        const [{ jsPDF }, autoTableModule] = await Promise.all([
            import("jspdf"),
            import("jspdf-autotable"),
        ]);
        const autoTable = autoTableModule.default;

        const doc = new jsPDF({ orientation: "p", unit: "pt", format: "a4" });
        const W = doc.internal.pageSize.getWidth();
        const H = doc.internal.pageSize.getHeight();

        // Helpers
        const fmt = (n) =>
            (Number(n) || 0).toLocaleString("fr-MA", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            }) + " DH";

        const today = new Date().toLocaleDateString("fr-MA");
        const total = Number(data.totalPrice || 0);
        const advance = Number(data.advance || 0);
        const rest = Math.max(0, total - advance);

        // ================= HEADER (bandeau noir + pastille Ref verte)
        doc.setFillColor(11, 11, 12); // noir
        doc.roundedRect(24, 24, W - 48, 64, 12, 12, "F");

        // Titre + sous-titre
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(16);
        doc.setFont("helvetica", "bold");
        doc.text("Studio3 Photo", 40, 54);
        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        doc.text("Reçu de paiement", 40, 70);

        // Pastille "Réf. …" (fond blanc, bordure et texte verts)
        const refText = `Réf. ${data.reference || "—"}`;
        const pillPadX = 10;
        const pillPadY = 6;
        doc.setFontSize(10);
        const refW = doc.getTextWidth(refText) + pillPadX * 2;
        const pillX = W - 40 - refW;
        const pillY = 36;
        doc.setDrawColor(16, 185, 129);
        doc.setFillColor(255, 255, 255);
        doc.roundedRect(pillX, pillY, refW, 22, 12, 12, "FD");
        doc.setTextColor(16, 185, 129);
        doc.text(refText, pillX + pillPadX, pillY + 15);

        // ================= CORPS
        let y = 120;
        doc.setTextColor(17, 24, 39); // gris très foncé
        doc.setFont("helvetica", "normal");
        doc.setFontSize(12);
        doc.text(`Bonjour  ${data.fullName || "—"},`, 40, y);
        y += 22;
        doc.setTextColor(107, 114, 128);
        doc.setFontSize(11);
        doc.text("Voici le récapitulatif de votre paiement :", 40, y);

        // Bloc infos client (table grisée alternée)
        y += 16;
        const boxX = 32, boxW = W - 64;
        doc.setDrawColor(229, 231, 235);
        doc.roundedRect(boxX, y, boxW, 98, 10, 10, "S");

        const rowH = 32;
        // fond alterné
        doc.setFillColor(249, 250, 251); // gris très clair
        doc.rect(boxX + 1, y + 1, boxW - 2, rowH - 2, "F");
        doc.rect(boxX + 1, y + 1 + rowH * 2, boxW - 2, rowH - 2, "F");

        // libellés/valeurs
        const col1 = boxX + 20;
        const col2 = boxX + 140;

        doc.setTextColor(17, 24, 39);
        doc.setFont("helvetica", "bold");  doc.text("Client", col1, y + 20);
        doc.setFont("helvetica", "normal"); doc.text(String(data.fullName || "—"), col2, y + 20);

        doc.setFont("helvetica", "bold");  doc.text("Téléphone", col1, y + 20 + rowH);
        doc.setFont("helvetica", "normal"); doc.text(String(data.phone || "—"),    col2, y + 20 + rowH);

        doc.setFont("helvetica", "bold");  doc.text("Date", col1, y + 20 + rowH * 2);
        doc.setFont("helvetica", "normal"); doc.text(today,                         col2, y + 20 + rowH * 2);

        // ================= TABLEAU MONTANTS (en-tête vert, 2 colonnes)
        const startTableY = y + 120;

        autoTable(doc, {
            startY: startTableY,
            head: [["Désignation", "Montant  (DH)"]],
            body: [
                ["Montant  total", fmt(total)],
                ["Avance", fmt(advance)],
                ["Reste à payer", fmt(rest)],
            ],
            theme: "grid",
            styles: { fontSize: 11, cellPadding: 8, lineColor: [229, 231, 235] },
            headStyles: { fillColor: [16, 185, 129], textColor: 255, halign: "left" },
            columnStyles: { 1: { halign: "right" } },
            margin: { left: 32, right: 32 },
            didParseCell: (dataCell) => {
                const { section, row, column } = dataCell;
                if (section === "body" && column.index === 1) {
                    // Avance = bleu, Reste = rouge gras
                    if (row.index === 1) {
                        dataCell.cell.styles.textColor = [37, 99, 235]; // bleu
                        dataCell.cell.styles.fontStyle = "bold";
                    }
                    if (row.index === 2) {
                        dataCell.cell.styles.textColor = [220, 38, 38]; // rouge
                        dataCell.cell.styles.fontStyle = "bold";
                    }
                }
                if (section === "body" && row.index === 2 && column.index === 0) {
                    dataCell.cell.styles.fontStyle = "bold";
                }
            },
        });

        // ================= FOOTER
        doc.setFontSize(10);
        doc.setTextColor(107, 114, 128);
        doc.text(
            "Cette facture est générée électroniquement . Aucune signature manuscrite n’est requise.",
            W / 2,
            H - 72,
            { align: "center" }
        );
        doc.text(
            "Merci pour votre confiance envers Studio3 Photo.",
            W / 2,
            H - 56,
            { align: "center" }
        );
        doc.setFontSize(9);
        doc.text("© 2025 Studio3 Photo", W / 2, H - 40, { align: "center" });

        // Téléchargement
        const baseName = data.reference || data.fullName || `client_${String(data.id || "")}`;
        doc.save(`recu_${baseName}.pdf`);
    }




    // formateur DH
    const fmtDH = (n) =>
        `${(Number(n) || 0).toLocaleString("fr-MA", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })}\u00A0DH`;

    return (
        <div className="min-h-screen flex flex-col bg-gradient-to-br from-gray-50 via-white to-gray-100 text-gray-800">
            {/* ---------------------------------------------header--------------------------------------------- */}
            <header className="sticky top-0 z-50  shadow-md bg-green-100">
                <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
                    <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                        <img src="/logo.png" alt="logo" className="w-8 h-8 rounded-lg" /> Studio3 Photo
                    </h1>
                    <div className="flex gap-2">
                        <button
                            onClick={openCreate}
                            className="cursor-pointer inline-flex items-center gap-1 bg-green-500 text-white px-4 py-2 rounded-xl hover:bg-green-800 transition"
                        >
                            <PlusCircle className="w-4 h-4" /> Ajouter
                        </button>
                        <button onClick={fetchAll} className="cursor-pointer px-4 py-2 bg-indigo-200 rounded-xl hover:bg-indigo-300">
                            Actualiser
                        </button>
                    </div>
                </div>
            </header>

            {/* max-w-7xl */}
            <main className="flex-1  mx-auto p-6 mt-8 sm:mt-12">
                {success && (
                    <div className="mb-4 flex items-center gap-2 rounded-xl bg-green-50 border border-green-300 p-3 text-green-700 text-sm">
                        <CheckCircle className="w-4 h-4" /> {success}
                    </div>
                )}
                {error && (
                    <div className="mb-4 flex items-center gap-2 rounded-xl bg-red-50 border border-red-300 p-3 text-red-700 text-sm">
                        <AlertCircle className="w-4 h-4" /> {error}
                    </div>
                )}

                {/* ---------------------------------------------Champ de recherche--------------------------------------------- */}
                <form onSubmit={runSearch} className="mb-6 flex flex-col sm:flex-row items-center gap-3 justify-center">
                    <div
                        className="relative filter-dropdown"
                        onMouseEnter={() => setDropdownOpen(true)}
                    >
                        <div
                            className="flex items-center gap-2 bg-gradient-to-r from-emerald-400 to-teal-500 text-white font-medium px-4 py-2 rounded-lg shadow-md cursor-pointer select-none"
                        >
    <span>
      {{
          all: "Tous",
          fullname: "Nom complet",
          email: "Email",
          phone: "Téléphone"
      }[searchType] || "Filtrer"}
    </span>

                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className={`w-4 h-4 transition-transform ${dropdownOpen ? "rotate-180" : ""}`}
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7"/>
                            </svg>
                        </div>

                        {dropdownOpen && (
                            <div
                                className="absolute mt-2 w-48 bg-white border border-gray-200 shadow-lg rounded-lg overflow-hidden z-50 animate-fade"
                            >
                                {[
                                    {value: "all", label: "Tous"},
                                    {value: "fullname", label: "Nom complet"},
                                    {value: "email", label: "Email"},
                                    {value: "phone", label: "Téléphone"}
                                ].map((opt) => (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        onClick={() => {
                                            setSearchType(opt.value);
                                            setDropdownOpen(false);
                                        }}
                                        className={`block w-full text-left px-4 py-2 text-sm hover:bg-emerald-50 transition ${
                                            searchType === opt.value ? "text-emerald-600 font-semibold" : "text-gray-700"
                                        }`}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>


                    <div className="relative w-64 sm:w-72 md:w-140 ">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-500">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24"
                               stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                  d="M21 21l-4.35-4.35M10 18a8 8 0 100-16 8 8 0 000 16z"/>
                          </svg>
                        </span>
                        <input
                            type="text"
                            value={query}
                            onChange={(e) => handleSearchChange(e.target.value)}
                            placeholder="Rechercher un client..."
                            className="w-full pl-12 pr-10 py-3 border border-green-300 rounded-lg shadow-md text-gray-700 placeholder-gray-400 outline-none focus:ring-2 focus:ring-teal-500 transition-all duration-300"
                        />
                    </div>
                </form>

                {/* ------------------------------ Tableau avec pagination stylée ------------------------------ */}
                <div>
                    <table className="w-full text-sm">
                        <thead className="bg-gradient-to-r from-emerald-50 to-teal-50 border-b border-gray-200">
                        <tr className="text-left text-gray-700 font-semibold">
                            <th className="p-4">Référence</th>
                            <th className="p-4">Nom complet</th>
                            <th className="p-4">Email</th>
                            <th className="p-4">Téléphone</th>
                            <th className="p-4">Genre</th>
                            <th className="p-4">Prix total</th>
                            <th className="p-4">Avance</th>
                            <th className="p-4">Reste</th>
                            <th className="p-4">Créé le</th>
                            <th className="p-4 w-[260px] ">Actions</th>
                        </tr>
                        </thead>
                        <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan={10} className="text-center p-8 text-gray-500">
                                    Chargement...
                                </td>
                            </tr>
                        ) : users.length === 0 ? (
                            <tr>
                                <td colSpan={10} className="text-center p-8 text-gray-400">
                                    Aucun client trouvé.
                                </td>
                            </tr>
                        ) : (
                            currentUsers.map((u, i) => {
                                const total = Number(u.totalPrice || 0);
                                const advance = Number(u.advance || 0);
                                const reste = total - advance;
                                return (
                                    <tr
                                        key={u.id}
                                        className={`border-t transition-all duration-200 ${
                                            i % 2 === 0 ? "bg-gray-50/50" : "bg-white"
                                        } hover:bg-emerald-50/40`}
                                    >
                                        <td className="p-4 font-mono text-xs text-gray-700">{u.reference}</td>
                                        <td className="p-4 flex items-center gap-3">
                                            {u.profilePictureUrl ? (
                                                <img src={u.profilePictureUrl} alt="avatar" className="w-9 h-9 rounded-full object-cover shadow-sm" />
                                            ) : (
                                                <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-600 font-semibold grid place-items-center text-xs">
                                                    {u.fullName?.[0]?.toUpperCase() || "?"}
                                                </div>
                                            )}
                                            <div>
                                                <div className="font-semibold text-gray-800">{u.fullName}</div>
                                                <div className="text-xs text-gray-400">ID: {u.id}</div>
                                            </div>
                                        </td>
                                        <td className="p-4 text-gray-700">{u.email}</td>
                                        <td className="p-4">{u.phone}</td>
                                        <td className="p-4">{u.gender || "—"}</td>
                                        <td className="p-4 text-right font-medium text-blue-600">{fmtDH(total)}</td>
                                        <td className="p-4 text-right font-medium text-green-600">{fmtDH(advance)}</td>
                                        <td className={`p-4 text-right font-semibold ${reste > 0 ? "text-red-600" : "text-green-600"}`}>{fmtDH(reste)}</td>
                                        <td className="p-4 whitespace-nowrap text-gray-600">{prettyDateTime(u.createdAt)}</td>

                                        <td className="p-4">
                                            <div className="flex flex-wrap gap-2">
                                                <button onClick={() => openEdit(u.id)}
                                                        className="cursor-pointer flex items-center gap-1 bg-blue-500 text-white rounded-xl px-3 py-1.5 hover:bg-blue-700">
                                                    <Edit2 className="w-4 h-4"/>
                                                    <span className="hidden sm:block">Modifier</span>
                                                </button>

                                                <button onClick={() => setDeleting(u.id)}
                                                        className="cursor-pointer flex items-center gap-1 bg-red-500 text-white rounded-xl px-3 py-1.5 hover:bg-red-700">
                                                    <Trash2 className="w-4 h-4"/>
                                                    <span className="hidden sm:block">Supprimer</span>
                                                </button>

                                                <button onClick={() => printReceipt(u)}
                                                        className="cursor-pointer flex items-center gap-1 bg-emerald-600 text-white rounded-lg px-3 py-1.5 hover:bg-emerald-700 shadow-sm transition">
                                                    🖨️ Imprimer
                                                </button>

                                                <button
                                                    onClick={() => downloadReceiptPDF(u)}
                                                    className="cursor-pointer flex items-center gap-1 bg-indigo-600 text-white rounded-lg px-3 py-1.5 hover:bg-indigo-700 shadow-sm transition"
                                                >
                                                    📄 PDF
                                                </button>

                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                        </tbody>
                    </table>

                    {/* ------------------------------ Pagination ------------------------------ */}
                    {users.length > 0 && (
                        <div className="flex items-center justify-between border-t border-gray-200 bg-gray-50 px-6 py-3 text-sm">

                            {/* Affichage */}
                            <p className="text-gray-600">
                                Page <span className="font-semibold">{currentPage}</span> sur <span className="font-semibold">{totalPages}</span>
                            </p>

                            {/* Pagination */}
                            <div className="flex items-center gap-1">

                                {/* ← Précédent */}
                                <button
                                    disabled={currentPage === 1}
                                    onClick={() => setCurrentPage((p) => p - 1)}
                                    className={`cursor-pointer px-3 py-1 rounded-lg border text-sm font-medium transition ${
                                        currentPage === 1
                                            ? "text-gray-400 border-gray-200 bg-gray-100 cursor-not-allowed"
                                            : "text-emerald-600 border-emerald-300 hover:bg-emerald-50"
                                    }`}
                                >
                                    ←
                                </button>

                                {/* Numéros des pages */}
                                {Array.from({ length: totalPages }, (_, i) => i + 1)
                                    .slice(
                                        Math.max(0, currentPage - 3),
                                        Math.min(totalPages, currentPage + 2)
                                    )
                                    .map((page) => (
                                        <button
                                            key={page}
                                            onClick={() => setCurrentPage(page)}
                                            className={`px-3 py-1 rounded-lg border text-sm font-medium cursor-pointer transition ${
                                                currentPage === page
                                                    ? "bg-emerald-600 text-white border-emerald-600"   /* ✅ Page active */
                                                    : "text-emerald-600 border-emerald-300 hover:bg-emerald-50"
                                            }`}
                                        >
                                            {page}
                                        </button>
                                    ))}

                                {/* → Suivant */}
                                <button
                                    disabled={currentPage === totalPages}
                                    onClick={() => setCurrentPage((p) => p + 1)}
                                    className={`cursor-pointer px-3 py-1 rounded-lg border text-sm font-medium transition ${
                                        currentPage === totalPages
                                            ? "text-gray-400 border-gray-200 bg-gray-100 cursor-not-allowed"
                                            : "text-emerald-600 border-emerald-300 hover:bg-emerald-50"
                                    }`}
                                >
                                    →
                                </button>

                            </div>
                        </div>
                    )}

                </div>
            </main>

            {/* ------------------------------------Formulaires d'ajout / modification-------------------------------------- */}
            <AnimatePresence>
                {modalOpen && (
                    <motion.div className="fixed inset-0 bg-black/40 grid place-items-center z-50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                        <motion.div
                            className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-emerald-300 scrollbar-track-gray-100"
                            initial={{ y: 40, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: 20, opacity: 0 }}
                        >
                            <h2 className="text-2xl font-bold mb-6 text-center text-teal-600">{editingId ? "Modifier le client" : "Ajouter un nouveau client"}</h2>
                            <form onSubmit={saveForm} className="bg-white rounded-2xl shadow-md p-6 flex flex-col gap-4 w-full">
                                {Object.entries({
                                    Référence: "reference",
                                    "Nom complet": "fullName",
                                    Email: "email",
                                    Téléphone: "phone",
                                    Prixtotal: "totalPrice",
                                    Avance: "advance",
                                    Genre: "gender",
                                    "Photo (URL)": "profilePictureUrl"
                                }).map(([label, field]) => (
                                    <div key={field}>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                                        {field === "gender" ? (
                                            <select
                                                value={form[field]}
                                                onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                                                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
                                            >
                                                <option value="">-- Choisir un genre --</option>
                                                <option value="Homme">Homme</option>
                                                <option value="Femme">Femme</option>
                                            </select>
                                        ) : field === "totalPrice" || field === "advance" ? (
                                            <input
                                                type="number"
                                                step="0.01"
                                                value={form[field]}
                                                onChange={(e) => setForm({ ...form, [field]: parseFloat(e.target.value) || 0 })}
                                                className="w-full border border-green-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
                                            />
                                        ) : (
                                            <input
                                                value={form[field]}
                                                onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                                                className="w-full border border-green-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
                                            />
                                        )}
                                    </div>
                                ))}

                                {/* Zone du reçu */}
                                <div className="mt-4 bg-emerald-50 border border-emerald-200 rounded-xl p-4">
                                    <div className="flex flex-col gap-1 text-sm text-gray-700">
                                        <p>Total : <span className="font-medium">{form.totalPrice || 0} DH</span></p>
                                        <p>Avance : <span className="font-medium text-blue-600">{form.advance || 0} DH</span></p>
                                        <p>
                                            Reste :{" "}
                                            <span className="font-medium text-red-600">{(form.totalPrice || 0) - (form.advance || 0)} DH</span>
                                        </p>
                                    </div>
                                </div>

                                <div className=" mt-4 flex flex-col sm:flex-row justify-center gap-3">
                                    <button type="button" onClick={() => setModalOpen(false)} className="cursor-pointer bg-red-200 px-4 py-2 rounded-xl hover:bg-red-300">
                                        Annuler
                                    </button>
                                    <button type="submit" className="cursor-pointer w-full sm:w-auto px-6 py-2 rounded-lg bg-emerald-400 text-white hover:bg-emerald-300 transition">
                                        {editingId ? "Modifier " : "Ajouter "}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* -----------------------------------Confirmation de suppression------------------------------------- */}
            <AnimatePresence>
                {deleting && (
                    <motion.div className="fixed inset-0 bg-black/40 grid place-items-center z-50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                        <motion.div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md" initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.98 }}>
                            <h3 className="text-2xl font-bold mb-6 text-center text-teal-600">Confirmation</h3>
                            <p className="text-sm text-red-600 mb-4">Voulez-vous vraiment supprimer ce client ? Cette action est irréversible.</p>
                            <div className="flex justify-end gap-2">
                                <button onClick={() => setDeleting(null)} className=" bg-red-100 px-4 py-2 rounded-xl hover:bg-red-200">
                                    Annuler
                                </button>
                                <button onClick={doDelete} className="bg-red-600 text-white px-4 py-2 rounded-xl hover:bg-red-700">
                                    Supprimer
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ----------------------------------footer------------------------------------ */}
            <footer className="mt-auto">
                <div className="bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6">
                        <div className="flex items-center justify-center py-4 text-white">
                            <p className="text-xs sm:text-sm">
                                © {new Date().getFullYear()} <span className="font-semibold">Studio3 Photo</span>
                            </p>
                        </div>
                    </div>
                </div>
            </footer>

            <style>{`
        .input { @apply w-full h-10 rounded-xl border px-3 text-sm focus:ring-2 focus:ring-black/20 outline-none; }
      `}</style>
        </div>
    );
}
