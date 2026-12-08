import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function NavBar() {
  const { token, role, logout } = useAuth();
  const home = role === 'agent' ? '/agent' : token ? '/my-parcels' : '/';
  return (
    <header className="site-header">
      <nav aria-label="Main navigation" className="nav">
        <Link className="brand" to={home}><span className="brand-mark" aria-hidden="true">↗</span>SwiftParcel</Link>
        {token && <div className="nav-links">
          {role === 'customer' && <>
            <NavLink to="/book">Book a parcel</NavLink>
            <NavLink to="/my-parcels">My parcels</NavLink>
          </>}
          {role === 'agent' && <NavLink to="/agent">Agent panel</NavLink>}
          <button className="signout" onClick={logout}>Sign out</button>
        </div>}
      </nav>
    </header>
  );
}
