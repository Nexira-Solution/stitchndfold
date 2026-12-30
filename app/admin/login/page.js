'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import toast from 'react-hot-toast';
import { BotanicalSprig } from '@/components/Decor';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    setLoading(false);
    if (res.ok) {
      router.push('/admin');
      router.refresh();
    } else {
      toast.error(data.error || 'Login failed');
    }
  }

  return (
    <div className="relative overflow-hidden min-h-screen flex items-center justify-center px-4 bg-[#F5ECF5] paper-texture">
      <BotanicalSprig flip className="absolute top-3 -right-8 w-44 opacity-55" />
      <BotanicalSprig className="absolute bottom-3 -left-8 w-44 opacity-45" />

      <form
        onSubmit={submit}
        className="relative z-10 w-full max-w-[400px] bg-[#FCF9FC] rounded-[30px] border border-[#E3D4D9] p-8 sm:p-9 shadow-boutique"
      >
        <div className="text-center mb-7">
          <div className="relative w-20 h-20 mx-auto mb-3 rounded-full overflow-hidden border border-[#E3D4D9] bg-white shadow-soft">
            <Image src="/logo.png" alt="Stitch & Fold" fill sizes="80px" className="object-contain p-1" priority />
          </div>
          <h1 className="font-display text-3xl font-bold text-[#3A2A24]">
            Stitch &amp; Fold
          </h1>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#B86F66] font-medium mt-1">
            Boutique Administration
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-wider font-medium text-[#76605F] mb-1.5">
              Admin Email
            </label>
            <input
              type="email"
              required
              placeholder="stitchndfold@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 text-sm bg-[#F5ECF5] outline-none transition-colors border border-[#E3D4D9] rounded-full focus:border-[#B86F66] text-[#3A2A24]"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider font-medium text-[#76605F] mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2.5 text-sm bg-[#F5ECF5] outline-none transition-colors border border-[#E3D4D9] rounded-full focus:border-[#B86F66] text-[#3A2A24]"
            />
          </div>
        </div>

        <button
          disabled={loading}
          className="btn-stitched w-full mt-7 py-3 text-xs uppercase tracking-[0.14em] font-semibold"
        >
          {loading ? 'Authenticating…' : 'Sign In to Studio'}
        </button>
      </form>
    </div>
  );
}
