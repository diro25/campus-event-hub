import { useState } from "react";
import { useNavigate } from "react-router-dom";

function AddEvent() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [location, setLocation] = useState("");
  const [image, setImage] = useState("");
  const [totalSeats, setTotalSeats] = useState("");
  const [error, setError] = useState(null);

  function handleSubmit(e) {
    e.preventDefault();

    const newEvent = {
      title,
      date,
      location,
      totalSeats: Number(totalSeats),
      rsvpCount: 0,
      status: "open",
      image:
        image ||
        `https://picsum.photos/seed/${encodeURIComponent(title)}/640/360`,
    };
    fetch(`${import.meta.env.VITE_API_URL}/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newEvent),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to create event");
        return res.json();
      })
      .then(() => {
        navigate("/");
      })
      .catch((err) => setError(err.message));
  }

  return (
    <div>
      <h1>Add New Event</h1>
      {error && <p>Error: {error}</p>}
      <form onSubmit={handleSubmit}>
        <div>
          <label>Title:</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>
        <div>
          <label>Date:</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>
        <div>
          <label>Location:</label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            required
          />
        </div>
        <div>
          <label>Total Seats:</label>
          <input
            type="number"
            value={totalSeats}
            onChange={(e) => setTotalSeats(e.target.value)}
            min="1"
            required
          />
        </div>
        <div>
          <label>Image URL (optional):</label>
          <input
            type="text"
            value={image}
            onChange={(e) => setImage(e.target.value)}
            placeholder="Leave blank for a random photo"
          />
        </div>
        <button type="submit">Create Event</button>
      </form>
    </div>
  );
}

export default AddEvent;
