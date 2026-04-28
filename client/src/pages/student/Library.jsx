import { useEffect, useState } from 'react';
import Navbar from '../../components/Navbar';
import { getLibraryIssues, getLibraryBooks } from '../../services/studentService';

export default function Library() {
  const [issues, setIssues] = useState([]);
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('issued');

  useEffect(() => {
    getLibraryIssues().then((r) => setIssues(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (tab === 'catalog') {
      getLibraryBooks(search).then((r) => setBooks(r.data)).catch(() => {});
    }
  }, [tab, search]);

  const totalFine = issues.reduce((s, i) => s + parseFloat(i.fine_amount || 0), 0);
  const active = issues.filter((i) => !i.returned_at);
  const returned = issues.filter((i) => i.returned_at);

  return (
    <div className="fade-in">
      <Navbar title="Library" subtitle="Book issues, returns, and catalog">
        {totalFine > 0 && <span className="badge badge-red">⚠️ Fine: ₹{totalFine.toFixed(2)}</span>}
      </Navbar>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        {['issued', 'history', 'catalog'].map((t) => (
          <button key={t} className={`role-tab${tab === t ? ' active' : ''}`}
            style={{ flex: 'unset', padding: '8px 20px', borderRadius: 8 }}
            onClick={() => setTab(t)}>
            {t === 'issued' ? '📖 Currently Issued' : t === 'history' ? '📋 History' : '🔍 Book Catalog'}
          </button>
        ))}
      </div>

      {loading ? <div className="spinner-wrap"><div className="spinner" /></div> : (
        <>
          {tab === 'issued' && (
            active.length === 0
              ? <div className="card" style={{ textAlign: 'center', padding: 40 }}><p style={{ color: 'var(--text-muted)' }}>No books currently issued.</p></div>
              : active.map((i) => {
                const overdue = new Date() > new Date(i.due_date);
                return (
                  <div key={i.id} className="card" style={{ marginBottom: 14, display: 'flex', gap: 18, alignItems: 'center' }}>
                    <div style={{ fontSize: 36 }}>📕</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700 }}>{i.book?.title}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{i.book?.author} &bull; ISBN: {i.book?.isbn}</div>
                      <div style={{ marginTop: 6, fontSize: 13 }}>
                        Due: <strong style={{ color: overdue ? '#f43b47' : '#38ef7d' }}>{new Date(i.due_date).toLocaleDateString()}</strong>
                        {overdue && <span className="badge badge-red" style={{ marginLeft: 8 }}>Overdue</span>}
                      </div>
                    </div>
                    {i.fine_amount > 0 && <div style={{ color: '#f43b47', fontWeight: 700 }}>₹{i.fine_amount}</div>}
                  </div>
                );
              })
          )}

          {tab === 'history' && (
            <div className="table-wrapper">
              <table>
                <thead><tr><th>Book</th><th>Issued</th><th>Returned</th><th>Fine</th></tr></thead>
                <tbody>
                  {returned.map((i) => (
                    <tr key={i.id}>
                      <td>{i.book?.title}</td>
                      <td>{new Date(i.issued_at).toLocaleDateString()}</td>
                      <td>{i.returned_at ? new Date(i.returned_at).toLocaleDateString() : '—'}</td>
                      <td style={{ color: i.fine_amount > 0 ? '#f43b47' : '#38ef7d' }}>₹{i.fine_amount}</td>
                    </tr>
                  ))}
                  {returned.length === 0 && <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No history.</td></tr>}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'catalog' && (
            <>
              <div className="search-bar form-group">
                <span className="search-icon">🔍</span>
                <input className="form-control" placeholder="Search books by title, author, ISBN…"
                  value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              <div className="course-grid">
                {books.map((b) => (
                  <div key={b.id} className="book-card">
                    <div className="book-cover">📗</div>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{b.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>by {b.author}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{b.publisher}</div>
                    <div style={{ marginTop: 10, display: 'flex', gap: 8 }}>
                      <span className="badge badge-purple">{b.category}</span>
                      <span className={`badge ${b.available_copies > 0 ? 'badge-green' : 'badge-red'}`}>
                        {b.available_copies > 0 ? `${b.available_copies} Available` : 'Unavailable'}
                      </span>
                    </div>
                  </div>
                ))}
                {books.length === 0 && <div className="card" style={{ gridColumn: '1/-1', textAlign: 'center', color: 'var(--text-muted)' }}>No books found.</div>}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
