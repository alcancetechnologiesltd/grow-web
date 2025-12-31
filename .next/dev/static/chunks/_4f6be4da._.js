(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/lib/validation.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

// Small client-side validation and sanitization helpers
__turbopack_context__.s([
    "passwordValidationError",
    ()=>passwordValidationError,
    "sanitizeString",
    ()=>sanitizeString,
    "validateEmail",
    ()=>validateEmail,
    "validateName",
    ()=>validateName,
    "validatePassword",
    ()=>validatePassword
]);
function sanitizeString(input) {
    return input.replace(/[\u0000-\u001F\u007F<>]/g, "").trim();
}
function validateEmail(email) {
    const e = sanitizeString(email).toLowerCase();
    // simple email regex - good for client validation only
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(e) ? e : null;
}
function validatePassword(password) {
    const p = (password || "").trim();
    if (p.length < 8) return null;
    if (p.length > 128) return null;
    // must contain at least one lowercase letter
    if (!/(?=.*[a-z])/.test(p)) return null;
    // must contain at least one uppercase letter
    if (!/(?=.*[A-Z])/.test(p)) return null;
    // must contain at least one digit
    if (!/(?=.*\d)/.test(p)) return null;
    // must contain at least one special character (non-word) or underscore
    if (!/(?=.*[\W_])/.test(p)) return null;
    return p;
}
function passwordValidationError(password) {
    const p = (password || "").trim();
    if (p.length < 8) return "Password must be at least 8 characters.";
    if (p.length > 128) return "Password must be at most 128 characters.";
    if (!/(?=.*[a-z])/.test(p)) return "Password must contain a lowercase letter.";
    if (!/(?=.*[A-Z])/.test(p)) return "Password must contain an uppercase letter.";
    if (!/(?=.*\d)/.test(p)) return "Password must contain a number.";
    if (!/(?=.*[\W_])/.test(p)) return "Password must contain a special character.";
    return null;
}
function validateName(name) {
    const n = sanitizeString(name);
    if (n.length < 2 || n.length > 100) return null;
    return n;
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/enrollment-intent.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Enrollment Intent Utility
 *
 * Handles intent-preserving authentication for course enrollment.
 * Ensures users reach the checkout page after authentication, even if they
 * need to sign up or log in first.
 *
 * Pattern: Next.js Intent-Preserving Auth Redirect for Enrollment
 */ __turbopack_context__.s([
    "clearEnrollmentIntent",
    ()=>clearEnrollmentIntent,
    "getEnrollmentIntent",
    ()=>getEnrollmentIntent,
    "getLoginUrlWithIntent",
    ()=>getLoginUrlWithIntent,
    "getPostAuthRedirect",
    ()=>getPostAuthRedirect,
    "getSignupUrlWithIntent",
    ()=>getSignupUrlWithIntent,
    "handleEnrollmentClick",
    ()=>handleEnrollmentClick,
    "hasEnrollmentIntent",
    ()=>hasEnrollmentIntent,
    "storeEnrollmentIntent",
    ()=>storeEnrollmentIntent
]);
const INTENT_KEY = "postAuthRedirect";
function storeEnrollmentIntent(courseId) {
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    const checkoutUrl = `/courses/checkout?courseId=${encodeURIComponent(courseId)}`;
    try {
        sessionStorage.setItem(INTENT_KEY, checkoutUrl);
        console.log("[Enrollment Intent] Stored intent:", checkoutUrl);
    } catch (error) {
        console.warn("Failed to store enrollment intent:", error);
    }
}
function getEnrollmentIntent() {
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    try {
        return sessionStorage.getItem(INTENT_KEY);
    } catch (error) {
        console.warn("Failed to retrieve enrollment intent:", error);
        return null;
    }
}
function clearEnrollmentIntent() {
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    try {
        const intent = sessionStorage.getItem(INTENT_KEY);
        sessionStorage.removeItem(INTENT_KEY);
        console.log("[Enrollment Intent] Cleared intent:", intent);
    } catch (error) {
        console.warn("Failed to clear enrollment intent:", error);
    }
}
function hasEnrollmentIntent() {
    return getEnrollmentIntent() !== null;
}
function getPostAuthRedirect(defaultRedirect = "/member-area") {
    const intent = getEnrollmentIntent();
    const redirectUrl = intent || defaultRedirect;
    console.log("[Enrollment Intent] Post-auth redirect:", {
        intent,
        redirectUrl,
        hasIntent: !!intent
    });
    return redirectUrl;
}
function handleEnrollmentClick(courseId, isAuthenticated, onAuthenticated, onNeedsAuth) {
    const checkoutUrl = `/courses/checkout?courseId=${encodeURIComponent(courseId)}`;
    if (isAuthenticated) {
        // User is already authenticated - go directly to checkout
        onAuthenticated(checkoutUrl);
    } else {
        // User needs to authenticate - store intent and trigger auth flow
        storeEnrollmentIntent(courseId);
        onNeedsAuth();
    }
}
function getSignupUrlWithIntent(courseId) {
    const checkoutUrl = `/courses/checkout?courseId=${encodeURIComponent(courseId)}`;
    return `/auth/signup?next=${encodeURIComponent(checkoutUrl)}`;
}
function getLoginUrlWithIntent(courseId) {
    const checkoutUrl = `/courses/checkout?courseId=${encodeURIComponent(courseId)}`;
    return `/auth/login?next=${encodeURIComponent(checkoutUrl)}`;
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/app/components/EmailVerificationModal.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>EmailVerificationModal
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$0$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_babel$2d$plugin$2d$react$2d$compiler$40$1$2e$0$2e$0_react$2d$dom$40$19$2e$2$2e$0_react$40$19$2e$2$2e$0_$5f$react$40$19$2e$2$2e$0$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.0.1_@babel+core@7.28.5_babel-plugin-react-compiler@1.0.0_react-dom@19.2.0_react@19.2.0__react@19.2.0/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$0$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_babel$2d$plugin$2d$react$2d$compiler$40$1$2e$0$2e$0_react$2d$dom$40$19$2e$2$2e$0_react$40$19$2e$2$2e$0_$5f$react$40$19$2e$2$2e$0$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.0.1_@babel+core@7.28.5_babel-plugin-react-compiler@1.0.0_react-dom@19.2.0_react@19.2.0__react@19.2.0/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$contexts$2f$AuthContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/contexts/AuthContext.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$validation$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/validation.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$enrollment$2d$intent$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/enrollment-intent.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
;
function EmailVerificationModal({ email, onVerify, onClose, initialCode, autoSubmit }) {
    _s();
    /**
   * `EmailVerificationModal` — collects and validates a 6-digit verification code.
   * Client component that manages verification input state.
   * Now supports intent-preserving redirect after successful verification.
   *
   * @param props - EmailVerificationModalProps with email and callbacks.
   * @returns {JSX.Element} The email verification UI.
   */ const [code, setCode] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$0$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_babel$2d$plugin$2d$react$2d$compiler$40$1$2e$0$2e$0_react$2d$dom$40$19$2e$2$2e$0_react$40$19$2e$2$2e$0_$5f$react$40$19$2e$2$2e$0$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(initialCode || "");
    const [isLoading, setIsLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$0$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_babel$2d$plugin$2d$react$2d$compiler$40$1$2e$0$2e$0_react$2d$dom$40$19$2e$2$2e$0_react$40$19$2e$2$2e$0_$5f$react$40$19$2e$2$2e$0$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [error, setError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$0$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_babel$2d$plugin$2d$react$2d$compiler$40$1$2e$0$2e$0_react$2d$dom$40$19$2e$2$2e$0_react$40$19$2e$2$2e$0_$5f$react$40$19$2e$2$2e$0$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("");
    const { login } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$contexts$2f$AuthContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAuth"])();
    const timerRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$0$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_babel$2d$plugin$2d$react$2d$compiler$40$1$2e$0$2e$0_react$2d$dom$40$19$2e$2$2e$0_react$40$19$2e$2$2e$0_$5f$react$40$19$2e$2$2e$0$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    // verify function extracted so it can be reused for auto-submission
    const verifyCode = async (otpCode)=>{
        setIsLoading(true);
        setError("");
        try {
            const res = await fetch(`/api/auth/verify-otp`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$validation$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["sanitizeString"])(email),
                    otp: otpCode
                })
            });
            const json = await res.json().catch(()=>({}));
            if (res.ok) {
                const token = json?.access_token || json?.accessToken || json?.token;
                const user = json?.user || json?.data || null;
                if (token) {
                    login(token, user);
                    // Check for enrollment intent and redirect accordingly
                    const redirectUrl = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$enrollment$2d$intent$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getPostAuthRedirect"])();
                    const hasEnrollmentIntent = redirectUrl !== "/member-area";
                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$enrollment$2d$intent$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["clearEnrollmentIntent"])();
                    // If there's a custom redirect, use it instead of the default onVerify callback
                    if (hasEnrollmentIntent) {
                        // Use setTimeout to ensure auth state is fully propagated
                        setTimeout(()=>{
                            window.location.href = redirectUrl;
                        }, 200);
                        return;
                    }
                }
                onVerify();
            } else {
                const msg = json?.message || json?.error || `Verification failed (status ${res.status})`;
                setError(msg);
            }
        } catch (err) {
            console.error("Verify error", err);
            setError("Verification failed — please try again.");
        } finally{
            setIsLoading(false);
        }
    };
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$0$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_babel$2d$plugin$2d$react$2d$compiler$40$1$2e$0$2e$0_react$2d$dom$40$19$2e$2$2e$0_react$40$19$2e$2$2e$0_$5f$react$40$19$2e$2$2e$0$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "EmailVerificationModal.useEffect": ()=>{
            if (autoSubmit && initialCode && initialCode.replace(/[^0-9]/g, "").length === 6) {
                void verifyCode(initialCode);
            }
        // eslint-disable-next-line react-hooks/exhaustive-deps
        }
    }["EmailVerificationModal.useEffect"], [
        autoSubmit,
        initialCode
    ]);
    const handleChange = (e)=>{
        const value = e.target.value.replace(/[^0-9]/g, "");
        if (value.length <= 6) {
            setCode(value);
        }
    };
    const handleSubmit = async (e)=>{
        e.preventDefault();
        if (code.replace(/[^0-9]/g, "").length !== 6) {
            setError("Please enter a valid 6-digit code.");
            return;
        }
        await verifyCode(code);
    };
    const [resendCooldown, setResendCooldown] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$0$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_babel$2d$plugin$2d$react$2d$compiler$40$1$2e$0$2e$0_react$2d$dom$40$19$2e$2$2e$0_react$40$19$2e$2$2e$0_$5f$react$40$19$2e$2$2e$0$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(0);
    const [isResending, setIsResending] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$0$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_babel$2d$plugin$2d$react$2d$compiler$40$1$2e$0$2e$0_react$2d$dom$40$19$2e$2$2e$0_react$40$19$2e$2$2e$0_$5f$react$40$19$2e$2$2e$0$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [resendMessage, setResendMessage] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$0$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_babel$2d$plugin$2d$react$2d$compiler$40$1$2e$0$2e$0_react$2d$dom$40$19$2e$2$2e$0_react$40$19$2e$2$2e$0_$5f$react$40$19$2e$2$2e$0$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("");
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$0$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_babel$2d$plugin$2d$react$2d$compiler$40$1$2e$0$2e$0_react$2d$dom$40$19$2e$2$2e$0_react$40$19$2e$2$2e$0_$5f$react$40$19$2e$2$2e$0$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "EmailVerificationModal.useEffect": ()=>{
            if (resendCooldown <= 0) {
                if (timerRef.current) {
                    window.clearInterval(timerRef.current);
                    timerRef.current = null;
                }
                return;
            }
            // start interval if not already started
            if (!timerRef.current) {
                timerRef.current = window.setInterval({
                    "EmailVerificationModal.useEffect": ()=>{
                        setResendCooldown({
                            "EmailVerificationModal.useEffect": (c)=>{
                                if (c <= 1) {
                                    if (timerRef.current) {
                                        window.clearInterval(timerRef.current);
                                        timerRef.current = null;
                                    }
                                    return 0;
                                }
                                return c - 1;
                            }
                        }["EmailVerificationModal.useEffect"]);
                    }
                }["EmailVerificationModal.useEffect"], 1000);
            }
            return ({
                "EmailVerificationModal.useEffect": ()=>{
                    if (timerRef.current) {
                        window.clearInterval(timerRef.current);
                        timerRef.current = null;
                    }
                }
            })["EmailVerificationModal.useEffect"];
        }
    }["EmailVerificationModal.useEffect"], [
        resendCooldown
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$0$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_babel$2d$plugin$2d$react$2d$compiler$40$1$2e$0$2e$0_react$2d$dom$40$19$2e$2$2e$0_react$40$19$2e$2$2e$0_$5f$react$40$19$2e$2$2e$0$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "EmailVerificationModal.useEffect": ()=>{
            return ({
                "EmailVerificationModal.useEffect": ()=>{
                    if (timerRef.current) {
                        window.clearInterval(timerRef.current);
                    }
                }
            })["EmailVerificationModal.useEffect"];
        }
    }["EmailVerificationModal.useEffect"], []);
    const handleResend = async ()=>{
        if (!email) {
            setError("No email provided to resend verification.");
            return;
        }
        if (resendCooldown > 0) return;
        setIsResending(true);
        setError("");
        setResendMessage("");
        try {
            const res = await fetch(`/api/auth/resend-verification`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$validation$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["sanitizeString"])(email)
                })
            });
            const json = await res.json().catch(()=>({}));
            if (res.ok) {
                setResendMessage(json?.message || "Verification code resent. Check your email.");
                setResendCooldown(60);
            } else {
                const msg = json?.message || json?.error || `Resend failed`;
                setError(msg);
            }
        } catch (err) {
            console.error("Resend error", err);
            setError("Resend failed — please try again.");
        } finally{
            setIsResending(false);
        }
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$0$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_babel$2d$plugin$2d$react$2d$compiler$40$1$2e$0$2e$0_react$2d$dom$40$19$2e$2$2e$0_react$40$19$2e$2$2e$0_$5f$react$40$19$2e$2$2e$0$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$0$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_babel$2d$plugin$2d$react$2d$compiler$40$1$2e$0$2e$0_react$2d$dom$40$19$2e$2$2e$0_react$40$19$2e$2$2e$0_$5f$react$40$19$2e$2$2e$0$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "mb-6 text-center",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$0$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_babel$2d$plugin$2d$react$2d$compiler$40$1$2e$0$2e$0_react$2d$dom$40$19$2e$2$2e$0_react$40$19$2e$2$2e$0_$5f$react$40$19$2e$2$2e$0$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                        className: "mb-2 text-2xl font-bold text-gray-900",
                        children: "Verify Your Email"
                    }, void 0, false, {
                        fileName: "[project]/app/components/EmailVerificationModal.tsx",
                        lineNumber: 182,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$0$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_babel$2d$plugin$2d$react$2d$compiler$40$1$2e$0$2e$0_react$2d$dom$40$19$2e$2$2e$0_react$40$19$2e$2$2e$0_$5f$react$40$19$2e$2$2e$0$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-sm text-gray-600",
                        children: [
                            "A 6-digit verification code has been sent to ",
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$0$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_babel$2d$plugin$2d$react$2d$compiler$40$1$2e$0$2e$0_react$2d$dom$40$19$2e$2$2e$0_react$40$19$2e$2$2e$0_$5f$react$40$19$2e$2$2e$0$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "font-medium",
                                children: email
                            }, void 0, false, {
                                fileName: "[project]/app/components/EmailVerificationModal.tsx",
                                lineNumber: 186,
                                columnNumber: 56
                            }, this),
                            ". Please check your inbox — including your spam or junk folder — if you don’t see the email."
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/EmailVerificationModal.tsx",
                        lineNumber: 185,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/EmailVerificationModal.tsx",
                lineNumber: 181,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$0$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_babel$2d$plugin$2d$react$2d$compiler$40$1$2e$0$2e$0_react$2d$dom$40$19$2e$2$2e$0_react$40$19$2e$2$2e$0_$5f$react$40$19$2e$2$2e$0$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                onSubmit: handleSubmit,
                className: "space-y-4",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$0$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_babel$2d$plugin$2d$react$2d$compiler$40$1$2e$0$2e$0_react$2d$dom$40$19$2e$2$2e$0_react$40$19$2e$2$2e$0_$5f$react$40$19$2e$2$2e$0$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$0$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_babel$2d$plugin$2d$react$2d$compiler$40$1$2e$0$2e$0_react$2d$dom$40$19$2e$2$2e$0_react$40$19$2e$2$2e$0_$5f$react$40$19$2e$2$2e$0$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                htmlFor: "verification-code",
                                className: "mb-1 block text-sm font-medium text-gray-700",
                                children: "Verification Code"
                            }, void 0, false, {
                                fileName: "[project]/app/components/EmailVerificationModal.tsx",
                                lineNumber: 192,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$0$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_babel$2d$plugin$2d$react$2d$compiler$40$1$2e$0$2e$0_react$2d$dom$40$19$2e$2$2e$0_react$40$19$2e$2$2e$0_$5f$react$40$19$2e$2$2e$0$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                id: "verification-code",
                                type: "text",
                                inputMode: "numeric",
                                autoComplete: "one-time-code",
                                value: code,
                                onChange: handleChange,
                                placeholder: "Enter 6-digit code",
                                required: true,
                                className: "w-full rounded-lg border border-gray-300 py-3 px-4 text-sm text-black focus:border-[#D84315] focus:outline-none focus:ring-2 focus:ring-[#D84315] tracking-[0.5em] text-center"
                            }, void 0, false, {
                                fileName: "[project]/app/components/EmailVerificationModal.tsx",
                                lineNumber: 195,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/EmailVerificationModal.tsx",
                        lineNumber: 191,
                        columnNumber: 9
                    }, this),
                    error && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$0$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_babel$2d$plugin$2d$react$2d$compiler$40$1$2e$0$2e$0_react$2d$dom$40$19$2e$2$2e$0_react$40$19$2e$2$2e$0_$5f$react$40$19$2e$2$2e$0$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "text-red-600 text-sm text-center",
                        children: error
                    }, void 0, false, {
                        fileName: "[project]/app/components/EmailVerificationModal.tsx",
                        lineNumber: 197,
                        columnNumber: 19
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$0$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_babel$2d$plugin$2d$react$2d$compiler$40$1$2e$0$2e$0_react$2d$dom$40$19$2e$2$2e$0_react$40$19$2e$2$2e$0_$5f$react$40$19$2e$2$2e$0$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "submit",
                        disabled: isLoading || code.length !== 6,
                        className: "w-full rounded-lg bg-[#D84315] py-3 text-sm font-bold text-white transition-colors hover:bg-[#BF360C] focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed",
                        children: isLoading ? "Verifying..." : "Verify"
                    }, void 0, false, {
                        fileName: "[project]/app/components/EmailVerificationModal.tsx",
                        lineNumber: 198,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/EmailVerificationModal.tsx",
                lineNumber: 190,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$0$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_babel$2d$plugin$2d$react$2d$compiler$40$1$2e$0$2e$0_react$2d$dom$40$19$2e$2$2e$0_react$40$19$2e$2$2e$0_$5f$react$40$19$2e$2$2e$0$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "mt-6 text-center space-y-3",
                children: [
                    resendMessage && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$0$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_babel$2d$plugin$2d$react$2d$compiler$40$1$2e$0$2e$0_react$2d$dom$40$19$2e$2$2e$0_react$40$19$2e$2$2e$0_$5f$react$40$19$2e$2$2e$0$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "text-sm text-green-700",
                        children: resendMessage
                    }, void 0, false, {
                        fileName: "[project]/app/components/EmailVerificationModal.tsx",
                        lineNumber: 203,
                        columnNumber: 27
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$0$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_babel$2d$plugin$2d$react$2d$compiler$40$1$2e$0$2e$0_react$2d$dom$40$19$2e$2$2e$0_react$40$19$2e$2$2e$0_$5f$react$40$19$2e$2$2e$0$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-center justify-center gap-4",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$0$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_babel$2d$plugin$2d$react$2d$compiler$40$1$2e$0$2e$0_react$2d$dom$40$19$2e$2$2e$0_react$40$19$2e$2$2e$0_$5f$react$40$19$2e$2$2e$0$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: handleResend,
                                disabled: isResending || resendCooldown > 0,
                                className: "font-medium text-[#D84315] hover:text-[#BF360C] focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2 rounded disabled:opacity-50 disabled:cursor-not-allowed",
                                children: isResending ? "Resending..." : resendCooldown > 0 ? `Resend code (${resendCooldown}s)` : "Resend code"
                            }, void 0, false, {
                                fileName: "[project]/app/components/EmailVerificationModal.tsx",
                                lineNumber: 205,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$0$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_babel$2d$plugin$2d$react$2d$compiler$40$1$2e$0$2e$0_react$2d$dom$40$19$2e$2$2e$0_react$40$19$2e$2$2e$0_$5f$react$40$19$2e$2$2e$0$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: onClose,
                                className: "font-medium text-[#D84315] hover:text-[#BF360C] focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2 rounded",
                                children: "Back to Signup"
                            }, void 0, false, {
                                fileName: "[project]/app/components/EmailVerificationModal.tsx",
                                lineNumber: 209,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/app/components/EmailVerificationModal.tsx",
                        lineNumber: 204,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/app/components/EmailVerificationModal.tsx",
                lineNumber: 202,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/app/components/EmailVerificationModal.tsx",
        lineNumber: 180,
        columnNumber: 10
    }, this);
}
_s(EmailVerificationModal, "JBziKPvaKULYvJm3fRd8N2AdGww=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$contexts$2f$AuthContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAuth"]
    ];
});
_c = EmailVerificationModal;
var _c;
__turbopack_context__.k.register(_c, "EmailVerificationModal");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/app/auth/verify-email/VerifyEmailClient.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>VerifyEmailClient
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$0$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_babel$2d$plugin$2d$react$2d$compiler$40$1$2e$0$2e$0_react$2d$dom$40$19$2e$2$2e$0_react$40$19$2e$2$2e$0_$5f$react$40$19$2e$2$2e$0$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.0.1_@babel+core@7.28.5_babel-plugin-react-compiler@1.0.0_react-dom@19.2.0_react@19.2.0__react@19.2.0/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$0$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_babel$2d$plugin$2d$react$2d$compiler$40$1$2e$0$2e$0_react$2d$dom$40$19$2e$2$2e$0_react$40$19$2e$2$2e$0_$5f$react$40$19$2e$2$2e$0$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$compiler$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.0.1_@babel+core@7.28.5_babel-plugin-react-compiler@1.0.0_react-dom@19.2.0_react@19.2.0__react@19.2.0/node_modules/next/dist/compiled/react/compiler-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$0$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_babel$2d$plugin$2d$react$2d$compiler$40$1$2e$0$2e$0_react$2d$dom$40$19$2e$2$2e$0_react$40$19$2e$2$2e$0_$5f$react$40$19$2e$2$2e$0$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/.pnpm/next@16.0.1_@babel+core@7.28.5_babel-plugin-react-compiler@1.0.0_react-dom@19.2.0_react@19.2.0__react@19.2.0/node_modules/next/navigation.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$EmailVerificationModal$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/app/components/EmailVerificationModal.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$enrollment$2d$intent$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/enrollment-intent.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
;
function VerifyEmailClient() {
    _s();
    const $ = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$0$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_babel$2d$plugin$2d$react$2d$compiler$40$1$2e$0$2e$0_react$2d$dom$40$19$2e$2$2e$0_react$40$19$2e$2$2e$0_$5f$react$40$19$2e$2$2e$0$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$compiler$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["c"])(15);
    if ($[0] !== "717b51b644a76c657a2e56b73195156d6ada033dc3554619124a94734fa5650d") {
        for(let $i = 0; $i < 15; $i += 1){
            $[$i] = Symbol.for("react.memo_cache_sentinel");
        }
        $[0] = "717b51b644a76c657a2e56b73195156d6ada033dc3554619124a94734fa5650d";
    }
    const router = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$0$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_babel$2d$plugin$2d$react$2d$compiler$40$1$2e$0$2e$0_react$2d$dom$40$19$2e$2$2e$0_react$40$19$2e$2$2e$0_$5f$react$40$19$2e$2$2e$0$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"])();
    const searchParams = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$0$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_babel$2d$plugin$2d$react$2d$compiler$40$1$2e$0$2e$0_react$2d$dom$40$19$2e$2$2e$0_react$40$19$2e$2$2e$0_$5f$react$40$19$2e$2$2e$0$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useSearchParams"])();
    let t0;
    if ($[1] !== searchParams) {
        t0 = searchParams?.get("email") || "";
        $[1] = searchParams;
        $[2] = t0;
    } else {
        t0 = $[2];
    }
    const email = t0;
    let t1;
    if ($[3] !== searchParams) {
        t1 = searchParams?.get("otp") || "";
        $[3] = searchParams;
        $[4] = t1;
    } else {
        t1 = $[4];
    }
    const otp = t1;
    let t2;
    if ($[5] !== router) {
        t2 = ({
            "VerifyEmailClient[handleVerify]": ()=>{
                const redirectUrl = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$enrollment$2d$intent$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getPostAuthRedirect"])();
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$enrollment$2d$intent$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["clearEnrollmentIntent"])();
                setTimeout({
                    "VerifyEmailClient[handleVerify > setTimeout()]": ()=>{
                        router.replace(redirectUrl);
                    }
                }["VerifyEmailClient[handleVerify > setTimeout()]"], 100);
            }
        })["VerifyEmailClient[handleVerify]"];
        $[5] = router;
        $[6] = t2;
    } else {
        t2 = $[6];
    }
    const handleVerify = t2;
    const t3 = otp || undefined;
    const t4 = Boolean(otp);
    let t5;
    if ($[7] !== router) {
        t5 = ({
            "VerifyEmailClient[<EmailVerificationModal>.onClose]": ()=>router.push("/auth/signup")
        })["VerifyEmailClient[<EmailVerificationModal>.onClose]"];
        $[7] = router;
        $[8] = t5;
    } else {
        t5 = $[8];
    }
    let t6;
    if ($[9] !== email || $[10] !== handleVerify || $[11] !== t3 || $[12] !== t4 || $[13] !== t5) {
        t6 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$0$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_babel$2d$plugin$2d$react$2d$compiler$40$1$2e$0$2e$0_react$2d$dom$40$19$2e$2$2e$0_react$40$19$2e$2$2e$0_$5f$react$40$19$2e$2$2e$0$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "min-h-screen flex items-center justify-center bg-white p-4 text-gray-900",
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$0$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_babel$2d$plugin$2d$react$2d$compiler$40$1$2e$0$2e$0_react$2d$dom$40$19$2e$2$2e$0_react$40$19$2e$2$2e$0_$5f$react$40$19$2e$2$2e$0$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "w-full max-w-md bg-white rounded-lg shadow-sm p-6",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$0$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_babel$2d$plugin$2d$react$2d$compiler$40$1$2e$0$2e$0_react$2d$dom$40$19$2e$2$2e$0_react$40$19$2e$2$2e$0_$5f$react$40$19$2e$2$2e$0$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$app$2f$components$2f$EmailVerificationModal$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                    email: email,
                    initialCode: t3,
                    autoSubmit: t4,
                    onVerify: handleVerify,
                    onClose: t5
                }, void 0, false, {
                    fileName: "[project]/app/auth/verify-email/VerifyEmailClient.tsx",
                    lineNumber: 69,
                    columnNumber: 167
                }, this)
            }, void 0, false, {
                fileName: "[project]/app/auth/verify-email/VerifyEmailClient.tsx",
                lineNumber: 69,
                columnNumber: 100
            }, this)
        }, void 0, false, {
            fileName: "[project]/app/auth/verify-email/VerifyEmailClient.tsx",
            lineNumber: 69,
            columnNumber: 10
        }, this);
        $[9] = email;
        $[10] = handleVerify;
        $[11] = t3;
        $[12] = t4;
        $[13] = t5;
        $[14] = t6;
    } else {
        t6 = $[14];
    }
    return t6;
}
_s(VerifyEmailClient, "A57ZQKsSKoH4xi482IWIv7kTTfs=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$0$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_babel$2d$plugin$2d$react$2d$compiler$40$1$2e$0$2e$0_react$2d$dom$40$19$2e$2$2e$0_react$40$19$2e$2$2e$0_$5f$react$40$19$2e$2$2e$0$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f2e$pnpm$2f$next$40$16$2e$0$2e$1_$40$babel$2b$core$40$7$2e$28$2e$5_babel$2d$plugin$2d$react$2d$compiler$40$1$2e$0$2e$0_react$2d$dom$40$19$2e$2$2e$0_react$40$19$2e$2$2e$0_$5f$react$40$19$2e$2$2e$0$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useSearchParams"]
    ];
});
_c = VerifyEmailClient;
var _c;
__turbopack_context__.k.register(_c, "VerifyEmailClient");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=_4f6be4da._.js.map