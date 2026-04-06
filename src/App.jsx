import {
    BrowserRouter,
    Routes,
    Route,
    Link,
    useLocation,
} from "react-router-dom";
import Home from "./components/home/Home";
import UserProfile from "./components/userProfile/UserProfile";
import "./App.css";

/* ── Navbar — reads location to decide which controls to show ── */
// Navbar component dynamically changes UI based on current route
function Navbar() {
    // Hook to get current route location
    const location = useLocation();

    // Check if current path is a user profile page
    const isProfile = location.pathname.startsWith("/user/");

    return (
        <nav className="navbar">
            {/* Brand / logo linking to home */}
            <Link to="/" className="nav-brand">
                Dir<span>ect</span>ory
            </Link>

            {/* Conditional rendering based on route */}
            {isProfile ? (
                // Show "Back" button on profile page
                <Link to="/" className="nav-back">
                    ← Back to directory
                </Link>
            ) : (
                // Show static label on home page
                <span className="nav-pill">User Directory</span>
            )}
        </nav>
    );
}

/* ── App — wraps everything in BrowserRouter ── */
// Root component responsible for routing setup
export default function App() {
    return (
        // Enables client-side routing
        <BrowserRouter>
            <div className="app">
                {/* Navigation bar visible on all pages */}
                <Navbar />

                {/* Route definitions */}
                <Routes>
                    {/* Home route */}
                    <Route path="/" element={<Home />} />

                    {/* Dynamic route for user profile */}
                    <Route path="/user/:id" element={<UserProfile />} />

                    {/* Catch-all route → fallback to Home */}
                    <Route path="*" element={<Home />} />
                </Routes>
            </div>
        </BrowserRouter>
    );
}
