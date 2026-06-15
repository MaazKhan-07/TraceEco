import { Navigate } from 'react-router-dom';
import useStore from '../useStore';

export default function ProtectedRoute({ children }) {
  const loggedIn = useStore((s) => s.user.loggedIn);
  if (!loggedIn) {
    return <Navigate to="/login" replace />;
  }
  return children;
}
