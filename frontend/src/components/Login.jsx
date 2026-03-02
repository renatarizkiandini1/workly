import { useState } from 'react';
import { authService } from '../api/services';
import Modal from './Modal';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState({ show: false, type: '', message: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = await authService.login(email, password);
      setModal({ show: true, type: 'success', message: data.message || 'Login berhasil!' });
      setTimeout(() => {
        window.location.href = '/dashboard';
      }, 1500);
    } catch (err) {
      setModal({ 
        show: true, 
        type: 'error', 
        message: err.response?.data?.message || 'Login gagal!' 
      });
      setLoading(false);
    }
  };

  return (
    <>
      <Modal 
        show={modal.show} 
        onClose={() => setModal({ ...modal, show: false })} 
        type={modal.type} 
        message={modal.message} 
      />
      <div className="login-container">
        <form onSubmit={handleSubmit}>
          <h2>Login</h2>
        
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        
        <button type="submit" disabled={loading}>
          {loading ? 'Loading...' : 'Login'}
        </button>
        </form>
      </div>
    </>
  );
}
