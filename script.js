// SUPABASE CONNECTION
const SUPABASE_URL = "https://stpkzsbtldctqqvjdedx.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN0cGt6c2J0bGRjdHFxdmpkZWR4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE5NDcxNTcsImV4cCI6MjA4NzUyMzE1N30.fc7fC9aEifRJfa_hdLfc1ZVDsXw57hedQRxd2We2uIE";

const { createClient } = supabase;
const supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Updated orphanages data with your provided links
const orphanages = [
    {
        name: "Aman Vedika",
        location: "Hyderabad, Telangana",
        image: "https://www.freepik.com/free-photos-vectors/orphan",
        link: "https://amanvedika.org/",
        description: "Providing care, education, and rehabilitation for orphaned and abandoned children. Facilities include shelter, nutritious food, medical care, and educational support."
    },
    {
        name: "Don Bosco Navajeevan Child Care Centre",
        location: "New Bhoiguda, Bhoiguda, Secunderabad - 500003",
        image: "https://images.unsplash.com/photo-1594708767771-a7502209ff51?w=400&h=300&fit=crop",
        link: "https://dbnjhyd.org/",
        description: "Comprehensive care facility offering shelter, education, vocational training, healthcare, and counseling services for children in need."
    },
    {
        name: "Anuraag Human Service",
        location: "Hyderabad, Telangana",
        image: "https://images.unsplash.com/photo-1542810634-71277ad95d5d?w=400&h=300&fit=crop",
        link: "https://www.anuraaghumanservice.org/",
        description: "Dedicated to the welfare of orphaned children with facilities including residential care, formal education, skill development programs, and healthcare support."
    },
    {
        name: "K.G.N.M. Trust (Delhi)",
        location: "Delhi NCR",
        image: "https://images.unsplash.com/photo-1524661135-423995f77d3a?w=400&h=300&fit=crop",
        link: "https://kgnmtdelhi.in/",
        description: "Providing holistic care including shelter, education, nutrition, medical facilities, and emotional support to orphaned and underprivileged children."
    },
    {
        name: "Aadarana",
        location: "Hyderabad, Telangana",
        image: "https://images.unsplash.com/photo-1516627145497-ae6968895b40?w=400&h=300&fit=crop",
        link: "https://aadarana.org/history/",
        description: "Committed to child welfare with facilities including residential care, quality education, healthcare, nutritious meals, and personality development programs."
    },
    {
        name: "Cherish Foundation",
        location: "Multiple locations across India",
        image: "https://images.unsplash.com/photo-1584827598684-53e3f183163c?w=400&h=300&fit=crop",
        link: "https://www.cherish-foundation.org/",
        description: "Working for orphaned and abandoned children through shelters, educational support, healthcare initiatives, and community-based rehabilitation programs."
    }
];

// Current user state
let currentUser = null;
let currentDonationType = null;

document.addEventListener("DOMContentLoaded", () => {
    // Get all sections and nav links
    const navLinks = document.querySelectorAll(".nav-link");
    const sections = document.querySelectorAll("section");
    
    // Function to show a specific section
    function showSection(sectionId) {
        // Hide all sections
        sections.forEach(section => {
            section.classList.remove("active-section");
        });
        
        // Show the selected section
        const targetSection = document.getElementById(sectionId);
        if (targetSection) {
            targetSection.classList.add("active-section");
        }
        
        // Update nav links active state
        navLinks.forEach(link => {
            link.classList.remove("active");
            if (link.dataset.page === sectionId) {
                link.classList.add("active");
            }
        });
    }
    
    // Navigation
    navLinks.forEach(link => {
        link.addEventListener("click", (e) => {
            e.preventDefault();
            const pageId = link.dataset.page;
            showSection(pageId);
        });
    });

    // Login to Donate button
    const loginToDonateBtn = document.getElementById("loginToDonateBtn");
    if (loginToDonateBtn) {
        loginToDonateBtn.addEventListener("click", (e) => {
            e.preventDefault();
            showSection("login-page");
        });
    }

    // Back to Join button
    const backToJoinBtn = document.getElementById("backToJoinBtn");
    if (backToJoinBtn) {
        backToJoinBtn.addEventListener("click", (e) => {
            e.preventDefault();
            showSection("join");
        });
    }

    // Load orphanages
    loadOrphanages();

    // Enrollment Form
    const enrollForm = document.getElementById("enrollForm");
    if (enrollForm) {
        enrollForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            
            const name = document.getElementById("name").value.trim();
            const location = document.getElementById("location").value.trim();
            const age = parseInt(document.getElementById("age").value);
            
            try {
                const { data, error } = await supabaseClient
                    .from("enrollments")
                    .insert([{ name, location, age }]);
                
                const messageDiv = document.getElementById("enrollmentMessage");
                
                if (error) {
                    console.error("Supabase Error:", error);
                    showMessage(messageDiv, "Error submitting enrollment: " + error.message, "error");
                } else {
                    showMessage(messageDiv, "Nearest orphanage has been notified successfully!", "success");
                    enrollForm.reset();
                    
                    // Simulate notifying orphanages
                    console.log(`Notifying orphanages near ${location} about ${name}, age ${age}`);
                }
            } catch (err) {
                console.error("Connection Error:", err);
                showMessage(document.getElementById("enrollmentMessage"), "Network error: Unable to connect to database", "error");
            }
        });
    }

    // Login Form (on the separate login page)
    const loginForm = document.getElementById("loginForm");
    if (loginForm) {
        loginForm.addEventListener("submit", (e) => {
            e.preventDefault();
            
            const username = document.getElementById("username").value.trim();
            const password = document.getElementById("password").value;
            
            // Simple login validation (accept any non-empty credentials for demo)
            if (username && password) {
                alert("Login successful! Welcome back, " + username + "!");
                
                // Set current user
                currentUser = { name: username, email: username + "@example.com" };
                
                // Go back to join page
                showSection("join");
                
                // Show donation section and hide login button
                document.getElementById("donationSection").style.display = "block";
                document.getElementById("loginToDonateBtn").style.display = "none";
                
                // Clear form
                loginForm.reset();
            } else {
                alert("Please enter username and password");
            }
        });
    }

    // Forgot password handler
    const forgotPassword = document.getElementById("forgotPassword");
    if (forgotPassword) {
        forgotPassword.addEventListener("click", (e) => {
            e.preventDefault();
            alert("Password reset link would be sent to your email!");
        });
    }

    // Sign up handler
    const signUp = document.getElementById("signUp");
    if (signUp) {
        signUp.addEventListener("click", (e) => {
            e.preventDefault();
            alert("Sign up functionality would be implemented here!");
        });
    }

    // Donation Buttons
    const donationBtns = document.querySelectorAll(".donation-btn");
    donationBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            if (!currentUser) {
                alert("Please login first to donate!");
                showSection("login-page");
                return;
            }
            
            currentDonationType = btn.dataset.type;
            const form = document.getElementById("donationForm");
            const title = document.getElementById("donationTypeTitle");
            const fundsFields = document.getElementById("fundsFields");
            const itemFields = document.getElementById("itemFields");
            
            title.textContent = `Donate ${currentDonationType.charAt(0).toUpperCase() + currentDonationType.slice(1)}`;
            
            if (currentDonationType === "funds") {
                fundsFields.style.display = "block";
                itemFields.style.display = "none";
            } else {
                fundsFields.style.display = "none";
                itemFields.style.display = "block";
            }
            
            form.style.display = "block";
        });
    });

    // Donation Form
    const donationForm = document.getElementById("donationForm");
    if (donationForm) {
        donationForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            
            const donorName = document.getElementById("donorName").value.trim();
            const donorEmail = document.getElementById("donorEmail").value.trim();
            const message = document.getElementById("message").value.trim();
            
            let donation = {
                donor_name: donorName,
                donor_email: donorEmail,
                donation_type: currentDonationType,
                message: message || null
            };
            
            if (currentDonationType === "funds") {
                donation.amount = parseFloat(document.getElementById("amount").value);
                donation.quantity = null;
            } else {
                donation.quantity = parseInt(document.getElementById("quantity").value);
                donation.amount = null;
            }
            
            try {
                const { data, error } = await supabaseClient
                    .from("donations")
                    .insert([donation]);
                
                const messageDiv = document.getElementById("donationMessage");
                
                if (error) {
                    console.error("Donation Error:", error);
                    showMessage(messageDiv, "Error submitting donation: " + error.message, "error");
                } else {
                    showMessage(messageDiv, "Thank you for your donation!", "success");
                    donationForm.reset();
                    donationForm.style.display = "none";
                }
            } catch (err) {
                console.error("Donation Error:", err);
                showMessage(document.getElementById("donationMessage"), "Error submitting donation", "error");
            }
        });
    }

    // Feedback Form
    const feedbackForm = document.getElementById("feedbackForm");
    if (feedbackForm) {
        feedbackForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            
            const email = document.getElementById("feedbackEmail").value.trim();
            const comment = document.getElementById("comment").value.trim();
            
            try {
                const { data, error } = await supabaseClient
                    .from("feedback")
                    .insert([{ email, comment }]);
                
                const messageDiv = document.getElementById("feedbackMessage");
                
                if (error) {
                    console.error("Feedback Error:", error);
                    showMessage(messageDiv, "Error submitting feedback: " + error.message, "error");
                } else {
                    showMessage(messageDiv, "Thank you for your feedback!", "success");
                    feedbackForm.reset();
                }
            } catch (err) {
                console.error("Feedback Error:", err);
                showMessage(document.getElementById("feedbackMessage"), "Error submitting feedback", "error");
            }
        });
    }
});

// Helper function to load orphanages
function loadOrphanages() {
    const container = document.getElementById("orphanagesList");
    if (!container) return;
    
    container.innerHTML = "";
    
    orphanages.forEach(orphanage => {
        const card = document.createElement("div");
        card.className = "card";
        
        card.innerHTML = `
            <img src="${orphanage.image}" alt="${orphanage.name}">
            <div class="card-content">
                <h3>${orphanage.name}</h3>
                <p><strong>Location:</strong> ${orphanage.location}</p>
                <p>${orphanage.description}</p>
                <a href="${orphanage.link}" target="_blank" rel="noopener noreferrer">Visit Website →</a>
            </div>
        `;
        
        container.appendChild(card);
    });
}

// Helper function to show messages
function showMessage(element, text, type) {
    element.textContent = text;
    element.className = `alert alert-${type}`;
    element.style.display = "block";
    
    setTimeout(() => {
        element.style.display = "none";
    }, 5000);
}