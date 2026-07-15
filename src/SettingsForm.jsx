import React, { useState, useMemo } from "react";
import { Check, AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react";

const FONTS = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap');
`;

const TIMEZONES = [
  "UTC",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "Europe/London",
  "Europe/Berlin",
  "Africa/Nairobi",
  "Asia/Dubai",
  "Asia/Kolkata",
  "Asia/Tokyo",
  "Australia/Sydney",
];

const initialValues = {
  fullName: "",
  username: "",
  email: "",
  bio: "",
  password: "",
  confirmPassword: "",
  timezone: "",
  notifyEmail: true,
  notifySms: false,
  notifyProduct: true,
};

function validate(values) {
  const errors = {};

  if (!values.fullName.trim()) errors.fullName = "Enter your full name.";
  else if (values.fullName.trim().length < 2)
    errors.fullName = "Name must be at least 2 characters.";

  if (!values.username.trim()) errors.username = "Choose a username.";
  else if (!/^[a-zA-Z0-9_]{3,20}$/.test(values.username))
    errors.username = "3–20 characters, letters, numbers, underscores only.";

  if (!values.email.trim()) errors.email = "Enter your email address.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email))
    errors.email = "That doesn't look like a valid email.";

  if (values.bio.length > 160)
    errors.bio = `Keep it under 160 characters (${values.bio.length}/160).`;

  const wantsPasswordChange = values.password.length > 0 || values.confirmPassword.length > 0;
  if (wantsPasswordChange) {
    if (values.password.length < 8) errors.password = "Use at least 8 characters.";
    else if (!/[A-Z]/.test(values.password) || !/[a-z]/.test(values.password) || !/[0-9]/.test(values.password))
      errors.password = "Mix uppercase, lowercase, and a number.";

    if (!values.confirmPassword) errors.confirmPassword = "Confirm your new password.";
    else if (values.confirmPassword !== values.password)
      errors.confirmPassword = "Passwords don't match.";
  }

  if (!values.timezone) errors.timezone = "Select a timezone.";

  return errors;
}

const SECTION_FIELDS = {
  profile: ["fullName", "username", "email", "bio"],
  security: ["password", "confirmPassword"],
  preferences: ["timezone"],
};

function StatusDot({ state }) {
  const color =
    state === "valid" ? "var(--accent)" : state === "invalid" ? "var(--error)" : "var(--rail)";
  return (
    <span
      style={{
        position: "relative",
        zIndex: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: 18,
        height: 18,
        borderRadius: "50%",
        background: "var(--surface)",
        border: `1.5px solid ${color}`,
        flexShrink: 0,
        transition: "border-color 200ms ease",
      }}
    >
      {state === "valid" && (
        <Check size={11} strokeWidth={3} color="var(--accent)" style={{ animation: "pop 220ms ease" }} />
      )}
      {state === "invalid" && (
        <span style={{ width: 4, height: 4, borderRadius: "50%", background: "var(--error)" }} />
      )}
    </span>
  );
}

function Field({ id, label, state, error, hint, children, optional }) {
  return (
    <div style={{ display: "flex", gap: 12, position: "relative" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 3 }}>
        <StatusDot state={state} />
      </div>
      <div style={{ flex: 1, paddingBottom: 22 }}>
        <label
          htmlFor={id}
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontFamily: "Inter, sans-serif",
            fontSize: 13,
            fontWeight: 600,
            color: "var(--ink)",
            marginBottom: 6,
            letterSpacing: "0.01em",
          }}
        >
          <span>{label}</span>
          {optional && (
            <span style={{ fontWeight: 400, color: "var(--muted)", fontSize: 12 }}>optional</span>
          )}
        </label>
        {children}
        <div style={{ minHeight: 18, marginTop: 6 }}>
          {error ? (
            <p
              role="alert"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 5,
                fontFamily: "Inter, sans-serif",
                fontSize: 12.5,
                color: "var(--error)",
                margin: 0,
                animation: "slideIn 150ms ease",
              }}
            >
              <AlertCircle size={13} style={{ flexShrink: 0 }} />
              {error}
            </p>
          ) : hint ? (
            <p
              style={{
                fontFamily: "IBM Plex Mono, monospace",
                fontSize: 11.5,
                color: "var(--muted)",
                margin: 0,
              }}
            >
              {hint}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

const inputBase = {
  width: "100%",
  boxSizing: "border-box",
  fontFamily: "Inter, sans-serif",
  fontSize: 14.5,
  color: "var(--ink)",
  background: "var(--surface)",
  border: "1px solid var(--border)",
  borderRadius: 8,
  padding: "10px 12px",
  outline: "none",
  transition: "border-color 150ms ease, box-shadow 150ms ease",
};

function useFocusRing() {
  return {
    onFocus: (e) => {
      e.target.style.borderColor = "var(--accent)";
      e.target.style.boxShadow = "0 0 0 3px var(--accent-soft)";
    },
    onBlurStyle: (e) => {
      e.target.style.borderColor = "var(--border)";
      e.target.style.boxShadow = "none";
    },
  };
}

export default function SettingsForm() {
  const [values, setValues] = useState(initialValues);
  const [touched, setTouched] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [savedAt, setSavedAt] = useState(null);
  const focusRing = useFocusRing();

  const errors = useMemo(() => validate(values), [values]);

  const fieldState = (name) => {
    if (!touched[name]) return "idle";
    return errors[name] ? "invalid" : "valid";
  };

  const sectionState = (section) => {
    const fields = SECTION_FIELDS[section];
    const anyTouched = fields.some((f) => touched[f]);
    if (!anyTouched) return "idle";
    const anyError = fields.some((f) => errors[f]);
    const allTouched = fields.every((f) => touched[f] || (f !== "fullName" && f !== "username" && f !== "email" && f !== "timezone" && !values[f]));
    if (anyError) return "invalid";
    return allTouched ? "valid" : "idle";
  };

  function handleChange(e) {
    const { name, type, value, checked } = e.target;
    setValues((v) => ({ ...v, [name]: type === "checkbox" ? checked : value }));
  }

  function handleBlur(e) {
    setTouched((t) => ({ ...t, [e.target.name]: true }));
    focusRing.onBlurStyle(e);
  }

  function handleSubmit(e) {
    e.preventDefault();
    const allTouched = Object.keys(values).reduce((acc, k) => ({ ...acc, [k]: true }), {});
    setTouched(allTouched);
    const currentErrors = validate(values);
    if (Object.keys(currentErrors).length > 0) return;

    setSubmitting(true);
    setSavedAt(null);
    setTimeout(() => {
      setSubmitting(false);
      setSavedAt(new Date());
    }, 900);
  }

  const errorCount = Object.keys(errors).filter((k) => touched[k]).length;
  const attemptedSubmit = Object.values(touched).filter(Boolean).length > 0;

  return (
    <div
      style={{
        "--bg": "#F3F1EC",
        "--surface": "#FFFFFF",
        "--ink": "#1B1D1B",
        "--muted": "#6E6A61",
        "--accent": "#35513F",
        "--accent-soft": "#E7EEE8",
        "--error": "#A6362C",
        "--error-soft": "#F5E6E3",
        "--border": "#E1DDD3",
        "--rail": "#D7D2C4",
        background: "var(--bg)",
        padding: "40px 20px",
        minHeight: "100%",
        fontFamily: "Inter, sans-serif",
      }}
    >
      <style>{`
        ${FONTS}
        @keyframes pop { from { transform: scale(0.4); opacity: 0; } to { transform: scale(1); opacity: 1; } }
        @keyframes slideIn { from { opacity: 0; transform: translateY(-3px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes spin { to { transform: rotate(360deg); } }
        @media (prefers-reduced-motion: reduce) {
          * { animation: none !important; transition: none !important; }
        }
        input::placeholder, textarea::placeholder { color: #A8A296; }
        select { appearance: none; background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='10' height='6'><path d='M0 0l5 6 5-6z' fill='%236E6A61'/></svg>"); background-repeat: no-repeat; background-position: right 12px center; }
        input[type=checkbox] { accent-color: #35513F; width: 16px; height: 16px; }
      `}</style>

      <form
        onSubmit={handleSubmit}
        noValidate
        style={{
          maxWidth: 560,
          margin: "0 auto",
          background: "var(--surface)",
          border: "1px solid var(--border)",
          borderRadius: 14,
          overflow: "hidden",
        }}
      >
        {/* Header */}
        <div style={{ padding: "28px 32px 20px", borderBottom: "1px solid var(--border)" }}>
          <h1
            style={{
              fontFamily: "Fraunces, serif",
              fontWeight: 500,
              fontSize: 26,
              color: "var(--ink)",
              margin: "0 0 4px",
              letterSpacing: "-0.01em",
            }}
          >
            Account settings
          </h1>
          <p style={{ fontSize: 13.5, color: "var(--muted)", margin: 0 }}>
            Update your profile, security, and notification preferences.
          </p>

          {attemptedSubmit && errorCount > 0 && (
            <div
              role="status"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginTop: 16,
                padding: "10px 14px",
                background: "var(--error-soft)",
                border: "1px solid #E5C2BB",
                borderRadius: 8,
                fontSize: 13,
                color: "var(--error)",
              }}
            >
              <AlertCircle size={15} style={{ flexShrink: 0 }} />
              {errorCount} {errorCount === 1 ? "field needs" : "fields need"} attention before you can save.
            </div>
          )}

          {savedAt && (
            <div
              role="status"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginTop: 16,
                padding: "10px 14px",
                background: "var(--accent-soft)",
                border: "1px solid #C7D6CB",
                borderRadius: 8,
                fontSize: 13,
                color: "var(--accent)",
              }}
            >
              <Check size={15} style={{ flexShrink: 0 }} />
              Settings saved.
            </div>
          )}
        </div>

        {/* Body with status rail */}
        <div style={{ position: "relative", padding: "26px 32px 6px" }}>
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              left: 40.5,
              top: 26,
              bottom: 6,
              width: 1,
              background: "var(--rail)",
            }}
          />

          {/* Profile */}
          <SectionLabel title="Profile" state={sectionState("profile")} />

          <Field id="fullName" label="Full name" state={fieldState("fullName")} error={touched.fullName ? errors.fullName : null}>
            <input
              id="fullName"
              name="fullName"
              type="text"
              placeholder="Amara Okafor"
              value={values.fullName}
              onChange={handleChange}
              onBlur={handleBlur}
              onFocus={focusRing.onFocus}
              style={inputBase}
            />
          </Field>

          <Field id="username" label="Username" state={fieldState("username")} error={touched.username ? errors.username : null} hint="Shown on your public profile.">
            <input
              id="username"
              name="username"
              type="text"
              placeholder="amara_o"
              value={values.username}
              onChange={handleChange}
              onBlur={handleBlur}
              onFocus={focusRing.onFocus}
              style={inputBase}
            />
          </Field>

          <Field id="email" label="Email address" state={fieldState("email")} error={touched.email ? errors.email : null}>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="amara@example.com"
              value={values.email}
              onChange={handleChange}
              onBlur={handleBlur}
              onFocus={focusRing.onFocus}
              style={inputBase}
            />
          </Field>

          <Field
            id="bio"
            label="Bio"
            optional
            state={values.bio ? fieldState("bio") : "idle"}
            error={touched.bio ? errors.bio : null}
            hint={!errors.bio ? `${values.bio.length}/160 characters` : null}
          >
            <textarea
              id="bio"
              name="bio"
              rows={3}
              placeholder="A short line about what you do."
              value={values.bio}
              onChange={handleChange}
              onBlur={handleBlur}
              onFocus={focusRing.onFocus}
              style={{ ...inputBase, resize: "vertical", fontFamily: "Inter, sans-serif" }}
            />
          </Field>

          {/* Security */}
          <SectionLabel title="Security" state={sectionState("security")} />

          <Field id="password" label="New password" optional state={values.password ? fieldState("password") : "idle"} error={touched.password ? errors.password : null} hint="At least 8 characters, with a mix of case and a number.">
            <div style={{ position: "relative" }}>
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Leave blank to keep current password"
                value={values.password}
                onChange={handleChange}
                onBlur={handleBlur}
                onFocus={focusRing.onFocus}
                style={{ ...inputBase, paddingRight: 40 }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                style={{
                  position: "absolute",
                  right: 8,
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "var(--muted)",
                  display: "flex",
                  padding: 4,
                }}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </Field>

          <Field id="confirmPassword" label="Confirm new password" optional state={values.confirmPassword ? fieldState("confirmPassword") : "idle"} error={touched.confirmPassword ? errors.confirmPassword : null}>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type={showPassword ? "text" : "password"}
              placeholder="Repeat new password"
              value={values.confirmPassword}
              onChange={handleChange}
              onBlur={handleBlur}
              onFocus={focusRing.onFocus}
              style={inputBase}
            />
          </Field>

          {/* Preferences */}
          <SectionLabel title="Preferences" state={sectionState("preferences")} />

          <Field id="timezone" label="Timezone" state={fieldState("timezone")} error={touched.timezone ? errors.timezone : null}>
            <select
              id="timezone"
              name="timezone"
              value={values.timezone}
              onChange={handleChange}
              onBlur={handleBlur}
              onFocus={focusRing.onFocus}
              style={inputBase}
            >
              <option value="" disabled>
                Select your timezone
              </option>
              {TIMEZONES.map((tz) => (
                <option key={tz} value={tz}>
                  {tz.replace("_", " ")}
                </option>
              ))}
            </select>
          </Field>

          <Field id="notifications" label="Notifications">
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {[
                { name: "notifyEmail", label: "Email me about account activity" },
                { name: "notifySms", label: "Text me for security alerts" },
                { name: "notifyProduct", label: "Send me product updates" },
              ].map((opt) => (
                <label key={opt.name} style={{ display: "flex", alignItems: "center", gap: 9, fontSize: 13.5, color: "var(--ink)", cursor: "pointer" }}>
                  <input type="checkbox" name={opt.name} checked={values[opt.name]} onChange={handleChange} />
                  {opt.label}
                </label>
              ))}
            </div>
          </Field>
        </div>

        {/* Footer */}
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: 10,
            padding: "18px 32px",
            borderTop: "1px solid var(--border)",
            background: "#FAF9F6",
          }}
        >
          <button
            type="button"
            onClick={() => {
              setValues(initialValues);
              setTouched({});
              setSavedAt(null);
            }}
            style={{
              fontFamily: "Inter, sans-serif",
              fontSize: 13.5,
              fontWeight: 500,
              color: "var(--muted)",
              background: "none",
              border: "1px solid var(--border)",
              borderRadius: 8,
              padding: "9px 18px",
              cursor: "pointer",
            }}
          >
            Reset
          </button>
          <button
            type="submit"
            disabled={submitting}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              fontFamily: "Inter, sans-serif",
              fontSize: 13.5,
              fontWeight: 600,
              color: "#fff",
              background: "var(--accent)",
              border: "1px solid var(--accent)",
              borderRadius: 8,
              padding: "9px 20px",
              cursor: submitting ? "default" : "pointer",
              opacity: submitting ? 0.85 : 1,
            }}
          >
            {submitting && <Loader2 size={14} style={{ animation: "spin 700ms linear infinite" }} />}
            {submitting ? "Saving…" : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
}

function SectionLabel({ title, state }) {
  const color = state === "invalid" ? "var(--error)" : state === "valid" ? "var(--accent)" : "var(--muted)";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16, marginTop: 4 }}>
      <div
        style={{
          position: "relative",
          zIndex: 1,
          width: 18,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <span style={{ width: 6, height: 6, borderRadius: "50%", background: color }} />
      </div>
      <h2
        style={{
          fontFamily: "Fraunces, serif",
          fontWeight: 500,
          fontSize: 15,
          color: "var(--ink)",
          margin: 0,
          letterSpacing: "0.01em",
        }}
      >
        {title}
      </h2>
    </div>
  );
}
