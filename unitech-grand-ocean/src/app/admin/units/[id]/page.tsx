"use client";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import styles from "./AdminUnitDetail.module.css";

type Unit = {
  _id: string;
  unitCode: string;
  totalAreaSqft: number;
  totalComponentArea?: number;
};
type Component = {
  _id: string;
  unitId: string;
  componentName: string;
  areaSqft: number;
  remarks?: string;
};

export default function AdminUnitDetailPage() {
  const { id: unitId } = useParams<{ id: string }>();
  const [unit, setUnit] = useState<Unit | null>(null);
  const [components, setComponents] = useState<Component[]>([]);
  const [newItem, setNewItem] = useState({ componentName: "", areaSqft: "" });
  const [warn, setWarn] = useState(false);
  const [total, setTotal] = useState(0);

  const loadUnit = async () => {
    const res = await fetch(`/api/units/${unitId}`);
    const json = await res.json();
    setUnit(json.data);
  };
  const loadComponents = async () => {
    const res = await fetch(`/api/units/${unitId}/components`);
    const json = await res.json();
    setComponents(json.data || []);
    setWarn(!!json.warn);
    setTotal(json.total || 0);
  };
  useEffect(() => {
    loadUnit();
    loadComponents();
  }, []);

  const addComponent = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(`/api/units/${unitId}/components`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        componentName: newItem.componentName,
        areaSqft: Number(newItem.areaSqft),
      }),
    });
    setNewItem({ componentName: "", areaSqft: "" });
    await loadComponents();
    await loadUnit();
  };
  const updateComponent = async (c: Component) => {
    await fetch(`/api/components/${c._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ componentName: c.componentName, areaSqft: c.areaSqft, remarks: c.remarks }),
    });
    await loadComponents();
    await loadUnit();
  };
  const deleteComponent = async (id: string) => {
    await fetch(`/api/components/${id}`, { method: "DELETE" });
    await loadComponents();
    await loadUnit();
  };

  const percent = (area: number) => unit && unit.totalAreaSqft ? Math.round((area / unit.totalAreaSqft) * 100) : 0;

  return (
    <section className="section">
      <div className="container">
        <h1 className="title">Admin: Unit {unit?.unitCode}</h1>
        <div style={{ marginTop: 8 }}>
          <a href={`/admin/units/${unitId}/timeshares`} className={styles.link}>Manage Time-Shares</a>
          {" | "}
          <a href={`/admin/units/${unitId}/pricing`} className={styles.link}>Manage Pricing</a>
        </div>

        <div className={styles.box}>
          <div>Total declared area: {unit?.totalAreaSqft} sft</div>
          <div>Total component area: {total} sft</div>
        </div>
        {warn && (
          <div className={styles.warn}>
            Component total area exceeds unit total area
          </div>
        )}

        <h2 className="title" style={{ marginTop: 12 }}>Suite Area Composition</h2>

        <form className={styles.addRow} onSubmit={addComponent}>
          <input
            placeholder="Component name (e.g., Bedroom)"
            value={newItem.componentName}
            onChange={(e) => setNewItem({ ...newItem, componentName: e.target.value })}
            required
          />
          <input
            placeholder="Area (sft)"
            type="number"
            min={1}
            value={newItem.areaSqft}
            onChange={(e) => setNewItem({ ...newItem, areaSqft: e.target.value })}
            required
          />
          <button className={styles.submit} type="submit">Add</button>
        </form>

        <table className={styles.table}>
          <thead>
            <tr>
              <th>Component</th>
              <th>Area (sft)</th>
              <th>Share</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {components.map((c) => (
              <tr key={c._id}>
                <td>
                  <input className={styles.cellInput} defaultValue={c.componentName} onBlur={(e) => updateComponent({ ...c, componentName: e.target.value })} />
                </td>
                <td>
                  <input className={styles.cellInput} type="number" min={1} defaultValue={c.areaSqft} onBlur={(e) => updateComponent({ ...c, areaSqft: Number(e.target.value) })} />
                </td>
                <td>
                  <div className={styles.barWrap}>
                    <div className={styles.bar} style={{ width: `${percent(c.areaSqft)}%` }} />
                  </div>
                  <span>{percent(c.areaSqft)}%</span>
                </td>
                <td>
                  <button className={styles.delete} onClick={() => deleteComponent(c._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td><strong>Total</strong></td>
              <td><strong>{total} sft</strong></td>
              <td colSpan={2}><strong>Declared: {unit?.totalAreaSqft} sft</strong></td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}
