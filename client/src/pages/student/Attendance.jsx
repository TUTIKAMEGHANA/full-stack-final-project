import { useEffect, useState } from "react";
import Navbar from "../../components/Navbar";
import { getAttendance } from "../../services/studentService";

export default function Attendance() {
  const [data, setData] = useState({ records: [], summary: [] });
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState("all");

  useEffect(() => {
    getAttendance()
      .then((r) => setData(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const courses = data.summary || [];
  const records =
    selected === "all"
      ? data.records
      : data.records.filter((r) => String(r.course_id) === selected);

  const statusColor = {
    present: "#38ef7d",
    absent: "#f43b47",
    late: "#f7971e",
    excused: "#00d4ff",
  };

  return (
    <div className="fade-in">
      <Navbar title="Attendance Register" subtitle="Track your class attendance per subject" />

      {loading ? (
        <div className="spinner-wrap">
          <div className="spinner" />
        </div>
      ) : (
        <>
          <div className="section-header">
            <h2 className="section-title">Per-Course Summary</h2>
          </div>

          {courses.length === 0 && (
            <div className="card" style={{ textAlign: "center", padding: 40 }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>📅</div>
              <p style={{ color: "var(--text-muted)" }}>No attendance records found.</p>
            </div>
          )}

          {courses.map((s) => {
            const pct = s.total > 0 ? Math.round((s.present / s.total) * 100) : 0;
            return (
              <div
                key={s.course?.id}
                className="attendance-stat"
                style={{ cursor: "pointer" }}
                onClick={() => setSelected(String(s.course?.id))}
              >
                <div className="attendance-course">
                  <h4>{s.course?.title}</h4>
                  <span style={{ fontSize: 11, color: "var(--text-muted)" }}>
                    {s.course?.code} &bull; Present: {s.present} &bull; Absent:{" "}
                    {s.absent} &bull; Late: {s.late}
                  </span>
                  <div className="progress-bar" style={{ marginTop: 8 }}>
                    <div
                      className={"progress-fill " + (pct >= 75 ? "green" : "red")}
                      style={{ width: pct + "%" }}
                    />
                  </div>
                </div>
                <div
                  className="attendance-pct"
                  style={{ color: pct >= 75 ? "#38ef7d" : "#f43b47" }}
                >
                  {pct}%
                </div>
              </div>
            );
          })}

          {courses.some(
            (s) => s.total > 0 && Math.round((s.present / s.total) * 100) < 75
          ) && (
            <div className="alert alert-warning" style={{ marginTop: 4, marginBottom: 20 }}>
              Warning: One or more subjects are below 75% attendance.
            </div>
          )}

          <div className="section-header" style={{ marginTop: 28 }}>
            <h2 className="section-title">Detailed Records</h2>
            <select
              className="form-control"
              style={{ width: 240 }}
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
            >
              <option value="all">All Courses</option>
              {courses.map((s) => (
                <option key={s.course?.id} value={String(s.course?.id)}>
                  {s.course?.title}
                </option>
              ))}
            </select>
          </div>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Course</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {records.slice(0, 60).map((r) => (
                  <tr key={r.id}>
                    <td>{new Date(r.session_date).toLocaleDateString()}</td>
                    <td>{r.course?.title}</td>
                    <td>
                      <span
                        className="badge"
                        style={{
                          background: (statusColor[r.status] || "#94a3b8") + "22",
                          color: statusColor[r.status] || "#94a3b8",
                          textTransform: "capitalize",
                        }}
                      >
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {records.length === 0 && (
                  <tr>
                    <td colSpan={3} style={{ textAlign: "center", color: "var(--text-muted)" }}>
                      No records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
