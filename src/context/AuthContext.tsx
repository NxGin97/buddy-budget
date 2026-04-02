import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
  User,
  updateProfile,
} from "firebase/auth";
import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import { auth, db } from "../config/firebase";
import {
  doc,
  setDoc,
  getDoc,
  collection,
  query,
  where,
	addDoc,
  getDocs,
  updateDoc,
  arrayUnion,
  serverTimestamp,
} from "firebase/firestore";
import * as LocalAuthentication from "expo-local-authentication";
import * as SecureStore from "expo-secure-store";

type AuthContextType = {
  currentUser: User | null;
  username: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, username: string) => Promise<void>;
  logout: () => Promise<void>;
  biometricEnabled: boolean;
  enableBiometric: () => Promise<void>;
  verifyBiometric: () => Promise<boolean>;
  sendInvite: (inviteUsername: string) => Promise<string>;
  acceptInvite: (inviteCode: string) => Promise<void>;
  rejectInvite: (inviteCode: string) => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [username, setUsername] = useState<string | null>(null);
  const [isUnlocked, setIsUnlocked] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);

      if (user) {
        const userInfo = await getDoc(doc(db, "users", user.uid));
        if (userInfo.exists()) {
          setUsername(userInfo.data().username);
        }

        const biometric = await SecureStore.getItemAsync("biometric_enabled");
        setBiometricEnabled(biometric === "true");
      } else {
        setUsername(null);
      }
      setIsLoading(false);
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    const unlock = async () => {
      if (!currentUser) {
        setIsUnlocked(false);
        return;
      }

      if (!biometricEnabled) {
        setIsUnlocked(true);
        return;
      }

      let attempts = 0;
      //logic: user has three attempts to sign in with faceid before they are signed out
      while (attempts < 3) {
        const result = await LocalAuthentication.authenticateAsync({
          promptMessage: "Unlock with Face ID",
          fallbackLabel: "Use passcode",
        });
        if (result.success) {
          setIsUnlocked(true);
          return;
        }
        attempts++;
      }
      await signOut(auth);
      setIsUnlocked(false);
    };
    unlock();
  }, [currentUser, biometricEnabled]);

  async function login(email: string, password: string) {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  }

  async function signup(email: string, password: string, username: string) {
    //checks if username is already taken
    try {
      const usernameRef = collection(db, "users");
      const q = query(
        usernameRef,
        where("username_lower", "==", username.toLowerCase()),
      );
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        throw new Error("Username already taken");
      }

      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password,
      );

      await updateProfile(userCredential.user, { displayName: username });

      await setDoc(doc(db, "users", userCredential.user.uid), {
        username,
        username_lower: username.toLowerCase(),
        email,
        createdAt: serverTimestamp(),
        sharedWith: [],
      });
      setUsername(username);
    } catch (error) {
      throw error;
    }
  }

  async function logout() {
    await signOut(auth);
    setUsername(null);
    setBiometricEnabled(false);
    await SecureStore.deleteItemAsync("biometric_enabled");
  }

  //sorry needed to use ai for this as ive never used native biometrics before
  async function enableBiometric() {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();

    if (!hasHardware || !isEnrolled) {
      throw new Error("Biometrics not available");
    }

    await SecureStore.setItemAsync("biometric_enabled", "true");

    setBiometricEnabled(true);
  };

  const verifyBiometric = async (): Promise<boolean> => {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: "Verify your identity",
      fallbackLabel: "Use passcode",
    });

    return result.success;
  };

  async function sendInvite(inviteUsername: string): Promise<string> {
    if (!currentUser || !username) throw new Error("Not authenticated");

    const q = query(
      collection(db, "users"),
      where("username_lower", "==", inviteUsername.toLowerCase()),
    );

    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      throw new Error("user not found");
    }

    const targetUser = querySnapshot.docs[0];
    const toUid = targetUser.id;

    if (toUid === currentUser.uid) {
      throw new Error("You can't invite yourself.");
    }

    const inviteRef = await addDoc(collection(db, "invites"), {
      fromUid: currentUser.uid,
      fromUsername: username,
      toUid,
      toUsername: inviteUsername,
      status: "pending",
      createdAt: serverTimestamp(),
    });

    return inviteRef.id;
  };

  async function acceptInvite(inviteCode: string): Promise<void> {
    if (!currentUser) throw new Error("Not authenticated.");

    const inviteRef = doc(db, "invites", inviteCode);
    const inviteSnapshot = await getDoc(inviteRef);

    if (!inviteSnapshot.exists()) {
      throw new Error("Invite not found");
    }

    const invite = inviteSnapshot.data();

    if (invite.toUid !== currentUser.uid) {
      throw new Error("Not authroized");
    }

    if (invite.status !== "pending") {
      throw new Error("Invite already handled");
    }

    await Promise.all([
      updateDoc(doc(db, "users", currentUser.uid), {
        sharedWith: arrayUnion(invite.fromUid),
      }),
      updateDoc(doc(db, "users", invite.fromUid), {
        sharedWith: arrayUnion(currentUser.uid),
      }),
      updateDoc(inviteRef, {
        status: "accepted",
      }),
    ]);
  };

  async function rejectInvite(inviteId: string) {
    await updateDoc(doc(db, "invites", inviteId), {
      status: "rejected",
    });
  }

  if (isLoading) return null;
	// if (!isUnlocked && currentUser) return <LockScreen />; //make the lock screen

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        username,
        isLoading,
        login,
        signup,
        logout,
        biometricEnabled,
        enableBiometric,
        verifyBiometric,
        sendInvite,
        acceptInvite,
        rejectInvite,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }

  return context;
}
