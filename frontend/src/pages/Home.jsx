import { selectChat } from "../redux/store";
import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { googleLogin } from "../utils/firebase";
import api from "../utils/axios";
import { getCurrentUser, loadChats } from "../features/getCurrentUser";
import { update } from "../redux/store";
import { ThemeSwitch } from "../components/Theme";
import Sidebar from "../components/Sidebar";
import ChatArea from "../components/ChatArea";
import ArtifactPanel from "../components/ArtifactPanel";
import BillingDrawer from "../components/BillingDrawer";
export default function Home() {
  const { user, artifact, error } = useSelector(selectChat);
  const dispatch = useDispatch(),
    [credits, setBillingDrawer] = useState(false),
    [loading, setLoading] = useState(true);
  useEffect(() => {
    dispatch(getCurrentUser())
      .catch((e) => {
        if (e.response?.status !== 401)
          dispatch(update({ error: "Could not reach the sign-in service." }));
      })
      .finally(() => setLoading(false));
  }, []);
  useEffect(() => {
    if (user)
      dispatch(loadChats()).catch(() =>
        dispatch(update({ error: "Could not load conversations" })),
      );
  }, [user?._id]);
  async function login(demo) {
    try {
      const { data } = await api.post(
        "/auth/login",
        demo ? { demo: true } : await googleLogin(),
      );
      dispatch(update({ user: data, error: "" }));
    } catch (e) {
      dispatch(update({ error: e.response?.data?.message || e.message }));
    }
  }
  if (loading) return <div className="welcome">Opening Syntra AI…</div>;
  if (!user)
    return (
      <div className="overlay sign-in">
        <ThemeSwitch />
        <section>
          <img className="symbol" src="/syntra.svg" alt="" />
          <h1>Syntra AI</h1>
          <p>Sign in to your AI workspace.</p>
          {import.meta.env.VITE_FIREBASE_API_KEY && (
            <button className="google" onClick={() => login(false)}>
              Continue with Google
            </button>
          )}
          {import.meta.env.VITE_DEMO_MODE === "true" && (
            <button className="primary" onClick={() => login(true)}>
              Local demo
            </button>
          )}
          {error && <p role="alert">{error}</p>}
        </section>
      </div>
    );
  return (
    <>
      <Sidebar onCredits={() => setBillingDrawer(true)} />
      <ChatArea />
      {artifact && <ArtifactPanel files={artifact} />}
      {credits && <BillingDrawer close={() => setBillingDrawer(false)} />}
    </>
  );
}
