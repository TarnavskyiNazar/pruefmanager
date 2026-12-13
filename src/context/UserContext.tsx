"use client";

import {
    createContext,
    useContext,
    type ReactNode,
} from "react";

interface CurrentUser {
    name: string;
}

interface UserProviderProps {
    children: ReactNode;
    user: CurrentUser;
}

const UserContext = createContext<CurrentUser | null>(null);

export function UserProvider({
    children,
    user,
}: UserProviderProps) {
    return (
        <UserContext.Provider value={user}>
            {children}
        </UserContext.Provider>
    );
}

export function useCurrentUser() {
    const user = useContext(UserContext);

    if (!user) {
        throw new Error(
            "useCurrentUser must be used within UserProvider."
        );
    }

    return user;
}