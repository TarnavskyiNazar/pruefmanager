import { redirect } from "next/navigation";

import { getActiveUser } from "@/lib/auth-guard";
import LoginForm from "./LoginForm";

export default async function LoginPage() {
    const user = await getActiveUser();

    if (user) {
        redirect("/");
    }

    return <LoginForm />;
}