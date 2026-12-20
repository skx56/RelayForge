import { selectChat } from "../redux/store";
import React from "react";
import {
  PanelLeft,
  Plus,
  MessageSquare,
  LogOut,
  Coins,
  Trash2,
  SquarePen,
} from "lucide-react";
import { useSelector, useDispatch } from "react-redux";
import { reset, update, select } from "../redux/store";
import api from "../utils/axios";
import { loadChats } from "../features/getCurrentUser";
export default function Sidebar({ onCredits }) {
  const { user, conversations, collapsed, selected, busy } =
    useSelector(selectChat);
  const dispatch = useDispatch();
  function open(chat) {
    dispatch(select(chat));
    if (innerWidth < 800) dispatch(update({ collapsed: true }));
  }
  async function remove(chat) {
    if (!confirm("Delete this conversation?")) return;
    try {
      await api.delete("/chat/delete-conversation/" + chat._id);
      if (chat._id === selected?._id) open(null);
      await dispatch(loadChats());
    } catch {
      dispatch(update({ error: "Could not delete conversation" }));
    }
  }
  return (
    <aside className={collapsed ? "small" : ""}>
      <header>
        <button
          aria-label="Toggle sidebar"
          onClick={() => dispatch(update({ collapsed: !collapsed }))}
        >
          <PanelLeft />
        </button>
        {!collapsed && (
          <>
            <strong>
              <img src="/syntra.svg" alt="" />
              Syntra AI
            </strong>
            <small>{user.plan}</small>
            <button
              disabled={busy}
              aria-label="New conversation"
              onClick={() => open(null)}
            >
              <SquarePen />
            </button>
          </>
        )}
      </header>
      <button
        aria-label="New chat"
        className="primary"
        disabled={busy}
        onClick={() => open(null)}
      >
        <Plus />
        {!collapsed && "New Chat"}
      </button>
      {!collapsed && (
        <label>
          {conversations.length ? "RECENTS" : "NO RECENT CONVERSATIONS"}
        </label>
      )}
      <nav>
        {conversations.map((chat) => (
          <div
            key={chat._id}
            className={selected?._id === chat._id ? "selected" : ""}
          >
            <button
              title={chat.title}
              disabled={busy}
              onClick={() => open(chat)}
            >
              <MessageSquare />
              {!collapsed && <span>{chat.title}</span>}
            </button>
            {!collapsed && (
              <button
                disabled={busy}
                aria-label="Delete conversation"
                onClick={() => remove(chat)}
              >
                <Trash2 />
              </button>
            )}
          </div>
        ))}
      </nav>
      <footer>
        {user.avatar ? (
          <img src={user.avatar} referrerPolicy="no-referrer" />
        ) : (
          <b>{user.name?.[0]}</b>
        )}
        {!collapsed && (
          <span>
            {user.name}
            <br />
            <em>{user.plan} Plan</em>
          </span>
        )}
        <button onClick={onCredits} title="Credits">
          <Coins color="var(--gold)" />
          {!collapsed && user.credits}
        </button>
        <button
          disabled={busy}
          title="Log out"
          onClick={async () => {
            try {
              await api.post("/auth/logout");
              dispatch(reset());
            } catch {
              dispatch(update({ error: "Logout failed" }));
            }
          }}
        >
          <LogOut />
        </button>
      </footer>
    </aside>
  );
}
