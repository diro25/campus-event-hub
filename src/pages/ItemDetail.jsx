import { useParams } from "react-router-dom";

function ItemDetail() {
  const { id } = useParams();

  return (
    <div>
      <h1>Event Detail</h1>
      <p>Showing details for event ID: {id} (Ebisa's page).</p>
    </div>
  );
}

export default ItemDetail;