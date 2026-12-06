const serviceForm = document.getElementById('form');
const statusMessage = document.getElementById('form-status');
let turnstileToken = "";

if (serviceForm) {
    serviceForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        const button = document.getElementById('submitBtn');

        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const details = document.getElementById('details').value.trim();

        if (!name || !email || !details) {
            statusMessage.textContent = 'Please fill in the required fields.';
            return;
        }

        if (!turnstileToken) {
            statusMessage.textContent =
                'Please complete the human verification.';
            return;
        }

        button.classList.add('loading');
        button.disabled = true;

        console.log("before data collection");
        const data = {
            name: name,
            email: email,
            details: details,

            turnstileToken
        };
        console.log("after data collection");

        try {
            const response = await fetch("https://pinspector-messenger.thesolodevelopers.workers.dev/", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(data)
            });
            console.log("f post after");

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || "Failed to submit the request.");
            }

            statusMessage.textContent = `Thanks, ${name}! The message has been sent`;

            button.classList.remove('loading');
            button.disabled = false;

            serviceForm.reset();
            turnstileToken = "";
            turnstile.reset();
            alert(`Thank you ${name}! The message has been sent.`);

        } catch (error) {
            console.error(error);

            button.classList.remove('loading');
            button.disabled = false;

            statusMessage.textContent = "Unable to send your message. Error: " + (error.message || "An unexpected error occurred.");
            alert(error.message || "An error occurred while sending your message. Please try again.");
        }
    });
}


function onTurnstileSuccess(token) {
    turnstileToken = token;
}

function onTurnstileExpired() {
    turnstileToken = "";
}

function onTurnstileError() {
    turnstileToken = "";
}