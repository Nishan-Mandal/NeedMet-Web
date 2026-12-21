import { createContext, useContext, useEffect, useState } from "react";
import { auth } from "../firebase/firebaseConfig.js";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { getUserByUid, isAdminUser, isStaffUser } from "../services/firebase/firestore/userService.js";
import { Loader } from "../components";

const defaultAuthContextValue = {
  currentUser: null,
  userData: null,
  userLoggedIn: false,
  isAdmin: false,
  isStaff: false,
  loading: true,
  logout: async () => {},
};

const AuthContext = createContext(defaultAuthContextValue);

export function useAuth() {
  const context = useContext(AuthContext);
  return context || defaultAuthContextValue;
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = async () => {
    try {
      setCurrentUser(null);
      setUserData(null);
      await signOut(auth);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
        try {
          if (user) {
            setCurrentUser(user);
            const firestoreUser = await getUserByUid(user.uid);
            setUserData(firestoreUser);
          } else {
            setCurrentUser(null);
            setUserData(null);
          }
        } catch (error) {
          console.error(error);
        } finally {
          setLoading(false);
        }
      }
    );

    return unsubscribe;
  }, []);

  const isAdmin = isAdminUser(userData);
  const isStaff = isStaffUser(userData);

  const value = {
    currentUser,
    userData,
    userLoggedIn: !!currentUser,
    isAdmin,
    isStaff,
    loading,
    logout,
  };

  if (loading) {
    return <Loader />;
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export default useAuth;
