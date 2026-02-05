import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass-card border-b border-[var(--glass-border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2">
              <span className="text-2xl">✨</span>
              <span className="text-xl font-bold gradient-text">CreatorHub</span>
            </Link>
            <div className="flex items-center gap-4">
              <Link href="/login" className="btn-secondary text-sm">
                Log In
              </Link>
              <Link href="/register" className="btn-primary text-sm">
                Start Free
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 animate-fade-in">
            Monetize Your
            <span className="gradient-text block mt-2">Creative Content</span>
          </h1>
          <p className="text-xl text-[var(--foreground-secondary)] max-w-2xl mx-auto mb-10">
            Join thousands of creators earning money by sharing exclusive content with their most dedicated fans.
            Build your community. Get paid.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register" className="btn-primary text-lg px-8 py-4">
              Start Creating Today
            </Link>
            <Link href="/explore" className="btn-secondary text-lg px-8 py-4">
              Explore Creators
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 px-4 bg-[var(--background-secondary)]">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="stats-value text-4xl mb-2">100K+</div>
            <p className="text-[var(--foreground-secondary)]">Active Creators</p>
          </div>
          <div className="text-center">
            <div className="stats-value text-4xl mb-2">$50M+</div>
            <p className="text-[var(--foreground-secondary)]">Paid to Creators</p>
          </div>
          <div className="text-center">
            <div className="stats-value text-4xl mb-2">5M+</div>
            <p className="text-[var(--foreground-secondary)]">Happy Subscribers</p>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-16">
            Everything You Need to <span className="gradient-text">Succeed</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="glass-card p-8 card-hover">
              <div className="text-4xl mb-4">💰</div>
              <h3 className="text-xl font-bold mb-2">Flexible Monetization</h3>
              <p className="text-[var(--foreground-secondary)]">
                Subscriptions, tips, pay-per-view content. Multiple ways to earn from your creativity.
              </p>
            </div>
            <div className="glass-card p-8 card-hover">
              <div className="text-4xl mb-4">🔒</div>
              <h3 className="text-xl font-bold mb-2">Secure & Private</h3>
              <p className="text-[var(--foreground-secondary)]">
                Your content is protected. Only paying subscribers can access exclusive posts.
              </p>
            </div>
            <div className="glass-card p-8 card-hover">
              <div className="text-4xl mb-4">💬</div>
              <h3 className="text-xl font-bold mb-2">Direct Connection</h3>
              <p className="text-[var(--foreground-secondary)]">
                Build real relationships with your fans through private messaging and tips.
              </p>
            </div>
            <div className="glass-card p-8 card-hover">
              <div className="text-4xl mb-4">📊</div>
              <h3 className="text-xl font-bold mb-2">Analytics Dashboard</h3>
              <p className="text-[var(--foreground-secondary)]">
                Track your earnings, subscriber growth, and content performance in real-time.
              </p>
            </div>
            <div className="glass-card p-8 card-hover">
              <div className="text-4xl mb-4">⚡</div>
              <h3 className="text-xl font-bold mb-2">Fast Payouts</h3>
              <p className="text-[var(--foreground-secondary)]">
                Get paid quickly with our streamlined payout system. No long waiting periods.
              </p>
            </div>
            <div className="glass-card p-8 card-hover">
              <div className="text-4xl mb-4">🎨</div>
              <h3 className="text-xl font-bold mb-2">Custom Tiers</h3>
              <p className="text-[var(--foreground-secondary)]">
                Create multiple subscription tiers with different benefits and pricing.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-gradient-to-r from-purple-900/50 to-pink-900/50">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Ready to Start Earning?
          </h2>
          <p className="text-xl text-[var(--foreground-secondary)] mb-8">
            Join CreatorHub today and turn your passion into profit.
          </p>
          <Link href="/register" className="btn-primary text-lg px-10 py-4 animate-pulse-glow">
            Get Started Free
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 border-t border-[var(--glass-border)]">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xl">✨</span>
            <span className="font-bold gradient-text">CreatorHub</span>
          </div>
          <div className="flex gap-6 text-[var(--foreground-secondary)] text-sm">
            <Link href="/terms" className="hover:text-white">Terms</Link>
            <Link href="/privacy" className="hover:text-white">Privacy</Link>
            <Link href="/support" className="hover:text-white">Support</Link>
          </div>
          <p className="text-[var(--foreground-muted)] text-sm">
            © 2024 CreatorHub. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
