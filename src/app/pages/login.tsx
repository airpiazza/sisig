"use client";

import { authClient }  from "../auth/authClient";

export default function Login() {
    
    const signIn = async () => {
        await authClient.signIn.social({
            provider: "github"
        })
    }

    return (
        <>
            <img src='/sisig-logo.svg' alt="" className="logo" />
            <div className="auth-row">
                <button className="auth-row__button" onClick={signIn}>Log in with GitHub</button>
            </div>
        </>
    )
}