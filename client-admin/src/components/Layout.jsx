import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { Activity, BriefcaseBusiness, ChevronDown, Globe, LayoutDashboard, LogOut, Menu, MessageSquareText, Settings2, ShieldCheck, Users, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../AuthContext.jsx';

const navItems = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/enquiries', label: 'Enquiries', icon: MessageSquareText },
  { to: '/services', label: 'Services', icon: BriefcaseBusiness, roles: ['owner', 'admin'] },
  { to: '/website', label: 'Website content', icon: Globe, roles: ['owner', 'admin'] },
  { to: '/team', label: 'Team access', icon: Users, roles: ['owner'] }
];
const titles = { '/': ['Overview', 'Here is what is happening with your enquiries.'], '/enquiries': ['Enquiries', 'Review customer requests and keep their status up to date.'], '/services': ['Services', 'Manage the services displayed on your public website.'], '/website': ['Website content', 'Edit the information visitors see on your public website.'], '/team': ['Team access', 'Create and manage individual team accounts.'] };

export default function Layout() {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const page = titles[location.pathname] || titles['/'];
  return <div className="admin-shell">
    <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
      <div className="sidebar-brand"><span className="admin-logo"><Activity size={19}/></span><div><strong>Growth System</strong><small>Workspace admin</small></div><button className="sidebar-close" onClick={() => setMobileOpen(false)}><X size={18}/></button></div>
      <div className="workspace-label">WORKSPACE</div>
      <nav className="sidebar-nav">{navItems.filter(item => !item.roles || item.roles.includes(user?.role)).map(item => <NavLink key={item.to} to={item.to} end={item.end} onClick={() => setMobileOpen(false)} className={({ isActive }) => isActive ? 'sidebar-link active' : 'sidebar-link'}><item.icon size={18}/><span>{item.label}</span>{item.to === '/enquiries' && <span className="nav-dot"/>}</NavLink>)}</nav>
      <div className="sidebar-bottom"><div className="sidebar-help"><ShieldCheck size={17}/><div><strong>Private workspace</strong><small>Only authorised users</small></div></div><button className="logout-button" onClick={logout}><LogOut size={17}/> Sign out</button></div>
    </aside>
    {mobileOpen && <button className="mobile-backdrop" aria-label="Close menu" onClick={() => setMobileOpen(false)}/>}
    <main className="admin-main"><header className="topbar"><button className="mobile-toggle" onClick={() => setMobileOpen(true)}><Menu/></button><div><div className="breadcrumb">WORKSPACE <span>/</span> {page[0].toUpperCase()}</div><h1>{page[0]}</h1></div><div className="topbar-user"><div className="user-avatar">{user?.name?.slice(0,1)?.toUpperCase() || 'A'}</div><div><strong>{user?.name}</strong><small>{user?.role}</small></div><ChevronDown size={15}/></div></header><section className="page-content"><div className="page-intro"><p>{page[1]}</p><span className="secure-pill"><span/> Secure workspace</span></div><Outlet/></section><footer className="admin-footer"><span>Local Business Growth System</span><span>Admin workspace · Keep customer data private</span></footer></main>
  </div>;
}
