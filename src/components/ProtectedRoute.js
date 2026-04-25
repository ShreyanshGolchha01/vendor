'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function ProtectedRoute({ children, allowedRoles = [] }) {
  const { user } = useAuth();
  const router = useRouter();
  const isRoleAllowed = !allowedRoles.length || (user && allowedRoles.includes(user.role));

  useEffect(() => {
    if (!user) {
      router.push('/login');
    }

    if (user && !isRoleAllowed) {
      router.push('/dashboard');
    }
  }, [user, router, isRoleAllowed]);

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isRoleAllowed) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="glass-card p-8 rounded-2xl text-center">
          <p className="text-red-400 font-semibold">Access Denied</p>
          <p className="text-slate-500 text-sm mt-2">You do not have permission to access this page.</p>
        </div>
      </div>
    );
  }

  return children;
}