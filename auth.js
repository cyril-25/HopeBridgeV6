// Supabase Authentication Module
const SUPABASE_URL = "https://stpkzsbtldctqqvjdedx.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN0cGt6c2J0bGRjdHFxdmpkZWR4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE5NDcxNTcsImV4cCI6MjA4NzUyMzE1N30.fc7fC9aEifRJfa_hdLfc1ZVDsXw57hedQRxd2We2uIE";

const { createClient } = supabase;
const supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Authentication State
let currentUser = null;
let authListeners = [];

// Initialize auth state
async function initAuth() {
    try {
        const { data: { session }, error } = await supabaseClient.auth.getSession();
        
        if (error) {
            console.error("Error getting session:", error);
            return;
        }
        
        if (session) {
            currentUser = session.user;
            await ensureUserInDatabase(session.user);
            notifyAuthListeners();
        }
        
        supabaseClient.auth.onAuthStateChange(async (event, session) => {
            console.log("Auth state changed:", event);
            
            if (event === 'SIGNED_IN' && session) {
                currentUser = session.user;
                await ensureUserInDatabase(session.user);
                notifyAuthListeners();
            } else if (event === 'SIGNED_OUT') {
                currentUser = null;
                notifyAuthListeners();
            } else if (event === 'TOKEN_REFRESHED') {
                currentUser = session?.user || null;
                notifyAuthListeners();
            }
        });
    } catch (err) {
        console.error("Auth initialization error:", err);
    }
}

// Ensure user exists in public users table
async function ensureUserInDatabase(user) {
    if (!user) return;
    
    try {
        // Check if user exists
        const { data: existingUser, error: selectError } = await supabaseClient
            .from('users')
            .select('id')
            .eq('email', user.email)
            .maybeSingle();
        
        if (selectError && selectError.code !== 'PGRST116') {
            console.error("Error checking user:", selectError);
            return;
        }
        
        // If user doesn't exist, create them
        if (!existingUser) {
            const { error: insertError } = await supabaseClient
                .from('users')
                .insert([{
                    email: user.email,
                    full_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'User',
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                }]);
            
            if (insertError) {
                console.error("Error creating user in database:", insertError);
            } else {
                console.log("User created in database:", user.email);
            }
        }
    } catch (err) {
        console.error("Error in ensureUserInDatabase:", err);
    }
}

// Notify all listeners
function notifyAuthListeners() {
    authListeners.forEach(listener => listener(currentUser));
}

// Add auth state change listener
function onAuthChange(listener) {
    authListeners.push(listener);
    listener(currentUser);
    return () => {
        authListeners = authListeners.filter(l => l !== listener);
    };
}

// Sign up new user
async function signUp(email, password, userData = {}) {
    try {
        // Check if email looks valid
        if (!email || !email.includes('@')) {
            throw new Error('Please enter a valid email address');
        }
        
        if (!password || password.length < 6) {
            throw new Error('Password must be at least 6 characters');
        }
        
        const { data, error } = await supabaseClient.auth.signUp({
            email: email,
            password: password,
            options: {
                data: {
                    full_name: userData.full_name || email.split('@')[0],
                    ...userData
                }
            }
        });
        
        if (error) throw error;
        
        // Check if user needs email confirmation
        if (data.user && data.user.identities && data.user.identities.length === 0) {
            return {
                success: false,
                error: "This email may already be registered. Try logging in instead."
            };
        }
        
        // Check if email confirmation is required
        if (data.user && !data.user.confirmed_at) {
            return {
                success: true,
                user: data.user,
                needsConfirmation: true,
                message: "Sign up successful! Please check your email (including spam folder) to confirm your account."
            };
        }
        
        return {
            success: true,
            user: data.user,
            message: "Sign up successful! You can now log in."
        };
    } catch (error) {
        console.error("Sign up error:", error);
        return {
            success: false,
            error: error.message
        };
    }
}

// Sign in existing user
async function signIn(email, password) {
    try {
        const { data, error } = await supabaseClient.auth.signInWithPassword({
            email: email,
            password: password
        });
        
        if (error) {
            if (error.message.includes('Email not confirmed')) {
                return {
                    success: false,
                    needsConfirmation: true,
                    error: "Please confirm your email address first. Check your inbox (including spam folder)."
                };
            }
            throw error;
        }
        
        return {
            success: true,
            user: data.user,
            message: "Login successful!"
        };
    } catch (error) {
        console.error("Sign in error:", error);
        return {
            success: false,
            error: error.message
        };
    }
}

// Resend confirmation email
async function resendConfirmation(email) {
    try {
        const { error } = await supabaseClient.auth.resend({
            type: 'signup',
            email: email
        });
        
        if (error) throw error;
        
        return {
            success: true,
            message: "Confirmation email resent! Please check your spam folder."
        };
    } catch (error) {
        console.error("Resend error:", error);
        return {
            success: false,
            error: error.message
        };
    }
}

// Sign out
async function signOut() {
    try {
        const { error } = await supabaseClient.auth.signOut();
        if (error) throw error;
        return { success: true, message: "Signed out successfully!" };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// Reset password
async function resetPassword(email) {
    try {
        const { error } = await supabaseClient.auth.resetPasswordForEmail(email, {
            redirectTo: window.location.origin + '/index.html'
        });
        
        if (error) throw error;
        
        return {
            success: true,
            message: "Password reset email sent! Check your inbox (including spam)."
        };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// Get current user
function getCurrentUser() {
    return currentUser;
}

// Check if authenticated
function isAuthenticated() {
    return currentUser !== null;
}

// Export all functions
window.Auth = {
    init: initAuth,
    onAuthChange,
    signUp,
    signIn,
    signOut,
    resetPassword,
    resendConfirmation,
    getCurrentUser,
    isAuthenticated,
    supabase: supabaseClient
};

// Auto-initialize
document.addEventListener('DOMContentLoaded', initAuth);