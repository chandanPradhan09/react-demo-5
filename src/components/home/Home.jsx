import { useState, useEffect, useMemo } from "react";
import UserCard from "../userCard/UserCard";
import "./Home.css";

/* ── Skeleton placeholder while loading ── */
// This component renders a placeholder UI while data is being fetched
function SkeletonCard() {
    return (
        <div className="skeleton">
            {/* Simulated lines to mimic content layout */}
            <div className="sk-line" style={{ width: "40%" }} />
            <div className="sk-line" style={{ width: "70%", height: 14 }} />
            <div className="sk-line" style={{ width: "55%", marginTop: 16 }} />
            <div className="sk-line" style={{ width: "80%" }} />
        </div>
    );
}

/* ── Home page ── */
export default function Home() {
    // State to store fetched users
    const [users, setUsers] = useState([]);

    // Loading state to control skeleton rendering
    const [loading, setLoading] = useState(true);

    // Error state to display API failures
    const [error, setError] = useState(null);

    // Search input state
    const [search, setSearch] = useState("");

    // Filter state (by city)
    const [filter, setFilter] = useState("all");

    /* ── Side-effect: fetch users on mount ── */
    useEffect(() => {
        let cancelled = false; // flag to prevent state update after unmount

        // Reset loading and error before API call
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setLoading(true);
        setError(null);

        // Fetch users from API
        fetch("https://jsonplaceholder.typicode.com/users")
            .then((r) => {
                // Handle HTTP errors
                if (!r.ok) throw new Error(`HTTP ${r.status}`);
                return r.json();
            })
            .then((data) => {
                // Update state only if component is still mounted
                if (!cancelled) {
                    setUsers(data);
                    setLoading(false);
                }
            })
            .catch((e) => {
                // Handle errors safely
                if (!cancelled) {
                    setError(e.message);
                    setLoading(false);
                }
            });

        // Cleanup: prevent state updates on unmounted component
        return () => {
            cancelled = true;
        };
    }, []);

    /* ── Derived data ── */

    // Extract unique cities from users list
    const cities = useMemo(
        () => [...new Set(users.map((u) => u.address.city))],
        [users],
    );

    // Filter users based on search query and selected city
    const filtered = useMemo(() => {
        const q = search.toLowerCase();

        return users.filter((u) => {
            // Match against multiple fields
            const matchSearch =
                !q ||
                u.name.toLowerCase().includes(q) ||
                u.email.toLowerCase().includes(q) ||
                u.company.name.toLowerCase().includes(q) ||
                u.username.toLowerCase().includes(q);

            // Match selected city filter
            const matchFilter = filter === "all" || u.address.city === filter;

            return matchSearch && matchFilter;
        });
    }, [users, search, filter]);

    return (
        <div className="home-wrapper">
            {/* Hero section */}
            <div className="home-hero">
                <h1>
                    Digital <em>User</em> Directory
                </h1>
                <p>
                    A curated index of 10 users — explore profiles, contacts
                    &amp; companies.
                </p>
            </div>

            {/* Stats section (only when data is loaded and no error) */}
            {!loading && !error && (
                <div className="stats-row">
                    {[
                        { val: users.length, label: "Total Users" },
                        { val: cities.length, label: "Cities" },
                        { val: users.length, label: "Companies" }, // Note: same as users.length
                        { val: filtered.length, label: "Showing" },
                    ].map(({ val, label }) => (
                        <div className="stat-chip" key={label}>
                            <div className="sv">{val}</div>
                            <div className="sl">{label}</div>
                        </div>
                    ))}
                </div>
            )}

            {/* Error banner */}
            {error && (
                <div className="error-banner">
                    ⚠ Failed to load users: {error}
                </div>
            )}

            {/* Search + filter controls */}
            <div className="search-row">
                {/* Search input */}
                <input
                    className="search-box"
                    type="text"
                    placeholder="Search by name, email, company…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                {/* "All" filter button */}
                <button
                    className={`filter-btn${filter === "all" ? " active" : ""}`}
                    onClick={() => setFilter("all")}
                >
                    All
                </button>

                {/* Dynamic city filter buttons (first 3 cities only) */}
                {cities.slice(0, 3).map((city) => (
                    <button
                        key={city}
                        className={`filter-btn${filter === city ? " active" : ""}`}
                        onClick={() => setFilter(city)}
                    >
                        {city}
                    </button>
                ))}
            </div>

            {/* Users grid */}
            <div className="grid">
                {loading ? (
                    // Show skeletons while loading
                    Array.from({ length: 6 }).map((_, i) => (
                        <SkeletonCard key={i} />
                    ))
                ) : filtered.length === 0 ? (
                    // Show empty state when no users match
                    <div className="empty">
                        <big>🔍</big>
                        No users match your search
                    </div>
                ) : (
                    // Render user cards
                    filtered.map((user, i) => (
                        <UserCard key={user.id} user={user} index={i} />
                    ))
                )}
            </div>
        </div>
    );
}
