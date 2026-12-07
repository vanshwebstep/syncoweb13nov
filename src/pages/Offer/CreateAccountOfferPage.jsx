import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Loader2,
  Phone,
  Star,
  AlertTriangle,
} from 'lucide-react';
import { Container } from '../../components/common/Container';
import {
  PARENT_PORTAL_URL,
  fetchPublicOfferPreview,
  loginParent,
  registerOfferAccount,
} from '../../services/venueService';

const YELLOW_SPLASH = 'https://webstepdev.com/demo/syncoWebsiteImages/find-a-class/yellow.png';
// TODO: replace with your real Samba Connect logo asset
const SAMBA_CONNECT_LOGO = '/Samba-connect-images/samba-connect-logo-navy.png';

const sanitizeVal = (val) => {
  const s = String(val || '').trim();
  if (!s || s === 'null' || s === 'undefined') return '';
  return s;
};

const pad = (n) => String(n).padStart(2, '0');

// 47:59:40 style (total hours, not days)
const formatCountdown = (totalSeconds) => {
  const s = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
};

const labelCls = 'block text-[14px] font-semibold text-[#042C89] mb-1.5';
const inputBase =
  'w-full h-[56px] px-4 rounded-xl border text-[16px] text-[#282829] placeholder:text-[#94A3B8] outline-none transition';

export default function CreateAccountOfferPage() {
  const { offerToken: paramOfferToken } = useParams();
  const [searchParams] = useSearchParams();

  const offerToken =
    sanitizeVal(paramOfferToken) ||
    sanitizeVal(searchParams.get('offerToken')) ||
    sanitizeVal(searchParams.get('token')) ||
    sanitizeVal(searchParams.get('offer'));
  const urlServiceHint = sanitizeVal(searchParams.get('service'));
  const urlEmail = sanitizeVal(searchParams.get('email'));

  const [loading, setLoading] = useState(Boolean(offerToken));
  const [offerResult, setOfferResult] = useState(null);
  const [remainingSeconds, setRemainingSeconds] = useState(null);

  const [email, setEmail] = useState(urlEmail);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [manualMode, setManualMode] = useState('register');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [accountReady, setAccountReady] = useState({
    done: false,
    targetUrl: '',
    headline: '',
  });

  const loadOfferPreview = useCallback(async () => {
    if (!offerToken) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetchPublicOfferPreview(offerToken);
      setOfferResult(res);
      const data = res?.data;
      if (data) {
        if (typeof data.remainingSeconds === 'number') {
          setRemainingSeconds(Math.max(0, data.remainingSeconds));
        } else if (data.expiresAt) {
          const secs = Math.floor((new Date(data.expiresAt).getTime() - Date.now()) / 1000);
          setRemainingSeconds(Number.isFinite(secs) ? Math.max(0, secs) : null);
        }
        if (data.account?.email) setEmail(data.account.email);
        setPassword('');
      }
    } catch (err) {
      setOfferResult({
        httpStatus: 500,
        ok: false,
        message: err?.message || 'Unable to load offer preview.',
        data: null,
      });
    } finally {
      setLoading(false);
    }
  }, [offerToken]);

  useEffect(() => {
    loadOfferPreview();
  }, [loadOfferPreview]);

  useEffect(() => {
    if (remainingSeconds === null || remainingSeconds <= 0) return undefined;
    const timer = setInterval(() => {
      setRemainingSeconds((prev) => (prev !== null && prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [remainingSeconds]);

  const offerData = offerResult?.data || null;
  const serviceType = offerData?.serviceType || urlServiceHint || 'one_to_one';
  const isBirthday =
    serviceType === 'birthday_party' ||
    serviceType === 'birthday-party' ||
    serviceType === 'birthday_parties';

  const serverAuthAction = offerData?.account?.authAction;
  const resolvedAuthAction =
    serverAuthAction === 'login' || serverAuthAction === 'register'
      ? serverAuthAction
      : offerData?.account?.isExistingAccount
      ? 'login'
      : offerToken
      ? 'register'
      : manualMode;
  const isActionLockedByServer = Boolean(offerToken && offerData);
  const isRegister = resolvedAuthAction === 'register';

  const packageOptions = useMemo(
    () => (Array.isArray(offerData?.packageOptions) ? offerData.packageOptions : []),
    [offerData?.packageOptions]
  );
  const recommendedPkg = useMemo(
    () => packageOptions.find((p) => p.isRecommended) || packageOptions[0] || null,
    [packageOptions]
  );

  // ---- Offer summary card values (adjust field names to match your API) ----
  const childName = sanitizeVal(
    offerData?.student?.firstName ||
      offerData?.offer?.studentName ||
      offerData?.offer?.childName ||
      offerData?.account?.childName
  );
  const pkgTitle = recommendedPkg
    ? [
        recommendedPkg.packageName || recommendedPkg.name,
        recommendedPkg.sessions || recommendedPkg.sessionCount
          ? `${recommendedPkg.sessions || recommendedPkg.sessionCount} sessions`
          : '',
      ]
        .filter(Boolean)
        .join(' · ')
    : '';
  const pkgDiscount = sanitizeVal(
    recommendedPkg?.discountLabel || recommendedPkg?.discountText || offerData?.offer?.discountText
  );
  const pkgVenue = sanitizeVal(offerData?.offer?.location);

  const countdownLabel = remainingSeconds !== null ? formatCountdown(remainingSeconds) : '';
  const isExpired =
    offerData?.offerStatus === 'expired' ||
    (offerData?.canBook === false && remainingSeconds === 0);

  // ---- Password rules (8+ chars, one number) ----
  const hasMinLen = password.length >= 8;
  const hasNumber = /\d/.test(password);
  const passwordValid = hasMinLen && hasNumber;
  const emailValid = /\S+@\S+\.\S+/.test(String(email || '').trim());
  const emailLocked = Boolean(offerData?.account?.email);

  const normalizeMalformedRedirectUrl = (urlStr = '') => {
    const clean = sanitizeVal(urlStr);
    if (!clean) return '';
    const secondProtoIdx = clean.indexOf('http', 8);
    if (secondProtoIdx > 0 && /^https?:\/\//i.test(clean.slice(secondProtoIdx))) {
      return clean.slice(secondProtoIdx);
    }
    return clean;
  };

  const buildParentOfferTargetUrl = ({ redirectUrl = '', token = '', code = '' } = {}) => {
    const rawTarget =
      normalizeMalformedRedirectUrl(redirectUrl) ||
      normalizeMalformedRedirectUrl(offerData?.redirectUrl) ||
      (offerToken
        ? `${PARENT_PORTAL_URL}/${isBirthday ? 'birthday-party' : 'one-to-one'}/offer?offerToken=${encodeURIComponent(
            offerToken
          )}&service=${encodeURIComponent(serviceType)}`
        : `${PARENT_PORTAL_URL}/my-offers`);

    try {
      const parsed = new URL(rawTarget, PARENT_PORTAL_URL);
      if (import.meta.env?.VITE_PARENT_PORTAL_URL) {
        const customBase = new URL(PARENT_PORTAL_URL);
        parsed.protocol = customBase.protocol;
        parsed.host = customBase.host;
      }
      if (code) {
        parsed.searchParams.set('code', code);
      } else if (token) {
        parsed.hash = `authToken=${encodeURIComponent(token)}`;
      }
      return parsed.toString();
    } catch {
      return rawTarget;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail || !/\S+@\S+\.\S+/.test(cleanEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setErrorMsg('Please enter your password.');
      return;
    }

    if (isRegister) {
      if (!passwordValid) {
        setErrorMsg('Password must be at least 8 characters and include a number.');
        return;
      }
      setSubmitting(true);
      try {
        const res = await registerOfferAccount({ email: cleanEmail, password, offerToken });
        const targetUrl = buildParentOfferTargetUrl({
          redirectUrl: res.redirectUrl,
          token: res.token,
          code: res.code,
        });
        setAccountReady({ done: true, targetUrl, headline: 'Account created! Opening your offer...' });
        window.location.replace(targetUrl);
      } catch (err) {
        setErrorMsg(err?.message || 'Could not create your account. Please try again.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    setSubmitting(true);
    try {
      const result = await loginParent(cleanEmail, password, offerToken);
      const token = result?.data?.token || result?.token || result?.data?.accessToken || '';
      const code = result?.data?.code || result?.code || '';
      const redirectUrl = result?.data?.redirectUrl || result?.redirectUrl || '';
      const targetUrl = buildParentOfferTargetUrl({ redirectUrl, token, code });
      setAccountReady({ done: true, targetUrl, headline: 'Signed in! Opening your offer...' });
      window.location.replace(targetUrl);
    } catch (err) {
      setErrorMsg(err?.message || 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  const parentGreetingName =
    offerData?.account?.parentName || offerData?.account?.firstName || '';

  return (
    <div className="min-h-[75vh] bg-[#F6F8FC] py-10 sm:py-14">
      <Container className="max-w-5xl px-4">
        {/* LOADING */}
        {loading && (
          <div className="bg-white rounded-[28px] border border-[#E2E8F0] p-14 flex flex-col items-center justify-center gap-3 shadow-xs">
            <Loader2 className="w-8 h-8 animate-spin text-[#042C89]" />
            <p className="text-[14px] font-semibold text-[#4B5470]">
              Loading your personalised Samba Soccer offer...
            </p>
          </div>
        )}

        {/* 404 INVALID OFFER LINK */}
        {!loading && offerToken && offerResult?.httpStatus === 404 && (
          <div className="bg-white rounded-[28px] border border-[#E2E8F0] p-10 text-center max-w-lg mx-auto space-y-4 shadow-xs">
            <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto">
              <AlertTriangle size={26} />
            </div>
            <h1 className="text-[22px] font-bold text-[#042C89]">Invalid offer link</h1>
            <p className="text-[13.5px] text-[#64748B]">
              {offerResult?.message ||
                'This offer link could not be found or is no longer valid. Please contact our team for a fresh link.'}
            </p>
            <a
              href="tel:02072052723"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#042C89] text-white text-[13px] font-bold"
            >
              <Phone size={14} />
              <span>Call 020 7205 2723</span>
            </a>
          </div>
        )}

        {/* EXPIRED OFFER */}
        {!loading && offerData && isExpired && (
          <div className="bg-white rounded-[28px] border border-[#E2E8F0] p-10 text-center max-w-lg mx-auto space-y-4 shadow-xs">
            <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto">
              <Clock size={26} />
            </div>
            <h1 className="text-[22px] font-bold text-[#042C89]">Offer expired</h1>
            <p className="text-[13.5px] text-[#64748B]">
              This booking offer has passed its expiry deadline. Speak with our team and we will gladly send an updated offer.
            </p>
            <a
              href="tel:02072052723"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#042C89] text-white text-[13px] font-bold"
            >
              <Phone size={14} />
              <span>Contact Samba (020 7205 2723)</span>
            </a>
          </div>
        )}

        {/* ALREADY BOOKED */}
        {!loading && offerData?.offerStatus === 'accepted' && (
          <div className="bg-white rounded-[28px] border border-[#E2E8F0] p-10 text-center max-w-lg mx-auto space-y-4 shadow-xs">
            <div className="w-14 h-14 rounded-2xl bg-[#E8FAF2] text-[#059669] flex items-center justify-center mx-auto">
              <CheckCircle2 size={28} />
            </div>
            <h1 className="text-[22px] font-bold text-[#042C89]">Offer already booked!</h1>
            <p className="text-[13.5px] text-[#64748B]">
              This offer has already been confirmed and paid. Open Samba Connect to view your booking details.
            </p>
            <a
              href={`${PARENT_PORTAL_URL}/bookings`}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#042C89] text-white text-[13.5px] font-bold"
            >
              <span>Go to Samba Connect</span>
              <ArrowRight size={15} />
            </a>
          </div>
        )}

        {/* MAIN SPLIT LAYOUT */}
        {!loading &&
          (!offerToken ||
            (offerResult?.httpStatus !== 404 &&
              !isExpired &&
              offerData?.offerStatus !== 'accepted')) && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
              {/* LEFT */}
              <div className="space-y-5 lg:pt-4">
                {countdownLabel && (
                  <div className="inline-flex min-h-[38px] items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FFF4E0] text-[#9A5B00] text-[13px] font-bold">
                    <Clock size={13} />
                    <span>Offer valid · {countdownLabel} left</span>
                  </div>
                )}

                <div className="pt-3">
                  <h1 className="text-[28px] sm:text-[40px] font-bold text-[#042C89] leading-[1.15] recline">
                    {parentGreetingName ? `Hi ${parentGreetingName},` : 'Your Samba offer is waiting,'}
                    <br />
                    <span className="relative gasoek font-normal inline-block text-[48px] text-[#00D084]">
                      {childName ? `let’s get ${childName} booked.` : 'let’s get you booked.'}
                      <img
                        src={YELLOW_SPLASH}
                        alt=""
                        className="w-full h-2.5 object-fill mt-0.5 pointer-events-none"
                      />
                    </span>
                  </h1>
                  <p className="text-[18px] text-[#64748B] mt-3">
                    {isRegister
                      ? 'Create your Samba Connect account to see the offer.'
                      : 'Sign in to your Samba Connect account to see the offer.'}
                  </p>
                </div>

                {/* Offer summary card */}
                {offerData && (pkgTitle || pkgVenue) && (
                  <div className="rounded-[22px] bg-[#E7FAF2] px-5 py-5 flex items-center gap-4 max-w-[360px]">
                    <div className="w-[88px] h-[88px] shrink-0 rounded-full bg-white flex items-center justify-center">
                      <Star size={24} className="text-[#0EA5E9]" />
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      {pkgTitle && (
                        <p className="text-[19px] font-bold text-[#042C89] leading-snug">{pkgTitle}</p>
                      )}
                      {pkgDiscount && (
                        <p className="text-[14px] font-semibold text-[#067A4B]">{pkgDiscount}</p>
                      )}
                      {pkgVenue && <p className="text-[13px] text-[#34353B]">{pkgVenue}</p>}
                    </div>
                  </div>
                )}
              </div>

              {/* RIGHT: form card */}
              <div className="bg-white rounded-[28px] border border-[#042C89]/10 p-6 sm:p-10 ">
                {accountReady.done ? (
                  <div className="text-center py-4 space-y-5">
                    <div className="w-14 h-14 rounded-2xl bg-[#E8FAF2] text-[#059669] flex items-center justify-center mx-auto">
                      <CheckCircle2 size={30} />
                    </div>
                    <div className="space-y-1.5">
                      <h2 className="text-[22px] font-bold text-[#042C89] recline">
                        {accountReady.headline}
                      </h2>
                      <p className="text-[13.5px] text-[#64748B]">
                        Your offer is linked to your Samba Connect account. Click below to open your offer and complete booking.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        window.location.href = accountReady.targetUrl;
                      }}
                      className="w-full h-12 rounded-full bg-[#042C89] hover:bg-[#032063] text-white font-bold text-[14.5px] inline-flex items-center justify-center gap-2 transition cursor-pointer"
                    >
                      <span>See My Offer</span>
                      <ArrowRight size={16} />
                    </button>
                  </div>
                ) : (
                  <>
                    {/* Logo */}
                    <div className="flex justify-center pb-5 border-b border-[#E4E9F4]">
                      <img
                        src={SAMBA_CONNECT_LOGO}
                        alt="Samba Connect"
                        className="h-16 w-auto object-contain"
                      />
                    </div>

                    <h2 className="text-[18px] font-bold text-[#042C89] mt-5 mb-3">
                      {isRegister ? 'Create your account' : 'Sign in to your account'}
                    </h2>

                    {errorMsg && (
                      <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-[12.5px] text-red-700 mb-3">
                        {errorMsg}
                      </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                      {/* Email */}
                      <div>
                        <label className={labelCls}>Email</label>
                        <div className="relative">
                          <input
                            type="email"
                            required
                            readOnly={emailLocked}
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="sarah@example.com"
                            className={`${inputBase} pr-10 bg-[#F3F5FA] border-[#E2E8F0] focus:border-[#042C89]`}
                          />
                          {emailValid && (
                            <span className="absolute right-3.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[#00D084] flex items-center justify-center">
                              <Check size={12} strokeWidth={3} className="text-white" />
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Password */}
                      <div>
                        <label className={labelCls}>
                          {isRegister ? 'Create a password' : 'Password'}
                        </label>
                        <div className="relative">
                          <input
                            type={showPassword ? 'text' : 'password'}
                            required
                            autoComplete={isRegister ? 'new-password' : 'current-password'}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder={isRegister ? 'Create a password' : 'Enter your password'}
                            className={`${inputBase} pr-10 bg-white border-[#C9D3F0] focus:border-[#042C89] focus:border-2`}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((p) => !p)}
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#042C89] cursor-pointer"
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                          >
                            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                        {isRegister && (
                          <p
                            className={`mt-1.5 text-[12px] font-semibold inline-flex items-center gap-1 ${
                              passwordValid ? 'text-[#059669]' : 'text-[#34353B]'
                            }`}
                          >
                            <Check size={12} strokeWidth={3} />
                            <span>8+ characters, one number</span>
                          </p>
                        )}
                      </div>

                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full h-[60px] rounded-full bg-[#042C89] hover:bg-[#032063] text-white font-bold text-[16px] inline-flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
                      >
                        {submitting ? (
                          <>
                            <Loader2 size={16} className="animate-spin" />
                            <span>{isRegister ? 'Creating account...' : 'Signing in...'}</span>
                          </>
                        ) : (
                          <>
                            <span>{isRegister ? 'Create account and continue' : 'Sign in and continue'}</span>
                            <ArrowRight size={15} />
                          </>
                        )}
                      </button>
                    </form>

                    {/* Mode switch link (only when the server hasn't decided) */}
                    {!isActionLockedByServer && (
                      <p className="text-center mt-4">
                        <button
                          type="button"
                          onClick={() => {
                            setManualMode(isRegister ? 'login' : 'register');
                            setErrorMsg('');
                          }}
                          className="text-[14px] font-semibold text-[#00A6E3] hover:underline cursor-pointer"
                        >
                          {isRegister ? 'Already have an account? Log in' : 'New here? Create an account'}
                        </button>
                      </p>
                    )}
                  </>
                )}
              </div>
            </div>
          )}
      </Container>
    </div>
  );
}