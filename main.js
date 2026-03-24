import { Clerk } from '@clerk/clerk-js';

const clerkPubKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
const clerk = new Clerk(clerkPubKey);

async function initClerk() {
    await clerk.load();

    const loginButton = document.getElementById('login-button');
    const userButtonDiv = document.getElementById('user-button');

    if (clerk.user) {
        // Logged in
        if (loginButton) loginButton.style.display = 'none';
        if (userButtonDiv) {
            userButtonDiv.style.display = 'block';
            clerk.mountUserButton(userButtonDiv);
        }
    } else {
        // Logged out
        if (loginButton) {
            loginButton.style.display = 'block';
            loginButton.addEventListener('click', () => {
                clerk.openSignIn();
            });
        }
        if (userButtonDiv) userButtonDiv.style.display = 'none';
    }
}

initClerk();
