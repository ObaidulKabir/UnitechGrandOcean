"use client";
import { useEffect, useMemo, useState } from "react";
import styles from "./AdminUnits.module.css";

type Unit = {
  _id?: string;
  unitCode: string;
  floor: number;
  totalAreaSqft: number;
  sizeCategory: string;
  quality: string;
  viewType: string;
  ownershipAllowed: string;
  status: string;
};

const sizeOptions = ["Studio", "1BR", "2BR", "3BR"];
const qualityOptions = ["Premium", "Regular"];
const viewOptions = ["Sea View", "Hill View", "Other"];
const ownershipOptions = ["Full", "TimeShare", "Both"];
const statusOptions = ["Available", "Hold", "Booked", "Sold"];

export default function AdminUnitsPage() {
  const [units, setUnits] = useState<Unit[]>([]);
  const [filters, setFilters] = useState({
    floor: "",
    viewType: "",
    sizeCategory: "",
    quality: "",
    status: "",
  });
  const [form, setForm] = useState<Unit>({
    unitCode: "",
    floor: 1,
    totalAreaSqft: 400,
    maxShares: undefined as any,
    sharesSold: 0,
    sizeCategory: "Studio",
    quality: "Premium",
    viewType: "Sea View",
    ownershipAllowed: "Full",
    status: "Available",
  });
  const load = async () => {
    const qs = new URLSearchParams(
      Object.fromEntries(
        Object.entries(filters).filter(([, v]) => v !== "" && v !== undefined)
      )
    ).toString();
    const res = await fetch(`/api/units${qs ? `?${qs}` : ""}`);
    const json = await res.json();
    setUnits(json.data || []);
  };
  useEffect(() => {
    load();
  }, []);
  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.type === "number" ? Number(e.target.value) : e.target.value });
  };
  const onCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/units", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setForm({
        unitCode: "",
        floor: 1,
        totalAreaSqft: 400,
        sizeCategory: "Studio",
        quality: "Premium",
        viewType: "Sea View",
        ownershipAllowed: "Full",
        status: "Available",
      });
      load();
    }
  };
  const filtered = useMemo(() => {
    return units;
  }, [units]);
  const updateStatus = async (id: string, status: string) => {
    await fetch(`/api/units/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    load();
  };
  const saveEdit = async (u: Unit) => {
    await fetch(`/api/units/${u._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(u),
    });
    load();
  };
  return (
    <section className={styles.section}>
      <div className={styles.container}>
        <h1 className="title">Admin: Units Management</h1>
        <div className={styles.grid}>
          <div className={styles.card}>
            <h3 className="title">Create Unit</h3>
            <form className={styles.form} onSubmit={onCreate}>
              <input name="unitCode" placeholder="Unit Code" value={form.unitCode} onChange={onChange} required />
              <input name="floor" type="number" placeholder="Floor" value={form.floor} onChange={onChange} required />
              <input name="totalAreaSqft" type="number" placeholder="Total Area (sqft)" value={form.totalAreaSqft} onChange={onChange} required />
              <input name="maxShares" type="number" placeholder="Max Shares (optional)" value={form.maxShares as any || ""} onChange={onChange} />
              <select name="sizeCategory" value={form.sizeCategory} onChange={onChange}>
                {sizeOptions.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
              <select name="quality" value={form.quality} onChange={onChange}>
                {qualityOptions.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
              <select name="viewType" value={form.viewType} onChange={onChange}>
                {viewOptions.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
              <select name="ownershipAllowed" value={form.ownershipAllowed} onChange={onChange}>
                {ownershipOptions.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
              <select name="status" value={form.status} onChange={onChange}>
                {statusOptions.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
              <button className={styles.submit} type="submit">Create</button>
            </form>
          </div>
          <div className={styles.card}>
            <h3 className="title">Filter Units</h3>
            <div className={styles.filters}>
              <input placeholder="Floor" value={filters.floor} onChange={(e) => setFilters({ ...filters, floor: e.target.value })} />
              <select value={filters.viewType} onChange={(e) => setFilters({ ...filters, viewType: e.target.value })}>
                <option value="">All Views</option>
                {viewOptions.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
              <select value={filters.sizeCategory} onChange={(e) => setFilters({ ...filters, sizeCategory: e.target.value })}>
                <option value="">All Sizes</option>
                {sizeOptions.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
              <select value={filters.quality} onChange={(e) => setFilters({ ...filters, quality: e.target.value })}>
                <option value="">All Quality</option>
                {qualityOptions.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
              <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
                <option value="">All Status</option>
                {statusOptions.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
              <button className={styles.submit} onClick={load}>Apply Filters</button>
            </div>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Floor</th>
                  <th>Size (sqft)</th>
                  <th>Category</th>
                  <th>Quality</th>
                  <th>View</th>
                  <th>Ownership</th>
                  <th>Shares Sold</th>
                  <th>Max Shares</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => (
                  <tr key={u._id}>
                    <td>{u.unitCode}</td>
                    <td>
                      <input className={styles.cellInput} type="number" defaultValue={u.floor} onBlur={(e) => saveEdit({ ...u, floor: Number(e.target.value) })} />
                    </td>
                    <td>
                      <input className={styles.cellInput} type="number" defaultValue={u.totalAreaSqft} onBlur={(e) => saveEdit({ ...u, totalAreaSqft: Number(e.target.value) })} />
                    </td>
                    <td>
                      <select defaultValue={u.sizeCategory} onChange={(e) => saveEdit({ ...u, sizeCategory: e.target.value })}>
                        {sizeOptions.map((o) => <option key={o} value={o}>{o}</option>)}
                      </select>
                    </td>
                    <td>
                      <select defaultValue={u.quality} onChange={(e) => saveEdit({ ...u, quality: e.target.value })}>
                        {qualityOptions.map((o) => <option key={o} value={o}>{o}</option>)}
                      </select>
                    </td>
                    <td>
                      <select defaultValue={u.viewType} onChange={(e) => saveEdit({ ...u, viewType: e.target.value })}>
                        {viewOptions.map((o) => <option key={o} value={o}>{o}</option>)}
                      </select>
                    </td>
                    <td>
                      <select defaultValue={u.ownershipAllowed} onChange={(e) => saveEdit({ ...u, ownershipAllowed: e.target.value })}>
                        {ownershipOptions.map((o) => <option key={o} value={o}>{o}</option>)}
                      </select>
                    </td>
                    <td>{(u as any).sharesSold || 0}</td>
                    <td>
                      <input className={styles.cellInput} type="number" defaultValue={(u as any).maxShares || ""} onBlur={(e) => saveEdit({ ...u, maxShares: Number(e.target.value) })} />
                    </td>
                    <td>
                      <select defaultValue={u.status} onChange={(e) => updateStatus(u._id!, e.target.value)}>
                        {statusOptions.map((o) => <option key={o} value={o}>{o}</option>)}
                      </select>
                    </td>
                    <td>
                      <a href={`/suites/${u._id}`} className={styles.link}>User View</a>
                      {" | "}
                      <a href={`/admin/units/${u._id}`} className={styles.link}>Manage</a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
