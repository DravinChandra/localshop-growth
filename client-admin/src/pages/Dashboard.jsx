import { useEffect, useState } from 'react';
import { ArrowUpRight, CheckCircle2, Clock3, Inbox, MessageSquareText, RefreshCw, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api.js';
import Notice from '../components/Notice.jsx';

const dateText = value => new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
export default function Dashboard() {
  const [data, setData] = useState(null); const [error, setError] = useState(''); const [loading, setLoading] = useState(true);
  async function load() { setLoading(true); setError(''); try { setData(await apiRequest('/admin/dashboard')); } catch (e) { setError(e.message); } finally { setLoading(false); } }
  useEffect(() => { load(); }, []);
  const stats = data?.stats || { total: 0, new: 0, contacted: 0, inProgress: 0, completed: 0 };
  const cards = [
    ['Total enquiries', stats.total, Inbox, 'All customer requests', 'blue'],
    ['New enquiries', stats.new, MessageSquareText, 'Waiting for a response', 'purple'],
    ['In progress', stats.inProgress, Clock3, 'Currently being handled', 'amber'],
    ['Completed', stats.completed, CheckCircle2, 'Marked as complete', 'green']
  ];
  return <div className="dashboard-page"><div className="page-actions"><span className="live-label"><span/> Live data from your workspace</span><button className="secondary-button" onClick={load}><RefreshCw size={15}/> Refresh</button></div><Notice notice={{ type: 'error', text: error }}/><div className="stats-grid">{cards.map(([label, value, Icon, caption, color]) => <article className="stat-card" key={label}><div className={`stat-icon ${color}`}><Icon size={19}/></div><span>{label}</span><strong>{loading ? '—' : value}</strong><small>{caption}</small></article>)}</div><div className="dashboard-columns"><section className="panel recent-panel"><div className="panel-heading"><div><h2>Recent enquiries</h2><p>The latest requests submitted through your public website.</p></div><Link to="/enquiries">View all <ArrowUpRight size={15}/></Link></div>{loading ? <div className="empty-state">Loading recent enquiries…</div> : data?.latest?.length ? <div className="recent-list">{data.latest.map(item => <div className="recent-item" key={item._id}><div className="recent-avatar">{item.name.slice(0,1).toUpperCase()}</div><div className="recent-info"><strong>{item.name}</strong><span>{item.service} · {item.phone}</span></div><div className="recent-meta"><span className={`status-badge ${item.status}`}>{item.status.replace('_', ' ')}</span><small>{dateText(item.createdAt)}</small></div></div>)}</div> : <div className="empty-state"><Inbox size={25}/><strong>No enquiries yet</strong><span>New public website enquiries will appear here.</span></div>}</section><section className="panel quick-panel"><div className="panel-heading"><div><h2>Quick actions</h2><p>Common workspace tasks.</p></div></div><Link className="quick-action" to="/enquiries"><span className="quick-action-icon"><MessageSquareText size={18}/></span><span><strong>Review enquiries</strong><small>Check new customer requests</small></span><ArrowUpRight size={16}/></Link><Link className="quick-action" to="/services"><span className="quick-action-icon purple"><Users size={18}/></span><span><strong>Manage services</strong><small>Update your public offering</small></span><ArrowUpRight size={16}/></Link><Link className="quick-action" to="/website"><span className="quick-action-icon amber"><RefreshCw size={18}/></span><span><strong>Edit website content</strong><small>Keep your information current</small></span><ArrowUpRight size={16}/></Link><div className="tip-box"><strong>Small reminder</strong><p>Respond to new enquiries promptly and keep their status updated so your team knows what needs attention.</p></div></section></div></div>;
}
