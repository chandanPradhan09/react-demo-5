import { useNavigate } from "react-router-dom";
import "./UserCard.css";

/* ── Colour palette (10 distinct pairs) ── */
// Predefined color combinations used for avatars and tags
const PALETTE = [
    { bg: "#2D1B6B", txt: "#B8A9FF" },
    { bg: "#0D3B2E", txt: "#4ECDC4" },
    { bg: "#3B1A1A", txt: "#FF8A8A" },
    { bg: "#1A2A3B", txt: "#6BAED6" },
    { bg: "#2A1F00", txt: "#FFB830" },
    { bg: "#1A0D2E", txt: "#C084FC" },
    { bg: "#0A2A1F", txt: "#34D399" },
    { bg: "#2A0A1F", txt: "#F472B6" },
    { bg: "#1F1A00", txt: "#FACC15" },
    { bg: "#002A2A", txt: "#22D3EE" },
];

// Returns a color pair based on index (loops over palette)
// eslint-disable-next-line react-refresh/only-export-components
export const getColor = (i) => PALETTE[i % PALETTE.length];

// Generates initials from a full name (max 2 characters)
// eslint-disable-next-line react-refresh/only-export-components
export function initials(name) {
    return name
        .split(" ") // split name into words
        .map((n) => n[0]) // take first character of each word
        .join("") // join characters
        .slice(0, 2) // limit to first 2 characters
        .toUpperCase(); // convert to uppercase
}

/* ── Avatar ── */
// Displays a circular avatar with initials and dynamic color
export function Avatar({ name, index, size = 48 }) {
    const c = getColor(index); // pick color based on index

    return (
        <div
            className="avatar"
            style={{
                width: size, // dynamic size
                height: size,
                background: c.bg, // background color
                color: c.txt, // text color
                fontSize: size * 0.32, // scale font with size
                borderRadius: "50%", // make circle
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: "'Syne', sans-serif",
                fontWeight: 700,
                flexShrink: 0, // prevent shrinking in flex layouts
            }}
        >
            {initials(name)} {/* render initials */}
        </div>
    );
}

/* ── Tag pill ── */
// Small label/tag component with dynamic color styling
function Tag({ label, index }) {
    const c = getColor(index); // pick color for tag

    return (
        <span
            className="tag"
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

/* ── UserCard ── */
// Main card component displaying user details
export default function UserCard({ user, index }) {
    const navigate = useNavigate(); // hook for navigation

    // Generate tag values from user data
    const tags = [
        user.company.bs.split(",")[0].trim(), // first business keyword
        user.address.city.split(" ")[0], // first word of city
    ];

    return (
        <div
            className="ucard fade-in"
            onClick={() => navigate(`/user/${user.id}`)} // navigate to user details page
        >
            {/* Header section */}
            <div className="card-top">
                {/* Avatar */}
                <Avatar name={user.name} index={index} />

                {/* User meta info */}
                <div className="card-meta">
                    <h3>{user.name}</h3>
                    <p>
                        @{user.username} · #{user.id}
                    </p>
                </div>
            </div>

            {/* Divider line */}
            <div className="card-divider" />

            {/* Info grid displaying key user details */}
            <div className="card-info">
                {[
                    { label: "Email", val: user.email },
                    { label: "Phone", val: user.phone.split(" ")[0] }, // extract main phone number
                    { label: "City", val: user.address.city },
                    { label: "Company", val: user.company.name },
                ].map(({ label, val }) => (
                    <div className="ci-item" key={label}>
                        <div className="ci-label">{label}</div>
                        <div className="ci-val">{val}</div>
                    </div>
                ))}
            </div>

            {/* Tags section */}
            <div className="card-tags">
                {tags.map((t, i) => (
                    <Tag key={i} label={t} index={index + i + 1} />
                ))}
            </div>

            {/* Arrow icon indicating navigation */}
            <span className="card-arrow">↗</span>
        </div>
    );
}
