'use client';

import { useState } from 'react';
import { Send, CheckCircle2 } from 'lucide-react';
import { StitchedEnvelope, StitchPath } from '@/components/Decor';

/**
 * Stitched fabric-patch newsletter section ("Stay in the Loop").
 * Note: No backend newsletter API exists in this repo. Instead of creating a fake
 * server submission, we validate the email on the client and let visitors reach us
 * directly via email to join updates.
 */
export default function NewsletterPatch() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [ready, setReady] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    const cleaned = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setReady(true);
    window.location.href = `mailto:stitchndfold@gmail.com?subject=${encodeURIComponent(
      'Subscribe to Stitch & Fold Updates'
    )}&body=${encodeURIComponent(`Hi Stitch & Fold team,\n\nPlease keep me updated on new collections and exclusive offers at ${cleaned}.`)}`;
  }

  return (
    <section className="relative py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="fabric-patch px-6 py-10 sm:px-12 sm:py-12 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-8 text-center md:text-left relative z-10">
            <div className="inline-flex items-center gap-2 mb-1">
              <span className="hidden sm:inline-block w-8 border-b border-dashed border-[#B86F66]" />
              <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#3A2A24] italic">
                Stay in the <span className="not-italic">Loop</span>
              </h2>
            </div>

            <p className="text-sm sm:text-[15px] text-[#76605F] max-w-md mx-auto md:mx-0 mt-1.5 leading-relaxed">
              Get updates on new collections, exclusive offers and handcrafted drops straight from our boutique.
            </p>

            {ready ? (
              <div className="mt-5 inline-flex items-center gap-2 text-sm text-[#5F684D] bg-[#E6E9DF] px-4 py-2.5 rounded-full border border-[#7D8669]/30">
                <CheckCircle2 size={16} />
                <span>Your email app opened to confirm updates with stitchndfold@gmail.com.</span>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 max-w-md mx-auto md:mx-0">
                <div className="flex items-center bg-[#FCF9FC] border border-[#E3D4D9] rounded-full p-1.5 shadow-soft focus-within:border-[#B86F66] transition-colors">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Enter your email"
                    aria-label="Email address"
                    className="flex-1 bg-transparent px-4 py-2 text-sm text-[#3A2A24] placeholder:text-[#76605F]/70 outline-none min-w-0"
                  />
                  <button
                    type="submit"
                    aria-label="Subscribe via email"
                    className="w-10 h-10 rounded-full bg-[#B86F66] hover:bg-[#9A564E] text-white flex items-center justify-center shrink-0 transition-transform hover:scale-105 active:scale-95"
                  >
                    <Send size={16} />
                  </button>
                </div>
                {error && <p className="text-xs text-[#9A564E] mt-2 pl-4">{error}</p>}
              </form>
            )}
          </div>

          <div className="md:col-span-4 flex flex-col items-center justify-center relative z-10">
            <StitchedEnvelope className="w-32 sm:w-40 drop-shadow-sm animate-float" />
            <StitchPath variant="arc" className="w-28 h-5 -mt-1 opacity-60" draw={false} />
          </div>
        </div>
      </div>
    </section>
  );
}
