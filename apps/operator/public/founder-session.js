const form = document.getElementById("founder-login");
const message = document.getElementById("founder-message");
async function session(action, data, button) {
	button.disabled = true;
	message.textContent = action === "login" ? "Signing in…" : "Signing out…";
	try {
		const response = await fetch(`/founder/${action}`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(data),
		});
		if (!response.ok) throw Error("Session unavailable");
		location.replace("/founder");
	} catch {
		message.textContent =
			action === "login"
				? "Sign-in failed. Check the founder key and try again."
				: "Sign-out failed. Try again.";
		button.disabled = false;
		button.focus();
	}
}
form?.addEventListener("submit", (event) => {
	event.preventDefault();
	const field = document.getElementById("founder-key");
	const data = { token: field.value.trim() };
	form.reset();
	session("login", data, form.querySelector("button"));
});
const signOut = document.getElementById("founder-sign-out");
signOut?.addEventListener("click", () => session("logout", {}, signOut));

// A restored history entry must recheck server authorization before displaying data.
if (signOut) {
	window.addEventListener("pagehide", () => {
		document.body.hidden = true;
	});
	window.addEventListener("pageshow", (event) => {
		if (event.persisted) location.reload();
	});
}
