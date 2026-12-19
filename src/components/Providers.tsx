'use client';
import { AuthProvider } from '@/lib/auth';
import { Toaster } from 'react-hot-toast';
export default function Providers({children}:{children:React.ReactNode}) { return <AuthProvider><Toaster position="top-right"/><>{children}</></AuthProvider>; }
