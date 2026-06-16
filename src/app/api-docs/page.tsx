'use client';

import React, { useEffect, useState } from 'react';
import Script from 'next/script';
import Link from 'next/link';

interface SessionData {
  user?: {
    id: string;
    email: string;
    username: string;
    role: string;
    profile?: {
      firstName: string;
      lastName: string;
    };
    permissions?: string[];
  };
}

export default function ApiDocsPage() {
  const [bundleLoaded, setBundleLoaded] = useState(false);
  const [presetLoaded, setPresetLoaded] = useState(false);
  const [uiInitialized, setUiInitialized] = useState(false);
  
  // Auth Helper States
  const [identifier, setIdentifier] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [token, setToken] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccess, setAuthSuccess] = useState<boolean>(false);
  const [authLoading, setAuthLoading] = useState<boolean>(false);
  const [session, setSession] = useState<SessionData | null>(null);

  // Read initial token from localStorage on mount
  useEffect(() => {
    const savedToken = localStorage.getItem('api_docs_token');
    if (savedToken) {
      setToken(savedToken);
      fetchSession(savedToken);
    }
  }, []);

  // Fetch current user details using the token
  const fetchSession = async (authToken: string) => {
    try {
      const res = await fetch('/api/auth/me', {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setSession(data);
      } else {
        // Token might be expired, clear it
        handleLogout();
      }
    } catch (e) {
      console.error('Failed to fetch session:', e);
    }
  };

  // Perform authenticating login
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError(null);
    setAuthSuccess(false);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password, fingerprint: 'swagger-ui-tester' })
      });

      const data = await res.json();

      if (res.ok) {
        setToken(data.accessToken);
        localStorage.setItem('api_docs_token', data.accessToken);
        setAuthSuccess(true);
        setSession({ user: data.user });
        
        // Reload page or re-initialize UI to apply the token interceptor
        window.location.reload();
      } else {
        setAuthError(data.error || 'Authentication failed');
      }
    } catch (err: any) {
      setAuthError(err.message || 'An unexpected error occurred');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch (e) {
      console.error(e);
    }
    setToken(null);
    localStorage.removeItem('api_docs_token');
    setSession(null);
    setAuthSuccess(false);
    window.location.reload();
  };

  // Initialize Swagger UI when dependencies are loaded
  useEffect(() => {
    if (bundleLoaded && presetLoaded && !uiInitialized) {
      const win = window as any;
      if (win.SwaggerUIBundle && win.SwaggerUIStandalonePreset) {
        const savedToken = localStorage.getItem('api_docs_token');

        win.SwaggerUIBundle({
          url: '/api/openapi',
          dom_id: '#swagger-ui',
          presets: [
            win.SwaggerUIBundle.presets.apis,
            win.SwaggerUIStandalonePreset
          ],
          layout: 'BaseLayout',
          deepLinking: true,
          persistAuthorization: true,
          requestInterceptor: (request: any) => {
            // Automatically inject Bearer token into all requests if present in localStorage
            if (savedToken) {
              request.headers['Authorization'] = `Bearer ${savedToken}`;
            }
            return request;
          }
        });
        setUiInitialized(true);
      }
    }
  }, [bundleLoaded, presetLoaded, uiInitialized]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans pb-24">
      {/* Stylesheet for Swagger UI */}
      <link
        rel="stylesheet"
        type="text/css"
        href="https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.11.0/swagger-ui.min.css"
      />

      {/* Custom Dark Theme Styles for Swagger UI */}
      <style dangerouslySetInnerHTML={{ __html: `
        /* Main background & wrapper overrides */
        #swagger-ui {
          background-color: #0b0f19 !important;
          color: #e2e8f0 !important;
          border: 1px solid #1e293b !important;
          border-radius: 12px;
          padding: 24px;
        }

        /* Swagger Info Section */
        .swagger-ui .info {
          margin: 16px 0 !important;
          border-bottom: 1px solid #1e293b;
          padding-bottom: 24px;
        }
        .swagger-ui .info .title {
          color: #f8fafc !important;
          font-family: var(--font-sans), sans-serif;
        }
        .swagger-ui .info p, .swagger-ui .info li, .swagger-ui .info a, .swagger-ui .info span {
          color: #94a3b8 !important;
          font-size: 14px;
        }
        .swagger-ui .info code {
          background: #1e293b !important;
          color: #38bdf8 !important;
          padding: 2px 6px;
          border-radius: 4px;
        }
        .swagger-ui .info h1, .swagger-ui .info h2, .swagger-ui .info h3, .swagger-ui .info h4 {
          color: #f8fafc !important;
          margin-top: 12px;
        }

        /* Schemes & Server Selection */
        .swagger-ui .scheme-container {
          background-color: #111827 !important;
          border: 1px solid #1e293b !important;
          box-shadow: none !important;
          border-radius: 8px;
          padding: 16px !important;
          margin-bottom: 24px !important;
        }
        .swagger-ui .schemes-title {
          color: #cbd5e1 !important;
        }
        .swagger-ui select {
          background-color: #1f2937 !important;
          color: #f8fafc !important;
          border: 1px solid #374151 !important;
          border-radius: 6px;
          padding: 6px 12px !important;
        }

        /* Operations blocks overrides */
        .swagger-ui .opblock {
          background-color: #111827 !important;
          border: 1px solid #1e293b !important;
          border-radius: 8px;
          box-shadow: none !important;
        }
        .swagger-ui .opblock-summary-path {
          color: #f8fafc !important;
          font-weight: 600 !important;
        }
        .swagger-ui .opblock-summary-description {
          color: #94a3b8 !important;
        }

        /* Method specific tags background color tint adjustments for dark mode readability */
        .swagger-ui .opblock.opblock-get {
          background: rgba(14, 165, 233, 0.05) !important;
          border-color: rgba(14, 165, 233, 0.3) !important;
        }
        .swagger-ui .opblock.opblock-post {
          background: rgba(16, 185, 129, 0.05) !important;
          border-color: rgba(16, 185, 129, 0.3) !important;
        }
        .swagger-ui .opblock.opblock-put {
          background: rgba(245, 158, 11, 0.05) !important;
          border-color: rgba(245, 158, 11, 0.3) !important;
        }
        .swagger-ui .opblock.opblock-delete {
          background: rgba(239, 68, 68, 0.05) !important;
          border-color: rgba(239, 68, 68, 0.3) !important;
        }

        .swagger-ui .opblock .opblock-section-header {
          background-color: #1f2937 !important;
          border-bottom: 1px solid #374151 !important;
          color: #f8fafc !important;
        }
        .swagger-ui .opblock-description-wrapper p, .swagger-ui .opblock-external-docs-wrapper p {
          color: #94a3b8 !important;
        }
        .swagger-ui .tabli button {
          color: #cbd5e1 !important;
        }
        .swagger-ui .tabli.active button {
          color: #10b981 !important;
          font-weight: 600;
        }

        /* Buttons & Forms */
        .swagger-ui .btn {
          background-color: #1f2937 !important;
          border: 1px solid #374151 !important;
          color: #f8fafc !important;
          border-radius: 6px !important;
          transition: all 0.2s ease;
        }
        .swagger-ui .btn:hover {
          background-color: #374151 !important;
        }
        .swagger-ui .btn.execute {
          background-color: #6366f1 !important;
          border-color: #6366f1 !important;
          color: #ffffff !important;
        }
        .swagger-ui .btn.execute:hover {
          background-color: #4f46e5 !important;
        }
        .swagger-ui .btn.authorize {
          background-color: #10b981 !important;
          border-color: #10b981 !important;
          color: #ffffff !important;
        }
        .swagger-ui .btn.authorize:hover {
          background-color: #059669 !important;
        }
        .swagger-ui input[type=text], .swagger-ui textarea {
          background-color: #1e293b !important;
          border: 1px solid #334155 !important;
          color: #f8fafc !important;
          border-radius: 6px !important;
          padding: 8px 12px !important;
        }

        /* Table & Parameter styling */
        .swagger-ui table thead tr td, .swagger-ui table thead tr th {
          color: #cbd5e1 !important;
          border-bottom: 1px solid #1e293b !important;
        }
        .swagger-ui .parameter__name {
          color: #f8fafc !important;
          font-weight: 600 !important;
        }
        .swagger-ui .parameter__type {
          color: #38bdf8 !important;
        }
        .swagger-ui .parameter__in {
          color: #94a3b8 !important;
        }

        /* Responses & Code blocks */
        .swagger-ui .response-col-status {
          color: #38bdf8 !important;
          font-weight: bold;
        }
        .swagger-ui .response-col-description__inner {
          color: #cbd5e1 !important;
        }
        .swagger-ui .opblock-body pre {
          background-color: #020617 !important;
          border: 1px solid #1e293b !important;
          color: #e2e8f0 !important;
          border-radius: 8px;
          padding: 16px !important;
        }
        .swagger-ui .opblock-body pre code {
          color: #38bdf8 !important;
        }

        /* Header tag titles */
        .swagger-ui .title {
          color: #f8fafc !important;
        }
        .swagger-ui section.models {
          border: 1px solid #1e293b !important;
          border-radius: 8px;
          margin-top: 32px !important;
        }
        .swagger-ui section.models h4 {
          color: #cbd5e1 !important;
          border-bottom: 1px solid #1e293b !important;
          background-color: #111827 !important;
          padding: 12px 20px !important;
        }
        .swagger-ui .model-box {
          background-color: #111827 !important;
        }
        .swagger-ui .model-title {
          color: #f8fafc !important;
        }
        .swagger-ui .model {
          color: #cbd5e1 !important;
        }

        /* Dialog & Authorization Popups */
        .swagger-ui .dialog-ux .modal-ux {
          background-color: #111827 !important;
          border: 1px solid #1e293b !important;
          border-radius: 12px;
          box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.5) !important;
        }
        .swagger-ui .dialog-ux .modal-ux-header {
          border-bottom: 1px solid #1e293b !important;
          padding: 16px 20px !important;
        }
        .swagger-ui .dialog-ux .modal-ux-header h3 {
          color: #f8fafc !important;
        }
        .swagger-ui .dialog-ux .modal-ux-content {
          padding: 20px !important;
          color: #cbd5e1 !important;
        }
        .swagger-ui .modal-ux-content h4 {
          color: #cbd5e1 !important;
        }
        .swagger-ui .dialog-ux .modal-ux-content p {
          color: #94a3b8 !important;
        }
        .swagger-ui .auth-btn-wrapper {
          justify-content: flex-end !important;
          padding-top: 16px !important;
        }
      ` }} />

      {/* Standard Scripts for Swagger UI */}
      <Script
        src="https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.11.0/swagger-ui-bundle.js"
        onLoad={() => setBundleLoaded(true)}
      />
      <Script
        src="https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.11.0/swagger-ui-standalone-preset.js"
        onLoad={() => setPresetLoaded(true)}
      />

      {/* Premium Dark Navigation Bar */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-indigo-400 via-sky-400 to-emerald-400 bg-clip-text text-transparent">
              Enterprise SaaS
            </span>
            <span className="text-xs px-2 py-0.5 rounded-full font-mono bg-slate-800 text-slate-400 border border-slate-700">
              API Sandbox
            </span>
          </div>

          <div className="flex items-center gap-4">
            {/* Live API Status indicator */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-950 border border-slate-800">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
              <span className="text-xs font-medium text-emerald-400">Gateway Active</span>
            </div>

            <Link
              href="/"
              className="text-sm font-medium text-slate-300 hover:text-white transition-colors"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-6 mt-8">
        
        {/* Welcome Section */}
        <div className="mb-8 p-6 bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 rounded-xl">
          <h1 className="text-2xl font-bold text-slate-50 mb-2">Interactive API Sandbox</h1>
          <p className="text-slate-400 text-sm max-w-3xl leading-relaxed">
            Examine the backend endpoints, inspect parameters, and execute HTTP requests. 
            Protected endpoints will automatically use the Bearer token established in the authentication panel below.
          </p>
        </div>

        {/* Diagnostic and Helper Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-8">
          
          {/* Authentication Helper Widget */}
          <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-semibold text-slate-100 flex items-center gap-2">
                  🔐 Developer Authentication Helper
                </h3>
                <span className="text-xs text-indigo-400 bg-indigo-950/40 border border-indigo-900/60 px-2 py-0.5 rounded">
                  JWT Auto-injector
                </span>
              </div>
              <p className="text-xs text-slate-400 mb-4 leading-relaxed">
                Log in with your platform user credentials below. Successful logins will automatically store your 
                access token in <code className="text-xs bg-slate-800 text-indigo-400 px-1 py-0.5 rounded">localStorage</code> and inject it into Swagger UI request headers.
              </p>

              <form onSubmit={handleLogin} className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-500 mb-1">
                      Username or Email
                    </label>
                    <input
                      type="text"
                      className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-500 mb-1">
                      Password
                    </label>
                    <input
                      type="password"
                      className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <button
                    type="submit"
                    disabled={authLoading}
                    className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs px-4 py-2 rounded transition-all flex items-center gap-1.5 disabled:opacity-50"
                  >
                    {authLoading ? 'Signing In...' : 'Authenticate & Inject'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIdentifier('admin');
                      setPassword('admin123');
                    }}
                    className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium text-xs px-3 py-2 rounded transition-all"
                  >
                    Preset: Admin Account
                  </button>

                  {token && (
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="bg-red-950/40 hover:bg-red-900/40 text-red-400 border border-red-900/60 font-medium text-xs px-3 py-2 rounded transition-all"
                    >
                      Disconnect / Log Out
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* Status alerts */}
            <div className="mt-4 pt-4 border-t border-slate-800">
              {authError && (
                <div className="p-3 bg-red-950/30 border border-red-900/50 rounded text-red-400 text-xs flex items-center gap-2">
                  ❌ <span>{authError}</span>
                </div>
              )}
              {authSuccess && (
                <div className="p-3 bg-emerald-950/30 border border-emerald-900/50 rounded text-emerald-400 text-xs flex items-center gap-2">
                  ✓ <span>Authentication successful! Injected JWT & reloaded sandbox.</span>
                </div>
              )}
              {!authError && !authSuccess && !token && (
                <div className="p-3 bg-slate-950 border border-slate-850 rounded text-slate-500 text-xs flex items-center gap-2">
                  ℹ️ <span>No token injected. Authenticate to test protected endpoints.</span>
                </div>
              )}
              {token && !authSuccess && (
                <div className="p-3 bg-indigo-950/20 border border-indigo-900/40 rounded text-indigo-300 text-xs flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2">
                    🔑 <span className="font-mono">Injected Token: {token.slice(0, 15)}...{token.slice(-10)}</span>
                  </span>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(token);
                      alert('Token copied to clipboard!');
                    }}
                    className="text-[10px] uppercase font-mono tracking-widest text-slate-400 bg-slate-800 px-2 py-0.5 rounded hover:text-white"
                  >
                    Copy JWT
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Active Session Info Widget */}
          <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl flex flex-col justify-between">
            <div>
              <h3 className="text-base font-semibold text-slate-100 flex items-center gap-2 mb-4">
                👤 Active Sandbox User Details
              </h3>

              {session?.user ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-slate-800 flex items-center justify-center text-lg border border-slate-700">
                      {session.user.profile?.firstName ? session.user.profile.firstName[0].toUpperCase() : 'U'}
                    </div>
                    <div>
                      <div className="font-semibold text-slate-200">
                        {session.user.profile?.firstName} {session.user.profile?.lastName || session.user.username}
                      </div>
                      <div className="text-xs text-slate-400">{session.user.email}</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-slate-950 p-2 rounded border border-slate-850">
                      <div className="text-[10px] font-mono text-slate-500 uppercase">Assigned Role</div>
                      <div className="text-xs font-semibold text-indigo-400 mt-0.5">{session.user.role}</div>
                    </div>
                    <div className="bg-slate-950 p-2 rounded border border-slate-850">
                      <div className="text-[10px] font-mono text-slate-500 uppercase">Status</div>
                      <div className="text-xs font-semibold text-emerald-400 mt-0.5">Connected</div>
                    </div>
                  </div>

                  <div>
                    <div className="text-[10px] font-mono text-slate-500 uppercase mb-1">Permissions</div>
                    <div className="flex flex-wrap gap-1 max-h-[80px] overflow-y-auto custom-scrollbar">
                      {session.user.permissions && session.user.permissions.length > 0 ? (
                        session.user.permissions.map((perm) => (
                          <span key={perm} className="text-[9px] font-mono bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded border border-slate-700">
                            {perm}
                          </span>
                        ))
                      ) : (
                        <span className="text-[10px] text-slate-500 italic">No explicit permissions listed</span>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center py-6 text-slate-500 space-y-2">
                  <span className="text-3xl">👤</span>
                  <p className="text-xs leading-relaxed max-w-[240px]">
                    No active user session in this sandbox.
                    Log in via the helper panel to view your assigned permissions and test secured routes.
                  </p>
                </div>
              )}
            </div>

            <div className="text-[11px] text-slate-500 font-mono mt-4 pt-4 border-t border-slate-800">
              User ID: {session?.user?.id || 'null'}
            </div>
          </div>

        </div>

        {/* Swagger UI sandbox wrapper */}
        <div className="relative shadow-2xl">
          {!uiInitialized && (
            <div className="absolute inset-0 bg-slate-950/80 backdrop-blur flex flex-col items-center justify-center py-24 border border-slate-850 rounded-xl z-10">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500 mb-4"></div>
              <p className="text-slate-400 text-sm font-medium">Booting Swagger API Sandbox...</p>
            </div>
          )}

          {/* Sandbox Hook */}
          <div id="swagger-ui" className="min-h-[600px]" />
        </div>

      </main>
    </div>
  );
}
