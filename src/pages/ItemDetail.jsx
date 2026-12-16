import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function ItemDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [fetchState, setFetchState] = useState({
    id: null,
    event: null,
    error: null,
  });
  const [actionError, setActionError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    fetch(`${API_URL}/events/${id}`, { signal: controller.signal })
      .then((res) => {
        if (res.status === 404) {
          throw new Error("Event not found");
        }
        if (!res.ok) {
          throw new Error("Failed to load event");
        }
        return res.json();
      })
      .then((data) => {
        setFetchState({ id, event: data, error: null });
        setActionError(null);
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        setFetchState({ id, event: null, error: err.message });
      });

    return () => controller.abort();
  }, [id]);

  const loading = fetchState.id !== id;
  const event = loading ? null : fetchState.event;
  const error = loading ? null : fetchState.error;

  function handleRsvp() {
    if (!event || isSubmitting) return;
    if (event.totalSeats > 0 && event.rsvpCount >= event.totalSeats) return;

    const nextRsvpCount = event.rsvpCount + 1;
    const nextStatus =
      event.totalSeats > 0 && nextRsvpCount >= event.totalSeats
        ? "full"
        : "open";

    setIsSubmitting(true);
    setActionError(null);

    fetch(`${API_URL}/events/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        rsvpCount: nextRsvpCount,
        status: nextStatus,
      }),
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to update RSVP");
        }
        return res.json();
      })
      .then((updatedEvent) => {
        setFetchState({ id, event: updatedEvent, error: null });
        setIsSubmitting(false);
      })
      .catch((err) => {
        setActionError(err.message);
        setIsSubmitting(false);
      });
  }

  function handleCancelEvent() {
    if (!event || isSubmitting) return;

    setIsSubmitting(true);
    setActionError(null);

    fetch(`${API_URL}/events/${id}`, {
      method: "DELETE",
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to cancel event");
        }
        navigate("/");
      })
      .catch((err) => {
        setActionError(err.message);
        setIsSubmitting(false);
      });
  }

  if (loading) {
    return (
      <div className="page">
        <p>Loading...</p>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="page">
        <div className="card">
          <h1>Event Not Found</h1>
          <p>Error: {error || "Event not found"}</p>
          <p>
            <Link to="/">Back to Home</Link>
          </p>
        </div>
      </div>
    );
  }

  const isFull = event.totalSeats > 0 && event.rsvpCount >= event.totalSeats;

return (
    <div className="page">
      <div className="card">
        {event.image && (
          <img src={event.image} alt={event.title} className="detail-hero" />
        )}
        <h1>{event.title}</h1>

        <div className="detail-info">
          <p>Date: {event.date}</p>
          <p>Location: {event.location}</p>
          <p>
            Seats Booked: {event.rsvpCount} / {event.totalSeats}
          </p>
          <p>Status: {event.status}</p>
        </div>

        {actionError && <p role="alert">Error: {actionError}</p>}

        <div className="detail-actions">
          <button
            type="button"
            onClick={handleRsvp}
            disabled={isSubmitting || isFull}
          >
            {isFull ? "Event Full" : "RSVP"}
          </button>
          <button
            type="button"
            onClick={handleCancelEvent}
            disabled={isSubmitting}
          >
            Cancel Event
          </button>
        </div>
      </div>
    </div>
  );
}

export default ItemDetail;
