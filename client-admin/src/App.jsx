import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';
import Login from './pages/Login.jsx';
import Layout from './components/Layout.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Enquiries from './pages/Enquiries.jsx';
import Services from './pages/Services.jsx';
import Website from './pages/Website.jsx';
import Team from './pages/Team.jsx';
import { LoaderCircle } from 'lucide-react';

function Protected({ children }) {
  const { user, checking } = useAuth();
  if (checking) return <div className="checking-screen"><LoaderCircle className="spin" size={25}/><span>Checking secure access…</span></div>;
  return user ? children : <Navigate to="/login" replace/>;
}
function OwnerOnly({ children }) {
  const { user } = useAuth();
  return user?.role === 'owner' ? children : <Navigate to="/" replace/>;
}
function AdminOrOwner({ children }) {
  const { user } = useAuth();
  return ['owner', 'admin'].includes(user?.role) ? children : <Navigate to="/" replace/>;
}
export default function App() {
  const { user } = useAuth();
  return <Routes>
    <Route path="/login" element={user ? <Navigate to="/" replace/> : <Login/>}/>
    <Route path="/" element={<Protected><Layout/></Protected>}>
      <Route index element={<Dashboard/>}/>
      <Route path="enquiries" element={<Enquiries/>}/>
      <Route path="services" element={<Protected><AdminOrOwner><Services/></AdminOrOwner></Protected>}/>
      <Route path="website" element={<Protected><AdminOrOwner><Website/></AdminOrOwner></Protected>}/>
      <Route path="team" element={<Protected><OwnerOnly><Team/></OwnerOnly></Protected>}/>
    </Route>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Routes>;
}
