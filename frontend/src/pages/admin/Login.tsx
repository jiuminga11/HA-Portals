import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import { login } from "../../api/auth";
import { getSiteConfig } from "../../api/siteConfig";
import { useLocale } from "../../hooks/useLocale";
import { expireAuthSession, isTokenValid, safeReturnTo, setAuthToken } from "../../lib/authSession";
import StarTrails from "../../components/common/StarTrails";
import zh from "../../locales/auth.zh.json";
import en from "../../locales/auth.en.json";
export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [siteTitle, setSiteTitle] = useState("");
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const reauth = searchParams.get("reauth") === "1";
  const logout = searchParams.get("logout") === "1";
  const returnTo = safeReturnTo(searchParams.get("returnTo"));
  const { locale } = useLocale();
  const text = locale === "en" ? en : zh;
  const [success, setSuccess] = useState(() => !logout && reauth && isTokenValid(localStorage.getItem("token")));
  const attempt = useRef(0);
  const controller = useRef<AbortController | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancelPendingLogin = useCallback(() => {
    attempt.current++;
    controller.current?.abort();
    if (timer.current !== null) clearTimeout(timer.current);
  }, []);

  useEffect(() => {
    if (logout) {
      expireAuthSession(localStorage.getItem("token"));
      // Consume the command so refresh cannot log out a later successful login.
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete("logout");
      const query = nextParams.toString();
      navigate(`/admin/login${query ? `?${query}` : ""}`, { replace: true });
      return;
    }
    if (!reauth && isTokenValid(localStorage.getItem("token"))) {
      navigate(returnTo, { replace: true });
    }
    let mounted = true;
    getSiteConfig().then((c) => { if (mounted) setSiteTitle(c.site_title || ""); }).catch((err) => console.warn("[HA-PORTALS] Failed to load site config:", err.message));
    return () => {
      mounted = false;
      cancelPendingLogin();
    };
  }, [navigate, reauth, logout, returnTo, searchParams, cancelPendingLogin]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) return;
    controller.current?.abort();
    if (timer.current !== null) clearTimeout(timer.current);
    const attemptId = ++attempt.current;
    const request = new AbortController();
    controller.current = request;
    setLoading(true);
    setError(null);
    setSuccess(false);

    // 10 秒超时保护，避免用户无限等待
    timer.current = setTimeout(() => {
      if (attempt.current !== attemptId) return;
      attempt.current++;
      request.abort();
      setLoading(false);
      setError(text.timeout);
    }, 10000);

    try {
      const res = await login(username.trim(), password, request.signal);
      if (attempt.current !== attemptId || request.signal.aborted) return;
      setAuthToken(res.access_token);
      setPassword("");
      if (reauth) setSuccess(true);
      else navigate(returnTo, { replace: true });
    } catch (err: unknown) {
      if (attempt.current !== attemptId || request.signal.aborted) return;
      setError(axios.isAxiosError(err)
        ? err.response?.status === 401 ? text.invalidCredentials
          : err.code === "ECONNABORTED" ? text.timeout
          : err.code === "ERR_NETWORK" ? text.network : text.failed
        : text.failed);
    } finally {
      if (attempt.current === attemptId) {
        if (timer.current !== null) clearTimeout(timer.current);
        controller.current = null;
        setLoading(false);
      }
    }
  };

  return (
    <div className="login-screen gutter">
      <div aria-hidden="true" className="sky"><StarTrails poleX={0.73} poleY={0.42} narrowPoleX={0.8} narrowPoleY={0.9} /></div>
      <main className="login-panel">
        <h1>{text.title}</h1>
        {siteTitle && <p className="mt-2 reading-muted">{siteTitle}</p>}
        <form onSubmit={handleSubmit} className="mt-10 space-y-6">
          <div>
            <label htmlFor="login-username" className="text-sm font-medium">{text.username}</label>
            <input type="text" id="login-username" value={username} onChange={(e) => setUsername(e.target.value)}
              placeholder={text.usernamePlaceholder} autoComplete="username" required className="login-field" />
          </div>
          <div>
            <label htmlFor="login-password" className="text-sm font-medium">{text.password}</label>
            <input type="password" id="login-password" value={password} onChange={(e) => setPassword(e.target.value)}
              placeholder={text.passwordPlaceholder} autoComplete="current-password" required className="login-field" />
          </div>
          {(error || success) && <p role={error ? "alert" : "status"} className="login-message text-sm">{error || text.restored}</p>}
          <button type="submit" disabled={loading} className="button-lead w-full justify-center disabled:opacity-60">
            {loading ? text.submitting : text.submit}
          </button>
        </form>
      </main>
    </div>
  );
}
