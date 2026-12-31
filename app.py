import os
import time
import base64
from collections import namedtuple

import streamlit as st
from dotenv import load_dotenv

st.set_page_config(page_title="LawGlance", page_icon="⚖️", layout="wide")
load_dotenv()

# ----------------------------------------------------------------------------
# THEME: edit these values to re-color the UI (base colors live in
# .streamlit/config.toml; these cover the custom CSS on top).
# ----------------------------------------------------------------------------
THEME = {
    "bg": "#0B1220",
    "surface": "#131C2E",
    "surface_alt": "#1B2740",
    "accent": "#C9A24B",
    "accent_hover": "#E0B95F",
    "text": "#E8EAF0",
    "muted": "#9AA4B8",
    "border": "#27344F",
}

def add_custom_css(t=THEME):
    st.markdown(
        f"""
<style>
:root {{
  --bg: {t['bg']}; --surface: {t['surface']}; --surface-alt: {t['surface_alt']};
  --accent: {t['accent']}; --accent-hover: {t['accent_hover']};
  --text: {t['text']}; --muted: {t['muted']}; --border: {t['border']};
}}
.stApp {{ background: var(--bg); color: var(--text); }}
[data-testid="stSidebar"] {{ background: var(--surface); border-right: 1px solid var(--border); }}
[data-testid="stSidebar"] p, [data-testid="stSidebar"] li {{ color: var(--muted); font-size: 14px; }}
[data-testid="stSidebar"] h2 {{ color: var(--accent); }}

/* chat bubbles */
[data-testid="stChatMessage"] {{
  background: var(--surface); border: 1px solid var(--border);
  border-radius: 16px; padding: 14px 18px; margin-bottom: 12px;
}}
[data-testid="stChatMessage"]:has([data-testid="stChatMessageAvatarUser"]) {{
  background: var(--surface-alt);
}}

/* chat input */
[data-testid="stChatInput"] {{
  background: var(--surface); border: 1px solid var(--border); border-radius: 16px;
}}
[data-testid="stChatInput"]:focus-within {{ border-color: var(--accent); }}

/* buttons */
.stButton > button {{
  background: var(--accent); color: #0B1220; font-weight: 600;
  border: none; border-radius: 20px; padding: 8px 20px; transition: background .2s;
}}
.stButton > button:hover {{ background: var(--accent-hover); color: #0B1220; }}

/* expanders (citations) */
[data-testid="stExpander"] {{ border: 1px solid var(--border); border-radius: 12px; background: var(--surface); }}

a {{ color: var(--accent) !important; }}
.st-title {{
  display: flex; align-items: center; gap: 14px; margin: 8px 0 20px;
  font-weight: 700; font-size: 1.6rem; color: var(--text);
}}
.st-title .logo {{ height: 34px; }}
</style>
""",
        unsafe_allow_html=True,
    )

add_custom_css()

# ----------------------------------------------------------------------------
# Backend: uses the real LangGraph agent if present, else a demo responder so
# the UI runs with no API keys, Redis or Chroma.
# ----------------------------------------------------------------------------
Citation = namedtuple("Citation", "number label snippet source")

try:
    from backend.retrieval import agent_invoke  # real RAG backend (optional)
    HAS_BACKEND = True
except Exception:
    HAS_BACKEND = False

def get_answer(prompt: str, thread_id: str):
    if HAS_BACKEND:
        result, citations, _ = agent_invoke(prompt, session_id=thread_id)
        return result, citations
    demo = (
        "This is a demo response, so the UI is running without the RAG backend. "
        "Article 21 of the Constitution protects life and personal liberty [1]."
    )
    cites = [Citation(1, "Constitution of India, Art. 21",
                      "No person shall be deprived of his life or personal liberty "
                      "except according to procedure established by law.", "")]
    return demo, cites

def render_citations(citations):
    for c in citations:
        with st.expander(f"[{c.number}] {c.label}"):
            st.text(c.snippet)
            if c.source:
                st.markdown(f"[Source]({c.source})")
    if citations:
        st.caption("Bracketed citations are verified against retrieved passages.")

# ----------------------------------------------------------------------------
# Header
# ----------------------------------------------------------------------------
logo_path = "logo/logo.png"
if os.path.exists(logo_path):
    with open(logo_path, "rb") as f:
        enc = base64.b64encode(f.read()).decode()
    st.markdown(
        f'<div class="st-title"><img class="logo" src="data:image/png;base64,{enc}">'
        f"<span>LawGlance · AI Legal Assistant</span></div>",
        unsafe_allow_html=True,
    )
else:
    st.markdown('<div class="st-title"><span>⚖️ LawGlance · AI Legal Assistant</span></div>',
                unsafe_allow_html=True)

# ----------------------------------------------------------------------------
# Sidebar
# ----------------------------------------------------------------------------
st.sidebar.header("About LawGlance")
st.sidebar.markdown(
    "**LawGlance** is a free, open-source AI legal assistant that helps answer legal questions.\n\n"
    "_Disclaimer_: This tool is in its pilot phase, and responses may not be 100% accurate."
)
if st.sidebar.button("New chat"):
    st.session_state.clear()
    st.rerun()

# ----------------------------------------------------------------------------
# Chat
# ----------------------------------------------------------------------------
if "thread_id" not in st.session_state:
    import uuid
    st.session_state.thread_id = str(uuid.uuid4())
if "messages" not in st.session_state:
    st.session_state.messages = []

for m in st.session_state.messages:
    with st.chat_message(m["role"]):
        st.markdown(m["content"])
        render_citations(m.get("citations", []))

prompt = st.chat_input("Have a legal question? Let's work through it.")

if prompt and prompt.strip():
    st.session_state.messages.append({"role": "user", "content": prompt})
    with st.chat_message("user"):
        st.markdown(prompt)

    with st.chat_message("assistant"):
        with st.spinner("Thinking..."):
            result, citations = get_answer(prompt, st.session_state.thread_id)

        def stream():
            for word in result.split():
                yield word + " "
                time.sleep(0.03)

        st.write_stream(stream())
        render_citations(citations)

    st.session_state.messages.append(
        {"role": "assistant", "content": result, "citations": citations}
    )
