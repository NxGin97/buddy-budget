export function getFirebaseErrorMessage(error: unknown) {
    if (typeof error === "object" &&
        error != null &&
        "code" in error && 
        typeof error.code === "string"
    ) {
        switch (error.code) {
            case "auth/invalid-email":
                return "Invalid email.";
            case "auth/invalid-credential":
                return "Incorrect email or password.";
            case "auth/user-not-found":
                return "Invalid email.";
            case "auth/wrong-password":
                return "Incorrect email or password."
            case "auth/too-many-requests":
                return "Too many attempts. Please try again later.";
            default:
                return "Failed to sign in. Please try again.";
        }
    }
}
//used to setErrorMessage(getFirebaseErrorMessage(error)); 
// used when handling email and password login, and other provider login.
//{errorMessage && (<p className="text-red-500 text-sm mb-2">{errorMessage}</p>)} A
// put after inputs in the login form. 