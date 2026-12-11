import { useEffect, useRef, useState } from "react";
import { GoogleLogin, GoogleOAuthProvider } from "@react-oauth/google";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import { authService } from "@api/services/authServices";

import background from "@assets/backgrounds/login-register-background.png";
import logo from "@assets/brand/logo-black.png";

import "../Auth.scss";

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

const LoginContent = ({ googleEnabled }) => {
    const navigate = useNavigate();
    const googleContainerRef = useRef(null);

    const [step, setStep] = useState(1);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [isGoogleLoading, setIsGoogleLoading] = useState(false);
    const [googleButtonWidth, setGoogleButtonWidth] = useState(0);

    const isBusy = isLoading || isGoogleLoading;

    useEffect(() => {
        const container = googleContainerRef.current;
        if (!container) return;

        const observer = new ResizeObserver(([entry]) => {
            setGoogleButtonWidth(
                Math.floor(entry.contentRect.width)
            );
        });

        observer.observe(container);

        return () => observer.disconnect();
    }, [step]);

    const validateEmail = () => {
        if (!email.trim()) {
            return "Введіть електронну пошту";
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            return "Некоректна електронна пошта";
        }

        return null;
    };

    const handleContinue = (event) => {
        event.preventDefault();
        if (isBusy) return;

        const emailError = validateEmail();

        if (emailError) {
            setErrors({ email: emailError });
            return;
        }

        setErrors({});
        setStep(2);
    };

    const handleLogin = async (event) => {
        event.preventDefault();
        if (isBusy) return;

        if (!password) {
            setErrors({ password: "Введіть пароль" });
            return;
        }

        setErrors({});
        setIsLoading(true);

        try {
            const result = await authService.login({
                email: email.trim(),
                password
            });

            authService.saveSession(result);
            navigate("/", { replace: true });
        } catch (error) {
            const status = error.response?.status;
            const message = error.response?.data?.detail;

            if (status === 401) {
                setErrors({
                    password: "Неправильна електронна пошта або пароль"
                });
            } else if (status === 400) {
                setErrors({
                    password: message || "Перевірте введені дані"
                });
            } else {
                setErrors({
                    password: "Не вдалося увійти. Спробуйте пізніше"
                });
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleBack = () => {
        if (isBusy) return;

        setStep(1);
        setPassword("");
        setShowPassword(false);
        setErrors({});
    };

    const handleGoogleSuccess = async (credentialResponse) => {
        if (isBusy) return;

        const idToken = credentialResponse.credential;

        if (!idToken) {
            setErrors({
                google: "Google не повернув токен авторизації"
            });
            return;
        }

        setIsGoogleLoading(true);
        setErrors({});

        try {
            const result = await authService.googleLogin(idToken);

            if (!result?.accessToken || !result?.userId) {
                throw new Error("Некоректна відповідь API");
            }

            authService.saveSession(result);
            navigate("/", { replace: true });
        } catch (error) {
            const status = error.response?.status;

            if (status === 409) {
                setErrors({
                    google:
                        "Акаунт із цією поштою вже існує. Увійдіть через email і пароль."
                });
            } else if (status === 400 || status === 401) {
                setErrors({
                    google:
                        "Не вдалося перевірити Google-акаунт. Спробуйте ще раз."
                });
            } else {
                setErrors({
                    google:
                        "Помилка входу через Google. Перевірте з'єднання та спробуйте ще раз."
                });
            }
        } finally {
            setIsGoogleLoading(false);
        }
    };

    const handleGoogleError = () => {
        setErrors({
            google: "Не вдалося увійти через Google. Спробуйте ще раз."
        });
    };

    return (
        <div className="auth-page">
            <div className="auth-container">
                <div className="auth-panel">
                    {step === 2 && (
                        <button
                            type="button"
                            className="auth-back"
                            onClick={handleBack}
                            aria-label="Повернутися до введення пошти"
                            disabled={isBusy}
                        >
                            <ArrowLeft size={20} />
                        </button>
                    )}

                    <div className="auth-content">
                        <img
                            src={logo}
                            alt="Readvia"
                            className="auth-logo"
                        />

                        {step === 1 ? (
                            <>
                                <p className="auth-subtitle">
                                    Увійти / Зареєструватися через
                                </p>

                                <div
                                    className="auth-google-widget"
                                    ref={googleContainerRef}
                                >
                                    {isGoogleLoading ? (
                                        <p
                                            className="auth-google-status"
                                            role="status"
                                        >
                                            Вхід через Google...
                                        </p>
                                    ) : googleEnabled ? (
                                        googleButtonWidth > 0 && (
                                            <GoogleLogin
                                                onSuccess={handleGoogleSuccess}
                                                onError={handleGoogleError}
                                                text="continue_with"
                                                theme="outline"
                                                size="large"
                                                shape="rectangular"
                                                locale="uk"
                                                width={googleButtonWidth}
                                            />
                                        )
                                    ) : (
                                        <p className="auth-error" role="status">
                                            Вхід через Google зараз недоступний.
                                        </p>
                                    )}
                                </div>

                                {errors.google && (
                                    <p className="auth-error" role="alert">
                                        {errors.google}
                                    </p>
                                )}

                                <div className="auth-divider">
                                    <span>або</span>
                                </div>

                                <form
                                    className="auth-login-form"
                                    onSubmit={handleContinue}
                                    noValidate
                                >
                                    <div className="auth-field">
                                        <input
                                            id="login-email"
                                            name="email"
                                            type="email"
                                            autoComplete="email"
                                            placeholder="Email"
                                            aria-label="Електронна пошта"
                                            aria-invalid={Boolean(errors.email)}
                                            aria-describedby={
                                                errors.email
                                                    ? "login-email-error"
                                                    : undefined
                                            }
                                            className={`auth-input ${errors.email
                                                    ? "auth-input-error"
                                                    : ""
                                                }`}
                                            value={email}
                                            onChange={(event) =>
                                                setEmail(event.target.value)
                                            }
                                            disabled={isBusy}
                                        />

                                        {errors.email && (
                                            <p
                                                id="login-email-error"
                                                className="auth-error"
                                                role="alert"
                                            >
                                                {errors.email}
                                            </p>
                                        )}
                                    </div>

                                    <button
                                        type="submit"
                                        className="auth-submit"
                                        disabled={isBusy}
                                    >
                                        Продовжити
                                    </button>
                                </form>

                                <p className="auth-footer-text">
                                    Ще не маєте профілю?{" "}
                                    <Link to="/register">
                                        Створити акаунт
                                    </Link>
                                </p>
                            </>
                        ) : (
                            <form
                                className="auth-login-form"
                                onSubmit={handleLogin}
                                noValidate
                            >
                                <p className="auth-subtitle">
                                    Введіть пароль, щоб увійти в акаунт
                                </p>

                                <p className="auth-email">
                                    {email}
                                </p>

                                <div className="auth-field">
                                    <label
                                        className="auth-label"
                                        htmlFor="login-password"
                                    >
                                        Пароль
                                    </label>

                                    <div
                                        className={`auth-password ${errors.password
                                                ? "auth-input-error"
                                                : ""
                                            }`}
                                    >
                                        <input
                                            id="login-password"
                                            name="password"
                                            type={
                                                showPassword
                                                    ? "text"
                                                    : "password"
                                            }
                                            autoComplete="current-password"
                                            placeholder="Пароль"
                                            value={password}
                                            onChange={(event) =>
                                                setPassword(event.target.value)
                                            }
                                            disabled={isBusy}
                                            aria-invalid={Boolean(
                                                errors.password
                                            )}
                                            aria-describedby={
                                                errors.password
                                                    ? "login-password-error"
                                                    : undefined
                                            }
                                        />

                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowPassword((prev) => !prev)
                                            }
                                            aria-label={
                                                showPassword
                                                    ? "Приховати пароль"
                                                    : "Показати пароль"
                                            }
                                            aria-pressed={showPassword}
                                            disabled={isBusy}
                                        >
                                            {showPassword ? (
                                                <EyeOff size={18} />
                                            ) : (
                                                <Eye size={18} />
                                            )}
                                        </button>
                                    </div>

                                    {errors.password && (
                                        <p
                                            id="login-password-error"
                                            className="auth-error"
                                            role="alert"
                                        >
                                            {errors.password}
                                        </p>
                                    )}
                                </div>

                                <button
                                    type="submit"
                                    className="auth-submit"
                                    disabled={isBusy}
                                >
                                    {isLoading ? "Вхід..." : "Увійти"}
                                </button>
                            </form>
                        )}
                    </div>
                </div>

                <div className="auth-image">
                    <img src={background} alt="" />
                </div>
            </div>
        </div>
    );
};

const LoginMainPage = () => {
    if (!googleClientId) {
        return <LoginContent googleEnabled={false} />;
    }

    return (
        <GoogleOAuthProvider clientId={googleClientId}>
            <LoginContent googleEnabled />
        </GoogleOAuthProvider>
    );
};

export default LoginMainPage;