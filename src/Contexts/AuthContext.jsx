/* eslint-disable react/prop-types */
import React, { createContext, useContext, useState } from "react";
import { auth, googleProvider, db } from "../../firebase.config";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import Alert from "../components/Alert";

const AuthContext = createContext();

function AuthProvider({ children }) {
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [userName, setUserName] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState("");
  const navigate = useNavigate();
  const [openLogin, setOpenLogin] = useState(false);
  const [openSignUp, setOpenSignUp] = useState(false);
  const [blurBg, setBlurBg] = useState(false);
  const [openInputs, setOpenInputs] = useState(false);
  const [logInEmail, setLogInEmail] = useState("");
  const [logInPassword, setLogInPassword] = useState("");
  const [alertMessage, setAlertMessage] = useState("");
  const [darkmode, setDarkmode] = useState(false);

  // ------------------ SIGN UP WITH EMAIL ------------------
  const createAccount = async () => {
    setIsLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      setIsAuthenticated(true);
      const newUser = userCredential.user;

      // ✅ Removed password storage (Firebase Auth already handles securely)
      await setDoc(doc(db, "users", newUser.uid), {
        email: newUser.email,
        name: userName,
      });

      setUser(newUser);
      navigate("/dashboard");

      const userDocRef = doc(db, "users", newUser.uid);
      const userDoc = await getDoc(userDocRef);
      if (userDoc.exists()) {
        console.log("User data:", userDoc.data());
      }

      setAlertMessage("Sign up successful");
    } catch (err) {
      console.error("Sign Up Error:", err.message);
      setAlertMessage("Sign up failed: " + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // ------------------ GOOGLE SIGN IN ------------------
  const createAccountWithGoogle = async () => {
    setIsLoading(true);
    try {
      const userCredential = await signInWithPopup(auth, googleProvider);
      const newUser = userCredential.user;

      // 🚫 Removed prompt() (blocking); use UI input instead
      // Example: selectedMonth can be set via a modal or UI component
      setSelectedMonth("");

      await setDoc(doc(db, "users", newUser.uid), {
        email: newUser.email,
        name: userName,
      });

      setUser(newUser);
      setIsAuthenticated(true);
      navigate("/dashboard");

      const userDocRef = doc(db, "users", newUser.uid);
      const userDoc = await getDoc(userDocRef);
      if (userDoc.exists()) {
        console.log("User data:", userDoc.data());
      }

      setAlertMessage("Google sign-in successful");
    } catch (err) {
      console.error("Google Sign-In Error:", err.message);
      setAlertMessage("Google sign-in failed: " + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // ------------------ NAME HANDLER ------------------
  const handleSetName = (e) => {
    const value = e.target.value;
    const capitalizedValue =
      value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
    setUserName(capitalizedValue);
    setBlurBg(true);
    setOpenInputs(true);
  };

  // ------------------ LOGOUT ------------------
  const logOut = async () => {
    setIsLoading(true);
    try {
      await signOut(auth);
      setUser(null);
      setIsAuthenticated(false);
      setSelectedMonth("");
      setAlertMessage("You have successfully logged out.");
      navigate("/");
    } catch (err) {
      console.error("Logout Error:", err.message);
      setAlertMessage("Logout failed: " + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // ------------------ LOGIN ------------------
  const logIn = async () => {
    setIsLoading(true);
    try {
      await signInWithEmailAndPassword(auth, logInEmail, logInPassword);
      setIsAuthenticated(true);
      setUser(auth.currentUser);

      // 🚫 Removed blocking prompt() for month
      setSelectedMonth("");

      navigate("/dashboard");
      setAlertMessage("Login successful");
    } catch (err) {
      console.error("Login Error:", err.message);
      setAlertMessage("Login failed: " + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // ------------------ DARK MODE TOGGLE ------------------
  const handleToggleDarkmode = () => {
    setDarkmode((prev) => !prev); // ✅ safer functional update
  };

  return (
    <AuthContext.Provider
      value={{
        email,
        setEmail,
        password,
        setPassword,
        userName,
        setUserName,
        user,
        setUser,
        isAuthenticated,
        setIsAuthenticated,
        createAccount,
        createAccountWithGoogle,
        logOut,
        logIn,
        logInEmail,
        setLogInEmail,
        logInPassword,
        setLogInPassword,
        selectedMonth,
        setSelectedMonth,
        handleSetName,
        openLogin,
        setOpenLogin,
        blurBg,
        setBlurBg,
        openInputs,
        setOpenInputs,
        openSignUp,
        setOpenSignUp,
        alertMessage,
        setAlertMessage,
        isLoading,
        setIsLoading,
        darkmode,
        setDarkmode,
        handleToggleDarkmode,
      }}
    >
      {/* Global Alert */}
      <Alert message={alertMessage} clearMessage={() => setAlertMessage("")} />
      {children}
    </AuthContext.Provider>
  );
}

function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

export { AuthProvider, useAuth };
