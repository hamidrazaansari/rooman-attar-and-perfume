'use client';

import { postJson } from '@/lib/api';
import { useStore } from './StoreProvider';

export default function NewsletterForm() {
  const { toast } = useStore();
  const submit = async e => {
    e.preventDefault();
    const form = e.currentTarget;
    try {
      await postJson('/api/newsletter', Object.fromEntries(new FormData(form)));
      form.reset();
      toast('Thanks for subscribing.');
    } catch (err) { toast(err.message); }
  };
  return (
    <form className="newsletter-form" onSubmit={submit}>
      <input type="email" name="email" placeholder="Your email address" aria-label="Your email address" required />
      <button>SUBSCRIBE →</button>
    </form>
  );
}
