import { useState } from "react";
import { ToastContainer } from "react-toastify";

import LoginForm from "../components/auth/LoginForm.jsx";
import RegisterForm from "../components/auth/RegisterForm.jsx";
import AuthBackground from "../components/auth/AuthBackground.jsx";

export default function RegLogin() {
    const [mode, setMode] = useState("register");

    const isLogin = mode === "login";

    const panelClass = (hidden) =>
        "flex basis-1/2 shrink-0 grow-0 items-center px-6 py-7 md:px-11 md:py-10 " +
        (hidden
            ? "invisible transition-[visibility] duration-0 delay-[600ms]"
            : "visible");

    return (
        <>
            <ToastContainer
                position="top-right"
                autoClose={5000}
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick={false}
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                theme="light"
            />

            <main className="relative grid min-h-screen place-items-center  p-6 font-['Figtree',system-ui,sans-serif] text-[#14201c]">

                <AuthBackground />

                <section className="grid w-full max-w-220 overflow-hidden rounded-2xl border border-[#cfd9d3] bg-white shadow-[0_18px_40px_-24px_rgba(15,61,51,0.45)] md:min-h-130 md:grid-cols-[1fr_1.15fr]">

                    <aside className="flex flex-col justify-end border-b-[3px] border-[#c9a227] bg-[#0f3d33] bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_31px,rgba(234,242,238,0.09)_31px,rgba(234,242,238,0.09)_32px)] px-7 py-6 text-[#eaf2ee] md:border-b-0 md:border-r-[3px] md:px-9 md:py-10">

                        <span className="font-['Bricolage_Grotesque',sans-serif] text-3xl font-extrabold text-[#c9a227]">
                            Your
                        </span>

                        <h1 className="mb-2 font-['Bricolage_Grotesque',sans-serif] text-3xl font-bold tracking-tight md:text-4xl">
                            Expense Tracker
                        </h1>

                        <p className="text-base text-[#eaf2ee]/80">
                            Know where every rupee goes.
                        </p>

                    </aside>

                    <div className="overflow-hidden">
                        <div className={
                                "flex h-full w-[200%] transition-transform duration-600 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none " +
                                (isLogin
                                    ? "-translate-x-1/2"
                                    : "translate-x-0")
                            }
                        >
                            <div
                                className={panelClass(isLogin)}
                                aria-hidden={isLogin}
                            >
                                <RegisterForm
                                    onSwitchToLogin={() =>
                                        setMode("login")
                                    }
                                    setMode={setMode}
                                />
                            </div>

                            <div
                                className={panelClass(!isLogin)}
                                aria-hidden={!isLogin}
                            >
                                <LoginForm
                                    onSwitchToRegister={() =>
                                        setMode("register")
                                    }
                                    setMode={setMode}
                                />
                            </div>

                        </div>

                    </div>

                </section>

            </main>
        </>
    );
}