import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

function Home() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL}/events`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch events");
        return res.json();
      })
      .then((data) => {
        setEvents(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="page">
        <p>Loading events...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page">
        <p>Error: {error}</p>
      </div>
    );
  }

  const filteredEvents = events.filter((event) => {
    const matchesSearch =
      event.title.toLowerCase().includes(search.toLowerCase()) ||
      event.location.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || event.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="page">
      <h1>Campus Events</h1>

      <div className="controls-row">
        <input
          type="text"
          placeholder="Search by title or location..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">All Statuses</option>
          <option value="open">Open</option>
          <option value="full">Full</option>
        </select>
      </div>

      {filteredEvents.length === 0 ? (
        <p className="empty-state">No events match your search.</p>
      ) : (
        <ul>
          {filteredEvents.map((event) => (
            <li key={event.id}>
              <Link to={`/item/${event.id}`} className="event-card-link">
                <div className="event-card">
                  {event.image && (
                    <img src={event.image} alt={event.title} className="event-thumb" />
                  )}
                  <div className="event-card-body">
                    <div className="event-row">
                      <span className="event-title-text">{event.title}</span>
                      <span className={`badge ${event.status === "open" ? "badge-open" : "badge-full"}`}>
                        {event.status}
                      </span>
                    </div>
                    <div className="event-meta">
                      {event.date} · {event.location} · {event.rsvpCount}/{event.totalSeats} seats
                    </div>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default Home;