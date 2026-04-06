import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Avatar, getColor } from "../userCard/UserCard";
import "./UserProfile.css";

/* ── Randomised activity bars ── */
// Displays random height bars to simulate user activity
function ActivityBars() {
    // Generate random heights once (lazy init)
    const [bars] = useState(() =>
        Array.from({ length: 14 }, () => Math.random() * 0.7 + 0.15),
    );

    return (
        <div className="activity-bars">
            {bars.map((h, i) => (
                <div
                    key={i}
                    className="abar"
                    style={{ height: `${h * 100}%` }} // convert to percentage height
                />
            ))}
        </div>
    );
}

/* ── Badge pill ── */
// Small label component with dynamic color styling
function Badge({ label, index }) {
    const c = getColor(index); // get color based on index

    return (
        <span
            className="badge"
            style={{
                background: c.bg, // background color
                color: c.txt, // text color
                borderColor: c.txt + "40", // semi-transparent border
            }}
        >
            {label}
        </span>
    );
}

/* ── Info row ── */
// Displays a label-value pair with an icon
function InfoRow({ icon, label, value }) {
    return (
        <div className="pinfo-row">
            <div className="pinfo-icon">{icon}</div>
            <div className="pinfo-data">
                <div className="pl">{label}</div>
                <div className="pv">{value}</div>
            </div>
        </div>
    );
}

/* ── Skeleton for profile loading ── */
// Placeholder UI while profile data is loading
function ProfileSkeleton() {
    return (
        <div className="profile-wrapper">
            {/* Top skeleton block */}
            <div
                className="skeleton"
                style={{ height: 160, borderRadius: 20, marginBottom: 24 }}
            />

            {/* Grid skeleton blocks */}
            <div className="profile-grid">
                {Array.from({ length: 4 }).map((_, i) => (
                    <div
                        key={i}
                        className="skeleton"
                        style={{ height: 160, borderRadius: 12 }}
                    />
                ))}
            </div>
        </div>
    );
}

/* ── UserProfile page ── */
export default function UserProfile() {
    // Extract `id` from URL (e.g., /user/3)
    const { id } = useParams();

    // Navigation hook for routing
    const navigate = useNavigate();

    // State for user data
    const [user, setUser] = useState(null);

    // State for posts data
    const [posts, setPosts] = useState([]);

    // Loading states
    const [loadingUser, setLoadingUser] = useState(true);
    const [loadingPosts, setLoadingPosts] = useState(true);

    // Error state
    const [error, setError] = useState(null);

    /* ── Side-effect 1: fetch user by ID from URL param ── */
    useEffect(() => {
        let cancelled = false; // prevents state update after unmount

        setLoadingUser(true);
        setError(null);

        // Fetch user details
        fetch(`https://jsonplaceholder.typicode.com/users/${id}`)
            .then((r) => {
                // Handle HTTP error
                if (!r.ok)
                    throw new Error(`User ${id} not found (HTTP ${r.status})`);
                return r.json();
            })
            .then((data) => {
                // Update state if component is still mounted
                if (!cancelled) {
                    setUser(data);
                    setLoadingUser(false);
                }
            })
            .catch((e) => {
                if (!cancelled) {
                    setError(e.message);
                    setLoadingUser(false);
                }
            });

        // Cleanup function
        return () => {
            cancelled = true;
        };
    }, [id]); // runs again if URL id changes

    /* ── Side-effect 2: fetch posts once we have the user ── */
    useEffect(() => {
        if (!user) return; // wait until user is available

        let cancelled = false;
        setLoadingPosts(true);

        // Fetch posts for this user
        fetch(`https://jsonplaceholder.typicode.com/posts?userId=${user.id}`)
            .then((r) => r.json())
            .then((data) => {
                if (!cancelled) {
                    // Only take first 3 posts
                    setPosts(data.slice(0, 3));
                    setLoadingPosts(false);
                }
            })
            .catch(() => {
                if (!cancelled) setLoadingPosts(false);
            });

        return () => {
            cancelled = true;
        };

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user?.id]);

    /* ── Render states ── */

    // Show skeleton while user is loading
    if (loadingUser) return <ProfileSkeleton />;

    // Show error UI if fetch failed
    if (error) {
        return (
            <div className="profile-wrapper">
                <div className="error-banner">⚠ {error}</div>
                <button
                    className="nav-back"
                    style={{ marginTop: 16 }}
                    onClick={() => navigate("/")} // go back to home
                >
                    ← Back to directory
                </button>
            </div>
        );
    }

    // Calculate index for consistent color mapping
    const index = (parseInt(id, 10) - 1) % 10;

    // Generate pseudo "skills" list dynamically
    const skills = [
        "JavaScript",
        "React",
        "Node.js",
        "SQL",
        "API Design",
        "Cloud",
    ].slice(0, 3 + (index % 4));

    return (
        <div className="profile-wrapper fade-in">
            {/* ── Hero section ── */}
            <div className="profile-hero">
                <div className="ph-top">
                    {/* Avatar */}
                    <Avatar name={user.name} index={index} size={80} />

                    {/* User identity */}
                    <div className="ph-name">
                        <h2>{user.name}</h2>
                        <div className="username">
                            @{user.username} · User ID {user.id}
                        </div>
                        <div className="email-link">{user.email}</div>
                    </div>
                </div>

                {/* Skills badges */}
                <div className="badge-row">
                    {skills.map((s, i) => (
                        <Badge key={s} label={s} index={index + i} />
                    ))}
                </div>
            </div>

            {/* ── Main grid layout ── */}
            <div className="profile-grid">
                {/* Contact info */}
                <div className="pinfo-card">
                    <h4 className="section-title">Contact</h4>
                    <InfoRow icon="✉" label="Email" value={user.email} />
                    <InfoRow icon="📞" label="Phone" value={user.phone} />
                    <InfoRow icon="🌐" label="Website" value={user.website} />
                </div>

                {/* Location info */}
                <div className="pinfo-card">
                    <h4 className="section-title">Location</h4>
                    <InfoRow
                        icon="🏠"
                        label="Street"
                        value={`${user.address.street}, ${user.address.suite}`}
                    />
                    <InfoRow icon="🏙" label="City" value={user.address.city} />
                    <InfoRow
                        icon="📮"
                        label="Zipcode"
                        value={user.address.zipcode}
                    />

                    {/* Coordinates display */}
                    <div className="map-coords">
                        📍 {parseFloat(user.address.geo.lat).toFixed(4)},{" "}
                        {parseFloat(user.address.geo.lng).toFixed(4)}
                    </div>
                </div>

                {/* Company info */}
                <div className="company-card">
                    <h4 className="section-title">Company</h4>
                    <div className="company-name">{user.company.name}</div>
                    <div className="company-catch">
                        "{user.company.catchPhrase}"
                    </div>
                    <div className="company-bs">{user.company.bs}</div>
                </div>

                {/* Activity visualization */}
                <div className="pinfo-card">
                    <h4 className="section-title">Activity (last 2 weeks)</h4>
                    <ActivityBars />
                </div>

                {/* Posts section */}
                <div className="posts-card">
                    <h4 className="section-title">Recent Posts</h4>

                    {loadingPosts ? (
                        // Loading state
                        <div className="posts-loading">Loading posts…</div>
                    ) : posts.length === 0 ? (
                        // Empty state
                        <p className="posts-empty">No posts found.</p>
                    ) : (
                        // Render posts list
                        <ul className="posts-list">
                            {posts.map((post) => (
                                <li key={post.id} className="post-item">
                                    <div className="post-title">
                                        {post.title}
                                    </div>
                                    <div className="post-body">
                                        {post.body.slice(0, 80)}…
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </div>
    );
}
