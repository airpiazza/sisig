"use client";

import { authClient }  from "../auth/authClient"


export default function Login() {
    
    const signIn = async () => {
        await authClient.signIn.social({
            provider: "github"
        })
    }

    return (
        <button className="button" onClick={signIn}>Log in with GitHub</button>
    )
}