import React, {createContext} from "react";
export const AuthContext = createContext({ 
    authState: {
        Token_user: '',
        signedIn: false
    }, 
    setAuthState: () => {} 
});